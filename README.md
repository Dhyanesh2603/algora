# Algora

Deterministic algorithm visualization engine covering 57 algorithms across 19 computer science domains, built with React 19, TypeScript, 2D SVG spring-physics renderers, and a Three.js WebGL 3D stage.

Live deployment: [https://algora-engine.vercel.app](https://algora-engine.vercel.app)

## Overview

Algora models algorithm execution as an immutable, deterministic sequence of `TraceStep` snapshots produced by pure TypeScript engines, decoupled from rendering and UI state. Each step carries:

- Structural state across 12 visual schemas (`array`, `intervals`, `linkedList`, `stackQueue`, `hashTable`, `tree`, `graph`, `dpGrid`, `board`, `string`, `bits`, `geometry`).
- Line-level mappings across 5 languages (`Python`, `C++`, `Java`, `Rust`, `JavaScript`).
- Variable snapshots, step-level complexity telemetry, and narration.

The same trace stream drives the Studio, 3D WebGL stage, Compare mode, Checkpoint Challenge generator, and frame/video exporter.

## Architecture

```text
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
|   2D SVG Stage         |                       |  Three.js WebGL Stage  |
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

## Capabilities

- **Visualization Studio**: Presets (`Random`, `Sorted`, `Reverse`, `Nearly Sorted`, `Duplicates` with `N = 10, 14, 18, 24`), random seed generation across all 57 algorithms, validated custom input parsing, transport controls (`0.25x`–`4x`, `Space`/`←`/`→`, Debug throttling), synchronized 5-language code/variable inspector, and `Cmd+K` / `Ctrl+K` algorithm explorer.
- **2D SVG & 3D WebGL Stages**: Toggle any visualizer between the 2D SVG stage (`src/engine/motionPhysics.ts` spring easing, swap arcs, gliding pointers, `prefers-reduced-motion` support) and `Stage3DViewport` (Three.js with `OrbitControls` and `Isometric`, `Front`, `Top-Down`, `Low Angle` presets).
- **Compare Mode**: Side-by-side benchmarking on identical inputs (`Quick Sort vs Merge Sort`, `Bubble Sort vs Insertion Sort`, `Binary Search vs Linear Search`, `Dijkstra vs Bellman-Ford`, `BFS vs DFS`, `Heap Sort vs Selection Sort`) tracking steps, comparisons, and swaps/writes.
- **Challenge Mode**: Generates predict-the-next-operation checkpoints directly from execution traces with score tracking.
- **Client-Side Export**: `1200x680` PNG snapshot, milestone PNG sequence, zero-dependency LZW GIF89a encoder (`encodeAnimatedGif`), and `MediaRecorder` WebM recording.

## Algorithm Catalog (57 Algorithms, 19 Domains)

| # | Domain | Count | Algorithms |
| :--- | :--- | :---: | :--- |
| 01 | Arrays & Windows | 6 | Two Pointer, Sliding Window, Prefix Sum, Kadane's Algorithm, Dutch National Flag, Merge Intervals |
| 02 | Sorting | 11 | Quick Sort, Merge Sort, Bubble Sort, Selection Sort, Insertion Sort, Heap Sort, Counting Sort, Radix Sort, Shell Sort, Bucket Sort, TimSort |
| 03 | Searching | 4 | Binary Search, Linear Search, Jump Search, Interpolation Search |
| 04 | Linked Lists | 2 | Reverse Linked List, Floyd's Cycle Detection |
| 05 | Stack | 2 | Monotonic Stack, Min Stack |
| 06 | Queue | 1 | Circular Queue |
| 07 | Hashing | 2 | Hash Table (Linear Probing), Hash Table (Separate Chaining) |
| 08 | Trees | 4 | BST (Insert & Search), AVL Tree Rotations, Binary Tree Inorder Traversal, Segment Tree |
| 09 | Graph Algorithms | 6 | Dijkstra, BFS, DFS, Kruskal's MST & Union-Find, Bellman-Ford, Topological Sort (Kahn) |
| 10 | Dynamic Programming | 3 | 0/1 Knapsack, Edit Distance, Coin Change |
| 11 | Greedy Algorithms | 2 | Activity Selection, Huffman Coding |
| 12 | Divide & Conquer | 1 | Divide & Conquer Max Subarray |
| 13 | Backtracking | 2 | N-Queens, Rat in a Maze |
| 14 | Recursion | 2 | Fibonacci Recursion Tree, Tower of Hanoi |
| 15 | String Algorithms | 2 | KMP Pattern Matching, Rabin-Karp Rolling Hash |
| 16 | Bit Manipulation | 2 | XOR Unique Element, Count Set Bits (Brian Kernighan) |
| 17 | Mathematical | 2 | Sieve of Eratosthenes, Euclidean GCD |
| 18 | Computational Geometry | 1 | Convex Hull (Graham Scan) |
| 19 | Randomized | 2 | Fisher-Yates Shuffle, Reservoir Sampling |

## Repository Structure

```text
algora/
├── index.html
├── package.json
├── tsconfig.json
└── src/
    ├── App.tsx                             # Root view router and playback orchestrator
    ├── theme.tsx                           # Light/Dark mode provider and SVG palette
    ├── components/
    │   ├── TopBar.tsx                      # Navigation and Cmd+K explorer
    │   ├── HomeView.tsx                    # Landing view
    │   ├── CatalogView.tsx                 # Searchable 57-algorithm catalog
    │   ├── CompareView.tsx                 # Dual-engine benchmark view
    │   ├── ChallengeView.tsx               # Step-prediction quiz view
    │   ├── InputControlsBar.tsx            # Presets, sizes, randomizer, custom input
    │   ├── StageViewport.tsx               # 2D/3D stage wrapper
    │   ├── Stage3DViewport.tsx             # Three.js WebGL renderer
    │   ├── PlaybackDock.tsx                # Transport controls and scrubber
    │   ├── CodeInspector.tsx               # 5-language code & variable inspector
    │   ├── ComplexityChart.tsx             # Growth curve telemetry
    │   ├── ExportModal.tsx                 # PNG, GIF89a, WebM export UI
    │   ├── useMotionFrame.ts               # 60fps requestAnimationFrame hook
    │   └── renderers/                      # 2D SVG renderers for all 12 schemas
    └── engine/
        ├── types.ts                        # VisualState, TraceStep, schemas
        ├── emitter.ts                      # Trace step builder
        ├── inputs.ts                       # Presets, randomizers, validators
        ├── motionPhysics.ts                # Spring easing and swap arcs
        ├── challenges.ts                   # Checkpoint generator
        ├── exporter.ts                     # SVG rasterizer and GIF89a encoder
        ├── engine.test.ts                  # Tests for all 57 algorithms
        ├── motionPhysics.test.ts           # Motion physics unit tests
        └── algorithms/                     # Algorithm implementations and registry
```

## Setup & Deployment

Prerequisites: Node.js `>= 20.x`, npm.

```bash
git clone https://github.com/Dhyanesh2603/algora.git
cd algora
npm install
npm run dev
```

The dev server runs on `http://localhost:3000`.

Production build and Vercel deployment:
```bash
npm run build
npm run preview
npx vercel --prod
```

## Verification

```bash
# TypeScript type-checking
npm run lint

# Engine, input validation, challenge, and motion physics tests
npx tsx --test src/engine/engine.test.ts src/engine/motionPhysics.test.ts
```
