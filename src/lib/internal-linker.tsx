import Link from "next/link";
import type { ReactNode } from "react";
import { ARCHITECTURE_GLOSSARY, type GlossaryTerm } from "@/lib/glossary";

export type GlossaryLinkerContext = {
  usedSlugs: Set<string>;
  maxLinks: number;
  excludeSlug?: string;
};

export function createGlossaryLinkerContext(options?: {
  maxLinks?: number;
  excludeSlug?: string;
}): GlossaryLinkerContext {
  return {
    usedSlugs: new Set<string>(),
    maxLinks: options?.maxLinks ?? 7,
    excludeSlug: options?.excludeSlug,
  };
}

type PatternEntry = {
  pattern: string;
  term: GlossaryTerm;
};

function buildPatternIndex(lang: "fa" | "en"): {
  regex: RegExp | null;
  lookup: Map<string, GlossaryTerm>;
} {
  const entries: PatternEntry[] = [];
  for (const term of ARCHITECTURE_GLOSSARY) {
    const rawList = lang === "fa" ? [...term.patternsFa, ...term.patternsEn] : term.patternsEn;
    for (const p of rawList) {
      const clean = p.trim();
      if (clean.length >= 2) {
        entries.push({ pattern: clean, term });
      }
    }
  }

  // Sort longest first so multi-word technical terms match before shorter sub-terms
  entries.sort((a, b) => b.pattern.length - a.pattern.length);

  const lookup = new Map<string, GlossaryTerm>();
  const escaped: string[] = [];

  for (const entry of entries) {
    const key = entry.pattern.toLowerCase();
    if (!lookup.has(key)) {
      lookup.set(key, entry.term);
      escaped.push(entry.pattern.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
    }
  }

  if (escaped.length === 0) {
    return { regex: null, lookup };
  }

  return {
    regex: new RegExp(`(${escaped.join("|")})`, "gi"),
    lookup,
  };
}

const FA_INDEX = buildPatternIndex("fa");
const EN_INDEX = buildPatternIndex("en");

function isWordBoundaryChar(ch: string | undefined): boolean {
  if (!ch) return true;
  // Boundary if not Unicode letter or digit
  return !/[\p{L}\p{N}]/u.test(ch);
}

/**
 * Splits plain text into text segments and contextual internal links to `/glossary/[slug]`,
 * linking only the FIRST occurrence of each matched architectural term per page render.
 */
export function linkGlossaryTermsInText(
  text: string,
  lang: "fa" | "en",
  ctx: GlossaryLinkerContext,
): ReactNode[] {
  if (!text || ctx.usedSlugs.size >= ctx.maxLinks) {
    return [text];
  }

  const index = lang === "fa" ? FA_INDEX : EN_INDEX;
  if (!index.regex) return [text];

  const nodes: ReactNode[] = [];
  index.regex.lastIndex = 0;

  let lastPos = 0;
  let match: RegExpExecArray | null;
  let linkKey = 0;

  while ((match = index.regex.exec(text)) !== null) {
    if (ctx.usedSlugs.size >= ctx.maxLinks) break;

    const matchedText = match[0];
    const start = match.index;
    const end = start + matchedText.length;

    const prevChar = start > 0 ? text[start - 1] : undefined;
    const nextChar = end < text.length ? text[end] : undefined;

    if (!isWordBoundaryChar(prevChar) || !isWordBoundaryChar(nextChar)) {
      continue;
    }

    const term = index.lookup.get(matchedText.toLowerCase());
    if (!term) continue;
    if (ctx.excludeSlug && term.slug === ctx.excludeSlug) continue;
    if (ctx.usedSlugs.has(term.slug)) continue;

    ctx.usedSlugs.add(term.slug);

    if (start > lastPos) {
      nodes.push(text.slice(lastPos, start));
    }

    const titleHint =
      lang === "fa"
        ? `مشاهده تعریف و استاندارد «${term.termFa}» در واژه‌نامه معماری`
        : `Read "${term.termEn}" in the Architecture Glossary`;

    nodes.push(
      <Link
        key={`gl-${term.slug}-${linkKey++}`}
        href={`/glossary/${term.slug}`}
        title={titleHint}
        className="underline decoration-dotted decoration-foreground/40 underline-offset-4 hover:decoration-foreground hover:text-foreground transition-colors"
      >
        {matchedText}
      </Link>,
    );

    lastPos = end;
  }

  if (lastPos === 0) {
    return [text];
  }

  if (lastPos < text.length) {
    nodes.push(text.slice(lastPos));
  }

  return nodes;
}
