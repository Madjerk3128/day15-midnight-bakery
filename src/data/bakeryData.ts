import type {
  BakerySceneId,
  CameraPose,
  IngredientDefinition,
} from "../types/bakery";

export const BAKERY_COPY = {
  signText: "NETRAA'S LITTLE BAKERY",
  entrance: {
    greeting: "Hey Netraa ma! Welcome to my little bakery!",
    subtitle: "Innaiku unakkaga oru special surprise ready pannirukken!",
    button: "LET'S ENTER!",
    hint: "Tap the bakery door!",
  },
  meetTeddy: {
    dialogue: "Indha bakery-la inniku oru special cake prepare panna porom!",
    display: "Let's make something magical!",
    button: "CHOOSE INGREDIENTS",
    hint: "Tap to meet the baking counter",
  },
  ingredients: {
    hintSelect: "Choose an ingredient!",
    hintBowl: "Tap the bowl to add!",
    progressSuffix: "Ingredients Added",
    unlockButton: "LET'S MIX THE BATTER!",
  },
  mixing: {
    instruction: "Tap the spoon to help Teddy mix!",
    almostReady: "Recipe almost readyyyy!",
    nextButton: "BAKE THE CAKE!",
    totalTapsNeeded: 5,
  },
  oven: {
    hintOpen: "Tap to open the oven!",
    waiting: "Konjam wait pannunga... cake ready aaguthu!",
    readyHint: "Cake is baked! Tap to reveal!",
  },
  reveal: {
    cakeInscription: "15 Days of Smiles ❤️",
    title: "YOUR LITTLE SURPRISE IS READY!",
    button: "REVEAL YOUR SURPRISE ❤️",
    hint: "Tap to reveal!",
    finalMessage:
      "Netraa ma! Un life-la eppavum happiness, laughter, beautiful memories and unlimited surprises irukkanum. Un smile mattum ippadiye maintain pannu! ❤️",
  },
} as const;

export const INGREDIENTS: IngredientDefinition[] = [
  {
    id: "happiness",
    trait: "HAPPINESS",
    label: "Glowing Strawberry",
    shortLabel: "Strawberry",
    imageSrc: "./ingredients/strawberry.jpg",
    message: "Un sirippu eppavum ippadiye irukkanum!",
    color: "#f45d75",
    glowColor: "#ff8ba0",
    counterPosition: [-1.08, 1.02, 1.72],
  },
  {
    id: "courage",
    trait: "COURAGE",
    label: "Golden Honey Jar",
    shortLabel: "Honey Jar",
    imageSrc: "./ingredients/honey.jpg",
    message: "Endha situation vandhaalum strong-ah iru!",
    color: "#f5b742",
    glowColor: "#ffd980",
    counterPosition: [-0.55, 1.02, 1.88],
  },
  {
    id: "love",
    trait: "LOVE",
    label: "Heart-Shaped Candy",
    shortLabel: "Heart Candy",
    imageSrc: "./ingredients/heart-candy.jpg",
    message: "Unakku eppavum neraya care-um happiness-um kidaikkanum!",
    color: "#e63963",
    glowColor: "#ff7fa3",
    counterPosition: [0.0, 1.02, 1.98],
  },
  {
    id: "kindness",
    trait: "KINDNESS",
    label: "Pink Sugar Crystals",
    shortLabel: "Pink Sugar",
    imageSrc: "./ingredients/pink-sugar.jpg",
    message: "Un heart ippadiye beautiful-ah irukkattum!",
    color: "#f49ac1",
    glowColor: "#ffc6e0",
    counterPosition: [0.55, 1.02, 1.88],
  },
  {
    id: "naughtiness",
    trait: "NAUGHTINESS",
    label: "Chocolate Chips",
    shortLabel: "Choco Chips",
    imageSrc: "./ingredients/choco-chips.jpg",
    message: "Un kurumbugal mattum konjam kooda koraiya koodathu!",
    color: "#6b3e26",
    glowColor: "#c4885c",
    counterPosition: [1.08, 1.02, 1.72],
  },
];

export const SCENE_CAMERA_POSES: Record<
  BakerySceneId,
  { desktop: CameraPose; mobile: CameraPose }
> = {
  entrance: {
    desktop: { position: [0.45, 2.55, 11.4], target: [0, 1.85, 3.2], fov: 44 },
    mobile: { position: [0.25, 2.75, 14.5], target: [0, 2.05, 3.2], fov: 50 },
  },
  "meet-teddy": {
    desktop: { position: [0.18, 1.88, 4.45], target: [0, 1.28, 0.75], fov: 44 },
    mobile: { position: [0.1, 2.02, 5.35], target: [0, 1.18, 0.75], fov: 50 },
  },
  ingredients: {
    desktop: { position: [0, 2.45, 4.45], target: [0, 1.12, 1.48], fov: 43 },
    mobile: { position: [0, 2.68, 5.15], target: [0, 1.02, 1.45], fov: 50 },
  },
  mixing: {
    desktop: { position: [0.35, 2.08, 4.55], target: [0, 1.44, 1.05], fov: 46 },
    mobile: { position: [0.2, 2.22, 5.25], target: [0, 1.32, 1.05], fov: 50 },
  },
  oven: {
    desktop: { position: [-0.95, 1.88, 3.65], target: [-2.15, 1.12, 0.2], fov: 44 },
    mobile: { position: [-0.75, 2.02, 4.65], target: [-1.95, 1.05, 0.2], fov: 50 },
  },
  reveal: {
    desktop: { position: [0.45, 2.12, 4.55], target: [-0.15, 1.38, 1.28], fov: 42 },
    mobile: { position: [0.25, 2.28, 5.55], target: [-0.15, 1.24, 1.28], fov: 48 },
  },
};

export const SCENE_STEP_LABELS: { id: BakerySceneId; label: string }[] = [
  { id: "entrance", label: "Entrance" },
  { id: "meet-teddy", label: "Teddy Chef" },
  { id: "ingredients", label: "Ingredients" },
  { id: "mixing", label: "Mixing" },
  { id: "oven", label: "Baking" },
  { id: "reveal", label: "Surprise" },
];
