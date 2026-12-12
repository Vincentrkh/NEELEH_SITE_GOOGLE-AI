"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  useCallback,
  type ReactNode,
} from "react";
import { usePathname, useRouter } from "next/navigation";
import { useTheme } from "@/components/theme-provider";
import {
  DEFAULT_PIGMENT_ID,
  STUDIO_PIGMENTS,
  STUDIO_PIGMENT_STORAGE_KEY,
  isRouteAllowedInDivision,
  type StudioPigment,
} from "@/lib/dashboard-nav";
import {
  ADMIN_DIVISION_COOKIE,
  type AdminDivision,
} from "@/lib/admin-division-shared";
import type { WheelRingMode, WheelSectorKey } from "@/components/radial-studio-wheel";

type StudioContextValue = {
  division: AdminDivision;
  setDivision: (next: AdminDivision) => void;
  pigment: StudioPigment;
  setPigment: (p: StudioPigment) => void;
  wheelOpen: boolean;
  wheelSector: WheelSectorKey | undefined;
  wheelRingMode: WheelRingMode;
  openWheel: (opts?: { sector?: WheelSectorKey; ringMode?: WheelRingMode }) => void;
  closeWheel: () => void;
};

const StudioContext = createContext<StudioContextValue | null>(null);

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length !== 6) return `rgba(184, 83, 40, ${alpha})`;
  const r = parseInt(clean.slice(0, 2), 16);
  const g = parseInt(clean.slice(2, 4), 16);
  const b = parseInt(clean.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

export function StudioPigmentProvider({
  initialDivision = "academy",
  children,
}: {
  initialDivision?: AdminDivision;
  children: ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const { resolvedTheme } = useTheme();
  const [division, setDivisionState] = useState<AdminDivision>(initialDivision);
  const [pigmentId, setPigmentId] = useState<string>(DEFAULT_PIGMENT_ID);
  const [wheelOpen, setWheelOpen] = useState(false);
  const [wheelSector, setWheelSector] = useState<WheelSectorKey | undefined>(undefined);
  const [wheelRingMode, setWheelRingMode] = useState<WheelRingMode>("tools");

  useEffect(() => {
    setDivisionState(initialDivision);
  }, [initialDivision]);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STUDIO_PIGMENT_STORAGE_KEY);
      if (saved && STUDIO_PIGMENTS.some((p) => p.id === saved)) {
        setPigmentId(saved);
      }
    } catch {
      // ignore storage errors
    }
  }, []);

  const pigment =
    STUDIO_PIGMENTS.find((p) => p.id === pigmentId) ?? STUDIO_PIGMENTS[0];

  useEffect(() => {
    const isDark =
      typeof document !== "undefined"
        ? document.documentElement.classList.contains("dark") || resolvedTheme === "dark"
        : resolvedTheme === "dark";
    const activeHex = isDark ? pigment.darkHex : pigment.hex;
    const root = document.documentElement;
    root.style.setProperty("--studio-accent", activeHex);
    root.style.setProperty("--studio-accent-soft", hexToRgba(activeHex, isDark ? 0.16 : 0.1));
    root.style.setProperty("--studio-accent-ring", hexToRgba(activeHex, isDark ? 0.38 : 0.28));
  }, [pigment, resolvedTheme]);

  // Global keyboard shortcut Alt+M to open/close radial wheel
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.altKey && (e.key.toLowerCase() === "m" || e.code === "KeyM")) {
        e.preventDefault();
        setWheelRingMode("tools");
        setWheelOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const setDivision = useCallback(
    (next: AdminDivision) => {
      setDivisionState(next);
      if (typeof document !== "undefined") {
        const isHttps = window.location.protocol === "https:";
        const attrs = isHttps
          ? "path=/; max-age=31536000; SameSite=None; Secure"
          : "path=/; max-age=31536000; SameSite=Lax";
        document.cookie = `${ADMIN_DIVISION_COOKIE}=${next}; ${attrs}`;
      }
      if (!isRouteAllowedInDivision(pathname, next)) {
        router.push("/dashboard");
      }
      router.refresh();
    },
    [pathname, router],
  );

  const setPigment = useCallback((p: StudioPigment) => {
    setPigmentId(p.id);
    try {
      window.localStorage.setItem(STUDIO_PIGMENT_STORAGE_KEY, p.id);
    } catch {
      // ignore storage errors
    }
  }, []);

  const openWheel = useCallback(
    (opts?: { sector?: WheelSectorKey; ringMode?: WheelRingMode }) => {
      setWheelSector(opts?.sector);
      setWheelRingMode(opts?.ringMode ?? "tools");
      setWheelOpen(true);
    },
    []
  );

  const closeWheel = useCallback(() => {
    setWheelOpen(false);
  }, []);

  return (
    <StudioContext.Provider
      value={{
        division,
        setDivision,
        pigment,
        setPigment,
        wheelOpen,
        wheelSector,
        wheelRingMode,
        openWheel,
        closeWheel,
      }}
    >
      {children}
    </StudioContext.Provider>
  );
}

export function useStudioWorkspace() {
  const ctx = useContext(StudioContext);
  if (!ctx) {
    return {
      division: "academy" as AdminDivision,
      setDivision: () => {},
      pigment: STUDIO_PIGMENTS[0],
      setPigment: () => {},
      wheelOpen: false,
      wheelSector: undefined,
      wheelRingMode: "tools" as WheelRingMode,
      openWheel: () => {},
      closeWheel: () => {},
    };
  }
  return ctx;
}
