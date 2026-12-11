export type BakerySceneId =
  | "entrance"
  | "meet-teddy"
  | "ingredients"
  | "mixing"
  | "oven"
  | "reveal";

export type IngredientId =
  | "happiness"
  | "courage"
  | "kindness"
  | "naughtiness"
  | "love";

export type OvenPhase = "idle" | "door-open" | "baking" | "ready";

export type TeddyMood =
  | "idle"
  | "waving"
  | "talking"
  | "excited"
  | "mixing"
  | "waiting"
  | "celebrating";

export interface IngredientDefinition {
  id: IngredientId;
  trait: string;
  label: string;
  shortLabel: string;
  imageSrc: string;
  message: string;
  color: string;
  glowColor: string;
  counterPosition: [number, number, number];
}

export interface CameraPose {
  position: [number, number, number];
  target: [number, number, number];
  fov: number;
}
