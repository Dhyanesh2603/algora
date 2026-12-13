import { AlgorithmDefinition, CategoryId, CategoryMeta, ComparePair } from '../types';
import { ARRAYS_AND_SEARCHING_ALGORITHMS } from './arraysAndSearching';
import { BACKTRACKING_AND_RECURSION_ALGORITHMS } from './backtrackingAndRecursion';
import { DP_AND_GREEDY_ALGORITHMS } from './dpAndGreedy';
import { LINEAR_STRUCTURE_ALGORITHMS } from './linearStructures';
import { SORTING_AND_RANDOMIZED_ALGORITHMS } from './sorting';
import { STRINGS_BITS_MATH_GEO_ALGORITHMS } from './stringsBitsMathGeo';
import { TREES_AND_GRAPHS_ALGORITHMS } from './treesAndGraphs';

export const CATEGORIES: CategoryMeta[] = [
  { id: 'arrays', number: '01', name: 'Arrays & Windows', tagline: 'Two pointers, sliding windows, prefix sums, Kadane, partitioning, and intervals.' },
  { id: 'sorting', number: '02', name: 'Sorting', tagline: 'Comparison, divide-and-conquer, heap, and linear-time bucket/radix sorts.' },
  { id: 'searching', number: '03', name: 'Searching', tagline: 'Linear, logarithmic halving, block jumps, and value interpolation.' },
  { id: 'linked-lists', number: '04', name: 'Linked Lists', tagline: 'In-place pointer rewiring and fast-slow cycle detection.' },
  { id: 'stack', number: '05', name: 'Stack', tagline: 'Monotonic stacks and constant-time auxiliary minimum tracking.' },
  { id: 'queue', number: '06', name: 'Queue', tagline: 'Circular ring buffers, FIFO pipelines, and modulo wrap-around.' },
  { id: 'hashing', number: '07', name: 'Hashing', tagline: 'Open addressing linear probing vs separate chaining collision resolution.' },
  { id: 'trees', number: '08', name: 'Trees', tagline: 'BST search/insert, AVL self-balancing rotations, traversals, and segment trees.' },
  { id: 'graphs', number: '09', name: 'Graph Algorithms', tagline: 'Shortest paths (Dijkstra, Bellman-Ford), BFS/DFS, MST Union-Find, and DAG ordering.' },
  { id: 'dp', number: '10', name: 'Dynamic Programming', tagline: 'Overlapping subproblems, state tables, and dependency illumination.' },
  { id: 'greedy', number: '11', name: 'Greedy Algorithms', tagline: 'Optimal local choices: interval scheduling and Huffman prefix compression.' },
  { id: 'divide-conquer', number: '12', name: 'Divide & Conquer', tagline: 'Recursive halving, crossing combine steps, and recurrence trees.' },
  { id: 'backtracking', number: '13', name: 'Backtracking', tagline: 'Constraint pruning and state restoration in N-Queens and mazes.' },
  { id: 'recursion', number: '14', name: 'Recursion', tagline: 'Call-stack frames, base cases, return bubbling, and Tower of Hanoi.' },
  { id: 'strings', number: '15', name: 'String Algorithms', tagline: 'Zero-rewind KMP prefix borders and Rabin-Karp rolling hashes.' },
  { id: 'bits', number: '16', name: 'Bit Manipulation', tagline: 'XOR pair cancellation and Kernighan lowest-bit clearing.' },
  { id: 'math', number: '17', name: 'Mathematical Algorithms', tagline: 'Sieve of Eratosthenes prime filtering and Euclidean GCD.' },
  { id: 'geometry', number: '18', name: 'Computational Geometry', tagline: 'Cross-product orientation tests and Graham Scan Convex Hull.' },
  { id: 'randomized', number: '19', name: 'Randomized Algorithms', tagline: 'Unbiased Fisher-Yates permutations and streaming Reservoir Sampling.' },
];

export const ALL_ALGORITHMS: AlgorithmDefinition[] = [
  ...SORTING_AND_RANDOMIZED_ALGORITHMS,
  ...ARRAYS_AND_SEARCHING_ALGORITHMS,
  ...LINEAR_STRUCTURE_ALGORITHMS,
  ...TREES_AND_GRAPHS_ALGORITHMS,
  ...DP_AND_GREEDY_ALGORITHMS,
  ...BACKTRACKING_AND_RECURSION_ALGORITHMS,
  ...STRINGS_BITS_MATH_GEO_ALGORITHMS,
];

export function getAlgorithmById(id: string): AlgorithmDefinition {
  return ALL_ALGORITHMS.find((a) => a.id === id) ?? ALL_ALGORITHMS[0];
}

export function getAlgorithmsByCategory(category: CategoryId): AlgorithmDefinition[] {
  return ALL_ALGORITHMS.filter((a) => a.category === category);
}

export function getCategoryMeta(category: CategoryId): CategoryMeta {
  return CATEGORIES.find((c) => c.id === category) ?? CATEGORIES[0];
}

export const COMPARE_PAIRS: ComparePair[] = [
  {
    id: 'merge-vs-quick',
    title: 'Merge Sort vs Quick Sort',
    subtitle: 'Guaranteed O(n log n) stability vs in-place cache-friendly partitioning',
    leftId: 'merge-sort',
    rightId: 'quick-sort',
    takeaway: 'Merge Sort uses an O(n) buffer for guaranteed O(n log n) performance; Quick Sort sorts in-place with fewer memory writes.',
  },
  {
    id: 'bfs-vs-dfs',
    title: 'BFS vs DFS',
    subtitle: 'FIFO wave propagation vs LIFO deep corridor exploration',
    leftId: 'graph-bfs',
    rightId: 'graph-dfs',
    takeaway: 'BFS discovers shortest unweighted hop distances layer by layer; DFS dives deep before backtracking.',
  },
  {
    id: 'dijkstra-vs-bellman',
    title: 'Dijkstra vs Bellman-Ford',
    subtitle: 'Greedy priority-queue settling vs repeated global edge relaxation',
    leftId: 'dijkstra',
    rightId: 'bellman-ford',
    takeaway: 'Dijkstra settles non-negative graphs rapidly via a min-heap; Bellman-Ford handles negative edge weights safely.',
  },
  {
    id: 'binary-vs-linear',
    title: 'Binary Search vs Linear Search',
    subtitle: 'O(log n) search-space halving vs O(n) sequential scan',
    leftId: 'binary-search',
    rightId: 'linear-search',
    takeaway: 'Sorted order allows Binary Search to eliminate half the remaining elements on every single comparison.',
  },
  {
    id: 'bubble-vs-insertion',
    title: 'Bubble Sort vs Insertion Sort',
    subtitle: 'Adjacent pairwise bubbling vs growing a sorted hand',
    leftId: 'bubble-sort',
    rightId: 'insertion-sort',
    takeaway: 'Insertion Sort performs far fewer swaps and excels on nearly-sorted inputs.',
  },
  {
    id: 'probing-vs-chaining',
    title: 'Linear Probing vs Separate Chaining',
    subtitle: 'Flat array probe clustering vs isolated linked bucket chains',
    leftId: 'hash-linear-probing',
    rightId: 'hash-chaining',
    takeaway: 'Linear probing stays cache-local but clusters under collisions; chaining isolates colliding keys inside their own bucket.',
  },
];
