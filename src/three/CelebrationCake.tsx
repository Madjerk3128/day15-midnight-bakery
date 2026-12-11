import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import {
  getCakePlaqueTexture,
  getFrostingTextures,
  getStrawberryTextures,
} from "../utils/bakeryTextures";

interface CelebrationCakeProps {
  visible: boolean;
  surpriseRevealed: boolean;
  reducedMotion: boolean;
  onTapCake: () => void;
}

/**
 * Bespoke Multi-Tiered Celebration Cake for Neetra:
 * swirled vanilla buttercream, dark chocolate ganache drip, glazed strawberries,
 * chocolate curls, tiny flickering candles, and "15 Days of Smiles ❤️" icing plaque.
 */
export const CelebrationCake: React.FC<CelebrationCakeProps> = ({
  visible,
  surpriseRevealed,
  reducedMotion,
  onTapCake,
}) => {
  const cakeGroupRef = useRef<THREE.Group>(null);
  const flamesRef = useRef<THREE.Group>(null);
  const confettiRef = useRef<THREE.Group>(null);

  const frosting = useMemo(() => getFrostingTextures(), []);
  const strawberry = useMemo(() => getStrawberryTextures(), []);
  const plaqueTex = useMemo(() => getCakePlaqueTexture(), []);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (!visible) return;

    if (cakeGroupRef.current && !reducedMotion) {
      cakeGroupRef.current.rotation.y = Math.sin(t * 0.4) * 0.24;
    }

    if (flamesRef.current && !reducedMotion) {
      flamesRef.current.children.forEach((flame, idx) => {
        const s = 0.88 + Math.sin(t * 14 + idx * 1.9) * 0.18;
        flame.scale.set(1, s, 1);
      });
    }

    if (confettiRef.current && surpriseRevealed && !reducedMotion) {
      confettiRef.current.rotation.y = t * 0.7;
      confettiRef.current.children.forEach((p, idx) => {
        p.position.y = 0.45 + ((t * 0.65 + idx * 0.13) % 1.45);
        p.rotation.x = t * 2 + idx;
        p.rotation.z = t * 1.6 + idx;
      });
    }
  });

  if (!visible) return null;

  return (
    <group
      ref={cakeGroupRef}
      position={[0.14, 1.02, 1.52]}
      scale={0.86}
      onClick={(e) => {
        e.stopPropagation();
        onTapCake();
      }}
    >
      {/* Porcelain & Brass Pedestal Cake Stand */}
      <mesh position={[0, 0.04, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.24, 0.3, 0.08, 28]} />
        <meshStandardMaterial color="#e6b65c" metalness={0.78} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.14, 0]} castShadow>
        <cylinderGeometry args={[0.07, 0.09, 0.14, 20]} />
        <meshStandardMaterial color="#e6b65c" metalness={0.78} roughness={0.25} />
      </mesh>
      <mesh position={[0, 0.22, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.58, 0.54, 0.05, 36]} />
        <meshStandardMaterial color="#fff8f0" roughness={0.18} metalness={0.05} />
      </mesh>

      {/* Bottom Tier — Vanilla Buttercream Swirl */}
      <mesh position={[0, 0.42, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.46, 0.47, 0.36, 36]} />
        <meshStandardMaterial
          map={frosting.map}
          normalMap={frosting.normalMap}
          color="#fff3e4"
          roughness={0.55}
        />
      </mesh>

      {/* Piped Pastel Cream Rosettes around Bottom Rim */}
      {Array.from({ length: 14 }).map((_, idx) => {
        const a = (idx / 14) * Math.PI * 2;
        return (
          <mesh
            key={`piping-${idx}`}
            position={[Math.cos(a) * 0.46, 0.26, Math.sin(a) * 0.46]}
          >
            <sphereGeometry args={[0.042, 12, 10]} />
            <meshStandardMaterial
              color={idx % 2 === 0 ? "#f7a8be" : "#fff7eb"}
              roughness={0.45}
            />
          </mesh>
        );
      })}

      {/* Top Tier — Blush Strawberry Cream */}
      <mesh position={[0, 0.74, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.33, 0.34, 0.28, 32]} />
        <meshStandardMaterial
          map={frosting.map}
          normalMap={frosting.normalMap}
          color="#ffdbe6"
          roughness={0.5}
        />
      </mesh>

      {/* Glossy Dark Chocolate Ganache Cap + Drips */}
      <mesh position={[0, 0.885, 0]} castShadow>
        <cylinderGeometry args={[0.338, 0.338, 0.03, 32]} />
        <meshStandardMaterial color="#422014" roughness={0.18} metalness={0.08} />
      </mesh>
      {Array.from({ length: 10 }).map((_, idx) => {
        const a = (idx / 10) * Math.PI * 2;
        const dripLen = 0.08 + (idx % 3) * 0.045;
        return (
          <mesh
            key={`drip-${idx}`}
            position={[
              Math.cos(a) * 0.336,
              0.87 - dripLen * 0.5,
              Math.sin(a) * 0.336,
            ]}
          >
            <capsuleGeometry args={[0.022, dripLen, 6, 10]} />
            <meshStandardMaterial color="#422014" roughness={0.18} />
          </mesh>
        );
      })}

      {/* Crown of Fresh Glazed Strawberries & Chocolate Curls */}
      {Array.from({ length: 6 }).map((_, idx) => {
        const a = (idx / 6) * Math.PI * 2;
        return (
          <group
            key={`berry-${idx}`}
            position={[Math.cos(a) * 0.21, 0.94, Math.sin(a) * 0.21]}
            rotation={[0.2, -a, 0]}
          >
            <mesh scale={[0.55, 0.72, 0.55]} castShadow>
              <coneGeometry args={[0.08, 0.16, 14]} />
              <meshStandardMaterial
                map={strawberry.map}
                normalMap={strawberry.normalMap}
                roughness={0.28}
              />
            </mesh>
            <mesh position={[0, 0.06, 0]}>
              <cylinderGeometry args={[0.045, 0.01, 0.02, 6]} />
              <meshStandardMaterial color="#3c8d40" roughness={0.65} />
            </mesh>
          </group>
        );
      })}

      {/* Chocolate Decorative Curls */}
      {[-0.12, 0.12].map((cx, i) => (
        <mesh
          key={`curl-${i}`}
          position={[cx, 0.93, 0.06]}
          rotation={[0.4, i * 0.8, 0.3]}
        >
          <torusGeometry args={[0.045, 0.012, 8, 16, Math.PI * 1.4]} />
          <meshStandardMaterial color="#3d1c11" roughness={0.24} />
        </mesh>
      ))}

      {/* Curved Fondant Icing Plaque wrapping cleanly onto Cake Front: "15 Days of Smiles ❤️" */}
      <group position={[0, 0.42, 0]}>
        <mesh rotation={[0, -0.44, 0]}>
          <cylinderGeometry args={[0.478, 0.478, 0.21, 24, 1, true, 0, 0.88]} />
          <meshStandardMaterial
            map={plaqueTex}
            emissive="#fff0d8"
            emissiveIntensity={0.22}
            roughness={0.35}
            side={THREE.DoubleSide}
          />
        </mesh>
      </group>

      {/* Tiny Birthday Candles + Flickering Flames */}
      {[-0.1, -0.05, 0, 0.05, 0.1].map((cx, idx) => (
        <mesh
          key={`candle-${idx}`}
          position={[cx, 0.96, -0.04 + (idx % 2) * 0.04]}
          castShadow
        >
          <cylinderGeometry args={[0.014, 0.014, 0.14, 10]} />
          <meshStandardMaterial
            color={idx % 2 === 0 ? "#ffd1dc" : "#ffe29a"}
            roughness={0.45}
          />
        </mesh>
      ))}
      <group ref={flamesRef}>
        {[-0.1, -0.05, 0, 0.05, 0.1].map((cx, idx) => (
          <mesh
            key={`flame-${idx}`}
            position={[cx, 1.055, -0.04 + (idx % 2) * 0.04]}
          >
            <coneGeometry args={[0.014, 0.042, 10]} />
            <meshBasicMaterial color="#ffd56b" />
          </mesh>
        ))}
      </group>

      {/* Warm Candlelight */}
      <pointLight
        position={[0, 1.25, 0.2]}
        color="#ffcf7d"
        intensity={surpriseRevealed ? 4.2 : 2.6}
        distance={5.5}
        decay={2}
      />

      {/* Celebration Sparkle Burst on Surprise Reveal */}
      {surpriseRevealed && (
        <group ref={confettiRef}>
          {Array.from({ length: 18 }).map((_, idx) => {
            const ang = (idx / 18) * Math.PI * 2;
            const rad = 0.35 + (idx % 3) * 0.16;
            return (
              <mesh
                key={idx}
                position={[
                  Math.cos(ang) * rad,
                  0.5 + (idx % 4) * 0.25,
                  Math.sin(ang) * rad,
                ]}
              >
                <boxGeometry args={[0.036, 0.036, 0.008]} />
                <meshBasicMaterial
                  color={
                    idx % 3 === 0
                      ? "#ffd166"
                      : idx % 3 === 1
                        ? "#f28ba8"
                        : "#fff5e6"
                  }
                />
              </mesh>
            );
          })}
        </group>
      )}
    </group>
  );
};
