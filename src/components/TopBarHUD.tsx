import React from "react";
import {
  Music,
  RotateCcw,
  Sparkles,
  Volume2,
  VolumeX,
} from "lucide-react";
import { BAKERY_COPY, SCENE_STEP_LABELS } from "../data/bakeryData";
import type { BakerySceneId } from "../types/bakery";

interface TopBarHUDProps {
  scene: BakerySceneId;
  addedCount: number;
  musicEnabled: boolean;
  soundEnabled: boolean;
  reducedMotion: boolean;
  onToggleMusic: () => void;
  onToggleSound: () => void;
  onToggleReducedMotion: () => void;
  onReplay: () => void;
}

export const TopBarHUD: React.FC<TopBarHUDProps> = ({
  scene,
  addedCount,
  musicEnabled,
  soundEnabled,
  reducedMotion,
  onToggleMusic,
  onToggleSound,
  onToggleReducedMotion,
  onReplay,
}) => {
  const stepIndex = SCENE_STEP_LABELS.findIndex((s) => s.id === scene);

  return (
    <header className="pointer-events-none fixed top-0 left-0 right-0 z-30 px-3 pt-[max(0.75rem,env(safe-area-inset-top))] sm:px-6 sm:pt-5">
      <div className="mx-auto flex max-w-5xl items-center justify-between gap-2">
        {/* Left: Day 15 Badge + Dynamic Progress Pill */}
        <div className="pointer-events-auto bakery-glass flex min-h-11 items-center gap-2.5 rounded-full px-3.5 py-1.5">
          <span className="h-2 w-2 shrink-0 rounded-full bg-[#f5b763]" />
          <span className="font-ui text-[11px] font-semibold tracking-[0.14em] text-[#ffdca2] uppercase sm:text-xs">
            <span className="sm:hidden">DAY 15</span>
            <span className="hidden sm:inline">DAY 15 • MIDNIGHT BAKERY</span>
          </span>
          {scene === "ingredients" ? (
            <span className="rounded-full bg-[#f5b763]/20 px-2 py-0.5 font-ui text-[11px] font-semibold text-[#ffe6be]">
              {addedCount} / 5 {BAKERY_COPY.ingredients.progressSuffix}
            </span>
          ) : (
            <span className="hidden rounded-full bg-white/10 px-2 py-0.5 font-ui text-[11px] font-medium text-[#fff5e6]/80 sm:inline">
              {SCENE_STEP_LABELS[stepIndex]?.label ?? "Bakery"}
            </span>
          )}
        </div>

        {/* Right: Accessible 44-48px Audio, Reduced Motion & Replay Controls */}
        <div className="pointer-events-auto flex items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleMusic}
            aria-label={musicEnabled ? "Turn music off" : "Turn music on"}
            aria-pressed={musicEnabled}
            title={musicEnabled ? "Music: ON" : "Music: OFF"}
            className={`bakery-glass flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium transition active:scale-95 ${
              musicEnabled ? "text-[#ffd89b]" : "text-[#fff5e6]/45"
            }`}
          >
            <Music className="h-4 w-4 shrink-0" />
            <span className="hidden md:inline">
              {musicEnabled ? "Music" : "Muted"}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleSound}
            aria-label={soundEnabled ? "Turn sound effects off" : "Turn sound effects on"}
            aria-pressed={soundEnabled}
            title={soundEnabled ? "Sound: ON" : "Sound: OFF"}
            className={`bakery-glass flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium transition active:scale-95 ${
              soundEnabled ? "text-[#ffd89b]" : "text-[#fff5e6]/45"
            }`}
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4 shrink-0" />
            ) : (
              <VolumeX className="h-4 w-4 shrink-0" />
            )}
            <span className="hidden md:inline">
              {soundEnabled ? "SFX" : "Off"}
            </span>
          </button>

          <button
            type="button"
            onClick={onToggleReducedMotion}
            aria-label={
              reducedMotion ? "Disable reduced motion" : "Enable reduced motion"
            }
            aria-pressed={reducedMotion}
            title={reducedMotion ? "Reduced Motion: ON" : "Reduced Motion: OFF"}
            className={`bakery-glass flex h-11 min-w-11 items-center justify-center gap-1.5 rounded-full px-3 text-xs font-medium transition active:scale-95 ${
              reducedMotion
                ? "border-[#f28ba8]/60 text-[#f28ba8]"
                : "text-[#fff5e6]/75"
            }`}
          >
            <Sparkles className="h-4 w-4 shrink-0" />
            <span className="hidden lg:inline">
              {reducedMotion ? "Calm" : "Motion"}
            </span>
          </button>

          {scene !== "entrance" && (
            <button
              type="button"
              onClick={onReplay}
              aria-label="Restart bakery story"
              title="Restart story"
              className="bakery-glass flex h-11 min-w-11 items-center justify-center rounded-full px-3 text-[#fff5e6]/80 transition hover:text-[#ffd89b] active:scale-95"
            >
              <RotateCcw className="h-4 w-4 shrink-0" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
};
