# Algora — Interactive Algorithm Visualization Engine

Algora is an educational, step-by-step algorithm visualization platform covering **57 interactive algorithms across 19 computer science domains** — with 60fps spring-physics 2D SVG renderers, a real **Three.js WebGL 3D Stage**, synchronized multi-language code highlighting (Python, C++, Java, Rust, JavaScript), live variable & complexity inspection, side-by-side comparison mode, interactive prediction challenges, and PNG / GIF / WebM export.

## Highlights

- **19 Domains · 57 Visualizers**: Arrays, Sorting, Searching, Linked Lists, Stacks, Queues, Hashing, Trees & Rotations, Graphs & Shortest Paths, Dynamic Programming, Greedy, Divide & Conquer, Backtracking, Recursion, Strings, Bit Manipulation, Math, Geometry, and Advanced Structures.
- **2D Kinetic Stage**: Parabolic swap trajectories, gliding pointer calipers, traveling signal comets, concentric sonar ripples, and damped spring transitions.
- **Real Three.js 3D WebGL Stage**: Interactive `OrbitControls` (drag to orbit, scroll to zoom, right-drag to pan), smooth camera presets (`Isometric`, `Front`, `Top-Down`, `Low Angle`), studio PBR lighting, and full 3D support for all 12 visual representations.
- **Instant Explorer (`⌘K` / `Ctrl+K`)**: Top-bar mega-menu for jumping directly to any domain or algorithm.
- **Compare & Challenge Modes**: Side-by-side execution races and step-prediction quizzes generated directly from live execution traces.
- **Export**: Capture PNG snapshots, PNG frame sequences, animated GIFs, or WebM videos from either the 2D or 3D stage.

## Getting Started

```bash
npm install
npm run dev
```

Open `http://localhost:3000`.

## Scripts

- `npm run dev` — Start Vite development server on port 3000
- `npm run build` — Production build
- `npm run lint` — TypeScript typecheck (`tsc --noEmit`)
- `npx tsx --test src/engine/engine.test.ts src/engine/motionPhysics.test.ts` — Run engine and motion physics unit tests
