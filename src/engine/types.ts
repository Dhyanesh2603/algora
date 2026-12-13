export type CategoryId =
  | 'arrays'
  | 'sorting'
  | 'searching'
  | 'linked-lists'
  | 'stack'
  | 'queue'
  | 'hashing'
  | 'trees'
  | 'graphs'
  | 'dp'
  | 'greedy'
  | 'divide-conquer'
  | 'backtracking'
  | 'recursion'
  | 'strings'
  | 'bits'
  | 'math'
  | 'geometry'
  | 'randomized';

export type Language = 'python' | 'cpp' | 'java' | 'rust' | 'javascript';

export type EventType =
  | 'init'
  | 'compare'
  | 'swap'
  | 'visit'
  | 'push'
  | 'pop'
  | 'enqueue'
  | 'dequeue'
  | 'recurse'
  | 'return'
  | 'relax'
  | 'merge'
  | 'split'
  | 'union'
  | 'find'
  | 'write'
  | 'mark'
  | 'complete';

export type InputPreset =
  | 'random'
  | 'sorted'
  | 'reverse'
  | 'nearlySorted'
  | 'duplicates';

export type ComplexityClass =
  | 'O(1)'
  | 'O(log n)'
  | 'O(sqrt(n))'
  | 'O(n)'
  | 'O(n log n)'
  | 'O(n^2)'
  | 'O(n^3)'
  | 'O(2^n)';

export interface ComplexityProfile {
  best: string;
  average: string;
  worst: string;
  space: string;
  curveClass: ComplexityClass;
  note: string;
}

export interface StepStats {
  comparisons: number;
  swaps: number;
  visits: number;
  auxSize: number;
  depth: number;
  memory: number;
}

export interface CallFrame {
  id: string;
  label: string;
  args: string;
  active: boolean;
  returnValue?: string;
}

// --- Visual States (Discriminated Union) ---

export interface ArrayVisualState {
  kind: 'array';
  values: number[];
  comparing?: number[];
  swapping?: [number, number] | null;
  sorted?: number[];
  active?: number[];
  pivot?: number | null;
  windowRange?: [number, number] | null;
  partitionRange?: [number, number] | null;
  pointers?: Record<string, number>;
  auxArray?: { label: string; values: (number | string)[]; activeIndex?: number };
  target?: number | null;
  barMode?: boolean;
}

export interface LinkedListNodeVisual {
  id: string;
  value: number | string;
  nextId: string | null;
  state?: 'idle' | 'active' | 'comparing' | 'done' | 'cycle';
}

export interface LinkedListVisualState {
  kind: 'linkedList';
  nodes: LinkedListNodeVisual[];
  pointers: Record<string, string>; // label -> nodeId
  cycleEdge?: [string, string] | null;
  secondaryNodes?: LinkedListNodeVisual[];
  label?: string;
}

export interface StackQueueVisualState {
  kind: 'stackQueue';
  mode: 'stack' | 'queue' | 'circular' | 'deque' | 'priority';
  items: { id: string; value: string | number; meta?: string; state?: 'idle' | 'active' | 'highlight' | 'done' }[];
  secondaryItems?: { label: string; values: (string | number)[]; activeIdx?: number };
  capacity?: number;
  frontIndex?: number;
  rearIndex?: number;
  incoming?: string | number | null;
  outgoing?: string | number | null;
}

export interface HashBucketVisual {
  index: number;
  entries: { key: string | number; value?: string | number; state?: 'idle' | 'active' | 'collision' | 'found' }[];
  probed?: boolean;
  tombstone?: boolean;
}

export interface HashTableVisualState {
  kind: 'hashTable';
  mode: 'chaining' | 'openAddressing';
  buckets: HashBucketVisual[];
  activeKey?: string | number | null;
  computedHash?: number | null;
  probeSequence?: number[];
  loadFactor?: number;
}

export interface TreeNodeVisual {
  id: string;
  value: string | number;
  x: number; // normalized 0..100
  y: number; // normalized 0..100
  parentId: string | null;
  state?: 'idle' | 'active' | 'comparing' | 'visited' | 'done' | 'red' | 'black';
  badge?: string;
  edgeLabel?: string;
}

export interface TreeVisualState {
  kind: 'tree';
  nodes: TreeNodeVisual[];
  traversalOrder?: (string | number)[];
  highlightPath?: string[];
  caption?: string;
}

export interface GraphNodeVisual {
  id: string;
  label: string;
  x: number; // 0..100
  y: number; // 0..100
  dist?: string | number;
  state?: 'idle' | 'active' | 'frontier' | 'visited' | 'path';
  group?: number;
}

export interface GraphEdgeVisual {
  from: string;
  to: string;
  weight?: number;
  flow?: number;
  capacity?: number;
  directed?: boolean;
  state?: 'idle' | 'active' | 'relaxed' | 'mst' | 'path' | 'rejected';
}

export interface GraphVisualState {
  kind: 'graph';
  nodes: GraphNodeVisual[];
  edges: GraphEdgeVisual[];
  frontier?: { label: string; items: string[] };
  order?: string[];
}

export interface DpCellDependency {
  from: [number, number];
  to: [number, number];
}

export interface DpGridVisualState {
  kind: 'dpGrid';
  rowLabels: string[];
  colLabels: string[];
  cells: (number | string | null)[][];
  activeCell?: [number, number] | null;
  dependencies?: [number, number][];
  pathCells?: [number, number][];
  formula?: string;
}

export interface BoardVisualState {
  kind: 'board';
  rows: number;
  cols: number;
  cells: {
    value: string;
    state?: 'idle' | 'active' | 'placed' | 'conflict' | 'wall' | 'path' | 'visited';
  }[][];
  caption?: string;
}

export interface StringVisualState {
  kind: 'string';
  text: string;
  pattern: string;
  textOffset: number;
  compareIndex?: number | null;
  matchIndices?: number[];
  mismatchIndex?: number | null;
  auxTable?: { label: string; values: (number | string)[]; activeIndex?: number };
  foundOffsets?: number[];
}

export interface BitsVisualState {
  kind: 'bits';
  registers: {
    label: string;
    decimal: number;
    bits: number[]; // MSB -> LSB (8 bits)
    activeBits?: number[];
    changedBits?: number[];
  }[];
  operationLabel?: string;
}

export interface GeometryPointVisual {
  id: string;
  x: number; // 0..100
  y: number; // 0..100
  label: string;
  state?: 'idle' | 'active' | 'hull' | 'candidate' | 'pair';
}

export interface GeometryVisualState {
  kind: 'geometry';
  points: GeometryPointVisual[];
  segments: { from: string; to: string; state?: 'idle' | 'active' | 'hull' | 'closest' }[];
  sweepX?: number | null;
  polygonIds?: string[];
}

export interface IntervalItemVisual {
  id: string;
  label: string;
  start: number;
  end: number;
  weight?: number;
  state?: 'idle' | 'active' | 'selected' | 'merged' | 'rejected';
  row?: number;
}

export interface IntervalsVisualState {
  kind: 'intervals';
  items: IntervalItemVisual[];
  merged?: IntervalItemVisual[];
  sweepTime?: number | null;
  domainMax: number;
}

export type VisualState =
  | ArrayVisualState
  | LinkedListVisualState
  | StackQueueVisualState
  | HashTableVisualState
  | TreeVisualState
  | GraphVisualState
  | DpGridVisualState
  | BoardVisualState
  | StringVisualState
  | BitsVisualState
  | GeometryVisualState
  | IntervalsVisualState;

export interface TraceStep {
  stepIndex: number;
  event: EventType;
  line: number;
  what: string;
  why: string;
  next: string;
  variables: Record<string, string | number | boolean>;
  changedVars: string[];
  stats: StepStats;
  stepComplexity: string;
  callStack?: CallFrame[];
  state: VisualState;
}

export type AlgorithmInputType =
  | 'array'
  | 'arrayWithTarget'
  | 'stringPair'
  | 'number'
  | 'numberPair'
  | 'intervals'
  | 'graph'
  | 'graphWeighted'
  | 'knapsack'
  | 'freqMap'
  | 'points'
  | 'linkedCycle'
  | 'rangeQuery'
  | 'maze';

export interface AlgorithmInputConfig {
  type: AlgorithmInputType;
  placeholder?: string;
  defaultDisplay: string;
  helperText?: string;
  minVal?: number;
  maxVal?: number;
  minLen?: number;
  maxLen?: number;
  directed?: boolean;
  allowNegativeWeights?: boolean;
  patternMustFit?: boolean;
}

export interface GraphInputEdge {
  from: string;
  to: string;
  weight?: number;
}

export interface AlgorithmRuntimeInput {
  array?: number[];
  target?: number;
  text?: string;
  pattern?: string;
  n?: number;
  a?: number;
  b?: number;
  intervals?: [number, number][];
  graph?: {
    nodes: string[];
    edges: GraphInputEdge[];
    start?: string;
    goal?: string;
  };
  knapsack?: {
    items: { weight: number; value: number }[];
    capacity: number;
  };
  freqMap?: { symbol: string; freq: number }[];
  points?: { x: number; y: number }[];
  cycleIndex?: number; // -1 for acyclic
  queryRange?: [number, number];
  mazeGrid?: number[][];
}

export interface AlgorithmDefinition {
  id: string;
  name: string;
  category: CategoryId;
  shortDesc: string;
  intuition: string;
  visualKind: VisualState['kind'];
  complexity: ComplexityProfile;
  inputConfig: AlgorithmInputConfig;
  code: Record<Language, string[]>;
  run: (input: AlgorithmRuntimeInput) => TraceStep[];
}

export interface CategoryMeta {
  id: CategoryId;
  number: string;
  name: string;
  tagline: string;
}

export interface ComparePair {
  id: string;
  title: string;
  subtitle: string;
  leftId: string;
  rightId: string;
  takeaway: string;
}

export interface ChallengeQuestion {
  stepIndex: number;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}
