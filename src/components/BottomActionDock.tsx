import React from "react";
import { AnimatePresence, motion } from "motion/react";
import {
  Check,
  Flame,
  Hand,
  Heart,
  Sparkles,
  Utensils,
} from "lucide-react";
import { BAKERY_COPY, INGREDIENTS } from "../data/bakeryData";
import type {
  BakerySceneId,
  IngredientId,
  OvenPhase,
} from "../types/bakery";

interface BottomActionDockProps {
  scene: BakerySceneId;
  addedIngredients: IngredientId[];
  selectedIngredient: IngredientId | null;
  lastAddedMessage: { trait: string; message: string } | null;
  mixTaps: number;
  ovenPhase: OvenPhase;
  surpriseRevealed: boolean;
  reducedMotion: boolean;
  onEnterBakery: () => void;
  onProceedToIngredients: () => void;
  onSelectIngredient: (id: IngredientId) => void;
  onConfirmAddSelected: () => void;
  onStartMixing: () => void;
  onStirSpoon: () => void;
  onStartOven: () => void;
  onTapOven: () => void;
  onGoToReveal: () => void;
  onRevealSurprise: () => void;
  onReplay: () => void;
}

export const BottomActionDock: React.FC<BottomActionDockProps> = ({
  scene,
  addedIngredients,
  selectedIngredient,
  lastAddedMessage,
  mixTaps,
  ovenPhase,
  surpriseRevealed,
  reducedMotion,
  onEnterBakery,
  onProceedToIngredients,
  onSelectIngredient,
  onConfirmAddSelected,
  onStartMixing,
  onStirSpoon,
  onStartOven,
  onTapOven,
  onGoToReveal,
  onRevealSurprise,
  onReplay,
}) => {
  const selectedDef = selectedIngredient
    ? INGREDIENTS.find((i) => i.id === selectedIngredient) ?? null
    : null;
  const allAdded = addedIngredients.length >= INGREDIENTS.length;
  const mixRatio = Math.min(
    1,
    mixTaps / BAKERY_COPY.mixing.totalTapsNeeded
  );
  const mixingDone = mixTaps >= BAKERY_COPY.mixing.totalTapsNeeded;

  return (
    <div className="pointer-events-none fixed bottom-0 left-0 right-0 z-30 px-3 pb-[max(0.85rem,env(safe-area-inset-bottom))] sm:px-6 sm:pb-6">
      <div className="mx-auto flex w-full max-w-xl flex-col items-center gap-2.5">
        <AnimatePresence mode="wait">
          {/* SCENE 1: BAKERY ENTRANCE */}
          {scene === "entrance" && (
            <motion.section
              key="dock-entrance"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-auto bakery-card-warm w-full rounded-3xl p-4 text-center sm:p-6"
            >
              <p className="font-ui text-[11px] font-semibold tracking-[0.18em] text-[#f5b763] uppercase">
                {BAKERY_COPY.signText}
              </p>
              <h1 className="font-display text-warm-glow mt-1.5 text-xl leading-snug font-semibold text-[#fff5e6] sm:text-2xl">
                {BAKERY_COPY.entrance.greeting}
              </h1>
              <p className="font-story mt-1.5 text-sm leading-relaxed text-[#f7e1c4]/90 sm:text-base">
                {BAKERY_COPY.entrance.subtitle}
              </p>

              <div className="mt-4 flex flex-col items-center gap-2">
                <button
                  type="button"
                  onClick={onEnterBakery}
                  className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f5b763] via-[#f29f58] to-[#f28ba8] px-6 py-3 font-ui text-sm font-bold tracking-[0.08em] text-[#24130d] shadow-lg transition hover:brightness-105 active:scale-[0.98]"
                >
                  {BAKERY_COPY.entrance.button}
                </button>
                <span className="inline-flex items-center gap-1.5 font-ui text-xs text-[#ffdca2]/80">
                  <Hand className="h-3.5 w-3.5 animate-pulse" />
                  {BAKERY_COPY.entrance.hint}
                </span>
              </div>
            </motion.section>
          )}

          {/* SCENE 2: MEET TEDDY CHEF */}
          {scene === "meet-teddy" && (
            <motion.section
              key="dock-meet"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-auto bakery-card-warm w-full rounded-3xl p-4 text-center sm:p-6"
            >
              <span className="inline-block rounded-full bg-[#f5b763]/18 px-3 py-1 font-ui text-[11px] font-semibold tracking-[0.14em] text-[#ffdca2] uppercase">
                Chef Teddy
              </span>
              <p className="font-story mt-2 text-base leading-relaxed text-[#fff5e6] sm:text-lg">
                &ldquo;{BAKERY_COPY.meetTeddy.dialogue}&rdquo;
              </p>
              <p className="font-display mt-1 text-lg font-medium text-[#f5b763] sm:text-xl">
                {BAKERY_COPY.meetTeddy.display}
              </p>

              <button
                type="button"
                onClick={onProceedToIngredients}
                className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#f5b763] px-6 py-3 font-ui text-sm font-bold tracking-[0.08em] text-[#24130d] shadow-lg transition hover:bg-[#ffc676] active:scale-[0.98]"
              >
                {BAKERY_COPY.meetTeddy.button}
              </button>
            </motion.section>
          )}

          {/* SCENE 3: FIVE MAGICAL INGREDIENTS */}
          {scene === "ingredients" && (
            <motion.section
              key="dock-ingredients"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.3 }}
              className="pointer-events-auto bakery-card-warm w-full rounded-3xl p-3.5 sm:p-5"
            >
              {/* Dynamic Progress Header */}
              <div className="flex items-center justify-between gap-2 px-1">
                <span className="font-ui text-xs font-semibold tracking-wide text-[#ffdca2]">
                  {addedIngredients.length} / {INGREDIENTS.length}{" "}
                  {BAKERY_COPY.ingredients.progressSuffix}
                </span>
                <div className="flex items-center gap-1.5" aria-hidden="true">
                  {INGREDIENTS.map((ing) => {
                    const done = addedIngredients.includes(ing.id);
                    return (
                      <span
                        key={ing.id}
                        className="h-2.5 w-2.5 rounded-full transition-all duration-300"
                        style={{
                          backgroundColor: done
                            ? ing.color
                            : "rgba(255,245,230,0.22)",
                          boxShadow: done ? `0 0 10px ${ing.glowColor}` : "none",
                        }}
                      />
                    );
                  })}
                </div>
              </div>

              {/* Active Message Card */}
              <div className="mt-2.5 flex items-center gap-3 rounded-2xl border border-[#f5b763]/20 bg-black/35 px-3 py-2 text-left">
                {selectedDef ? (
                  <>
                    <img
                      src={selectedDef.imageSrc}
                      alt={selectedDef.label}
                      className="h-12 w-12 shrink-0 rounded-xl border border-[#f5b763]/40 object-cover shadow-md"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="font-ui text-[11px] font-bold tracking-[0.14em] text-[#f5b763] uppercase">
                        {selectedDef.trait} • {selectedDef.label}
                      </p>
                      <p className="font-story mt-0.5 text-sm leading-snug text-[#fff5e6]">
                        &ldquo;{selectedDef.message}&rdquo;
                      </p>
                    </div>
                  </>
                ) : lastAddedMessage ? (
                  <div className="w-full text-center">
                    <p className="font-ui text-[11px] font-bold tracking-[0.16em] text-[#f28ba8] uppercase">
                      {lastAddedMessage.trait} ADDED!
                    </p>
                    <p className="font-story mt-0.5 text-sm text-[#fff5e6]">
                      &ldquo;{lastAddedMessage.message}&rdquo;
                    </p>
                  </div>
                ) : (
                  <p className="w-full text-center font-story text-sm text-[#fff5e6]/85">
                    {allAdded
                      ? "All 5 magical ingredients are in the bowl!"
                      : BAKERY_COPY.ingredients.hintSelect}
                  </p>
                )}
              </div>

              {/* 5 Tactile Ingredient Chips with Real Food Photos */}
              {!allAdded && (
                <div className="mt-2.5 grid grid-cols-5 gap-1.5">
                  {INGREDIENTS.map((ing) => {
                    const isAdded = addedIngredients.includes(ing.id);
                    const isSel = selectedIngredient === ing.id;
                    return (
                      <button
                        key={ing.id}
                        type="button"
                        disabled={isAdded}
                        onClick={() => onSelectIngredient(ing.id)}
                        className={`flex min-h-14 flex-col items-center justify-center rounded-2xl border px-1 py-1.5 text-center transition active:scale-95 ${
                          isAdded
                            ? "border-emerald-400/35 bg-emerald-950/35 text-emerald-200/80"
                            : isSel
                              ? "border-[#f5b763] bg-[#f5b763]/22 text-[#fff5e6] shadow-[0_0_16px_rgba(245,183,99,0.28)]"
                              : "border-white/12 bg-white/5 text-[#fff5e6]/85 hover:border-[#f5b763]/50"
                        }`}
                      >
                        <div className="relative mb-1 h-8 w-8 overflow-hidden rounded-lg border border-white/15 bg-[#1c1210]">
                          <img
                            src={ing.imageSrc}
                            alt={ing.shortLabel}
                            className={`h-full w-full object-cover ${isAdded ? "opacity-35 grayscale" : ""}`}
                          />
                          {isAdded && (
                            <span className="absolute inset-0 flex items-center justify-center bg-emerald-950/55">
                              <Check className="h-4 w-4 text-emerald-300" />
                            </span>
                          )}
                        </div>
                        <span className="font-ui text-[10px] leading-tight font-semibold">
                          {ing.shortLabel}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {/* One Clear Primary Action */}
              <div className="mt-3">
                {allAdded ? (
                  <button
                    type="button"
                    onClick={onStartMixing}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f5b763] to-[#f28ba8] px-6 py-3 font-ui text-sm font-bold tracking-[0.08em] text-[#24130d] shadow-lg transition active:scale-[0.98]"
                  >
                    <Utensils className="h-4 w-4" />
                    {BAKERY_COPY.ingredients.unlockButton}
                  </button>
                ) : selectedDef ? (
                  <button
                    type="button"
                    onClick={onConfirmAddSelected}
                    className="flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#f5b763] px-6 py-3 font-ui text-sm font-bold tracking-[0.08em] text-[#24130d] shadow-lg transition hover:bg-[#ffc676] active:scale-[0.98]"
                  >
                    {BAKERY_COPY.ingredients.hintBowl}
                  </button>
                ) : (
                  <p className="py-1.5 text-center font-ui text-xs text-[#ffdca2]/80">
                    {BAKERY_COPY.ingredients.hintSelect}{" "}
                    <span className="hidden sm:inline">
                      (Or drag onto the bowl)
                    </span>
                  </p>
                )}
              </div>
            </motion.section>
          )}

          {/* SCENE 4: MAGICAL MIXING */}
          {scene === "mixing" && (
            <motion.section
              key="dock-mixing"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-auto bakery-card-warm w-full rounded-3xl p-4 text-center sm:p-6"
            >
              <p className="font-display text-lg font-semibold text-[#fff5e6] sm:text-xl">
                {mixRatio >= 0.6
                  ? BAKERY_COPY.mixing.almostReady
                  : BAKERY_COPY.mixing.instruction}
              </p>

              <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#f5b763] to-[#f28ba8] transition-all duration-300"
                  style={{ width: `${Math.round(mixRatio * 100)}%` }}
                />
              </div>

              <button
                type="button"
                onClick={mixingDone ? onStartOven : onStirSpoon}
                className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#f5b763] px-6 py-3 font-ui text-sm font-bold tracking-[0.08em] text-[#24130d] shadow-lg transition hover:bg-[#ffc676] active:scale-[0.98]"
              >
                <Utensils className="h-4 w-4" />
                {mixingDone
                  ? BAKERY_COPY.mixing.nextButton
                  : "TAP TO STIR WITH TEDDY!"}
              </button>
            </motion.section>
          )}

          {/* SCENE 5: THE MAGICAL OVEN */}
          {scene === "oven" && (
            <motion.section
              key="dock-oven"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.35 }}
              className="pointer-events-auto bakery-card-warm w-full rounded-3xl p-4 text-center sm:p-6"
            >
              <p className="font-display text-lg font-semibold text-[#fff5e6] sm:text-xl">
                {ovenPhase === "idle"
                  ? BAKERY_COPY.oven.hintOpen
                  : ovenPhase === "ready"
                    ? BAKERY_COPY.oven.readyHint
                    : BAKERY_COPY.oven.waiting}
              </p>

              {ovenPhase === "baking" && (
                <div className="mt-3 flex items-center justify-center gap-2 font-ui text-xs text-[#ffdca2]">
                  <Flame className="h-4 w-4 animate-pulse text-[#f5b763]" />
                  <span>Warming with golden magic…</span>
                </div>
              )}

              {ovenPhase === "idle" && (
                <button
                  type="button"
                  onClick={onTapOven}
                  className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-[#f5b763] px-6 py-3 font-ui text-sm font-bold tracking-[0.08em] text-[#24130d] shadow-lg transition hover:bg-[#ffc676] active:scale-[0.98]"
                >
                  <Flame className="h-4 w-4" />
                  {BAKERY_COPY.oven.hintOpen}
                </button>
              )}

              {ovenPhase === "ready" && (
                <button
                  type="button"
                  onClick={onGoToReveal}
                  className="mt-4 flex min-h-12 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f5b763] to-[#f28ba8] px-6 py-3 font-ui text-sm font-bold tracking-[0.08em] text-[#24130d] shadow-lg transition active:scale-[0.98]"
                >
                  <Sparkles className="h-4 w-4" />
                  PRESENT THE CAKE!
                </button>
              )}
            </motion.section>
          )}

          {/* SCENE 6: FINAL CAKE REVEAL */}
          {scene === "reveal" && (
            <motion.section
              key="dock-reveal"
              initial={reducedMotion ? { opacity: 1 } : { opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              exit={reducedMotion ? { opacity: 0 } : { opacity: 0, y: 12 }}
              transition={{ duration: 0.4 }}
              className="pointer-events-auto bakery-card-warm max-h-[38vh] w-full overflow-y-auto safe-scroll rounded-3xl p-3.5 text-center sm:p-4"
            >
              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#f28ba8]/20 px-3 py-0.5 font-ui text-[11px] font-semibold tracking-[0.12em] text-[#ffc4d4]">
                <Heart className="h-3 w-3 fill-[#f28ba8] text-[#f28ba8]" />
                {BAKERY_COPY.reveal.cakeInscription}
              </span>

              <h2 className="font-display text-warm-glow mt-1.5 text-base font-semibold text-[#fff5e6] sm:text-xl">
                {BAKERY_COPY.reveal.title}
              </h2>

              {!surpriseRevealed ? (
                <div className="mt-2.5 flex flex-col items-center gap-1.5">
                  <button
                    type="button"
                    onClick={onRevealSurprise}
                    className="flex min-h-11 w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#f28ba8] via-[#f59c7f] to-[#f5b763] px-5 py-2.5 font-ui text-sm font-bold tracking-[0.08em] text-[#24130d] shadow-lg transition hover:brightness-105 active:scale-[0.98]"
                  >
                    {BAKERY_COPY.reveal.button}
                  </button>
                  <span className="font-ui text-xs text-[#ffdca2]/80">
                    {BAKERY_COPY.reveal.hint}
                  </span>
                </div>
              ) : (
                <motion.div
                  initial={reducedMotion ? { opacity: 1 } : { opacity: 0, scale: 0.96 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="mt-2 space-y-2.5"
                >
                  <p className="font-story rounded-2xl border border-[#f28ba8]/30 bg-black/30 p-3 text-xs leading-relaxed text-[#fff5e6] sm:text-sm">
                    {BAKERY_COPY.reveal.finalMessage}
                  </p>
                  <button
                    type="button"
                    onClick={onReplay}
                    className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#f5b763]/40 bg-white/5 px-5 py-2 font-ui text-xs font-semibold tracking-[0.1em] text-[#ffdca2] uppercase transition hover:bg-[#f5b763]/15 active:scale-95"
                  >
                    Visit Bakery Again
                  </button>
                </motion.div>
              )}
            </motion.section>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};
