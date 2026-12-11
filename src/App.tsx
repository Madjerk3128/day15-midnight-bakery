import { lazy, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { bakeryAudio } from "./audio/bakeryAudio";
import { BottomActionDock } from "./components/BottomActionDock";
import { SceneErrorBoundary } from "./components/ErrorBoundary";
import { TopBarHUD } from "./components/TopBarHUD";
import { INGREDIENTS } from "./data/bakeryData";
import type {
  BakerySceneId,
  IngredientId,
  OvenPhase,
  TeddyMood,
} from "./types/bakery";

const BakerySceneCanvas = lazy(() =>
  import("./three/BakerySceneCanvas").then((mod) => ({
    default: mod.BakerySceneCanvas,
  }))
);

function readSystemReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

export function App() {
  const [scene, setScene] = useState<BakerySceneId>("entrance");
  const [doorOpen, setDoorOpen] = useState(false);
  const [signLit, setSignLit] = useState(false);

  const [addedIngredients, setAddedIngredients] = useState<IngredientId[]>([]);
  const [selectedIngredient, setSelectedIngredient] =
    useState<IngredientId | null>(null);
  const [lastAddedMessage, setLastAddedMessage] = useState<{
    trait: string;
    message: string;
  } | null>(null);
  const [ingredientReactionNonce, setIngredientReactionNonce] = useState(0);
  const [draggingIngredient, setDraggingIngredient] = useState(false);

  const [mixTaps, setMixTaps] = useState(0);
  const [mixPulse, setMixPulse] = useState(0);
  const [ovenPhase, setOvenPhase] = useState<OvenPhase>("idle");
  const [surpriseRevealed, setSurpriseRevealed] = useState(false);

  const [musicEnabled, setMusicEnabled] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [reducedMotion, setReducedMotion] = useState<boolean>(() =>
    readSystemReducedMotion()
  );

  const timersRef = useRef<number[]>([]);

  const scheduleTimeout = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(fn, ms);
    timersRef.current.push(id);
    return id;
  }, []);

  const clearScheduled = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current = [];
  }, []);

  useEffect(() => {
    // Illuminate the bakery sign warmly right after entrance arrival
    const id = window.setTimeout(() => setSignLit(true), 650);
    return () => {
      window.clearTimeout(id);
      clearScheduled();
      bakeryAudio.dispose();
    };
  }, [clearScheduled]);

  const handleToggleMusic = useCallback(() => {
    bakeryAudio.unlock();
    setMusicEnabled((prev) => {
      const next = !prev;
      bakeryAudio.setMusicEnabled(next);
      return next;
    });
  }, []);

  const handleToggleSound = useCallback(() => {
    bakeryAudio.unlock();
    setSoundEnabled((prev) => {
      const next = !prev;
      bakeryAudio.setSoundEnabled(next);
      return next;
    });
  }, []);

  const handleEnterBakery = useCallback(() => {
    if (scene !== "entrance" || doorOpen) return;
    bakeryAudio.playDoorOpen();
    setDoorOpen(true);
    scheduleTimeout(() => {
      setScene("meet-teddy");
    }, reducedMotion ? 200 : 1250);
  }, [scene, doorOpen, scheduleTimeout, reducedMotion]);

  const handleProceedToIngredients = useCallback(() => {
    bakeryAudio.unlock();
    bakeryAudio.playIngredientSelect();
    setScene("ingredients");
  }, []);

  const handleSelectIngredient = useCallback(
    (id: IngredientId) => {
      if (addedIngredients.includes(id)) return;
      bakeryAudio.playIngredientSelect();
      setSelectedIngredient(id);
    },
    [addedIngredients]
  );

  const handleAddIngredient = useCallback((id: IngredientId) => {
    setAddedIngredients((prev) => {
      if (prev.includes(id)) return prev;
      const next = [...prev, id];
      bakeryAudio.playIngredientAdded(next.length);
      return next;
    });
    const def = INGREDIENTS.find((item) => item.id === id);
    if (def) {
      setLastAddedMessage({ trait: def.trait, message: def.message });
    }
    setSelectedIngredient(null);
    setIngredientReactionNonce((n) => n + 1);
  }, []);

  const handleConfirmAddSelected = useCallback(() => {
    if (!selectedIngredient || addedIngredients.includes(selectedIngredient)) {
      return;
    }
    handleAddIngredient(selectedIngredient);
  }, [selectedIngredient, addedIngredients, handleAddIngredient]);

  const handleStartMixing = useCallback(() => {
    if (addedIngredients.length < INGREDIENTS.length) return;
    bakeryAudio.unlock();
    setScene("mixing");
  }, [addedIngredients.length]);

  const handleStirSpoon = useCallback(() => {
    bakeryAudio.playMixStir();
    setMixPulse((p) => p + 1);
    setMixTaps((prev) => Math.min(5, prev + 1));
  }, []);

  const handleStartOven = useCallback(() => {
    bakeryAudio.unlock();
    setOvenPhase("idle");
    setScene("oven");
  }, []);

  const handleTapOven = useCallback(() => {
    if (scene !== "oven" || ovenPhase !== "idle") return;
    bakeryAudio.playOvenOpen();
    setOvenPhase("door-open");

    scheduleTimeout(() => {
      setOvenPhase("baking");
    }, reducedMotion ? 200 : 1050);

    scheduleTimeout(() => {
      bakeryAudio.playOvenDing();
      setOvenPhase("ready");
    }, reducedMotion ? 1100 : 5200);
  }, [scene, ovenPhase, scheduleTimeout, reducedMotion]);

  const handleGoToReveal = useCallback(() => {
    bakeryAudio.unlock();
    setScene("reveal");
  }, []);

  const handleRevealSurprise = useCallback(() => {
    bakeryAudio.playCelebration();
    setSurpriseRevealed(true);
  }, []);

  const handleReplay = useCallback(() => {
    clearScheduled();
    setScene("entrance");
    setDoorOpen(false);
    setSignLit(true);
    setAddedIngredients([]);
    setSelectedIngredient(null);
    setLastAddedMessage(null);
    setMixTaps(0);
    setMixPulse(0);
    setOvenPhase("idle");
    setSurpriseRevealed(false);
  }, [clearScheduled]);

  const teddyMood: TeddyMood =
    scene === "entrance"
      ? "waving"
      : scene === "meet-teddy"
        ? "talking"
        : scene === "ingredients"
          ? addedIngredients.length === INGREDIENTS.length
            ? "excited"
            : "idle"
          : scene === "mixing"
            ? "mixing"
            : scene === "oven"
              ? ovenPhase === "ready"
                ? "celebrating"
                : "waiting"
              : "celebrating";

  return (
    <main className="relative h-dvh w-screen overflow-hidden bg-[#0b1021]">
      <SceneErrorBoundary>
        <Suspense
          fallback={
            <div className="flex h-full w-full items-center justify-center bg-[#0b1021] font-story text-sm text-[#ffdca2]">
              Warming up Netraa&apos;s Little Midnight Bakery…
            </div>
          }
        >
          <BakerySceneCanvas
            scene={scene}
            doorOpen={doorOpen}
            signLit={signLit}
            teddyMood={teddyMood}
            addedIngredients={addedIngredients}
            selectedIngredient={selectedIngredient}
            mixProgress={mixTaps / 5}
            mixPulse={mixPulse}
            ingredientReactionNonce={ingredientReactionNonce}
            ovenPhase={ovenPhase}
            surpriseRevealed={surpriseRevealed}
            reducedMotion={reducedMotion}
            draggingIngredient={draggingIngredient}
            onDoorClick={handleEnterBakery}
            onTeddyTap={() => setIngredientReactionNonce((n) => n + 1)}
            onSelectIngredient={handleSelectIngredient}
            onAddIngredient={handleAddIngredient}
            onTapBowl={handleConfirmAddSelected}
            onTapSpoon={handleStirSpoon}
            onTapOven={handleTapOven}
            onTapCake={handleRevealSurprise}
            onDragStateChange={setDraggingIngredient}
          />
        </Suspense>
      </SceneErrorBoundary>

      <TopBarHUD
        scene={scene}
        addedCount={addedIngredients.length}
        musicEnabled={musicEnabled}
        soundEnabled={soundEnabled}
        reducedMotion={reducedMotion}
        onToggleMusic={handleToggleMusic}
        onToggleSound={handleToggleSound}
        onToggleReducedMotion={() => setReducedMotion((v) => !v)}
        onReplay={handleReplay}
      />

      <BottomActionDock
        scene={scene}
        addedIngredients={addedIngredients}
        selectedIngredient={selectedIngredient}
        lastAddedMessage={lastAddedMessage}
        mixTaps={mixTaps}
        ovenPhase={ovenPhase}
        surpriseRevealed={surpriseRevealed}
        reducedMotion={reducedMotion}
        onEnterBakery={handleEnterBakery}
        onProceedToIngredients={handleProceedToIngredients}
        onSelectIngredient={handleSelectIngredient}
        onConfirmAddSelected={handleConfirmAddSelected}
        onStartMixing={handleStartMixing}
        onStirSpoon={handleStirSpoon}
        onStartOven={handleStartOven}
        onTapOven={handleTapOven}
        onGoToReveal={handleGoToReveal}
        onRevealSurprise={handleRevealSurprise}
        onReplay={handleReplay}
      />
    </main>
  );
}

export default App;
