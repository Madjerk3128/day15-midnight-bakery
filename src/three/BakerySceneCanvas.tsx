import React, { Suspense, useEffect } from "react";
import { Canvas } from "@react-three/fiber";
import { ContactShadows, Environment, Lightformer } from "@react-three/drei";
import { EffectComposer, Bloom, Vignette } from "@react-three/postprocessing";
import * as THREE from "three";
import { useDeviceProfile } from "../hooks/useDeviceProfile";
import type {
  BakerySceneId,
  IngredientId,
  OvenPhase,
  TeddyMood,
} from "../types/bakery";
import { disposeAllBakeryTextures } from "../utils/bakeryTextures";
import { BakeryArchitecture } from "./BakeryArchitecture";
import { BakeryCameraRig } from "./BakeryCameraRig";
import { CelebrationCake } from "./CelebrationCake";
import { IngredientsAndBowl } from "./IngredientsAndBowl";
import { MagicalOven } from "./MagicalOven";
import { TeddyChef } from "./TeddyChef";

interface BakerySceneCanvasProps {
  scene: BakerySceneId;
  doorOpen: boolean;
  signLit: boolean;
  teddyMood: TeddyMood;
  addedIngredients: IngredientId[];
  selectedIngredient: IngredientId | null;
  mixProgress: number;
  mixPulse: number;
  ingredientReactionNonce: number;
  ovenPhase: OvenPhase;
  surpriseRevealed: boolean;
  reducedMotion: boolean;
  draggingIngredient: boolean;
  onDoorClick: () => void;
  onTeddyTap: () => void;
  onSelectIngredient: (id: IngredientId) => void;
  onAddIngredient: (id: IngredientId) => void;
  onTapBowl: () => void;
  onTapSpoon: () => void;
  onTapOven: () => void;
  onTapCake: () => void;
  onDragStateChange: (dragging: boolean) => void;
}

export const BakerySceneCanvas: React.FC<BakerySceneCanvasProps> = ({
  scene,
  doorOpen,
  signLit,
  teddyMood,
  addedIngredients,
  selectedIngredient,
  mixProgress,
  mixPulse,
  ingredientReactionNonce,
  ovenPhase,
  surpriseRevealed,
  reducedMotion,
  draggingIngredient,
  onDoorClick,
  onTeddyTap,
  onSelectIngredient,
  onAddIngredient,
  onTapBowl,
  onTapSpoon,
  onTapOven,
  onTapCake,
  onDragStateChange,
}) => {
  const device = useDeviceProfile();

  useEffect(() => {
    return () => {
      disposeAllBakeryTextures();
    };
  }, []);

  return (
    <div className="fixed inset-0 z-0 h-full w-full">
      <Canvas
        shadows
        dpr={device.dpr}
        camera={{ position: [0.45, 2.55, 11.4], fov: 44, near: 0.1, far: 90 }}
        gl={{
          antialias: true,
          powerPreference: "high-performance",
          toneMapping: THREE.ACESFilmicToneMapping,
          toneMappingExposure: 0.96,
        }}
      >
        <color attach="background" args={["#0b1021"]} />
        <fog attach="fog" args={["#0b1021", 16, 42]} />

        {/* Balanced Midnight Moonlight + Warm Bakery Interior Lighting */}
        <ambientLight intensity={0.34} color="#a7bae8" />
        <hemisphereLight args={["#52649e", "#3b2418", 0.45]} />

        <directionalLight
          position={[-6, 11, 8]}
          intensity={0.92}
          color="#c8d8ff"
          castShadow
          shadow-mapSize-width={device.isMobile ? 512 : 1024}
          shadow-mapSize-height={device.isMobile ? 512 : 1024}
          shadow-camera-near={1}
          shadow-camera-far={30}
          shadow-camera-left={-8}
          shadow-camera-right={8}
          shadow-camera-top={8}
          shadow-camera-bottom={-8}
        />

        {/* Warm Bakery Pendant Key & Rim Lights (calibrated to avoid countertop washout) */}
        <pointLight
          position={[0, 2.95, 1.45]}
          color="#ffc576"
          intensity={3.6}
          distance={9}
          decay={2}
        />
        <pointLight
          position={[1.6, 2.2, 2.6]}
          color="#ffe2b5"
          intensity={1.8}
          distance={7}
          decay={2}
        />

        <Suspense fallback={null}>
          {/* Procedural Studio IBL Reflections for Glass, Brass, Glaze & Chocolate */}
          <Environment resolution={128}>
            <Lightformer
              form="rect"
              intensity={2.2}
              color="#ffd699"
              position={[0, 4, 2]}
              rotation={[Math.PI / 2, 0, 0]}
              scale={[6, 3, 1]}
            />
            <Lightformer
              form="circle"
              intensity={1.6}
              color="#f28ba8"
              position={[-4, 2.5, 3]}
              scale={2.5}
            />
            <Lightformer
              form="rect"
              intensity={1.4}
              color="#7da2ff"
              position={[4, 3, -3]}
              scale={[5, 3, 1]}
            />
          </Environment>

          <BakeryCameraRig
            scene={scene}
            reducedMotion={reducedMotion}
            draggingIngredient={draggingIngredient}
            cakeOrbitActive={scene === "reveal" && surpriseRevealed}
          />

          <BakeryArchitecture
            scene={scene}
            doorOpen={doorOpen}
            signLit={signLit}
            particleCount={device.particleCount}
            reducedMotion={reducedMotion}
            onDoorClick={onDoorClick}
          />

          <TeddyChef
            scene={scene}
            mood={teddyMood}
            reducedMotion={reducedMotion}
            mixPulse={mixPulse}
            ingredientReactionNonce={ingredientReactionNonce}
            onTap={onTeddyTap}
            onSpoonTap={onTapSpoon}
          />

          <IngredientsAndBowl
            scene={scene}
            addedIds={addedIngredients}
            selectedId={selectedIngredient}
            mixProgress={mixProgress}
            mixPulse={mixPulse}
            reducedMotion={reducedMotion}
            onSelectIngredient={onSelectIngredient}
            onAddIngredient={onAddIngredient}
            onTapBowl={onTapBowl}
            onTapSpoon={onTapSpoon}
            onDragStateChange={onDragStateChange}
          />

          <MagicalOven
            scene={scene}
            ovenPhase={ovenPhase}
            reducedMotion={reducedMotion}
            onTapOven={onTapOven}
          />

          <CelebrationCake
            visible={scene === "reveal"}
            surpriseRevealed={surpriseRevealed}
            reducedMotion={reducedMotion}
            onTapCake={onTapCake}
          />

          {/* Soft Grounding Contact Shadows on Countertop */}
          {scene !== "entrance" && (
            <ContactShadows
              position={[0, 1.022, 1.65]}
              opacity={0.38}
              scale={4.2}
              blur={2.1}
              far={1.5}
              resolution={256}
              color="#221008"
            />
          )}

          {device.enableBloom && !reducedMotion && (
            <EffectComposer multisampling={0}>
              <Bloom
                intensity={0.28}
                luminanceThreshold={0.9}
                luminanceSmoothing={0.28}
                mipmapBlur
              />
              <Vignette eskil={false} offset={0.24} darkness={0.44} />
            </EffectComposer>
          )}
        </Suspense>
      </Canvas>
    </div>
  );
};
