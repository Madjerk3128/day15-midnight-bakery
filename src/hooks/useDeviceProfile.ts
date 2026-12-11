import { useEffect, useState } from "react";

export interface DeviceProfile {
  isMobile: boolean;
  isPortrait: boolean;
  dpr: [number, number];
  particleCount: number;
  enableBloom: boolean;
}

function readProfile(): DeviceProfile {
  if (typeof window === "undefined") {
    return {
      isMobile: false,
      isPortrait: false,
      dpr: [1, 2],
      particleCount: 110,
      enableBloom: true,
    };
  }

  const width = window.innerWidth;
  const height = window.innerHeight;
  const isPortrait = height > width;
  const isMobile = width < 768 || navigator.maxTouchPoints > 0;
  const lowCoreCount =
    typeof navigator !== "undefined" &&
    typeof navigator.hardwareConcurrency === "number" &&
    navigator.hardwareConcurrency <= 4;

  return {
    isMobile,
    isPortrait,
    dpr: isMobile ? [1, 1.5] : [1, 2],
    particleCount: isMobile ? (lowCoreCount ? 45 : 65) : 120,
    enableBloom: !lowCoreCount,
  };
}

export function useDeviceProfile(): DeviceProfile {
  const [profile, setProfile] = useState<DeviceProfile>(() => readProfile());

  useEffect(() => {
    const update = () => setProfile(readProfile());
    window.addEventListener("resize", update);
    window.addEventListener("orientationchange", update);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("orientationchange", update);
    };
  }, []);

  return profile;
}
