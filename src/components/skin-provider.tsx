"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { SKIN_COOKIE, type Skin } from "@/lib/skin-shared";

type SkinContextValue = {
  skin: Skin;
  setSkin: (next: Skin) => void;
};

const SkinContext = createContext<SkinContextValue | null>(null);

export function SkinProvider({
  skin: initialSkin,
  children,
}: {
  skin: Skin;
  children: ReactNode;
}) {
  const [skin, setSkinState] = useState<Skin>(initialSkin);

  useEffect(() => {
    setSkinState(initialSkin);
  }, [initialSkin]);

  useEffect(() => {
    document.documentElement.dataset.skin = skin;
  }, [skin]);

  const setSkin = useCallback(
    (next: Skin) => {
      if (typeof window === "undefined") return;

      const currentPath = window.location.pathname.replace(/\/+$/, "") || "/";
      const onHome = currentPath === "/";

      setSkinState(next);
      document.documentElement.dataset.skin = next;

      const isHttps = window.location.protocol === "https:";
      const attrs = isHttps
        ? "path=/; max-age=31536000; SameSite=None; Secure"
        : "path=/; max-age=31536000; SameSite=Lax";
      document.cookie = `${SKIN_COOKIE}=${next}; ${attrs}`;

      try {
        window.sessionStorage.setItem("neeleh_seen_preloader", "1");
      } catch {
        /* ignore storage restrictions */
      }

      if (next === skin && onHome) {
        return;
      }

      // Immediate full navigation sends the updated skin cookie straight to "/"
      // without stale Next.js router cache, refresh delay, or exit animations.
      window.location.assign("/");
    },
    [skin]
  );

  const value = useMemo(() => ({ skin, setSkin }), [skin, setSkin]);

  return <SkinContext.Provider value={value}>{children}</SkinContext.Provider>;
}

export function useSkin(): SkinContextValue {
  const ctx = useContext(SkinContext);
  if (!ctx) {
    throw new Error("useSkin must be used inside <SkinProvider>");
  }
  return ctx;
}
