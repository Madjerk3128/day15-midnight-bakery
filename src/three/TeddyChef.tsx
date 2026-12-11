import React, { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { BakerySceneId, TeddyMood } from "../types/bakery";
import { getTeddyFurTextures, getWoodTextures } from "../utils/bakeryTextures";

interface TeddyChefProps {
  scene: BakerySceneId;
  mood: TeddyMood;
  reducedMotion: boolean;
  mixPulse: number;
  ingredientReactionNonce: number;
  onTap?: () => void;
  onSpoonTap?: () => void;
}

/**
 * Pixar-inspired Plush Teddy Chef with layered fur shells, natural blinking,
 * breathing, head tilting, waving, and physically holding & stirring the carved
 * wooden mixing spoon inside the ceramic bowl during mixing.
 */
export const TeddyChef: React.FC<TeddyChefProps> = ({
  scene,
  mood,
  reducedMotion,
  mixPulse,
  ingredientReactionNonce,
  onTap,
  onSpoonTap,
}) => {
  const rootRef = useRef<THREE.Group>(null);
  const torsoRef = useRef<THREE.Group>(null);
  const headRef = useRef<THREE.Group>(null);
  const leftArmRef = useRef<THREE.Group>(null);
  const rightArmRef = useRef<THREE.Group>(null);
  const leftLegRef = useRef<THREE.Group>(null);
  const rightLegRef = useRef<THREE.Group>(null);
  const leftEyeRef = useRef<THREE.Group>(null);
  const rightEyeRef = useRef<THREE.Group>(null);

  const spoonGroupRef = useRef<THREE.Group>(null);
  const rightPawRef = useRef<THREE.Mesh>(null);
  const blinkTimerRef = useRef(2.4);
  const reactionTimerRef = useRef(0);
  const prevReactionNonce = useRef(ingredientReactionNonce);
  const stirAngleRef = useRef(0);
  const stirBoostRef = useRef(0);
  const prevMixPulse = useRef(mixPulse);

  // Reusable math vectors for exact zero-allocation spoon/paw kinematics
  const tmpGrip = useMemo(() => new THREE.Vector3(), []);
  const tmpTip = useMemo(() => new THREE.Vector3(), []);
  const tmpShoulder = useMemo(() => new THREE.Vector3(), []);
  const tmpDir = useMemo(() => new THREE.Vector3(), []);
  const tmpQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpParentQuat = useMemo(() => new THREE.Quaternion(), []);
  const tmpLocalGrip = useMemo(() => new THREE.Vector3(), []);
  const downAxis = useMemo(() => new THREE.Vector3(0, -1, 0), []);

  const fur = useMemo(() => getTeddyFurTextures(), []);
  const wood = useMemo(() => getWoodTextures(), []);

  const furMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: fur.map,
        normalMap: fur.normalMap,
        normalScale: new THREE.Vector2(0.85, 0.85),
        roughness: 0.9,
        metalness: 0.02,
      }),
    [fur]
  );

  const furShellMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        map: fur.fuzzAlpha,
        transparent: true,
        opacity: 0.42,
        roughness: 0.95,
        depthWrite: false,
      }),
    [fur]
  );

  const snoutMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#f2d6b3",
        normalMap: fur.normalMap,
        normalScale: new THREE.Vector2(0.42, 0.42),
        roughness: 0.82,
      }),
    [fur]
  );

  const apronMat = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: "#fff8ee",
        roughness: 0.76,
        metalness: 0.02,
      }),
    []
  );

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;

    if (ingredientReactionNonce !== prevReactionNonce.current) {
      prevReactionNonce.current = ingredientReactionNonce;
      reactionTimerRef.current = 1.2;
    }
    if (reactionTimerRef.current > 0) {
      reactionTimerRef.current = Math.max(0, reactionTimerRef.current - dt);
    }

    if (mixPulse !== prevMixPulse.current) {
      prevMixPulse.current = mixPulse;
      stirBoostRef.current = 1.0;
    }
    if (stirBoostRef.current > 0) {
      stirBoostRef.current = Math.max(0, stirBoostRef.current - dt * 1.5);
    }

    // Exact grounded target coordinates strictly behind counter (counter back edge z = 0.98)
    let targetPos: [number, number, number] = [0, 0.62, 0.65];
    let targetRotY = 0;
    if (scene === "entrance") {
      targetPos = [0.85, 0.0, 4.45];
      targetRotY = -0.22;
    } else if (scene === "meet-teddy" || scene === "ingredients") {
      targetPos = [0, 0.62, 0.65];
      targetRotY = 0;
    } else if (scene === "mixing") {
      // Positioned cleanly behind counter, aligned so right paw reaches bowl center (0, 1.14, 1.28)
      targetPos = [-0.14, 0.62, 0.68];
      targetRotY = 0.16;
    } else if (scene === "oven") {
      targetPos = [-1.42, 0.44, 0.38];
      targetRotY = -0.85;
    } else if (scene === "reveal") {
      targetPos = [-0.96, 0.62, 0.68];
      targetRotY = 0.34;
    }

    if (rootRef.current) {
      const lerpAlpha = reducedMotion ? 1 : 1 - Math.exp(-4.8 * dt);
      rootRef.current.position.x = THREE.MathUtils.lerp(
        rootRef.current.position.x,
        targetPos[0],
        lerpAlpha
      );
      rootRef.current.position.y = THREE.MathUtils.lerp(
        rootRef.current.position.y,
        targetPos[1],
        lerpAlpha
      );
      rootRef.current.position.z = THREE.MathUtils.lerp(
        rootRef.current.position.z,
        targetPos[2],
        lerpAlpha
      );
      rootRef.current.rotation.y = THREE.MathUtils.lerp(
        rootRef.current.rotation.y,
        targetRotY,
        lerpAlpha
      );
    }

    if (reducedMotion) {
      if (leftEyeRef.current && rightEyeRef.current) {
        leftEyeRef.current.scale.y = 1;
        rightEyeRef.current.scale.y = 1;
      }
      return;
    }

    // Natural blinking
    blinkTimerRef.current -= dt;
    let eyeScaleY = 1;
    if (blinkTimerRef.current <= 0) {
      const blinkProgress = -blinkTimerRef.current;
      if (blinkProgress < 0.16) {
        eyeScaleY = Math.max(0.08, Math.abs(Math.cos((blinkProgress / 0.16) * Math.PI)));
      } else {
        blinkTimerRef.current = 2.6 + (Math.sin(t * 1.7) + 1) * 1.1;
      }
    }
    if (leftEyeRef.current && rightEyeRef.current) {
      leftEyeRef.current.scale.y = eyeScaleY;
      rightEyeRef.current.scale.y = eyeScaleY;
    }

    const breathe = Math.sin(t * 2.3) * 0.018;
    const reacting = reactionTimerRef.current > 0;
    const happyHop =
      mood === "celebrating"
        ? Math.abs(Math.sin(t * 5.2)) * 0.12
        : mood === "waiting"
          ? Math.abs(Math.sin(t * 4.0)) * 0.04
          : reacting
            ? Math.sin((1.2 - reactionTimerRef.current) * Math.PI * 2.4) * 0.07
            : 0;

    if (torsoRef.current) {
      torsoRef.current.position.y = 0.42 + breathe + happyHop;
      torsoRef.current.scale.set(1 + breathe * 0.4, 1 - breathe * 0.25, 1 + breathe * 0.4);
      torsoRef.current.rotation.z =
        mood === "celebrating"
          ? Math.sin(t * 3.8) * 0.1
          : mood === "mixing"
            ? Math.sin(stirAngleRef.current) * 0.055
            : Math.sin(t * 1.2) * 0.02;
    }

    if (headRef.current) {
      const tilt =
        mood === "talking"
          ? Math.sin(t * 2.4) * 0.08
          : mood === "celebrating"
            ? Math.sin(t * 4.0) * 0.12
            : Math.sin(t * 1.1) * 0.06;
      const nod =
        mood === "talking"
          ? Math.sin(t * 4.2) * 0.045
          : reacting
            ? -0.12
            : mood === "mixing"
              ? 0.14
              : Math.sin(t * 1.8) * 0.025;
      headRef.current.rotation.z = tilt;
      headRef.current.rotation.x = nod;
      headRef.current.rotation.y = Math.sin(t * 0.85) * 0.07;
    }

    // Stirring kinematics: compute exact spoon grip inside bowl and aim both spoon & Teddy's right paw to it
    if (rightArmRef.current && leftArmRef.current) {
      if (scene === "mixing") {
        if (!reducedMotion) {
          stirAngleRef.current += dt * (2.6 + stirBoostRef.current * 8.2);
        }
        const s = stirAngleRef.current;

        // Exact world coordinates inside the mixing bowl at (0, 1.02, 1.28)
        tmpGrip.set(Math.cos(s) * 0.11, 1.48, 1.18 + Math.sin(s) * 0.08);
        tmpTip.set(-Math.cos(s) * 0.08, 1.13, 1.28 - Math.sin(s) * 0.08);

        // Aim spoon group directly from paw grip down into the batter center
        if (spoonGroupRef.current && spoonGroupRef.current.parent && rootRef.current) {
          rootRef.current.updateWorldMatrix(true, false);
          tmpLocalGrip.copy(tmpGrip);
          spoonGroupRef.current.parent.worldToLocal(tmpLocalGrip);
          spoonGroupRef.current.position.copy(tmpLocalGrip);
          tmpDir.copy(tmpTip).sub(tmpGrip).normalize();
          tmpQuat.setFromUnitVectors(downAxis, tmpDir);
          spoonGroupRef.current.parent.getWorldQuaternion(tmpParentQuat);
          spoonGroupRef.current.quaternion.copy(tmpParentQuat.invert().multiply(tmpQuat));
        }

        // Aim Teddy's right arm directly from shoulder to the spoon grip so paw touches the handle
        if (rightArmRef.current.parent) {
          rightArmRef.current.getWorldPosition(tmpShoulder);
          tmpDir.copy(tmpGrip).sub(tmpShoulder);
          const reachDist = tmpDir.length();
          tmpDir.normalize();
          rightArmRef.current.parent.getWorldQuaternion(tmpParentQuat);
          tmpQuat.setFromUnitVectors(downAxis, tmpDir);
          rightArmRef.current.quaternion.copy(tmpParentQuat.invert().multiply(tmpQuat));
          const armSpan = 0.34;
          const scaleReach = THREE.MathUtils.clamp(reachDist / armSpan, 0.9, 1.45);
          rightArmRef.current.scale.set(1, scaleReach, 1);
        }

        // Left paw rests gently near bowl side
        leftArmRef.current.scale.set(1, 1, 1);
        leftArmRef.current.rotation.set(-0.72, -0.18, 0.28);
      } else {
        rightArmRef.current.scale.set(1, 1, 1);
        leftArmRef.current.scale.set(1, 1, 1);
        if (mood === "waving" || scene === "entrance") {
          rightArmRef.current.rotation.set(-0.35, 0, -2.1 + Math.sin(t * 6.5) * 0.4);
          leftArmRef.current.rotation.set(0, 0, 0.42 + Math.sin(t * 2.0) * 0.07);
        } else if (mood === "celebrating") {
          rightArmRef.current.rotation.set(-0.25, 0, -2.3 + Math.sin(t * 6.2) * 0.32);
          leftArmRef.current.rotation.set(-0.25, 0, 2.3 - Math.sin(t * 6.2 + 0.5) * 0.32);
        } else if (reacting) {
          rightArmRef.current.rotation.set(0, 0, -1.8 + Math.sin(t * 12) * 0.32);
          leftArmRef.current.rotation.set(0, 0, 1.8 - Math.sin(t * 12) * 0.32);
        } else if (mood === "waiting") {
          rightArmRef.current.rotation.set(-0.45, 0, -0.58 + Math.sin(t * 5) * 0.12);
          leftArmRef.current.rotation.set(-0.45, 0, 0.58 - Math.sin(t * 5) * 0.12);
        } else {
          rightArmRef.current.rotation.set(-0.2, 0, -0.42 + Math.sin(t * 1.9) * 0.07);
          leftArmRef.current.rotation.set(-0.2, 0, 0.42 - Math.sin(t * 1.9) * 0.07);
        }
      }
    }

    if (leftLegRef.current && rightLegRef.current) {
      if (mood === "celebrating") {
        leftLegRef.current.rotation.x = Math.sin(t * 6) * 0.22;
        rightLegRef.current.rotation.x = -Math.sin(t * 6) * 0.22;
      } else {
        leftLegRef.current.rotation.x = 0;
        rightLegRef.current.rotation.x = 0;
      }
    }
  });

  return (
    <group
      ref={rootRef}
      position={[0.85, 0, 4.45]}
      onClick={(e) => {
        if (!onTap) return;
        e.stopPropagation();
        onTap();
      }}
    >
      <group ref={torsoRef} position={[0, 0.42, 0]}>
        {/* Plush Torso + Fuzz Shell */}
        <mesh castShadow receiveShadow material={furMat} scale={[1, 1.12, 0.94]}>
          <sphereGeometry args={[0.31, 28, 24]} />
        </mesh>
        <mesh material={furShellMat} scale={[1.04, 1.16, 0.98]}>
          <sphereGeometry args={[0.31, 24, 20]} />
        </mesh>

        {/* Cream Belly Patch */}
        <mesh position={[0, -0.02, 0.19]} material={snoutMat} scale={[0.85, 1.0, 0.6]}>
          <sphereGeometry args={[0.2, 20, 16]} />
        </mesh>

        {/* Fitted Miniature Chef Apron (form-fitting cylinder flush to torso, no floating box) */}
        <mesh position={[0, -0.02, 0.025]} rotation={[0.04, 0, 0]} material={apronMat} castShadow>
          <cylinderGeometry args={[0.255, 0.285, 0.38, 24, 1, false, -0.85, 1.7]} />
        </mesh>
        <mesh position={[0, 0.09, 0.282]}>
          <sphereGeometry args={[0.028, 14, 14]} />
          <meshStandardMaterial color="#f28ba8" roughness={0.45} />
        </mesh>

        {/* Left Arm */}
        <group ref={leftArmRef} position={[-0.29, 0.16, 0.04]}>
          <mesh position={[-0.08, -0.14, 0.04]} rotation={[0, 0, 0.3]} material={furMat} castShadow>
            <capsuleGeometry args={[0.085, 0.22, 10, 16]} />
          </mesh>
          <mesh position={[-0.14, -0.28, 0.08]} material={snoutMat}>
            <sphereGeometry args={[0.075, 16, 14]} />
          </mesh>
        </group>

        {/* Right Arm (aimed toward spoon grip during mixing) */}
        <group ref={rightArmRef} position={[0.29, 0.16, 0.04]}>
          <mesh position={[0, -0.16, 0]} material={furMat} castShadow>
            <capsuleGeometry args={[0.085, 0.22, 10, 16]} />
          </mesh>
          <mesh ref={rightPawRef} position={[0, -0.34, 0]} material={snoutMat}>
            <sphereGeometry args={[0.075, 16, 14]} />
          </mesh>
        </group>

        {/* Legs & Paws */}
        <group ref={leftLegRef} position={[-0.15, -0.28, 0.04]}>
          <mesh position={[0, -0.09, 0]} material={furMat} castShadow>
            <capsuleGeometry args={[0.095, 0.12, 10, 16]} />
          </mesh>
          <mesh position={[0, -0.18, 0.06]} scale={[1, 0.72, 1.35]} material={snoutMat}>
            <sphereGeometry args={[0.085, 16, 14]} />
          </mesh>
        </group>
        <group ref={rightLegRef} position={[0.15, -0.28, 0.04]}>
          <mesh position={[0, -0.09, 0]} material={furMat} castShadow>
            <capsuleGeometry args={[0.095, 0.12, 10, 16]} />
          </mesh>
          <mesh position={[0, -0.18, 0.06]} scale={[1, 0.72, 1.35]} material={snoutMat}>
            <sphereGeometry args={[0.085, 16, 14]} />
          </mesh>
        </group>

        {/* Head Assembly */}
        <group ref={headRef} position={[0, 0.48, 0.02]}>
          <mesh castShadow receiveShadow material={furMat} scale={[1.08, 0.96, 1]}>
            <sphereGeometry args={[0.27, 30, 24]} />
          </mesh>
          <mesh material={furShellMat} scale={[1.12, 1.0, 1.04]}>
            <sphereGeometry args={[0.27, 24, 20]} />
          </mesh>

          {/* Ears */}
          {[-1, 1].map((side) => (
            <group key={side} position={[side * 0.22, 0.2, -0.02]}>
              <mesh material={furMat} castShadow>
                <sphereGeometry args={[0.095, 18, 16]} />
              </mesh>
              <mesh position={[0, 0, 0.045]} material={snoutMat}>
                <sphereGeometry args={[0.056, 14, 12]} />
              </mesh>
            </group>
          ))}

          {/* Snout, Nose & Smile */}
          <mesh position={[0, -0.05, 0.22]} scale={[1.15, 0.88, 0.85]} material={snoutMat}>
            <sphereGeometry args={[0.11, 20, 16]} />
          </mesh>
          <mesh position={[0, -0.01, 0.305]} scale={[1.25, 0.9, 0.9]}>
            <sphereGeometry args={[0.036, 16, 14]} />
            <meshStandardMaterial color="#361c14" roughness={0.25} metalness={0.1} />
          </mesh>
          <mesh position={[0, -0.068, 0.295]} rotation={[0.2, 0, Math.PI]}>
            <torusGeometry args={[0.036, 0.006, 8, 16, Math.PI]} />
            <meshStandardMaterial color="#4a261b" roughness={0.5} />
          </mesh>

          {/* Rosy Cheeks */}
          {[-1, 1].map((side) => (
            <mesh key={`cheek-${side}`} position={[side * 0.16, -0.055, 0.21]} scale={[1.2, 0.8, 0.5]}>
              <sphereGeometry args={[0.042, 14, 12]} />
              <meshStandardMaterial color="#f48b9c" roughness={0.85} transparent opacity={0.62} />
            </mesh>
          ))}

          {/* Glossy Eyes with Catchlights */}
          <group ref={leftEyeRef} position={[-0.1, 0.05, 0.235]}>
            <mesh>
              <sphereGeometry args={[0.034, 16, 16]} />
              <meshStandardMaterial color="#181210" roughness={0.08} metalness={0.2} />
            </mesh>
            <mesh position={[0.01, 0.012, 0.026]}>
              <sphereGeometry args={[0.01, 10, 10]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>
          <group ref={rightEyeRef} position={[0.1, 0.05, 0.235]}>
            <mesh>
              <sphereGeometry args={[0.034, 16, 16]} />
              <meshStandardMaterial color="#181210" roughness={0.08} metalness={0.2} />
            </mesh>
            <mesh position={[0.01, 0.012, 0.026]}>
              <sphereGeometry args={[0.01, 10, 10]} />
              <meshBasicMaterial color="#ffffff" />
            </mesh>
          </group>

          {/* Pleated Chef Toque Hat */}
          <group position={[0, 0.24, -0.01]} rotation={[-0.1, 0, 0.06]}>
            <mesh position={[0, 0.05, 0]} material={apronMat} castShadow>
              <cylinderGeometry args={[0.145, 0.14, 0.11, 24]} />
            </mesh>
            <mesh position={[0, 0.15, 0]} scale={[1.15, 0.82, 1.15]} material={apronMat} castShadow>
              <sphereGeometry args={[0.165, 22, 18]} />
            </mesh>
            <mesh position={[-0.075, 0.16, 0.05]} material={apronMat}>
              <sphereGeometry args={[0.105, 16, 14]} />
            </mesh>
            <mesh position={[0.075, 0.16, 0.05]} material={apronMat}>
              <sphereGeometry args={[0.105, 16, 14]} />
            </mesh>
          </group>
        </group>
      </group>

      {/* Carved Wooden Mixing Spoon oriented from Teddy's paw directly into the bowl center */}
      {scene === "mixing" && (
        <group
          ref={spoonGroupRef}
          onClick={(e) => {
            if (!onSpoonTap) return;
            e.stopPropagation();
            onSpoonTap();
          }}
        >
          {/* Wooden Knob Pommel inside paw */}
          <mesh position={[0, 0.02, 0]}>
            <sphereGeometry args={[0.03, 12, 12]} />
            <meshStandardMaterial map={wood.map} color="#8a4e26" roughness={0.48} />
          </mesh>
          {/* Tapered Spoon Handle extending downward (-Y) into bowl */}
          <mesh position={[0, -0.2, 0]} castShadow>
            <cylinderGeometry args={[0.024, 0.017, 0.42, 14]} />
            <meshStandardMaterial
              map={wood.map}
              normalMap={wood.normalMap}
              color="#9e5e32"
              roughness={0.5}
            />
          </mesh>
          {/* Oval Carved Spoon Head submerged inside batter */}
          <mesh position={[0, -0.42, 0]} scale={[1.15, 1.45, 0.45]} castShadow>
            <sphereGeometry args={[0.068, 16, 14]} />
            <meshStandardMaterial
              map={wood.map}
              normalMap={wood.normalMap}
              color="#8c5028"
              roughness={0.48}
            />
          </mesh>
        </group>
      )}
    </group>
  );
};
