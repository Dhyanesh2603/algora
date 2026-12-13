# Algora — Interactive Algorithm Visualization Engine

[![Live Demo](https://img.shields.io/badge/Live_Demo-algora--engine.vercel.app-1D4ED8?style=flat-square&logo=vercel&logoColor=white)](https://algora-engine.vercel.app)
[![React](https://img.shields.io/badge/React-19-149ECA?style=flat-square&logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Three.js](https://img.shields.io/badge/Three.js-WebGL_3D-000000?style=flat-square&logo=threedotjs&logoColor=white)](https://threejs.org/)
[![Vite](https://img.shields.io/badge/Vite-Bundler-646CFF?style=flat-square&logo=vite&logoColor=white)](https://vitejs.dev/)
[![Algorithms](https://img.shields.io/badge/Visualizers-57_Algorithms_%C2%B7_19_Domains-0D7A68?style=flat-square)](#4-complete-algorithm--domain-catalog)

An interactive, deterministic algorithm visualization engine spanning **57 algorithms across 19 computer science domains** — engineered with 60fps spring-physics 2D SVG renderers, a dual-mode **Three.js WebGL 3D Stage**, synchronized 5-language code execution highlighting, side-by-side algorithmic benchmarking, trace-derived prediction challenges, and client-side PNG, GIF89a, and WebM export.

**Live Deployment:** [https://algora-engine.vercel.app](https://algora-engine.vercel.app)

---

## Table of Contents

1. [Executive Summary](#1-executive-summary)
2. [System Architecture](#2-system-architecture)
3. [Core Capabilities](#3-core-capabilities)
4. [Complete Algorithm & Domain Catalog](#4-complete-algorithm--domain-catalog)
5. [Visual Engine & Motion Physics](#5-visual-engine--motion-physics)
6. [Technology Stack](#6-technology-stack)
7. [Repository Structure](#7-repository-structure)
8. [Installation & Local Setup](#8-installation--local-setup)
9. [Verification & Testing](#9-verification--testing)

---

## 1. Executive Summary

Most algorithm visualizers treat animations as disconnected slide decks limited to basic sorting bars. **Algora** models algorithm execution as an immutable, deterministic sequence of `TraceStep` snapshots produced by pure TypeScript engines — decoupled entirely from rendering, input parsing, and UI state.

Every step carries:
- Structural state across **12 specialized visual schemas** (`array`, `intervals`, `linkedList`, `stackQueue`, `hashTable`, `tree`, `graph`, `dpGrid`, `board`, `string`, `bits`, `geometry`).
- Exact source line mappings across **5 programming languages** (`Python`, `C++`, `Java`, `Rust`, `JavaScript`).
- Structured variable snapshots, step-level complexity telemetry, and plain-English *What / Why / Next* narration.

Because execution traces are deterministic and self-contained, the same step stream drives the **Interactive Studio**, **3D WebGL Stage**, **Side-by-Side Compare Mode**, **Checkpoint Challenge Generator**, and **Frame/Video Export Pipeline** with zero duplicate algorithm logic.

---

## 2. System Architecture

```
+-------------------------------------------------------------------------+
|                           React 19 Application                          |
|  HomeView  ·  CatalogView  ·  Studio  ·  CompareView  ·  ChallengeView  |
+------------------------------------+------------------------------------+
                                     |
        +----------------------------+----------------------------+
        |                            |                            |
        v                            v                            v
+------------------+      +---------------------+      +------------------+
|  Input Engine    |      | Deterministic Trace |      |  Challenge Gen   |
|  (src/engine/    | ---> | Engine (57 Algos)   | ---> |  (Prediction     |
|   inputs.ts)     |      | src/engine/         |      |   Checkpoints)   |
| - Presets & N    |      |   algorithms/*.ts   |      |                  |
| - Schema Bounds  |      +----------+----------+      +------------------+
| - Custom Parser  |                 |
+------------------+                 | TraceStep[]
                                     v
                    +----------------+----------------+
                    |         StageViewport           |
                    |   (Zoom, Pan, Scrubber, Debug)  |
                    +--------+---------------+--------+
                             |               |
            +----------------+               +----------------+
            v                                                 v
+------------------------+                       +------------------------+
|   Kinetic 2D SVG Stage |                       |  Three.js WebGL Stage  |
| - useMotionFrame (60fps|                       | - OrbitControls & PBR  |
| - Parabolic Swap Arcs  |                       | - 4 Camera Presets     |
| - Pointer Calipers     |                       | - All 12 Visual Kinds  |
| - Signal Comets & Sonar|                       | - Live Canvas Capture  |
+-----------+------------+                       +-----------+------------+
            |                                                |
            +-----------------------+------------------------+
                                    v
                    +---------------+---------------+
                    |     Client Export Engine      |
                    |  (src/engine/exporter.ts)     |
                    | PNG · Sequence · GIF89a · WebM|
                    +-------------------------------+
```

---

## 3. Core Capabilities

### Interactive Visualization Studio
- **Universal Custom Input & Presets**: Supports `Random`, `Sorted`, `Reverse`, `Nearly Sorted`, and `Duplicates` presets (`N = 10, 14, 18, 24` clamped to schema bounds), universal `New Random` seed generation across all 57 algorithms (including solvable mazes, weighted/negative-edge graphs, knapsack items, interval sets, and string pairs), and validated custom input syntax per domain.
- **Transport & Debug Controls**: Play/Pause, Step Back/Forward, timeline scrubber with color-coded event ticks (`compare`, `swap`/`relax`, `merge`/`union`/`complete`), variable playback speed (`0.25x`–`4x`), keyboard shortcuts (`Space`, `←`, `→`), and **Debug Mode** step throttling.
- **Synchronized 5-Language Code & Variable Inspector**: Live active-line highlighting across **Python**, **C++**, **Java**, **Rust**, and **JavaScript** paired with a delta-highlighted variable badge inspector and growth-complexity curve.
- **Instant Explorer (`⌘K` / `Ctrl+K`)**: Keyboard-accessible 19-domain command explorer in the top navigation bar for sub-second jumping between any visualizer.

### Real Three.js 3D WebGL Stage
- **Instant 2D / 3D Toggle**: Switch any of the 57 visualizers cleanly between the drafting-grid 2D SVG stage and a hardware-accelerated Three.js 3D WebGL stage (`Stage3DViewport`).
- **Interactive Camera & Presets**: Drag to orbit, scroll to zoom, right-drag to pan, and jump between `Isometric`, `Front`, `Top-Down`, and `Low Angle` camera presets across all 12 visual topologies.

### Side-by-Side Compare Mode
- Benchmarks classic algorithm pairs head-to-head on identical inputs (`Quick Sort vs Merge Sort`, `Bubble Sort vs Insertion Sort`, `Binary Search vs Linear Search`, `Dijkstra vs Bellman-Ford`, `BFS vs DFS`, `Heap Sort vs Selection Sort`), reporting live total steps, comparisons, swaps/writes, and an automatic winner breakdown.

### Interactive Checkpoint Challenge Mode
- Automatically synthesizes multi-choice *predict-the-next-operation* questions directly from execution traces (pivots, swaps, edge relaxations, DP cell transitions, and recursive decisions) with immediate rationale feedback and score tracking.

### In-Browser Export & Recording
- **Current Frame PNG**: High-resolution `1200×680` snapshot with step caption from either the 2D SVG or 3D WebGL canvas.
- **PNG Sequence**: Milestone frame bundle for documentation and presentations.
- **Animated GIF89a**: Zero-dependency client-side LZW GIF encoder (`encodeAnimatedGif`) that snaps stage motion cleanly per step.
- **WebM Video Recording**: Streams stage frames via `MediaRecorder` (`video/webm`) directly to disk.

---

## 4. Complete Algorithm & Domain Catalog

Algora implements **57 interactive algorithms across 19 domains**:

| # | Domain | Count | Algorithms Included |
| :--- | :--- | :---: | :--- |
| **01** | Arrays & Windows | 6 | Two Pointer (Pair Sum), Sliding Window (Max Sum k=3), Prefix Sum, Kadane's Algorithm, Dutch National Flag (3-Way Partition), Merge Intervals |
| **02** | Sorting | 11 | Quick Sort, Merge Sort, Bubble Sort, Selection Sort, Insertion Sort, Heap Sort, Counting Sort, Radix Sort, Shell Sort, Bucket Sort, TimSort |
| **03** | Searching | 4 | Binary Search, Linear Search, Jump Search, Interpolation Search |
| **04** | Linked Lists | 2 | Reverse Linked List, Floyd's Cycle Detection (Tortoise & Hare) |
| **05** | Stack | 2 | Monotonic Stack (Next Greater), Min Stack (`O(1)` `getMin`) |
| **06** | Queue | 1 | Circular Queue (Ring Buffer) |
| **07** | Hashing | 2 | Hash Table (Linear Probing), Hash Table (Separate Chaining) |
| **08** | Trees | 4 | Binary Search Tree (Insert & Search), AVL Tree Self-Balancing Rotations, Binary Tree Inorder Traversal, Segment Tree (Range Sum Query) |
| **09** | Graph Algorithms | 6 | Dijkstra's Shortest Path, Breadth-First Search (BFS), Depth-First Search (DFS), Kruskal's MST & Union-Find, Bellman-Ford Shortest Path, Topological Sort (Kahn's Algorithm) |
| **10** | Dynamic Programming | 3 | 0/1 Knapsack (2D DP Table), Edit Distance (Levenshtein DP), Coin Change (Min Coins DP) |
| **11** | Greedy Algorithms | 2 | Activity Selection (Greedy), Huffman Coding (Compression Tree) |
| **12** | Divide & Conquer | 1 | Divide & Conquer Max Subarray |
| **13** | Backtracking | 2 | N-Queens Backtracking, Rat in a Maze (Path Backtracking) |
| **14** | Recursion | 2 | Fibonacci Recursion Tree, Tower of Hanoi |
| **15** | String Algorithms | 2 | KMP Pattern Matching, Rabin-Karp Rolling Hash |
| **16** | Bit Manipulation | 2 | XOR Tricks (Find Unique Element), Count Set Bits (Brian Kernighan's) |
| **17** | Mathematical Algorithms | 2 | Sieve of Eratosthenes, Euclidean GCD |
| **18** | Computational Geometry | 1 | Convex Hull (Graham Scan) |
| **19** | Randomized Algorithms | 2 | Fisher-Yates Shuffle, Reservoir Sampling (`k = 3`) |

---

## 5. Visual Engine & Motion Physics

Motion transitions are computed deterministically inside `src/engine/motionPhysics.ts` and driven at 60fps via `useMotionFrame`:

- **Spring Interpolation (`springEase`)**: Smoothly pivots tree nodes during AVL rotations, slides string pattern strips, and transitions array bar heights/positions (`computeSwapArc` lifts swapping elements along opposing parabolic arcs).
- **Signal Packets & Sonar Waves**: Graph edge relaxations, tree traversals, and DP dependency lookups animate traveling signal beads along curves and concentric sonar pulses on active/settled vertices.
- **Gliding Pointer Calipers**: Linked-list and array pointers (`i`, `j`, `low`, `high`, `pivot`, `slow`, `fast`) glide continuously between target indices and stack cleanly when sharing a node.
- **Reduced Motion & Instant Settlement**: Honors `prefers-reduced-motion` automatically and snaps motion progress (`instantMotion`) when capturing export frames.

---

## 6. Technology Stack

| Layer | Technology | Role |
| :--- | :--- | :--- |
| **UI Framework** | React 19 + TypeScript | Component workspace, Studio, Compare, Challenge, and Atlas views |
| **Build Tooling** | Vite + `@tailwindcss/vite` | Fast local dev server (`:3000`) and optimized production bundling |
| **Styling** | Tailwind CSS v4 | Editorial light/dark surface tokens, drafting-grid canvas, zero inline styles |
| **3D Engine** | Three.js (`OrbitControls`) | Interactive WebGL 3D scene builder for all 12 visual data structures |
| **2D Motion** | Custom Spring & Bezier Engine | 60fps SVG interpolation, parabolic swap arcs, and impulse envelopes |
| **Icons** | Lucide React | Crisp monochrome iconography across transport and navigation controls |
| **Testing** | Node Test Runner + `tsx` | Automated trace, input validation, challenge, and motion physics suites |

---

## 7. Repository Structure

```text
algora/
├── index.html                              # App shell metadata and Google Fonts links
├── package.json                            # Dependencies and dev/build/lint scripts
├── src/
│   ├── App.tsx                             # Root view router and Studio playback orchestrator
│   ├── theme.tsx                           # Light/Dark mode provider and SVG stage palette
│   ├── index.css                           # Tailwind v4 imports and drafting-grid styling
│   ├── components/
│   │   ├── TopBar.tsx                      # Sticky header and ⌘K 19-domain Algorithm Explorer
│   │   ├── HomeView.tsx                    # Living algorithmic mosaic landing page & navigation
│   │   ├── CatalogView.tsx                 # Searchable 19-domain / 57-algorithm Atlas
│   │   ├── CompareView.tsx                 # Side-by-side dual-engine algorithm benchmark
│   │   ├── ChallengeView.tsx               # Step-prediction quiz experience
│   │   ├── InputControlsBar.tsx            # Presets, problem sizes, New Random & custom input
│   │   ├── StageViewport.tsx               # Zoom/pan 2D/3D stage wrapper with color legend
│   │   ├── Stage3DViewport.tsx             # Three.js WebGL 3D renderer for all 12 visual kinds
│   │   ├── PlaybackDock.tsx                # Transport controls, speed slider, Debug & scrubber
│   │   ├── CodeInspector.tsx               # 5-language highlighted code & variable delta badges
│   │   ├── ComplexityChart.tsx             # Asymptotic growth curve & Big-O telemetry card
│   │   ├── ExportModal.tsx                 # PNG, PNG sequence, GIF89a, and WebM export modal
│   │   ├── MiniAlgoAnimations.tsx          # Animated preview thumbnails for home showcase
│   │   ├── useMotionFrame.ts               # 60fps requestAnimationFrame spring motion hook
│   │   └── renderers/
│   │       ├── ArrayAndIntervalsRenderer.tsx
│   │       ├── LinearRenderers.tsx
│   │       ├── TreeAndGraphRenderer.tsx
│   │       └── MatrixStringBitsGeoRenderer.tsx
│   └── engine/
│       ├── types.ts                        # VisualState, TraceStep, and schema definitions
│       ├── emitter.ts                      # Immutable step trace builder utility
│       ├── inputs.ts                       # Presets, random generators, and custom validators
│       ├── motionPhysics.ts                # Spring easing, swap arcs, and quadratic curves
│       ├── challenges.ts                   # Trace-driven checkpoint question generator
│       ├── exporter.ts                     # SVG-to-canvas rasterizer and GIF89a LZW encoder
│       ├── engine.test.ts                  # Comprehensive tests for all 57 algorithms
│       ├── motionPhysics.test.ts           # Unit tests for easing, arcs, and origin tracking
│       └── algorithms/
│           ├── registry.ts                 # Master index of all 19 categories & 57 algorithms
│           ├── arraysAndSearching.ts
│           ├── sorting.ts
│           ├── linearStructures.ts
│           ├── treesAndGraphs.ts
│           ├── dpAndGreedy.ts
│           ├── backtrackingAndRecursion.ts
│           └── stringsBitsMathGeo.ts
└── tsconfig.json                           # Strict TypeScript compiler configuration
```

---

## 8. Installation & Local Setup

### Prerequisites
- **Node.js** `>= 20.x`
- **npm** (or `bun`)

### Quick Start

```bash
# 1. Clone the repository
git clone https://github.com/Dhyanesh2603/algora.git
cd algora

# 2. Install dependencies
npm install

# 3. Start the development server on http://localhost:3000
npm run dev
```

### Production Build

```bash
npm run build
npm run preview
```

### Deploy to Vercel

The repository includes `vercel.json` and `.vercelignore` preconfigured for Vite static hosting (`dist/`):

1. Open [vercel.com/new](https://vercel.com/new) and import **`Dhyanesh2603/algora`**.
2. Keep the detected **Vite** preset (`npm run build` → `dist`) — no environment variables are required.
3. Click **Deploy**, or deploy from your terminal with:

```bash
npx vercel --prod
```

---

## 9. Verification & Testing

Algora validates every registered algorithm across default fixtures, arbitrary custom inputs, size presets, and motion physics:

```bash
# TypeScript strict type-checking
npm run lint

# Run all engine, input validation, challenge, and motion physics tests
npx tsx --test src/engine/engine.test.ts src/engine/motionPhysics.test.ts
```
