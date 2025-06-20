export const PROD_BASE_URL = "https://movedbyascene.com";

export const SCENE_IMAGE_BUCKET_BASE_URL =
  "https://pub-2d9a9b56e4d943a8989da4be2fd71a85.r2.dev";

export const PROFILE_IMAGE_BUCKET_BASE_URL =
  "https://pub-26565615f9164c138228e955b744fe11.r2.dev";

export const UPCOMING_SCENES_BUCKET_BASE_URL =
  "https://pub-8cf2753807a84f888d96f6ac26f7710f.r2.dev";

export const PRODUCT_SHOTS_BUCKET_BASE_URL =
  "https://pub-7e95a875511e4bf8b581e1dd5cde50c1.r2.dev";

export const VOICE_THOUGHT_BUCKET_BASE_URL =
  "https://pub-451cfd27688644f8933ad6bc16b9bac3.r2.dev";

export const productShotTexts = [
  {
    id: 1,
    title: "Discover scenes curated with love",
    description:
      "Explore a curated collection of scenes from your favorite movies",
  },
  {
    id: 2,
    title: "Express yourself through scenes",
    description:
      "Write or record your thoughts on a scene and find others with the same experiences",
  },

  {
    id: 3,
    title: "Vote for your favorite upcoming scenes",
    description:
      "Vote for scenes that should be featured next and see how others voted",
  },
  {
    id: 4,
    title: "Find a passionate community of scenephiles",
    description:
      "Explore how others are reacting to the scenes and find your next favorite",
  },
];

export const FILM_ELEMENTS = [
  {
    value: "cinematography",
    label: "Cinematography",
    description: "Camera work, framing, and visual composition",
    bgClass: "bg-amber-100",
    fgClass: "text-amber-800 font-medium",
  },
  {
    value: "color",
    label: "Color",
    description: "Color palette, grading, and visual tone",
    bgClass: "bg-violet-100",
    fgClass: "text-violet-800 font-medium",
  },
  {
    value: "lighting",
    label: "Lighting",
    description: "How light and shadow are used in the scene",
    bgClass: "bg-yellow-100",
    fgClass: "text-yellow-800 font-medium",
  },
  {
    value: "script",
    label: "Script",
    description: "Dialogue and written elements",
    bgClass: "bg-blue-100",
    fgClass: "text-blue-800 font-medium",
  },
  {
    value: "narrative",
    label: "Narrative",
    description: "Storytelling and plot development",
    bgClass: "bg-indigo-100",
    fgClass: "text-indigo-800 font-medium",
  },
  {
    value: "performance",
    label: "Performance",
    description: "Acting and character portrayal",
    bgClass: "bg-red-100",
    fgClass: "text-red-800 font-medium",
  },
  {
    value: "sound",
    label: "Sound",
    description: "Sound design, effects, and audio elements",
    bgClass: "bg-green-100",
    fgClass: "text-green-800 font-medium",
  },
  {
    value: "music",
    label: "Music",
    description: "Musical score and soundtrack",
    bgClass: "bg-purple-100",
    fgClass: "text-purple-800 font-medium",
  },
  {
    value: "editing",
    label: "Editing",
    description: "Cuts, transitions, and scene assembly",
    bgClass: "bg-orange-100",
    fgClass: "text-orange-800 font-medium",
  },
  {
    value: "production_design",
    label: "Production Design",
    description: "Sets, costumes, and physical elements",
    bgClass: "bg-teal-100",
    fgClass: "text-teal-800 font-medium",
  },
];

export const thoughtPrompts = [
  {
    id: 1,
    text: "What stood out most to you in this moment?",
  },
  {
    id: 2,
    text: "What questions does this scene raise for you?",
  },
  {
    id: 3,
    text: "What would you have done if you were in this character's shoes?",
  },
  {
    id: 4,
    text: "Does this remind you of any personal experience or memory?",
  },
  {
    id: 5,
    text: "How do you relate to what the character is feeling here?",
  },
  {
    id: 6,
    text: "How did the cinematography/music/acting enhance this moment?",
  },
  {
    id: 7,
    text: "What details did you notice that others might have missed?",
  },
];

export const SCENE_REACTIONS = [
  { type: "heartbreaking", emoji: "💔", label: "Heartbreaking" },
  { type: "uplifting", emoji: "✨", label: "Uplifting" },
  { type: "gripping", emoji: "🤝", label: "Gripping" },
  { type: "thought-provoking", emoji: "🤔", label: "Thought-provoking" },
  { type: "poignant", emoji: "🎭", label: "Poignant" },
  { type: "chilling", emoji: "🧊", label: "Chilling" },
  { type: "heartwarming", emoji: "❤️", label: "Heartwarming" },
  { type: "shocking", emoji: "😱", label: "Shocking" },
  { type: "disturbing", emoji: "😰", label: "Disturbing" },
  { type: "profound", emoji: "🌟", label: "Profound" },
];
