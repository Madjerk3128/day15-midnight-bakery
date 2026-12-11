import React, { useMemo, useRef, useState } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { INGREDIENTS } from "../data/bakeryData";
import type {
  BakerySceneId,
  IngredientDefinition,
  IngredientId,
} from "../types/bakery";
import { getStrawberryTextures, getWoodTextures } from "../utils/bakeryTextures";

interface IngredientsAndBowlProps {
  scene: BakerySceneId;
  addedIds: IngredientId[];
  selectedId: IngredientId | null;
  mixProgress: number;
  mixPulse: number;
  reducedMotion: boolean;
  onSelectIngredient: (id: IngredientId) => void;
  onAddIngredient: (id: IngredientId) => void;
  onTapBowl: () => void;
  onTapSpoon: () => void;
  onDragStateChange: (dragging: boolean) => void;
}

// Countertop surface is strictly y = 1.02; positioned so Teddy reaches bowl cleanly
const BOWL_POS = new THREE.Vector3(0, 1.02, 1.28);

function createHeartGeometry(): THREE.ExtrudeGeometry {
  const shape = new THREE.Shape();
  shape.moveTo(0, 0.04);
  shape.bezierCurveTo(0, 0.11, -0.1, 0.12, -0.1, 0.04);
  shape.bezierCurveTo(-0.1, -0.02, -0.02, -0.07, 0, -0.11);
  shape.bezierCurveTo(0.02, -0.07, 0.1, -0.02, 0.1, 0.04);
  shape.bezierCurveTo(0.1, 0.12, 0, 0.11, 0, 0.04);

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: 0.042,
    bevelEnabled: true,
    bevelSegments: 4,
    steps: 1,
    bevelSize: 0.015,
    bevelThickness: 0.015,
  });
  geo.center();
  return geo;
}

function createBowlLatheGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.21, 0.0),
    new THREE.Vector2(0.24, 0.04),
    new THREE.Vector2(0.32, 0.15),
    new THREE.Vector2(0.37, 0.27),
    new THREE.Vector2(0.385, 0.295),
    new THREE.Vector2(0.355, 0.295),
    new THREE.Vector2(0.31, 0.16),
    new THREE.Vector2(0.22, 0.045),
    new THREE.Vector2(0.0, 0.035),
  ];
  return new THREE.LatheGeometry(pts, 36);
}

function createStrawberryGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.028, 0.016),
    new THREE.Vector2(0.078, 0.075),
    new THREE.Vector2(0.105, 0.155),
    new THREE.Vector2(0.095, 0.215),
    new THREE.Vector2(0.045, 0.242),
    new THREE.Vector2(0.0, 0.246),
  ];
  return new THREE.LatheGeometry(pts, 28);
}

function createHoneyJarGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.092, 0.0),
    new THREE.Vector2(0.112, 0.035),
    new THREE.Vector2(0.112, 0.155),
    new THREE.Vector2(0.088, 0.19),
    new THREE.Vector2(0.074, 0.22),
    new THREE.Vector2(0.082, 0.232),
  ];
  return new THREE.LatheGeometry(pts, 24);
}

function createChocoDropGeometry(): THREE.LatheGeometry {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.036, 0.0),
    new THREE.Vector2(0.034, 0.018),
    new THREE.Vector2(0.016, 0.042),
    new THREE.Vector2(0.002, 0.068),
  ];
  return new THREE.LatheGeometry(pts, 16);
}

interface IngredientPropMeshProps {
  item: IngredientDefinition;
  isSelected: boolean;
  isAdded: boolean;
  isFlying: boolean;
  flyProgress: number;
  reducedMotion: boolean;
  dragPosition: THREE.Vector3 | null;
  onSelect: () => void;
  onDragStart: () => void;
  onDragMove: (pos: THREE.Vector3) => void;
  onDragEnd: (pos: THREE.Vector3) => void;
}

const IngredientPropMesh: React.FC<IngredientPropMeshProps> = ({
  item,
  isSelected,
  isAdded,
  isFlying,
  flyProgress,
  reducedMotion,
  dragPosition,
  onSelect,
  onDragStart,
  onDragMove,
  onDragEnd,
}) => {
  const groupRef = useRef<THREE.Group>(null);
  const { camera, raycaster } = useThree();
  const draggingRef = useRef(false);
  const movedRef = useRef(false);
  const startPointer = useRef({ x: 0, y: 0 });
  const counterPlane = useMemo(
    () => new THREE.Plane(new THREE.Vector3(0, 1, 0), -1.08),
    []
  );
  const hitVec = useMemo(() => new THREE.Vector3(), []);

  const strawberryTex = useMemo(() => getStrawberryTextures(), []);
  const wood = useMemo(() => getWoodTextures(), []);
  const heartGeo = useMemo(() => createHeartGeometry(), []);
  const berryGeo = useMemo(() => createStrawberryGeometry(), []);
  const jarGeo = useMemo(() => createHoneyJarGeometry(), []);
  const chipGeo = useMemo(() => createChocoDropGeometry(), []);

  useFrame((state) => {
    if (!groupRef.current) return;
    if (isAdded && !isFlying) {
      groupRef.current.visible = false;
      return;
    }
    groupRef.current.visible = true;

    const t = state.clock.elapsedTime;
    const base = new THREE.Vector3(...item.counterPosition);

    if (isFlying) {
      const p = THREE.MathUtils.clamp(flyProgress, 0, 1);
      const target = BOWL_POS.clone().add(new THREE.Vector3(0, 0.22, 0));
      const pos = base.clone().lerp(target, p);
      pos.y += Math.sin(p * Math.PI) * 0.65;
      groupRef.current.position.copy(pos);
      groupRef.current.scale.setScalar(1 - p * 0.55);
      groupRef.current.rotation.y += 0.14;
      return;
    }

    if (dragPosition) {
      groupRef.current.position.copy(dragPosition);
      groupRef.current.position.y = 1.18;
      groupRef.current.scale.setScalar(1.16);
      return;
    }

    const lift = isSelected
      ? 0.075 + (reducedMotion ? 0 : Math.sin(t * 3.2) * 0.015)
      : 0;
    groupRef.current.position.set(base.x, base.y + lift, base.z);
    groupRef.current.scale.setScalar(isSelected ? 1.14 : 1.0);
    if (!reducedMotion && isSelected) {
      groupRef.current.rotation.y = t * 1.1;
    } else {
      groupRef.current.rotation.y = 0;
    }
  });

  return (
    <group
      ref={groupRef}
      position={item.counterPosition}
      onPointerDown={(e) => {
        if (isAdded || isFlying) return;
        e.stopPropagation();
        draggingRef.current = true;
        movedRef.current = false;
        startPointer.current = { x: e.clientX, y: e.clientY };
        (e.target as HTMLElement | null)?.setPointerCapture?.(e.pointerId);
        onDragStart();
      }}
      onPointerMove={(e) => {
        if (!draggingRef.current) return;
        e.stopPropagation();
        const dist = Math.hypot(
          e.clientX - startPointer.current.x,
          e.clientY - startPointer.current.y
        );
        if (dist > 8) movedRef.current = true;
        raycaster.setFromCamera(e.pointer, camera);
        if (raycaster.ray.intersectPlane(counterPlane, hitVec)) {
          onDragMove(hitVec.clone());
        }
      }}
      onPointerUp={(e) => {
        if (!draggingRef.current) return;
        e.stopPropagation();
        draggingRef.current = false;
        if (!movedRef.current) {
          onSelect();
          onDragEnd(new THREE.Vector3(...item.counterPosition));
        } else {
          onDragEnd(hitVec.clone());
        }
      }}
    >
      {/* Porcelain Patisserie Plate / Pedestal under every ingredient */}
      <mesh position={[0, 0.014, 0]} castShadow receiveShadow>
        <cylinderGeometry args={[0.165, 0.135, 0.028, 24]} />
        <meshStandardMaterial color="#fff6e8" roughness={0.22} metalness={0.06} />
      </mesh>
      <mesh position={[0, 0.028, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry args={[0.158, 0.008, 8, 24]} />
        <meshStandardMaterial
          color={isSelected ? item.glowColor : "#e6b868"}
          emissive={isSelected ? item.glowColor : "#000000"}
          emissiveIntensity={isSelected ? 0.75 : 0}
          metalness={0.78}
          roughness={0.24}
        />
      </mesh>

      {/* 1. HAPPINESS — Sculpted Glazed Strawberry */}
      {item.id === "happiness" && (
        <group position={[0, 0.028, 0]} rotation={[0.14, 0.3, -0.08]}>
          <mesh geometry={berryGeo} castShadow>
            <meshPhysicalMaterial
              map={strawberryTex.map}
              normalMap={strawberryTex.normalMap}
              normalScale={new THREE.Vector2(1.2, 1.2)}
              roughness={0.22}
              clearcoat={0.85}
              clearcoatRoughness={0.12}
              emissive="#ff476c"
              emissiveIntensity={isSelected ? 0.32 : 0.08}
            />
          </mesh>
          {/* 5 Leafy Calyx Sepals + Stem */}
          {Array.from({ length: 5 }).map((_, i) => {
            const a = (i / 5) * Math.PI * 2;
            return (
              <mesh
                key={i}
                position={[Math.cos(a) * 0.042, 0.24, Math.sin(a) * 0.042]}
                rotation={[0.45 * Math.sin(a), -a, -0.45 * Math.cos(a)]}
                scale={[0.5, 0.16, 1.2]}
              >
                <sphereGeometry args={[0.045, 8, 8]} />
                <meshStandardMaterial color="#387d3c" roughness={0.62} />
              </mesh>
            );
          })}
          <mesh position={[0, 0.268, 0]}>
            <cylinderGeometry args={[0.008, 0.012, 0.05, 8]} />
            <meshStandardMaterial color="#4c8c42" roughness={0.65} />
          </mesh>
        </group>
      )}

      {/* 2. COURAGE — Golden Honey Jar + Dipper */}
      {item.id === "courage" && (
        <group position={[0, 0.028, 0]}>
          {/* Inner glowing golden honey */}
          <mesh position={[0, 0.085, 0]}>
            <cylinderGeometry args={[0.094, 0.096, 0.145, 20]} />
            <meshStandardMaterial
              color="#f29b1d"
              emissive="#f59e0b"
              emissiveIntensity={isSelected ? 0.55 : 0.25}
              roughness={0.16}
            />
          </mesh>
          {/* Glass Apothecary Jar */}
          <mesh geometry={jarGeo} castShadow>
            <meshPhysicalMaterial
              color="#fff8e8"
              transmission={0.72}
              transparent
              opacity={0.72}
              roughness={0.08}
              ior={1.5}
              clearcoat={1}
            />
          </mesh>
          {/* Linen Ribbon Collar */}
          <mesh position={[0, 0.195, 0]} rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[0.082, 0.01, 8, 20]} />
            <meshStandardMaterial color="#e07a5f" roughness={0.7} />
          </mesh>
          {/* Cork Stopper */}
          <mesh position={[0, 0.245, 0]} castShadow>
            <cylinderGeometry args={[0.068, 0.06, 0.055, 16]} />
            <meshStandardMaterial color="#b38052" roughness={0.88} />
          </mesh>
          {/* Leaning Wooden Honey Dipper */}
          <group position={[0.11, 0.11, 0.04]} rotation={[0.2, 0, -0.55]}>
            <mesh position={[0, 0.05, 0]}>
              <cylinderGeometry args={[0.008, 0.008, 0.2, 10]} />
              <meshStandardMaterial map={wood.map} color="#9e6238" roughness={0.55} />
            </mesh>
            <mesh position={[0, -0.04, 0]}>
              <sphereGeometry args={[0.024, 12, 10]} />
              <meshStandardMaterial color="#f5a623" roughness={0.2} />
            </mesh>
          </group>
        </group>
      )}

      {/* 3. KINDNESS — Pink Sugar Crystals */}
      {item.id === "kindness" && (
        <group position={[0, 0.028, 0]}>
          {[
            [0, 0.055, 0, 0.15, 0.048],
            [-0.048, 0.042, 0.028, 0.45, 0.038],
            [0.048, 0.045, -0.02, -0.35, 0.042],
            [-0.02, 0.042, -0.048, 0.6, 0.036],
            [0.035, 0.038, 0.048, -0.5, 0.034],
            [0.01, 0.085, 0.01, 0.25, 0.032],
          ].map(([cx, cy, cz, rot, rad], i) => (
            <mesh
              key={i}
              position={[cx, cy, cz]}
              rotation={[rot, i * 0.8, rot * 0.5]}
              scale={[1, 1.35, 1]}
              castShadow
            >
              <octahedronGeometry args={[rad, 0]} />
              <meshPhysicalMaterial
                color="#ff9ec4"
                emissive="#f472b6"
                emissiveIntensity={isSelected ? 0.45 : 0.16}
                roughness={0.08}
                metalness={0.05}
                clearcoat={1}
                transmission={0.35}
                transparent
                opacity={0.92}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* 4. NAUGHTINESS — Sculpted Chocolate Chips */}
      {item.id === "naughtiness" && (
        <group position={[0, 0.028, 0]}>
          {[
            [0, 0, 0],
            [-0.055, 0, 0.035],
            [0.055, 0, 0.03],
            [0.03, 0, -0.055],
            [-0.042, 0, -0.048],
            [0, 0.045, 0.008],
          ].map(([cx, cy, cz], i) => (
            <mesh
              key={i}
              geometry={chipGeo}
              position={[cx, cy, cz]}
              rotation={[0, i * 1.1, 0]}
              castShadow
            >
              <meshPhysicalMaterial
                color="#472315"
                roughness={0.22}
                metalness={0.08}
                clearcoat={0.55}
                clearcoatRoughness={0.25}
              />
            </mesh>
          ))}
        </group>
      )}

      {/* 5. LOVE — Ruby Heart-Shaped Candy */}
      {item.id === "love" && (
        <group position={[0, 0.125, 0]} rotation={[0.18, 0, 0]}>
          <mesh geometry={heartGeo} castShadow>
            <meshPhysicalMaterial
              color="#e62e5c"
              emissive="#ff4778"
              emissiveIntensity={isSelected ? 0.5 : 0.18}
              roughness={0.1}
              clearcoat={1}
              clearcoatRoughness={0.06}
              transmission={0.28}
              transparent
              opacity={0.95}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};

export const IngredientsAndBowl: React.FC<IngredientsAndBowlProps> = ({
  scene,
  addedIds,
  selectedId,
  mixProgress,
  mixPulse,
  reducedMotion,
  onSelectIngredient,
  onAddIngredient,
  onTapBowl,
  onTapSpoon,
  onDragStateChange,
}) => {
  const [flyingId, setFlyingId] = useState<IngredientId | null>(null);
  const flyProgressRef = useRef(0);
  const [flyProgressState, setFlyProgressState] = useState(0);
  const [dragState, setDragState] = useState<{
    id: IngredientId;
    pos: THREE.Vector3;
  } | null>(null);

  const bowlGroupRef = useRef<THREE.Group>(null);
  const swirlRef = useRef<THREE.Mesh>(null);
  const sparkleGroupRef = useRef<THREE.Group>(null);
  const stirBoostRef = useRef(0);
  const prevMixPulse = useRef(mixPulse);

  const bowlGeo = useMemo(() => createBowlLatheGeometry(), []);

  const visibleInBowlStage =
    scene === "meet-teddy" || scene === "ingredients" || scene === "mixing";

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (flyingId) {
      flyProgressRef.current += dt * 1.9;
      if (flyProgressRef.current >= 1) {
        const doneId = flyingId;
        setFlyingId(null);
        flyProgressRef.current = 0;
        setFlyProgressState(0);
        onAddIngredient(doneId);
      } else {
        setFlyProgressState(flyProgressRef.current);
      }
    }

    if (mixPulse !== prevMixPulse.current) {
      prevMixPulse.current = mixPulse;
      stirBoostRef.current = 1.0;
    }
    if (stirBoostRef.current > 0) {
      stirBoostRef.current = Math.max(0, stirBoostRef.current - dt * 1.5);
    }

    if (bowlGroupRef.current && !reducedMotion) {
      const wobble = stirBoostRef.current * 0.045;
      bowlGroupRef.current.rotation.z = Math.sin(t * 14) * wobble;
      bowlGroupRef.current.scale.setScalar(1 + stirBoostRef.current * 0.03);
    }

    if (swirlRef.current && scene === "mixing" && !reducedMotion) {
      swirlRef.current.rotation.z -= dt * (2.2 + stirBoostRef.current * 6.5);
    }

    if (sparkleGroupRef.current && !reducedMotion) {
      sparkleGroupRef.current.rotation.y = t * 0.7;
      sparkleGroupRef.current.position.y = 0.25 + Math.sin(t * 2.2) * 0.025;
    }
  });

  if (!visibleInBowlStage) return null;

  const batterFillRatio = Math.min(1, addedIds.length / 5);

  return (
    <group>
      {/* Fluted Ceramic Mixing Bowl grounded flush on counter (y = 1.02) */}
      <group
        ref={bowlGroupRef}
        position={[BOWL_POS.x, BOWL_POS.y, BOWL_POS.z]}
        onClick={(e) => {
          e.stopPropagation();
          if (scene === "ingredients" && selectedId && !flyingId) {
            setFlyingId(selectedId);
            flyProgressRef.current = 0;
          } else if (scene === "mixing") {
            onTapSpoon();
          } else {
            onTapBowl();
          }
        }}
      >
        <mesh geometry={bowlGeo} castShadow receiveShadow>
          <meshPhysicalMaterial
            color="#fff3e2"
            roughness={0.22}
            clearcoat={0.75}
            clearcoatRoughness={0.14}
          />
        </mesh>

        {/* Highlight Rim Ring when awaiting drop/tap */}
        <mesh position={[0, 0.295, 0]} rotation={[Math.PI / 2, 0, 0]}>
          <torusGeometry args={[0.37, 0.015, 10, 36]} />
          <meshStandardMaterial
            color={selectedId ? "#ffd166" : "#f28ba8"}
            emissive={selectedId ? "#ffbe4f" : "#000000"}
            emissiveIntensity={selectedId ? 0.55 : 0}
            roughness={0.3}
          />
        </mesh>

        {/* Creamy Golden Batter Surface */}
        {batterFillRatio > 0 && (
          <group position={[0, 0.06 + batterFillRatio * 0.14, 0]}>
            <mesh rotation={[-Math.PI / 2, 0, 0]}>
              <circleGeometry args={[0.22 + batterFillRatio * 0.1, 32]} />
              <meshStandardMaterial
                color={scene === "mixing" ? "#f9d6a5" : "#f5c29b"}
                emissive="#f5a962"
                emissiveIntensity={scene === "mixing" ? 0.18 + mixProgress * 0.18 : 0.08}
                roughness={0.35}
              />
            </mesh>
            {scene === "mixing" && (
              <mesh ref={swirlRef} position={[0, 0.004, 0]} rotation={[-Math.PI / 2, 0, 0]}>
                <ringGeometry args={[0.08, 0.18, 24]} />
                <meshBasicMaterial
                  color="#f79bb6"
                  transparent
                  opacity={0.45}
                />
              </mesh>
            )}
          </group>
        )}

        {/* Magic Sparkles above Bowl */}
        {(addedIds.length > 0 || scene === "mixing") && (
          <group ref={sparkleGroupRef} position={[0, 0.25, 0]}>
            {Array.from({ length: 7 }).map((_, idx) => {
              const ang = (idx / 7) * Math.PI * 2;
              const rad = 0.2 + (idx % 2) * 0.08;
              return (
                <mesh
                  key={idx}
                  position={[
                    Math.cos(ang) * rad,
                    (idx % 3) * 0.07,
                    Math.sin(ang) * rad,
                  ]}
                >
                  <octahedronGeometry args={[0.022, 0]} />
                  <meshBasicMaterial
                    color={idx % 2 === 0 ? "#ffd875" : "#ff94b8"}
                  />
                </mesh>
              );
            })}
          </group>
        )}
      </group>

      {/* Five Magical Ingredients on Counter during Ingredients Scene */}
      {scene === "ingredients" &&
        INGREDIENTS.map((item) => {
          const isAdded = addedIds.includes(item.id);
          const isFlying = flyingId === item.id;
          const isSelected = selectedId === item.id;
          const activeDrag =
            dragState && dragState.id === item.id ? dragState.pos : null;

          return (
            <IngredientPropMesh
              key={item.id}
              item={item}
              isSelected={isSelected}
              isAdded={isAdded}
              isFlying={isFlying}
              flyProgress={isFlying ? flyProgressState : 0}
              reducedMotion={reducedMotion}
              dragPosition={activeDrag}
              onSelect={() => onSelectIngredient(item.id)}
              onDragStart={() => {
                onSelectIngredient(item.id);
                onDragStateChange(true);
              }}
              onDragMove={(pos) => setDragState({ id: item.id, pos })}
              onDragEnd={(pos) => {
                setDragState(null);
                onDragStateChange(false);
                if (pos.distanceTo(BOWL_POS) < 0.65 && !flyingId) {
                  setFlyingId(item.id);
                  flyProgressRef.current = 0;
                }
              }}
            />
          );
        })}
    </group>
  );
};
