export const aiBanners = [
  {
    id: "neural",
    name: "Neural Network",
    art: [
      " INPUT       HIDDEN       OUTPUT",
      "   ○──────┬───○───┬────────◇",
      "          ├───○───┤",
      "   ○──────┼───○───┼────────◇",
      "          ├───○───┤",
      "   ○──────┴───○───┴────────◇",
    ],
  },
  {
    id: "vision",
    name: "Computer Vision",
    art: [
      " ╔═════════════════════════╗",
      " ║      ░  ┌─────────┐     ║",
      " ║    ░░▒  │ ░▒██▓░  │  ░  ║",
      " ║    ░▒▒  │ ▒████▓  │     ║",
      " ║      ░  └─────────┘     ║",
      " ╚═════════════════════════╝",
    ],
  },
  {
    id: "attention",
    name: "Transformer Attention",
    art: [
      " [a]    [b]    [c]    [d]",
      "  │╲  ╱│ ╲    ╱│╲  ╱│",
      "  │ ╲╱ │  ╲  ╱ │ ╲╱ │",
      "  │ ╱╲ │   ╳   │ ╱╲ │",
      "  │╱  ╲│  ╱  ╲ │╱  ╲│",
      "  ◆    ◆       ◆    ◆",
    ],
  },
  {
    id: "diffusion",
    name: "Diffusion Model",
    art: [
      "  NOISE       DENOISE      IMAGE",
      "  ·:░·▒       ·░░··       ·░···",
      "  ▒·░▓·       ·░▒▒·       ·▒█░·",
      "  ░▓·▒░  ──▶  ░▒▓░·  ──▶  ░██▒·",
      "  ·░▒··       ·▒▓▒░       ·▓█▒·",
      "  ▒·░·▓       ··░··       ·░···",
    ],
  },
  {
    id: "embedding",
    name: "Embedding Space",
    art: [
      "          ▲ y",
      "          │   ○ ○",
      "    ◆ ◆   │    ○ ○",
      "     ◆ ◆  │          + +",
      "          │           + +",
      "          └────────────────▶ x",
    ],
  },
  {
    id: "saliency",
    name: "Explainable AI",
    art: [
      " ╭────── SALIENCY ──────╮",
      " │ · · ░ ░ · · · · · · │",
      " │ · ░ ▒ ▓ ▒ ░ · · · · │",
      " │ ░ ▒ ▓ █ █ ▒ ░ · · · │",
      " │ · ░ ▒ ▓ ▒ ░ · · · · │",
      " ╰──────────────────────╯",
    ],
  },
  {
    id: "agent",
    name: "Reinforcement Learning",
    art: [
      "  ╭───────╮   action  ╭───────╮",
      "  │ AGENT ├──────────▶│ WORLD │",
      "  ╰───┬───╯           ╰───┬───╯",
      "      ▲                   │",
      "      ╰───── reward ──────╯",
      "         observe · learn",
    ],
  },
];

export function pickAiBanner(previous: number, random = Math.random()) {
  const valid = Number.isInteger(previous) && previous >= 0 && previous < aiBanners.length;
  const index = Math.floor(random * (aiBanners.length - Number(valid)));
  return valid && index >= previous ? index + 1 : index;
}
