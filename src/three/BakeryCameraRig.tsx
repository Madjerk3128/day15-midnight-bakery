import React, { useEffect, useRef } from "react";
import { useFrame, useThree } from "@react-three/fiber";
import { OrbitControls } from "@react-three/drei";
import * as THREE from "three";
import type { OrbitControls as OrbitControlsImpl } from "three-stdlib";
import { SCENE_CAMERA_POSES } from "../data/bakeryData";
import type { BakerySceneId } from "../types/bakery";

interface BakeryCameraRigProps {
  scene: BakerySceneId;
  reducedMotion: boolean;
  freeOrbitEnabled?: boolean;
  draggingIngredient?: boolean;
  cakeOrbitActive?: boolean;
}

/**
 * Responsive mobile-first camera rig that switches seamlessly between portrait
 * mobile framing and widescreen desktop framing, smoothly transitioning across
 * all 6 scenes while keeping Teddy Chef and key interactive props centered.
 */
export const BakeryCameraRig: React.FC<BakeryCameraRigProps> = ({
  scene,
  reducedMotion,
  freeOrbitEnabled = true,
  draggingIngredient = false,
  cakeOrbitActive = false,
}) => {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const { size } = useThree();

  const desiredPos = useRef(new THREE.Vector3(0.4, 2.55, 11.4));
  const desiredTarget = useRef(new THREE.Vector3(0, 1.65, 2.2));
  const desiredFov = useRef(46);
  const transitioning = useRef(true);
  const userInteracting = useRef(false);

  const aspect = size.width / Math.max(1, size.height);
  const isPortrait = aspect < 0.92;

  useEffect(() => {
    const pose = isPortrait
      ? SCENE_CAMERA_POSES[scene].mobile
      : SCENE_CAMERA_POSES[scene].desktop;

    // Extra pull-back for ultra-narrow phones (360px wide)
    const narrowScale =
      isPortrait && aspect < 0.52 ? THREE.MathUtils.clamp(0.52 / aspect, 1.0, 1.24) : 1.0;

    const targetVec = new THREE.Vector3(...pose.target);
    const posVec = new THREE.Vector3(...pose.position);
    if (narrowScale > 1.0) {
      const offset = posVec.clone().sub(targetVec).multiplyScalar(narrowScale);
      posVec.copy(targetVec).add(offset);
    }

    desiredPos.current.copy(posVec);
    desiredTarget.current.copy(targetVec);
    desiredFov.current = pose.fov;
    transitioning.current = true;

    if (reducedMotion && controlsRef.current) {
      const cam = controlsRef.current.object;
      cam.position.copy(posVec);
      controlsRef.current.target.copy(targetVec);
      controlsRef.current.update();
      transitioning.current = false;
    }
  }, [scene, isPortrait, aspect, reducedMotion]);

  useFrame((state, delta) => {
    const dt = Math.min(delta, 0.05);
    const controls = controlsRef.current;
    const cam = state.camera;

    if ((cam as THREE.PerspectiveCamera).isPerspectiveCamera) {
      const persp = cam as THREE.PerspectiveCamera;
      if (Math.abs(persp.fov - desiredFov.current) > 0.15) {
        persp.fov = THREE.MathUtils.lerp(
          persp.fov,
          desiredFov.current,
          reducedMotion ? 1 : 1 - Math.exp(-4.5 * dt)
        );
        persp.updateProjectionMatrix();
      }
    }

    if (transitioning.current && !userInteracting.current) {
      const alpha = 1 - Math.exp(-3.1 * dt);
      cam.position.lerp(desiredPos.current, alpha);
      if (controls) {
        controls.target.lerp(desiredTarget.current, alpha);
        controls.update();
      } else {
        cam.lookAt(desiredTarget.current);
      }
      if (cam.position.distanceTo(desiredPos.current) < 0.04) {
        transitioning.current = false;
      }
    } else if (
      controls &&
      !userInteracting.current &&
      !isPortrait &&
      !reducedMotion &&
      !cakeOrbitActive
    ) {
      // Subtle desktop pointer parallax
      const px = state.pointer.x * 0.14;
      const py = state.pointer.y * 0.08;
      controls.target.x = THREE.MathUtils.lerp(
        controls.target.x,
        desiredTarget.current.x + px,
        dt * 2
      );
      controls.target.y = THREE.MathUtils.lerp(
        controls.target.y,
        desiredTarget.current.y + py,
        dt * 2
      );
      controls.update();
    }
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enabled={freeOrbitEnabled && !draggingIngredient}
      enableDamping
      dampingFactor={0.07}
      enablePan={false}
      rotateSpeed={isPortrait ? 0.65 : 0.55}
      zoomSpeed={0.7}
      minDistance={scene === "entrance" ? 4.5 : 2.2}
      maxDistance={scene === "entrance" ? 20 : 9.5}
      minPolarAngle={Math.PI * 0.18}
      maxPolarAngle={Math.PI * 0.58}
      autoRotate={cakeOrbitActive && !reducedMotion}
      autoRotateSpeed={1.15}
      onStart={() => {
        userInteracting.current = true;
        transitioning.current = false;
      }}
      onEnd={() => {
        userInteracting.current = false;
      }}
    />
  );
};
