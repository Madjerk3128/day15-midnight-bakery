import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { BakerySceneId } from "../types/bakery";
import {
  getBakerySignTexture,
  getCobbleTextures,
  getPlasterTextures,
  getWoodTextures,
} from "../utils/bakeryTextures";

interface BakeryArchitectureProps {
  scene: BakerySceneId;
  doorOpen: boolean;
  signLit: boolean;
  particleCount: number;
  reducedMotion: boolean;
  onDoorClick: () => void;
}

/**
 * Miniature 3D Midnight Bakery exterior & rich patisserie interior.
 * Front facade hides cleanly once inside so the interior camera has an
 * unobstructed soundstage view with zero wall/beam collisions.
 */
export const BakeryArchitecture: React.FC<BakeryArchitectureProps> = ({
  scene,
  doorOpen,
  signLit,
  particleCount,
  reducedMotion,
  onDoorClick,
}) => {
  const doorPivotRef = useRef<THREE.Group>(null);
  const spillLightRef = useRef<THREE.PointLight>(null);
  const firefliesRef = useRef<THREE.Points>(null);

  const wood = useMemo(() => getWoodTextures(), []);
  const cobble = useMemo(() => getCobbleTextures(), []);
  const plaster = useMemo(() => getPlasterTextures(), []);
  const signTex = useMemo(() => getBakerySignTexture(), []);

  const showFrontFacade = scene === "entrance";

  const { starPositions, fireflyPositions } = useMemo(() => {
    const stars = new Float32Array(260 * 3);
    for (let i = 0; i < 260; i++) {
      const theta = ((i * 137.5) % 360) * (Math.PI / 180);
      const phi = Math.acos(0.15 + ((i * 29) % 100) / 118);
      const r = 34;
      stars[i * 3] = r * Math.sin(phi) * Math.cos(theta);
      stars[i * 3 + 1] = Math.abs(r * Math.cos(phi)) + 2.5;
      stars[i * 3 + 2] = r * Math.sin(phi) * Math.sin(theta) - 6;
    }

    const flies = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      flies[i * 3] = ((i * 73) % 100) / 100 * 14 - 7;
      flies[i * 3 + 1] = 0.5 + (((i * 41) % 100) / 100) * 4.2;
      flies[i * 3 + 2] = ((i * 59) % 100) / 100 * 10 - 1.2;
    }
    return { starPositions: stars, fireflyPositions: flies };
  }, [particleCount]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (doorPivotRef.current) {
      const targetAngle = doorOpen ? -Math.PI * 0.48 : 0;
      doorPivotRef.current.rotation.y = THREE.MathUtils.lerp(
        doorPivotRef.current.rotation.y,
        targetAngle,
        reducedMotion ? 1 : 1 - Math.exp(-4.8 * dt)
      );
    }

    if (spillLightRef.current) {
      const targetIntensity = doorOpen ? 4.8 : 1.0;
      spillLightRef.current.intensity = THREE.MathUtils.lerp(
        spillLightRef.current.intensity,
        targetIntensity,
        1 - Math.exp(-3.5 * dt)
      );
    }

    if (firefliesRef.current && !reducedMotion) {
      const attr = firefliesRef.current.geometry.attributes
        .position as THREE.BufferAttribute;
      for (let i = 0; i < attr.count; i++) {
        attr.setY(i, attr.getY(i) + Math.sin(t * 1.1 + i * 0.7) * 0.0024);
        attr.setX(i, attr.getX(i) + Math.cos(t * 0.6 + i * 0.9) * 0.0018);
      }
      attr.needsUpdate = true;
    }
  });

  return (
    <group>
      {/* Midnight Sky Stars & Crescent Moon */}
      <points>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[starPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#fff4d6"
          size={0.14}
          sizeAttenuation
          transparent
          opacity={0.82}
        />
      </points>

      <group position={[-6.8, 7.6, -15]}>
        <mesh>
          <sphereGeometry args={[0.92, 24, 24]} />
          <meshBasicMaterial color="#ffe8b0" />
        </mesh>
        <mesh position={[0.36, 0.16, 0.25]}>
          <sphereGeometry args={[0.84, 24, 24]} />
          <meshBasicMaterial color="#0b1021" />
        </mesh>
      </group>

      {/* Golden Midnight Fireflies */}
      <points ref={firefliesRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[fireflyPositions, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          color="#ffd479"
          size={0.065}
          sizeAttenuation
          transparent
          opacity={0.75}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>

      {/* Cobblestone Midnight Street */}
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0, 2]} receiveShadow>
        <circleGeometry args={[24, 48]} />
        <meshStandardMaterial
          map={cobble.map}
          normalMap={cobble.normalMap}
          roughnessMap={cobble.roughnessMap}
          roughness={0.86}
          metalness={0.08}
        />
      </mesh>

      {/* Stone Terrace Step */}
      <mesh position={[0, 0.06, 2.1]} receiveShadow>
        <boxGeometry args={[8.4, 0.12, 7.6]} />
        <meshStandardMaterial color="#3c302c" roughness={0.88} />
      </mesh>

      {/* Interior Warm Walnut Plank Floor (y = 0.14) */}
      <mesh position={[0, 0.13, 1.0]} receiveShadow>
        <boxGeometry args={[7.4, 0.04, 5.4]} />
        <meshStandardMaterial
          map={wood.map}
          normalMap={wood.normalMap}
          color="#6e442b"
          roughness={0.58}
        />
      </mesh>

      {/* Cozy Bakery Back Wall with Wainscoting & Tile Backsplash (z = -1.6) */}
      <mesh position={[0, 2.2, -1.62]} receiveShadow>
        <boxGeometry args={[7.6, 4.3, 0.24]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          color="#dfc7ac"
          roughness={0.84}
        />
      </mesh>
      {/* Lower Dark Walnut Wainscoting */}
      <mesh position={[0, 0.65, -1.48]} receiveShadow>
        <boxGeometry args={[7.36, 1.04, 0.06]} />
        <meshStandardMaterial
          map={wood.map}
          normalMap={wood.normalMap}
          color="#522f1d"
          roughness={0.62}
        />
      </mesh>
      {/* Warm Cream Tile Backsplash Band */}
      <mesh position={[0, 1.55, -1.49]} receiveShadow>
        <boxGeometry args={[7.36, 0.78, 0.03]} />
        <meshStandardMaterial color="#efe0cc" roughness={0.35} />
      </mesh>

      {/* Left & Right Interior Walls */}
      <mesh position={[-3.72, 2.2, 1.0]} receiveShadow>
        <boxGeometry args={[0.24, 4.3, 5.4]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          color="#d9be9f"
          roughness={0.84}
        />
      </mesh>
      <mesh position={[3.72, 2.2, 1.0]} receiveShadow>
        <boxGeometry args={[0.24, 4.3, 5.4]} />
        <meshStandardMaterial
          map={plaster.map}
          normalMap={plaster.normalMap}
          color="#d9be9f"
          roughness={0.84}
        />
      </mesh>

      {/* Interior Patisserie Shelves, Jars, Rolling Pin & Vintage Clock */}
      <group position={[0.95, 2.18, -1.32]}>
        <mesh castShadow>
          <boxGeometry args={[3.4, 0.09, 0.42]} />
          <meshStandardMaterial map={wood.map} color="#58321e" roughness={0.58} />
        </mesh>
        {/* Apothecary Canisters on Upper Shelf */}
        {[-1.25, -0.7, -0.15, 0.42, 0.98].map((jx, idx) => (
          <group key={idx} position={[jx, 0.2, 0]}>
            <mesh castShadow>
              <cylinderGeometry args={[0.11, 0.11, 0.28 + (idx % 2) * 0.07, 16]} />
              <meshPhysicalMaterial
                color={idx % 2 === 0 ? "#ffe7c2" : "#f7b5c6"}
                roughness={0.18}
                transmission={0.35}
                transparent
                opacity={0.88}
              />
            </mesh>
            <mesh position={[0, 0.18 + (idx % 2) * 0.035, 0]}>
              <cylinderGeometry args={[0.085, 0.085, 0.05, 14]} />
              <meshStandardMaterial color="#b37846" roughness={0.7} />
            </mesh>
          </group>
        ))}
      </group>

      {/* Lower Back Shelf with Pastries & Copper Pots */}
      <group position={[1.15, 1.56, -1.32]}>
        <mesh castShadow>
          <boxGeometry args={[2.9, 0.08, 0.38]} />
          <meshStandardMaterial map={wood.map} color="#58321e" roughness={0.58} />
        </mesh>
        {[-0.85, -0.25, 0.35, 0.95].map((px, i) => (
          <mesh key={i} position={[px, 0.11, 0]} castShadow>
            <torusGeometry args={[0.1, 0.045, 12, 20]} />
            <meshStandardMaterial
              color={i % 2 === 0 ? "#c87d4b" : "#d99a5b"}
              roughness={0.62}
            />
          </mesh>
        ))}
      </group>

      {/* Vintage Midnight Patisserie Wall Clock */}
      <group position={[-1.45, 2.65, -1.46]}>
        <mesh rotation={[Math.PI / 2, 0, 0]}>
          <cylinderGeometry args={[0.36, 0.38, 0.08, 28]} />
          <meshStandardMaterial color="#b98344" metalness={0.78} roughness={0.28} />
        </mesh>
        <mesh position={[0, 0, 0.045]}>
          <circleGeometry args={[0.3, 28]} />
          <meshStandardMaterial color="#fff6e6" roughness={0.4} />
        </mesh>
        {/* Clock hands near midnight */}
        <mesh position={[0, 0.08, 0.052]}>
          <boxGeometry args={[0.022, 0.16, 0.01]} />
          <meshStandardMaterial color="#2c1912" />
        </mesh>
        <mesh position={[0.04, 0.01, 0.052]} rotation={[0, 0, -Math.PI / 2.2]}>
          <boxGeometry args={[0.018, 0.11, 0.01]} />
          <meshStandardMaterial color="#2c1912" />
        </mesh>
      </group>

      {/* Warm Brass Pendant Lamps Inside */}
      {[-1.35, 1.35].map((px) => (
        <group key={`pendant-${px}`} position={[px, 3.35, 1.35]}>
          <mesh position={[0, 0.4, 0]}>
            <cylinderGeometry args={[0.015, 0.015, 0.8, 8]} />
            <meshStandardMaterial color="#2a1b16" metalness={0.7} roughness={0.35} />
          </mesh>
          <mesh>
            <coneGeometry args={[0.24, 0.2, 20]} />
            <meshStandardMaterial color="#c98042" metalness={0.72} roughness={0.28} />
          </mesh>
          <mesh position={[0, -0.07, 0]}>
            <sphereGeometry args={[0.075, 14, 12]} />
            <meshStandardMaterial
              color="#fff0c9"
              emissive="#ffbd5c"
              emissiveIntensity={1.6}
            />
          </mesh>
        </group>
      ))}

      {/* Honed Travertine & Walnut Butcher-Block Baking Counter (Top Surface Y = 1.02) */}
      <group position={[0, 0.14, 1.6]}>
        {/* Walnut Cabinetry Base */}
        <mesh position={[0, 0.4, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.72, 0.8, 1.12]} />
          <meshStandardMaterial
            map={wood.map}
            normalMap={wood.normalMap}
            color="#663922"
            roughness={0.62}
          />
        </mesh>
        {/* Decorative Front Cabinet Panels */}
        {[-1.15, 0, 1.15].map((cx) => (
          <mesh key={cx} position={[cx, 0.4, 0.57]} castShadow>
            <boxGeometry args={[0.92, 0.56, 0.03]} />
            <meshStandardMaterial map={wood.map} color="#532d19" roughness={0.65} />
          </mesh>
        ))}
        {/* Honed Warm Travertine Stone Countertop (0.80 + 0.08/2 -> top at local 0.88 => world 1.02) */}
        <mesh position={[0, 0.84, 0]} castShadow receiveShadow>
          <boxGeometry args={[3.92, 0.08, 1.24]} />
          <meshStandardMaterial
            color="#d8c3a5"
            roughness={0.58}
            metalness={0.04}
          />
        </mesh>
      </group>

      {/* Exterior Facade & Interactive Entrance Door (hidden inside so camera is never blocked) */}
      {showFrontFacade && (
        <group>
          <mesh position={[0, 4.88, 1.05]} rotation={[0, Math.PI / 4, 0]} castShadow>
            <coneGeometry args={[5.75, 2.15, 4]} />
            <meshStandardMaterial color="#683124" roughness={0.78} />
          </mesh>
          <mesh position={[0, 4.02, 1.05]} castShadow>
            <boxGeometry args={[7.9, 0.2, 5.8]} />
            <meshStandardMaterial map={wood.map} color="#4d2b1a" roughness={0.68} />
          </mesh>
          <mesh position={[-2.2, 5.25, -0.1]} castShadow>
            <boxGeometry args={[0.58, 1.35, 0.58]} />
            <meshStandardMaterial color="#7d4032" roughness={0.88} />
          </mesh>

          {/* Front Left & Right Facade Walls */}
          <mesh position={[-2.26, 2.08, 3.6]} castShadow receiveShadow>
            <boxGeometry args={[3.1, 4.0, 0.24]} />
            <meshStandardMaterial
              map={plaster.map}
              normalMap={plaster.normalMap}
              color="#ebd9c3"
              roughness={0.8}
            />
          </mesh>
          <mesh position={[2.26, 2.08, 3.6]} castShadow receiveShadow>
            <boxGeometry args={[3.1, 4.0, 0.24]} />
            <meshStandardMaterial
              map={plaster.map}
              normalMap={plaster.normalMap}
              color="#ebd9c3"
              roughness={0.8}
            />
          </mesh>
          {/* Header Wall above Door */}
          <mesh position={[0, 3.22, 3.6]} castShadow receiveShadow>
            <boxGeometry args={[1.48, 1.72, 0.24]} />
            <meshStandardMaterial
              map={plaster.map}
              normalMap={plaster.normalMap}
              color="#ebd9c3"
              roughness={0.8}
            />
          </mesh>

          {/* Striped Patisserie Awning */}
          <group position={[0, 2.6, 4.05]} rotation={[0.36, 0, 0]}>
            {Array.from({ length: 13 }).map((_, idx) => (
              <mesh key={idx} position={[-2.64 + idx * 0.44, 0, 0]} castShadow>
                <boxGeometry args={[0.44, 0.1, 0.96]} />
                <meshStandardMaterial
                  color={idx % 2 === 0 ? "#d4556b" : "#fff2dc"}
                  roughness={0.72}
                />
              </mesh>
            ))}
          </group>

          {/* Illuminated Signboard: NEETRA'S LITTLE BAKERY */}
          <group position={[0, 3.44, 3.84]}>
            <mesh castShadow>
              <boxGeometry args={[3.55, 0.8, 0.14]} />
              <meshStandardMaterial
                map={wood.map}
                color="#2d1710"
                roughness={0.45}
                metalness={0.22}
              />
            </mesh>
            <mesh position={[0, 0, 0.075]}>
              <planeGeometry args={[3.35, 0.66]} />
              <meshStandardMaterial
                map={signTex}
                emissiveMap={signTex}
                emissive="#ffcf80"
                emissiveIntensity={signLit ? 0.95 : 0.15}
                roughness={0.35}
              />
            </mesh>
          </group>

          {/* Glowing Paned Windows + Flower Boxes */}
          {[-2.24, 2.24].map((wx) => (
            <group key={`win-${wx}`} position={[wx, 1.72, 3.72]}>
              <mesh>
                <boxGeometry args={[1.5, 1.28, 0.12]} />
                <meshStandardMaterial map={wood.map} color="#4e2a1b" roughness={0.62} />
              </mesh>
              <mesh position={[0, 0, 0.045]}>
                <planeGeometry args={[1.28, 1.06]} />
                <meshStandardMaterial
                  color="#ffd68c"
                  emissive="#ffae4a"
                  emissiveIntensity={1.2}
                  roughness={0.2}
                />
              </mesh>
              <mesh position={[0, 0, 0.068]}>
                <boxGeometry args={[1.3, 0.06, 0.04]} />
                <meshStandardMaterial color="#4e2a1b" roughness={0.6} />
              </mesh>
              <mesh position={[0, 0, 0.068]}>
                <boxGeometry args={[0.06, 1.08, 0.04]} />
                <meshStandardMaterial color="#4e2a1b" roughness={0.6} />
              </mesh>
              <group position={[0, -0.76, 0.22]}>
                <mesh castShadow>
                  <boxGeometry args={[1.42, 0.24, 0.34]} />
                  <meshStandardMaterial map={wood.map} color="#5c3420" roughness={0.72} />
                </mesh>
                {[-0.44, -0.22, 0, 0.22, 0.44].map((fx, fi) => (
                  <group key={fi} position={[fx, 0.18, 0]}>
                    <mesh>
                      <sphereGeometry args={[0.14, 10, 10]} />
                      <meshStandardMaterial color="#3c6e47" roughness={0.85} />
                    </mesh>
                    <mesh position={[0.03, 0.09, 0.05]}>
                      <sphereGeometry args={[0.055, 10, 10]} />
                      <meshStandardMaterial
                        color={fi % 2 === 0 ? "#f28ba8" : "#ffd67c"}
                        roughness={0.55}
                      />
                    </mesh>
                  </group>
                ))}
              </group>
            </group>
          ))}

          {/* Potted Plants flanking Entrance */}
          {[-1.12, 1.12].map((px) => (
            <group key={`pot-${px}`} position={[px, 0.14, 4.02]}>
              <mesh position={[0, 0.16, 0]} castShadow>
                <cylinderGeometry args={[0.2, 0.14, 0.32, 16]} />
                <meshStandardMaterial color="#b35e42" roughness={0.78} />
              </mesh>
              <mesh position={[0, 0.42, 0]} castShadow>
                <sphereGeometry args={[0.24, 14, 14]} />
                <meshStandardMaterial color="#3a6b44" roughness={0.88} />
              </mesh>
              <mesh position={[0.08, 0.56, 0.06]}>
                <sphereGeometry args={[0.06, 10, 10]} />
                <meshStandardMaterial color="#f5a2b8" roughness={0.6} />
              </mesh>
            </group>
          ))}

          {/* Wrought-Iron Street Lamps */}
          {[-3.9, 3.9].map((lx) => (
            <group key={`lamp-${lx}`} position={[lx, 0, 4.65]}>
              <mesh position={[0, 1.35, 0]} castShadow>
                <cylinderGeometry args={[0.055, 0.085, 2.7, 14]} />
                <meshStandardMaterial color="#232733" roughness={0.38} metalness={0.75} />
              </mesh>
              <mesh position={[0, 0.14, 0]} castShadow>
                <cylinderGeometry args={[0.16, 0.22, 0.28, 14]} />
                <meshStandardMaterial color="#232733" roughness={0.4} metalness={0.72} />
              </mesh>
              <mesh position={[0, 2.82, 0]}>
                <sphereGeometry args={[0.21, 18, 16]} />
                <meshStandardMaterial
                  color="#ffe5a3"
                  emissive="#ffbd59"
                  emissiveIntensity={1.6}
                  roughness={0.2}
                />
              </mesh>
              <mesh position={[0, 3.04, 0]}>
                <coneGeometry args={[0.26, 0.16, 8]} />
                <meshStandardMaterial color="#232733" roughness={0.4} metalness={0.72} />
              </mesh>
              <pointLight
                position={[0, 2.8, 0.2]}
                color="#ffc773"
                intensity={2.8}
                distance={8.5}
                decay={2}
              />
            </group>
          ))}

          {/* Interactive Wooden Entrance Door */}
          <group
            ref={doorPivotRef}
            position={[-0.7, 0.12, 3.6]}
            onClick={(e) => {
              e.stopPropagation();
              onDoorClick();
            }}
          >
            <group position={[0.7, 1.12, 0]}>
              <mesh castShadow receiveShadow>
                <boxGeometry args={[1.38, 2.24, 0.12]} />
                <meshStandardMaterial
                  map={wood.map}
                  normalMap={wood.normalMap}
                  roughnessMap={wood.roughnessMap}
                  color="#784226"
                  roughness={0.58}
                />
              </mesh>
              <mesh position={[0, 0.4, 0.065]}>
                <planeGeometry args={[0.68, 0.74]} />
                <meshStandardMaterial
                  color="#ffe1a8"
                  emissive="#ffb65c"
                  emissiveIntensity={1.2}
                  roughness={0.2}
                />
              </mesh>
              <mesh position={[0.5, -0.05, 0.1]}>
                <sphereGeometry args={[0.055, 14, 14]} />
                <meshStandardMaterial color="#f5c469" metalness={0.85} roughness={0.22} />
              </mesh>
            </group>
          </group>

          <pointLight
            ref={spillLightRef}
            position={[0, 1.55, 4.0]}
            color="#ffbe6b"
            intensity={1.0}
            distance={8.5}
            decay={1.8}
          />
        </group>
      )}
    </group>
  );
};
