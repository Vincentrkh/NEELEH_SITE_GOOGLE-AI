export type DistSlot = ".next" | ".next-blue";

export type ReloadStrategy =
  | "supervisor"
  | "pm2"
  | "custom"
  | "handoff"
  | "restart-required";

export type ProductionPlanInput = {
  supervisorActive: boolean;
  pm2Name: string | null;
  customRestartCmd?: string | null;
  isCloudRun: boolean;
  isSystemd?: boolean;
  hasHandoffScripts: boolean;
  activeDist: DistSlot;
};

export type ProductionPlan = {
  buildDistDir: DistSlot;
  reloadStrategy: ReloadStrategy;
};

/**
 * Computes the safe build slot and zero-downtime reload mechanism.
 *
 * Critical invariants:
 * 1. When `scripts/prod-server.mjs` (`supervisorActive`) is managing traffic, it MUST
 *    take precedence over PM2/systemd detection, otherwise `buildDistDir` builds into
 *    the inactive `.next-blue` slot while PM2/systemd restarts `.next`.
 * 2. When running directly under `systemd` (`isSystemd`) without `prod-server.mjs`,
 *    NEVER spawn `handoff-restart.mjs`: killing PID inside a systemd cgroup triggers
 *    cgroup cleanup/restart loops on `.next`, so we must build into `.next` cleanly.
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
