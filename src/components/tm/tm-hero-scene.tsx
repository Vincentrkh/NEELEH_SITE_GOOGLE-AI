"use client";

import * as React from "react";
import dynamic from "next/dynamic";
import type {
  ParticleSphereHandle,
  SphereSettings,
} from "@/components/tm/particle-sphere-canvas";

const ParticleSphereCanvas = dynamic(
  () => import("@/components/tm/particle-sphere-canvas").then((m) => m.ParticleSphereCanvas),
  { ssr: false },
);

type TmHeroSceneProps = {
  sphereRef: React.RefObject<ParticleSphereHandle | null>;
  persistentStage?: boolean;
  onScenesCountChange?: (count: number) => void;
  onActiveSceneChange?: (index: number, label: string) => void;
  onBaseSettingsChange?: (settings: SphereSettings) => void;
  className?: string;
};

export function TmHeroScene({
  sphereRef,
  persistentStage = false,
  onScenesCountChange,
  onActiveSceneChange,
  onBaseSettingsChange,
  className = "",
}: TmHeroSceneProps) {
  return (
    <div
      className={
        persistentStage
          ? `tm-hero-scene tm-hero-scene--persistent ${className}`
          : `tm-hero-scene ${className}`
      }
      data-sphere-stage="true"
    >
      <ParticleSphereCanvas
        ref={sphereRef}
        fetchConfig
        interactiveScrollScenes={false}
        scrollDrivenScenes
        heroZoomLayer={!persistentStage}
        globalClickShockwave={persistentStage}
        onScenesCountChange={onScenesCountChange}
        onActiveSceneChange={onActiveSceneChange}
        onBaseSettingsChange={onBaseSettingsChange}
        className="h-full w-full"
      />
    </div>
  );
}
