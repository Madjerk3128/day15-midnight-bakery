import React, { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { BakerySceneId, OvenPhase } from "../types/bakery";

interface MagicalOvenProps {
  scene: BakerySceneId;
  ovenPhase: OvenPhase;
  reducedMotion: boolean;
  onTapOven: () => void;
}

/**
 * Miniature Brick-and-Copper Patisserie Oven with swinging brass-framed glass door,
 * rising cake tin inside, warm glowing embers, and subtle rising steam wisps.
 */
export const MagicalOven: React.FC<MagicalOvenProps> = ({
  scene,
  ovenPhase,
  reducedMotion,
  onTapOven,
}) => {
  const doorPivotRef = useRef<THREE.Group>(null);
  const cakeRiseRef = useRef<THREE.Group>(null);
  const ovenGlowRef = useRef<THREE.PointLight>(null);
  const steamGroupRef = useRef<THREE.Group>(null);

  const bakeTimerRef = useRef(0);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (doorPivotRef.current) {
      const targetAngle = ovenPhase === "door-open" ? Math.PI * 0.45 : 0;
      doorPivotRef.current.rotation.x = THREE.MathUtils.lerp(
        doorPivotRef.current.rotation.x,
        targetAngle,
        reducedMotion ? 1 : 1 - Math.exp(-5 * dt)
      );
    }

    if (ovenPhase === "baking") {
      bakeTimerRef.current = Math.min(1, bakeTimerRef.current + dt * 0.25);
    } else if (ovenPhase === "idle") {
      bakeTimerRef.current = 0;
    }

    if (cakeRiseRef.current) {
      const showCake = ovenPhase === "baking" || ovenPhase === "ready";
      cakeRiseRef.current.visible = showCake;
      const riseScale = 0.68 + bakeTimerRef.current * 0.42;
      cakeRiseRef.current.scale.set(1, riseScale, 1);
    }

    if (ovenGlowRef.current) {
      const targetIntensity =
        ovenPhase === "baking"
          ? 5.2 + (reducedMotion ? 0 : Math.sin(t * 5) * 0.55)
          : ovenPhase === "door-open"
            ? 4.4
            : ovenPhase === "ready"
              ? 3.8
              : 1.8;
      ovenGlowRef.current.intensity = THREE.MathUtils.lerp(
        ovenGlowRef.current.intensity,
        targetIntensity,
        1 - Math.exp(-4 * dt)
      );
    }

    if (steamGroupRef.current && !reducedMotion) {
      const activeSteam = ovenPhase === "baking" || ovenPhase === "ready";
      steamGroupRef.current.visible = activeSteam;
      if (activeSteam) {
        steamGroupRef.current.children.forEach((child, idx) => {
          const cycle = (t * 0.55 + idx * 0.28) % 1;
          child.position.y = cycle * 0.85;
          child.position.x = Math.sin(t * 1.8 + idx) * 0.06;
          const s = 0.7 + cycle * 0.9;
          child.scale.setScalar(s);
        });
      }
    }
  });

  const isHighlighted = scene === "oven" && ovenPhase === "idle";

  return (
    <group
      position={[-2.58, 0.14, 0.08]}
      rotation={[0, 0.52, 0]}
      onClick={(e) => {
        if (scene !== "oven") return;
        e.stopPropagation();
        onTapOven();
      }}
    >
      {/* Brick & Copper Oven Body */}
      <mesh position={[0, 0.85, 0]} castShadow receiveShadow>
        <boxGeometry args={[1.45, 1.7, 1.18]} />
        <meshStandardMaterial color="#8c4434" roughness={0.84} />
      </mesh>
      {/* Brass & Dark Iron Top Hearth Hood */}
      <mesh position={[0, 1.78, 0]} castShadow>
        <boxGeometry args={[1.55, 0.18, 1.28]} />
        <meshStandardMaterial color="#b56c3b" metalness={0.55} roughness={0.38} />
      </mesh>
      {/* Chimney Flue */}
      <mesh position={[0, 2.45, -0.15]} castShadow>
        <cylinderGeometry args={[0.16, 0.2, 1.2, 16]} />
        <meshStandardMaterial color="#2f2524" metalness={0.62} roughness={0.42} />
      </mesh>

      {/* Glowing Interior Baking Chamber */}
      <mesh position={[0, 1.02, 0.12]}>
        <boxGeometry args={[0.98, 0.68, 0.82]} />
        <meshStandardMaterial
          color="#ff9e44"
          emissive="#ff7b24"
          emissiveIntensity={ovenPhase === "baking" ? 1.8 : 0.85}
          roughness={0.6}
        />
      </mesh>

      {/* Cake Pan Rising Inside Oven */}
      <group ref={cakeRiseRef} position={[0, 0.78, 0.2]} visible={false}>
        <mesh castShadow>
          <cylinderGeometry args={[0.28, 0.25, 0.14, 24]} />
          <meshStandardMaterial color="#c98a5b" metalness={0.5} roughness={0.35} />
        </mesh>
        <mesh position={[0, 0.12, 0]}>
          <cylinderGeometry args={[0.25, 0.26, 0.18, 24]} />
          <meshStandardMaterial color="#f5b873" roughness={0.68} />
        </mesh>
      </group>

      {/* Hinged Brass & Glass Oven Door */}
      <group ref={doorPivotRef} position={[0, 0.68, 0.6]}>
        <group position={[0, 0.34, 0]}>
          {/* Door Frame */}
          <mesh castShadow>
            <boxGeometry args={[1.08, 0.72, 0.06]} />
            <meshStandardMaterial
              color="#33221d"
              metalness={0.65}
              roughness={0.34}
            />
          </mesh>
          {/* Warm Glass Window */}
          <mesh position={[0, 0, 0.015]}>
            <boxGeometry args={[0.82, 0.46, 0.05]} />
            <meshPhysicalMaterial
              color="#ffd699"
              emissive="#ff9a3c"
              emissiveIntensity={ovenPhase === "baking" ? 1.15 : 0.45}
              transparent
              opacity={0.58}
              roughness={0.1}
            />
          </mesh>
          {/* Brass Handle Bar */}
          <mesh position={[0, 0.28, 0.07]} rotation={[0, 0, Math.PI / 2]}>
            <cylinderGeometry args={[0.022, 0.022, 0.64, 12]} />
            <meshStandardMaterial
              color={isHighlighted ? "#ffe082" : "#e6b460"}
              emissive={isHighlighted ? "#ffb84d" : "#000000"}
              emissiveIntensity={isHighlighted ? 0.75 : 0}
              metalness={0.85}
              roughness={0.22}
            />
          </mesh>
        </group>
      </group>

      {/* Warm Internal Hearth PointLight */}
      <pointLight
        ref={ovenGlowRef}
        position={[0, 1.05, 0.65]}
        color="#ff9c42"
        intensity={1.8}
        distance={5.5}
        decay={2}
      />

      {/* Subtle Rising Steam Wisps */}
      <group ref={steamGroupRef} position={[0, 1.9, 0.35]} visible={false}>
        {Array.from({ length: 5 }).map((_, i) => (
          <mesh key={i} position={[(i - 2) * 0.12, i * 0.15, 0]}>
            <sphereGeometry args={[0.065, 10, 10]} />
            <meshBasicMaterial color="#fff3e0" transparent opacity={0.28} />
          </mesh>
        ))}
      </group>
    </group>
  );
};
