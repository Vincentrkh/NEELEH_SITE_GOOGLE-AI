export type DistSlot = ".next" | ".next-blue";

export type ReloadStrategy =
  | "supervisor"
  | "pm2"
  | "custom"
  | "handoff"
  | "systemd"
  | "restart-required";

export type ProductionPlanInput = {
  supervisorActive: boolean;
  pm2Name: string | null;
  customRestartCmd?: string | null;
  isCloudRun: boolean;
  isSystemd?: boolean;
  systemdAutoReloadSupported?: boolean;
  hasHandoffScripts: boolean;
  activeDist: DistSlot;
};

export type ProductionPlan = {
  buildDistDir: DistSlot;
  reloadStrategy: ReloadStrategy;
};

export type SystemdReloadAction =
  | {
      supported: true;
      mode: "systemctl";
      unitName: string;
      useSudo: boolean;
      isUserUnit: boolean;
    }
  | {
      supported: true;
      mode: "exit";
      unitName: string | null;
      exitCode: 0 | 1;
    }
  | {
      supported: false;
      unitName: string | null;
      reason: string;
    };

/**
 * Extracts and validates the current `.service` unit name from `/proc/self/cgroup`.
 */
export function parseSystemdUnitFromCgroup(
  cgroupContent: string,
): { unitName: string; isUserUnit: boolean } | null {
  if (!cgroupContent) return null;
  for (const line of cgroupContent.split(/\r?\n/)) {
    const colonIdx = line.lastIndexOf(":");
    const cgroupPath = (colonIdx >= 0 ? line.slice(colonIdx + 1) : line).trim();
    if (!cgroupPath) continue;
    const parts = cgroupPath.split("/").filter(Boolean);
    const tail = parts[parts.length - 1];
    if (!tail || !/^[a-zA-Z0-9_.@-]+\.service$/.test(tail)) continue;
    if (/^user@\d+\.service$/.test(tail)) continue;
    return {
      unitName: tail,
      isUserUnit: cgroupPath.includes("/user@"),
    };
  }
  return null;
}

/**
 * Picks the safest automatic reload action for a process managed directly by systemd.
 */
export function resolveSystemdReloadAction(input: {
  unitName: string | null;
  isUserUnit: boolean;
  isRoot: boolean;
  hasPasswordlessSudo: boolean;
  restartPolicy: string;
}): SystemdReloadAction {
  const policy = input.restartPolicy.trim().toLowerCase();
  if (input.unitName && (input.isRoot || input.isUserUnit || input.hasPasswordlessSudo)) {
    return {
      supported: true,
      mode: "systemctl",
      unitName: input.unitName,
      useSudo: !input.isRoot && !input.isUserUnit && input.hasPasswordlessSudo,
      isUserUnit: input.isUserUnit,
    };
  }
  if (input.unitName && policy === "no") {
    return {
      supported: false,
      unitName: input.unitName,
      reason: "systemd Restart=no without systemctl privileges",
    };
  }
  return {
    supported: true,
    mode: "exit",
    unitName: input.unitName,
    exitCode: policy === "always" ? 0 : 1,
  };
}

/**
 * Computes the safe build slot and zero-downtime reload mechanism.
 *
 * Critical invariants:
 * 1. When `scripts/prod-server.mjs` (`supervisorActive`) is managing traffic, it MUST
 *    take precedence over PM2/systemd detection, otherwise `buildDistDir` builds into
 *    the inactive `.next-blue` slot while PM2/systemd restarts `.next`.
 * 2. When running directly under `systemd` (`isSystemd`) without `prod-server.mjs`,
 *    NEVER spawn `handoff-restart.mjs`: killing PID inside a systemd cgroup triggers
 *    cgroup cleanup/restart conflicts; instead build cleanly into `.next` and trigger
 *    an automatic systemd service reload (`systemctl restart` or graceful exit).
 */
export function resolveProductionBuildAndReloadPlan(
  input: ProductionPlanInput,
): ProductionPlan {
  const customCmd = input.customRestartCmd?.trim() || "";
  const hasPm2 = Boolean(input.pm2Name && input.pm2Name.trim().length > 0);
  const canHandoff =
    !input.supervisorActive &&
    !hasPm2 &&
    !customCmd &&
    !input.isCloudRun &&
    !input.isSystemd &&
    input.hasHandoffScripts;

  const altDist: DistSlot = input.activeDist === ".next" ? ".next-blue" : ".next";

  if (input.supervisorActive) {
    return {
      buildDistDir: altDist,
      reloadStrategy: "supervisor",
    };
  }

  if (hasPm2) {
    return {
      buildDistDir: ".next",
      reloadStrategy: "pm2",
    };
  }

  if (customCmd) {
    return {
      buildDistDir: ".next",
      reloadStrategy: "custom",
    };
  }

  if (canHandoff) {
    return {
      buildDistDir: altDist,
      reloadStrategy: "handoff",
    };
  }

  if (input.isSystemd && !input.isCloudRun && input.systemdAutoReloadSupported !== false) {
    return {
      buildDistDir: ".next",
      reloadStrategy: "systemd",
    };
  }

  return {
    buildDistDir: ".next",
    reloadStrategy: "restart-required",
  };
}

/**
 * Identifies content-hashed Next.js static assets (CSS, JS chunks, fonts)
 * safe to preserve additively across build rollovers so stale HTML / reverse-proxy
 * caches / Nginx static aliases never hit HTTP 404 on stylesheets.
 */
export function isPreservableHashedAsset(relPath: string): boolean {
  const norm = relPath.replace(/\\/g, "/").replace(/^\/+/, "");
  if (!norm) return false;
  if (norm.startsWith("chunks/") || norm.startsWith("css/") || norm.startsWith("media/")) {
    return /\.(css|js|mjs|woff2?|ttf|otf|svg|png|jpg|jpeg|webp|avif)$/i.test(norm);
  }
  return false;
}

/**
 * Formats filesystem permission errors (`EACCES`, `EPERM`, `EROFS`) into an
 * actionable single-line Persian remediation including the exact `chown` command.
 */
export function formatUpdaterPermissionError(
  rawMessage: string,
  root: string,
  username: string,
): string | null {
  if (!/EACCES|EPERM|EROFS|permission denied/i.test(rawMessage)) {
    return null;
  }
  const safeUser = /^[a-zA-Z0-9_.-]+$/.test(username) ? username : "node";
  const pathMatch =
    rawMessage.match(/open ['"]([^'"]+)['"]/i) || rawMessage.match(/['"]([^'"]+)['"]/);
  const badPath = pathMatch?.[1] || root;
  return `عدم دسترسی نوشتن کاربر سرویس «${safeUser}» روی «${badPath}». برای رفع دائمی روی سرور اجرا کنید: sudo chown -R ${safeUser}:${safeUser} ${root}`;
}

/**
 * Detects npm peer-dependency resolution errors (`ERESOLVE`) across error message or stderr.
 */
export function isNpmEresolveError(errOrText: unknown): boolean {
  if (!errOrText) return false;
  const parts: string[] = [];
  if (typeof errOrText === "string") {
    parts.push(errOrText);
  } else if (typeof errOrText === "object") {
    const rec = errOrText as { message?: unknown; stderr?: unknown; stdout?: unknown };
    if (typeof rec.message === "string") parts.push(rec.message);
    if (typeof rec.stderr === "string") parts.push(rec.stderr);
    if (typeof rec.stdout === "string") parts.push(rec.stdout);
  }
  const combined = parts.join("\n");
  return /\bERESOLVE\b|could not resolve|Conflicting peer dependency/i.test(combined);
}

/**
 * Builds deterministic npm install arguments, supporting `--legacy-peer-deps` fallback
 * when upstream package manifests mix Bun-resolved peer dependency versions.
 */
export function buildNpmInstallArgs(hasPkgLock: boolean, legacyPeerDeps = false): string[] {
  const base = hasPkgLock && !legacyPeerDeps
    ? ["ci", "--include=dev", "--no-audit", "--no-fund"]
    : ["install", "--include=dev", "--no-audit", "--no-fund"];
  if (legacyPeerDeps) {
    base.push("--legacy-peer-deps");
  }
  return base;
}
