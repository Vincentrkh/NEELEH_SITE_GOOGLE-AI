import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  buildNpmInstallArgs,
  formatUpdaterPermissionError,
  isNpmEresolveError,
  isPreservableHashedAsset,
  parseSystemdUnitFromCgroup,
  resolveProductionBuildAndReloadPlan,
  resolveSystemdReloadAction,
} from "./updater-runtime-plan";

describe("resolveProductionBuildAndReloadPlan", () => {
  it("prioritizes supervisor over PM2 so prod-server running under PM2 swaps slots cleanly", () => {
    const plan = resolveProductionBuildAndReloadPlan({
      supervisorActive: true,
      pm2Name: "neeleh",
      customRestartCmd: null,
      isCloudRun: false,
      hasHandoffScripts: true,
      activeDist: ".next",
    });

    assert.equal(plan.reloadStrategy, "supervisor");
    assert.equal(plan.buildDistDir, ".next-blue");
  });

  it("toggles back from .next-blue to .next when supervisor is active", () => {
    const plan = resolveProductionBuildAndReloadPlan({
      supervisorActive: true,
      pm2Name: null,
      customRestartCmd: null,
      isCloudRun: false,
      hasHandoffScripts: true,
      activeDist: ".next-blue",
    });

    assert.equal(plan.reloadStrategy, "supervisor");
    assert.equal(plan.buildDistDir, ".next");
  });

  it("uses .next and pm2 reload when PM2 runs without prod-server supervisor", () => {
    const plan = resolveProductionBuildAndReloadPlan({
      supervisorActive: false,
      pm2Name: "neeleh",
      customRestartCmd: null,
      isCloudRun: false,
      hasHandoffScripts: true,
      activeDist: ".next",
    });

    assert.equal(plan.reloadStrategy, "pm2");
    assert.equal(plan.buildDistDir, ".next");
  });

  it("uses handoff to prod-server when neither supervisor, PM2, custom cmd, nor Cloud Run is active", () => {
    const plan = resolveProductionBuildAndReloadPlan({
      supervisorActive: false,
      pm2Name: null,
      customRestartCmd: "",
      isCloudRun: false,
      hasHandoffScripts: true,
      activeDist: ".next",
    });

    assert.equal(plan.reloadStrategy, "handoff");
    assert.equal(plan.buildDistDir, ".next-blue");
  });

  it("falls back to restart-required on Cloud Run", () => {
    const plan = resolveProductionBuildAndReloadPlan({
      supervisorActive: false,
      pm2Name: null,
      customRestartCmd: null,
      isCloudRun: true,
      hasHandoffScripts: true,
      activeDist: ".next",
    });

    assert.equal(plan.reloadStrategy, "restart-required");
    assert.equal(plan.buildDistDir, ".next");
  });

  it("uses .next and systemd auto-reload when running directly under systemd without supervisor", () => {
    const plan = resolveProductionBuildAndReloadPlan({
      supervisorActive: false,
      pm2Name: null,
      customRestartCmd: null,
      isCloudRun: false,
      isSystemd: true,
      hasHandoffScripts: true,
      activeDist: ".next",
    });

    assert.equal(plan.reloadStrategy, "systemd");
    assert.equal(plan.buildDistDir, ".next");
  });

  it("falls back to restart-required under systemd only when auto-reload is explicitly unsupported", () => {
    const plan = resolveProductionBuildAndReloadPlan({
      supervisorActive: false,
      pm2Name: null,
      customRestartCmd: null,
      isCloudRun: false,
      isSystemd: true,
      systemdAutoReloadSupported: false,
      hasHandoffScripts: true,
      activeDist: ".next",
    });

    assert.equal(plan.reloadStrategy, "restart-required");
    assert.equal(plan.buildDistDir, ".next");
  });
});

describe("parseSystemdUnitFromCgroup", () => {
  it("parses system slice .service unit names", () => {
    const parsed = parseSystemdUnitFromCgroup("0::/system.slice/neeleh.service\n");
    assert.deepEqual(parsed, { unitName: "neeleh.service", isUserUnit: false });
  });

  it("parses user slice .service unit names and ignores bare user@NNN manager units", () => {
    const appUserUnit = parseSystemdUnitFromCgroup(
      "0::/user.slice/user-1000.slice/user@1000.service/app.slice/neeleh-web.service\n",
    );
    assert.deepEqual(appUserUnit, { unitName: "neeleh-web.service", isUserUnit: true });

    const loginOnly = parseSystemdUnitFromCgroup(
      "0::/user.slice/user-1000.slice/user@1000.service\n",
    );
    assert.equal(loginOnly, null);
  });
});

describe("resolveSystemdReloadAction", () => {
  it("prefers systemctl restart when running as root, user unit, or passwordless sudo", () => {
    assert.deepEqual(
      resolveSystemdReloadAction({
        unitName: "neeleh.service",
        isUserUnit: false,
        isRoot: true,
        hasPasswordlessSudo: false,
        restartPolicy: "no",
      }),
      {
        supported: true,
        mode: "systemctl",
        unitName: "neeleh.service",
        useSudo: false,
        isUserUnit: false,
      },
    );

    assert.deepEqual(
      resolveSystemdReloadAction({
        unitName: "neeleh.service",
        isUserUnit: false,
        isRoot: false,
        hasPasswordlessSudo: true,
        restartPolicy: "always",
      }),
      {
        supported: true,
        mode: "systemctl",
        unitName: "neeleh.service",
        useSudo: true,
        isUserUnit: false,
      },
    );
  });

  it("uses clean process exit when Restart=always or Restart=on-failure without sudo", () => {
    assert.deepEqual(
      resolveSystemdReloadAction({
        unitName: "neeleh.service",
        isUserUnit: false,
        isRoot: false,
        hasPasswordlessSudo: false,
        restartPolicy: "always",
      }),
      {
        supported: true,
        mode: "exit",
        unitName: "neeleh.service",
        exitCode: 0,
      },
    );

    assert.deepEqual(
      resolveSystemdReloadAction({
        unitName: "neeleh.service",
        isUserUnit: false,
        isRoot: false,
        hasPasswordlessSudo: false,
        restartPolicy: "on-failure",
      }),
      {
        supported: true,
        mode: "exit",
        unitName: "neeleh.service",
        exitCode: 1,
      },
    );
  });

  it("refuses self-exit when unit explicitly has Restart=no and no systemctl privilege", () => {
    const res = resolveSystemdReloadAction({
      unitName: "neeleh.service",
      isUserUnit: false,
      isRoot: false,
      hasPasswordlessSudo: false,
      restartPolicy: "no",
    });
    assert.equal(res.supported, false);
  });
});

describe("isPreservableHashedAsset", () => {
  it("preserves hashed CSS, JS chunks, and webfont files", () => {
    assert.equal(isPreservableHashedAsset("chunks/0-2c_t_d7976i.css"), true);
    assert.equal(isPreservableHashedAsset("css/app-1234abcd.css"), true);
    assert.equal(isPreservableHashedAsset("chunks/2dx5jfp9onfch.js"), true);
    assert.equal(isPreservableHashedAsset("media/edb99fec956915f8.woff2"), true);
  });

  it("ignores build-id manifest directories or non-asset files", () => {
    assert.equal(isPreservableHashedAsset("BUILD_ID/_buildManifest.js"), false);
    assert.equal(isPreservableHashedAsset("chunks/app.js.map"), false);
    assert.equal(isPreservableHashedAsset(""), false);
  });
});

describe("formatUpdaterPermissionError", () => {
  it("formats EACCES error with exact user and chown command", () => {
    const formatted = formatUpdaterPermissionError(
      "EACCES: permission denied, open '/var/www/neeleh/next-env.d.ts'",
      "/var/www/neeleh",
      "www-data",
    );
    assert.ok(formatted);
    assert.ok(formatted.includes("www-data"));
    assert.ok(formatted.includes("/var/www/neeleh/next-env.d.ts"));
    assert.ok(formatted.includes("sudo chown -R www-data:www-data /var/www/neeleh"));
  });

  it("returns null for non-permission errors", () => {
    assert.equal(
      formatUpdaterPermissionError("GitHub 401 unauthorized", "/var/www/neeleh", "www-data"),
      null,
    );
  });
});

describe("isNpmEresolveError & buildNpmInstallArgs", () => {
  it("detects ERESOLVE from error objects and stderr", () => {
    assert.equal(
      isNpmEresolveError({
        message: "Command failed: npm install --include=dev",
        stderr: "npm error code ERESOLVE\nnpm error While resolving: next-auth@4.24.15",
      }),
      true,
    );
    assert.equal(isNpmEresolveError(new Error("EACCES: permission denied")), false);
  });

  it("switches to npm install --legacy-peer-deps on fallback even if package-lock exists", () => {
    assert.deepEqual(buildNpmInstallArgs(true, false), [
      "ci",
      "--include=dev",
      "--no-audit",
      "--no-fund",
    ]);
    assert.deepEqual(buildNpmInstallArgs(false, true), [
      "install",
      "--include=dev",
      "--no-audit",
      "--no-fund",
      "--legacy-peer-deps",
    ]);
    assert.deepEqual(buildNpmInstallArgs(true, true), [
      "install",
      "--include=dev",
      "--no-audit",
      "--no-fund",
      "--legacy-peer-deps",
    ]);
  });
});
