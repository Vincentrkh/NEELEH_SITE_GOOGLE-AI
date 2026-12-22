#!/usr/bin/env node
/**
 * Idempotent Phase 1 backfill script for NEELEH Production Support CRM (SQLite).
 *
 * Guarantees:
 *   - Never alters Academy tables or User records.
 *   - Never modifies or deletes original Production* primary keys or legacy fields.
 *   - Matches contacts strictly by exact `normalizedEmail`.
 *   - Matches companies strictly by non-public `companyDomain` or unambiguous exact
 *     `(normalizedName, country)`. Never merges companies by fuzzy name similarity alone.
 *   - Records ambiguous company/contact collisions in `ambiguousMatches` for manual review.
 *   - Seeds initial immutable `ProductionProposalRevision` (#1) for proposals lacking revisions.
 *   - Safe no-op when CRM source tables are empty.
 *   - Refuses to target `db/custom.db` unless `--allow-production-db` is explicitly passed.
 *
 * Usage:
 *   node --experimental-strip-types scripts/backfill-production-crm-phase1.ts --db file:/tmp/test.db [--dry-run]
 */
import path from "node:path";
import { PrismaClient } from "@prisma/client";
import {
  extractCompanyDomain,
  normalizeBusinessEmail,
  normalizeCompanyName,
} from "../src/lib/domain/production-support.ts";

export interface AmbiguousMatchRecord {
  entity: "ProductionLead" | "ProductionRequest" | "ProductionContact";
  id: string;
  reason: string;
  candidates?: string[];
}

export interface BackfillReport {
  dryRun: boolean;
  databaseUrl: string;
  counts: {
    leadsScanned: number;
    companiesCreated: number;
    companiesReused: number;
    contactsCreated: number;
    contactsReused: number;
    leadsLinked: number;
    requestsLinked: number;
    revisionsCreated: number;
    activitiesBackfilled: number;
  };
  ambiguousMatches: AmbiguousMatchRecord[];
}

function parseArgs(argv: string[]) {
  let dbUrl = process.env.DATABASE_URL?.trim() || "";
  let dryRun = false;
  let allowProd = false;

  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--db" && argv[i + 1]) {
      dbUrl = argv[++i];
    } else if (arg === "--dry-run") {
      dryRun = true;
    } else if (arg === "--allow-production-db") {
      allowProd = true;
    }
  }
  return { dbUrl, dryRun, allowProd };
}

function isProductionCustomDb(dbUrl: string): boolean {
  const cleaned = dbUrl.replace(/^file:/i, "").split("?")[0];
  const resolved = path.resolve(cleaned);
  const prodPath = path.resolve(process.cwd(), "db", "custom.db");
  return resolved === prodPath || cleaned.endsWith("db/custom.db");
}

export async function runProductionCrmBackfill(
  prisma: PrismaClient,
  options: { dryRun?: boolean; databaseUrl?: string } = {},
): Promise<BackfillReport> {
  const dryRun = Boolean(options.dryRun);
  const report: BackfillReport = {
    dryRun,
    databaseUrl: options.databaseUrl ?? "(client)",
    counts: {
      leadsScanned: 0,
      companiesCreated: 0,
      companiesReused: 0,
      contactsCreated: 0,
      contactsReused: 0,
      leadsLinked: 0,
      requestsLinked: 0,
      revisionsCreated: 0,
      activitiesBackfilled: 0,
    },
    ambiguousMatches: [],
  };

  const rawLeads = await prisma.productionLead.findMany({
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });
  // Process corporate-domain leads first so authoritative domains establish companies
  // before any public/free-email lookalikes are evaluated for ambiguity.
  const leads = [...rawLeads].sort((a, b) => {
    const aDomain = extractCompanyDomain(normalizeBusinessEmail(a.businessEmail), a.companyWebsite)
      ? 0
      : 1;
    const bDomain = extractCompanyDomain(normalizeBusinessEmail(b.businessEmail), b.companyWebsite)
      ? 0
      : 1;
    return aDomain - bDomain;
  });
  report.counts.leadsScanned = leads.length;

  for (const lead of leads) {
    const normalizedEmail = normalizeBusinessEmail(lead.businessEmail);
    const companyDomain = extractCompanyDomain(normalizedEmail, lead.companyWebsite);
    const normalizedName = normalizeCompanyName(lead.companyName);
    const country = lead.companyCountry.trim();

    let companyId = lead.companyId ?? null;
    let contactId = lead.contactId ?? null;

    // 1. Resolve contact by exact normalized email first (never fuzzy match).
    const existingContact = normalizedEmail
      ? await prisma.productionContact.findUnique({
          where: { normalizedEmail },
        })
      : null;

    // 2. Resolve company conservatively without fuzzy auto-merge.
    if (!companyId) {
      if (companyDomain) {
        const byDomain = await prisma.productionCompany.findUnique({
          where: { companyDomain },
        });
        if (byDomain) {
          // If an existing contact already belongs to a DIFFERENT company, flag ambiguity!
          if (existingContact && existingContact.companyId !== byDomain.id) {
            report.ambiguousMatches.push({
              entity: "ProductionLead",
              id: lead.id,
              reason: `Corporate domain "${companyDomain}" matches company ${byDomain.id}, but email "${normalizedEmail}" already belongs to company ${existingContact.companyId}. Skipped auto-link.`,
              candidates: [byDomain.id, existingContact.companyId],
            });
            continue;
          }
          companyId = byDomain.id;
          report.counts.companiesReused++;
        }
      }

      if (!companyId && existingContact) {
        const existingCompany = await prisma.productionCompany.findUnique({
          where: { id: existingContact.companyId },
        });
        if (existingCompany) {
          if (
            companyDomain &&
            existingCompany.companyDomain &&
            existingCompany.companyDomain !== companyDomain
          ) {
            report.ambiguousMatches.push({
              entity: "ProductionLead",
              id: lead.id,
              reason: `Email "${normalizedEmail}" links to company ${existingCompany.id} (${existingCompany.companyDomain}), conflicting with domain "${companyDomain}". Skipped auto-link.`,
              candidates: [existingCompany.id],
            });
            continue;
          }
          companyId = existingCompany.id;
          report.counts.companiesReused++;
        }
      }

      if (!companyId) {
        // Exact (normalizedName, country) check ONLY — if ambiguous (>1 match) or conflicting domain, skip merge.
        const exactMatches = await prisma.productionCompany.findMany({
          where: {
            normalizedName,
            country,
          },
          select: { id: true, companyDomain: true },
        });

        if (exactMatches.length > 1) {
          report.ambiguousMatches.push({
            entity: "ProductionLead",
            id: lead.id,
            reason: `Multiple companies share exact normalized name "${normalizedName}" in "${country}". Manual review required.`,
            candidates: exactMatches.map((m) => m.id),
          });
          continue;
        }

        if (exactMatches.length === 1) {
          const single = exactMatches[0];
          if (companyDomain && single.companyDomain && single.companyDomain !== companyDomain) {
            report.ambiguousMatches.push({
              entity: "ProductionLead",
              id: lead.id,
              reason: `Exact name "${normalizedName}" matched company ${single.id}, but domain "${companyDomain}" conflicts with "${single.companyDomain}". Skipped auto-merge.`,
              candidates: [single.id],
            });
            continue;
          }
          if ((!companyDomain && single.companyDomain) || (companyDomain && !single.companyDomain)) {
            // One record has a corporate domain and the other does not — never auto-merge on name alone!
            report.ambiguousMatches.push({
              entity: "ProductionLead",
              id: lead.id,
              reason: `Lead "${lead.companyName}" shares an exact name with company ${single.id} but only one record has a corporate domain. Skipped auto-merge for manual review.`,
              candidates: [single.id],
            });
            continue;
          }
          companyId = single.id;
          report.counts.companiesReused++;
        }
      }

      if (!companyId) {
        if (!dryRun) {
          const createdCompany = await prisma.productionCompany.create({
            data: {
              name: lead.companyName.trim(),
              normalizedName,
              companyDomain,
              country,
              website: lead.companyWebsite || null,
              status: "ACTIVE",
            },
          });
          companyId = createdCompany.id;
        } else {
          companyId = `dry-company-${lead.id}`;
        }
        report.counts.companiesCreated++;
      }
    }

    // 3. Reuse or create contact by exact normalizedEmail.
    if (!contactId && companyId) {
      if (existingContact) {
        if (existingContact.companyId !== companyId) {
          report.ambiguousMatches.push({
            entity: "ProductionContact",
            id: existingContact.id,
            reason: `Contact "${normalizedEmail}" belongs to company ${existingContact.companyId}, not ${companyId}. Skipped auto-link.`,
            candidates: [existingContact.companyId, companyId],
          });
          continue;
        }
        contactId = existingContact.id;
        report.counts.contactsReused++;
      } else {
        if (!dryRun) {
          const createdContact = await prisma.productionContact.create({
            data: {
              companyId,
              fullName: lead.contactName.trim(),
              businessEmail: lead.businessEmail.trim(),
              normalizedEmail,
              preferredContactMethod: lead.preferredContactMethod,
              locale: lead.locale,
              isPrimary: true,
              consentProcessingAt: lead.consentProcessingAt,
              authorizedConfirmedAt: lead.authorizedConfirmedAt,
            },
          });
          contactId = createdContact.id;
        } else {
          contactId = `dry-contact-${lead.id}`;
        }
        report.counts.contactsCreated++;
      }
    }

    // 4. Update lead nullable compatibility links (idempotent).
    const needsLeadUpdate =
      lead.companyId !== companyId ||
      lead.contactId !== contactId ||
      lead.normalizedEmail !== normalizedEmail ||
      lead.companyDomain !== companyDomain;

    if (needsLeadUpdate) {
      if (!dryRun) {
        await prisma.productionLead.update({
          where: { id: lead.id },
          data: {
            companyId,
            contactId,
            normalizedEmail,
            companyDomain,
          },
        });
      }
      report.counts.leadsLinked++;
    }

    // 5. Link all requests owned by this lead (preserving original IDs & relationships).
    const reqs = await prisma.productionRequest.findMany({
      where: { leadId: lead.id },
      select: { id: true, companyId: true, contactId: true },
    });
    for (const r of reqs) {
      if (r.companyId !== companyId || r.contactId !== contactId) {
        if (!dryRun) {
          await prisma.productionRequest.update({
            where: { id: r.id },
            data: {
              companyId: r.companyId ?? companyId,
              contactId: r.contactId ?? contactId,
            },
          });
        }
        report.counts.requestsLinked++;
      }
    }

    // 6. Backfill nullable target links on legacy request-bound activities.
    if (!dryRun) {
      const updatedActs = await prisma.productionActivity.updateMany({
        where: {
          request: { leadId: lead.id },
          leadId: null,
        },
        data: {
          leadId: lead.id,
          companyId,
          contactId,
        },
      });
      report.counts.activitiesBackfilled += updatedActs.count;
    }
  }

  // 7. Seed initial immutable revision (#1) for proposals lacking any revision rows.
  const proposals = await prisma.productionProposal.findMany({
    include: {
      revisions: {
        orderBy: { revisionNumber: "desc" },
        take: 1,
      },
    },
    orderBy: [{ createdAt: "asc" }, { id: "asc" }],
  });

  for (const proposal of proposals) {
    if (proposal.revisions.length === 0) {
      if (!dryRun) {
        const rev = await prisma.productionProposalRevision.create({
          data: {
            proposalId: proposal.id,
            revisionNumber: 1,
            estimatedHours: proposal.estimatedHours,
            proposedPrice: proposal.proposedPrice,
            currency: proposal.currency,
            scope: proposal.scope,
            deliverables: proposal.deliverables,
            deadline: proposal.deadline,
            statusSnapshot: proposal.status,
            changeSummary: "Backfilled initial proposal snapshot (Phase 1)",
            createdById: proposal.createdById,
            createdAt: proposal.createdAt,
          },
        });
        await prisma.productionProposal.update({
          where: { id: proposal.id },
          data: { currentRevisionId: rev.id },
        });
      }
      report.counts.revisionsCreated++;
    } else if (!proposal.currentRevisionId && !dryRun) {
      await prisma.productionProposal.update({
        where: { id: proposal.id },
        data: { currentRevisionId: proposal.revisions[0].id },
      });
    }
  }

  return report;
}

const invokedDirectly =
  typeof process.argv[1] === "string" &&
  process.argv[1].endsWith("backfill-production-crm-phase1.ts");

if (invokedDirectly) {
  const { dbUrl, dryRun, allowProd } = parseArgs(process.argv.slice(2));
  if (!dbUrl) {
    console.error("Error: Specify --db file:/path/to/test.db or set DATABASE_URL.");
    process.exit(1);
  }
  if (!allowProd && isProductionCustomDb(dbUrl)) {
    console.error(
      "Refusing to run backfill against db/custom.db without explicit --allow-production-db flag.",
    );
    process.exit(1);
  }

  const prisma = new PrismaClient({
    datasources: { db: { url: dbUrl } },
  });

  runProductionCrmBackfill(prisma, { dryRun, databaseUrl: dbUrl })
    .then((report) => {
      console.log(JSON.stringify(report, null, 2));
    })
    .catch((err) => {
      console.error("[backfill-production-crm-phase1] failed:", err);
      process.exitCode = 1;
    })
    .finally(async () => {
      await prisma.$disconnect();
    });
}
