import fs from "fs";
import os from "os";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { apiMsg } from "@/lib/i18n";
import { db } from "@/lib/db";
import { isValidBackupFilename, resolveSafeBackupPath } from "@/lib/backup-manager";
import {
  encryptSecret,
  maskSecret,
  validateGitBranchName,
  validateGitRepoUrl,
} from "@/lib/crypto-vault";
import {
  checkForRemoteUpdates,
  createPreUpdateSnapshot,
  deleteBackupByFilename,
  ensureUpdateConfig,
  getSafeUpdateStatus,
  resolveAppRoot,
  restoreBackupByFilename,
  rollbackDatabaseFromLog,
  runManualCatalogSync,
  startBackgroundUpdate,
} from "@/lib/system-updater";
import { normalizeCatalogSyncMode } from "@/lib/seed-fingerprint";

export const dynamic = "force-dynamic";

function formatRouteError(err: unknown): { message: string; isPermissionError: boolean } {
  const raw = err instanceof Error ? err.message : String(err ?? "Internal server error");
  if (/readonly|SQLITE_READONLY|EACCES|EPERM|permission denied/i.test(raw)) {
    let user = "node";
    try {
      user = os.userInfo().username || user;
    } catch {
      // ignore
    }
    return {
      isPermissionError: true,
      message: `عدم دسترسی نوشتن روی دیتابیس یا پوشه پروژه برای کاربر «${user}» (جزئیات: ${raw.slice(0, 140)}). مالکیت پوشه پروژه را با دستور chown -R ${user}:${user} به این کاربر بدهید.`,
    };
  }
  return { isPermissionError: false, message: raw.slice(0, 240) };
}

export async function GET(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: await apiMsg("فقط مدیر کل مجاز است", "Admin access required") },
        { status: 403 },
      );
    }

    const downloadName = req.nextUrl.searchParams.get("download")?.trim();
    if (downloadName) {
      if (!isValidBackupFilename(downloadName)) {
        return NextResponse.json(
          { error: await apiMsg("نام فایل بکاپ نامعتبر است", "Invalid backup filename") },
          { status: 400 },
        );
      }

      const found = await resolveSafeBackupPath(downloadName, resolveAppRoot());
      if (!found) {
        return NextResponse.json(
          { error: await apiMsg("فایل بکاپ یافت نشد", "Backup archive not found") },
          { status: 404 },
        );
      }

      const stat = await fs.promises.stat(found.path);
      const safeDownloadName = path.basename(found.path).replace(/[^a-zA-Z0-9._-]/g, "_");
      const nodeStream = fs.createReadStream(found.path);
      const webStream = new ReadableStream({
        start(controller) {
          nodeStream.on("data", (chunk) => controller.enqueue(chunk));
          nodeStream.on("end", () => controller.close());
          nodeStream.on("error", (err) => controller.error(err));
        },
        cancel() {
          nodeStream.destroy();
        },
      });

      return new NextResponse(webStream, {
        status: 200,
        headers: {
          "Content-Type": "application/zip",
          "Content-Length": String(stat.size),
          "Content-Disposition": `attachment; filename="${safeDownloadName}"`,
          "X-Content-Type-Options": "nosniff",
          "Cache-Control": "no-store, private",
        },
      });
    }

    const status = await getSafeUpdateStatus();
    return NextResponse.json(status);
  } catch (err) {
    const info = formatRouteError(err);
    return NextResponse.json({ error: info.message }, { status: 500 });
  }
}

export async function PUT(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: await apiMsg("فقط مدیر کل مجاز است", "Admin access required") },
        { status: 403 },
      );
    }

    let body: {
      repoUrl?: string;
      branch?: string;
      authMethod?: string;
      gitToken?: string;
      webhookSecret?: string;
      autoCheckEnabled?: boolean;
      autoApplyEnabled?: boolean;
      checkIntervalMins?: number;
      clearToken?: boolean;
      autoSyncSeedData?: boolean;
      catalogSyncMode?: string;
    };
    try {
      body = (await req.json()) as typeof body;
    } catch {
      return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
    }

    const cfg = await ensureUpdateConfig();

    const repoUrl = (body.repoUrl ?? "").trim();
    if (repoUrl) {
      const check = validateGitRepoUrl(repoUrl);
      if (!check.ok) {
        return NextResponse.json({ error: check.error }, { status: 400 });
      }
    }

    const branch = (body.branch ?? "main").trim() || "main";
    if (!validateGitBranchName(branch)) {
      return NextResponse.json(
        { error: await apiMsg("نام شاخه گیت نامعتبر است", "Invalid branch name") },
        { status: 400 },
      );
    }

    const interval = Math.max(
      15,
      Math.min(10080, Math.floor(Number(body.checkIntervalMins ?? cfg.checkIntervalMins) || 60)),
    );

    const authMethod = body.authMethod === "PAT" ? "PAT" : "PUBLIC";

    const updateData: Record<string, unknown> = {
      repoUrl,
      branch,
      authMethod,
      autoCheckEnabled: Boolean(body.autoCheckEnabled),
      autoApplyEnabled: Boolean(body.autoApplyEnabled),
      checkIntervalMins: interval,
      ...(typeof body.autoSyncSeedData === "boolean"
        ? { autoSyncSeedData: body.autoSyncSeedData }
        : {}),
      ...(typeof body.catalogSyncMode === "string"
        ? { catalogSyncMode: normalizeCatalogSyncMode(body.catalogSyncMode) }
        : {}),
    };

    const rawPat = (body.gitToken ?? "")
      .trim()
      .replace(/^(Bearer|token)\s+/i, "")
      .replace(/^["']|["']$/g, "")
      .trim();
    if (body.clearToken || authMethod === "PUBLIC") {
      updateData.encryptedToken = null;
      updateData.tokenHint = null;
    } else if (rawPat) {
      updateData.encryptedToken = encryptSecret(rawPat);
      updateData.tokenHint = maskSecret(rawPat);
    }

    const rawWebhook = (body.webhookSecret ?? "").trim();
    if (rawWebhook) {
      updateData.encryptedWebhookKey = encryptSecret(rawWebhook);
      updateData.webhookHint = maskSecret(rawWebhook);
    }

    try {
      await db.systemUpdateConfig.update({
        where: { id: cfg.id },
        data: updateData,
      });
    } catch (updateErr) {
      const msg = updateErr instanceof Error ? updateErr.message : String(updateErr);
      if (!/Unknown argument `(autoSyncSeedData|catalogSyncMode)`/i.test(msg)) {
        throw updateErr;
      }
      const { autoSyncSeedData: rawAutoSync, catalogSyncMode: rawSyncMode, ...baseData } =
        updateData;
      await db.systemUpdateConfig.update({
        where: { id: cfg.id },
        data: baseData,
      });
      if (typeof rawAutoSync === "boolean") {
        await db.$executeRaw`UPDATE SystemUpdateConfig SET autoSyncSeedData = ${rawAutoSync ? 1 : 0} WHERE id = ${cfg.id}`.catch(
          () => {},
        );
      }
      if (typeof rawSyncMode === "string") {
        await db.$executeRaw`UPDATE SystemUpdateConfig SET catalogSyncMode = ${rawSyncMode} WHERE id = ${cfg.id}`.catch(
          () => {},
        );
      }
    }

    const status = await getSafeUpdateStatus();
    return NextResponse.json(status);
  } catch (err) {
    const info = formatRouteError(err);
    return NextResponse.json({ error: info.message }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const admin = await requireAdmin();
    if (!admin) {
      return NextResponse.json(
        { error: await apiMsg("فقط مدیر کل مجاز است", "Admin access required") },
        { status: 403 },
      );
    }

    const body = (await req.json().catch(() => ({}))) as {
      action?:
        | "check"
        | "apply"
        | "sync_content"
        | "snapshot"
        | "rollback"
        | "restore_file"
        | "delete_backup";
      logId?: string;
      filename?: string;
      mode?: string;
    };

    if (body.action === "check") {
      const res = await checkForRemoteUpdates({ trigger: "MANUAL", actorId: admin.id });
      const status = await getSafeUpdateStatus();
      return NextResponse.json({ ...res, ...status }, { status: res.ok ? 200 : 400 });
    }

    if (body.action === "apply") {
      const res = await startBackgroundUpdate({
        trigger: "MANUAL",
        actorId: admin.id,
        onFinished: () => {
          try {
            revalidatePath("/", "layout");
          } catch {
            // ignore outside request cache
          }
        },
      });
      const status = await getSafeUpdateStatus();
      return NextResponse.json({ ...res, ...status }, { status: res.ok ? 200 : 400 });
    }

    if (body.action === "sync_content") {
      const res = await runManualCatalogSync({
        actorId: admin.id,
        mode: body.mode ? normalizeCatalogSyncMode(body.mode) : undefined,
      });
      if (res.ok) {
        try {
          revalidatePath("/", "layout");
        } catch {
          // ignore outside request cache
        }
      }
      const status = await getSafeUpdateStatus();
      return NextResponse.json({ ...res, ...status }, { status: res.ok ? 200 : 400 });
    }

    if (body.action === "snapshot") {
      const startedAt = Date.now();
      const cfg = await ensureUpdateConfig();
      const backupPath = await createPreUpdateSnapshot("manual-snapshot");
      await db.systemUpdateLog.create({
        data: {
          trigger: "MANUAL",
          status: "SUCCESS",
          fromCommit: cfg.currentCommit,
          toCommit: cfg.currentCommit,
          backupPath,
          summary: "بکاپ کامل پیشگیرانه (دیتابیس و فایل‌ها) ذخیره شد",
          durationMs: Date.now() - startedAt,
          actorId: admin.id,
        },
      });
      const status = await getSafeUpdateStatus();
      return NextResponse.json({ ok: true, ...status });
    }

    if (body.action === "rollback" && body.logId) {
      const res = await rollbackDatabaseFromLog(body.logId, admin.id);
      if (res.ok) {
        try {
          revalidatePath("/", "layout");
        } catch {
          // ignore
        }
      }
      const status = await getSafeUpdateStatus();
      return NextResponse.json({ ...res, ...status }, { status: res.ok ? 200 : 400 });
    }

    if (body.action === "restore_file" && body.filename) {
      const res = await restoreBackupByFilename(body.filename, admin.id);
      if (res.ok) {
        try {
          revalidatePath("/", "layout");
        } catch {
          // ignore
        }
      }
      const status = await getSafeUpdateStatus();
      return NextResponse.json({ ...res, ...status }, { status: res.ok ? 200 : 400 });
    }

    if (body.action === "delete_backup" && body.filename) {
      const res = await deleteBackupByFilename(body.filename);
      const status = await getSafeUpdateStatus();
      return NextResponse.json({ ...res, ...status }, { status: res.ok ? 200 : 400 });
    }

    return NextResponse.json({ error: "Unsupported action" }, { status: 400 });
  } catch (err) {
    const info = formatRouteError(err);
    return NextResponse.json({ error: info.message }, { status: 500 });
  }
}
