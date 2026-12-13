import { TraceBuilder } from '../emitter';
import {
  AlgorithmDefinition,
  GraphEdgeVisual,
  GraphInputEdge,
  GraphNodeVisual,
  Language,
  TreeNodeVisual,
} from '../types';

function makeCode(
  python: string[],
  cpp: string[],
  java: string[],
  rust: string[],
  javascript: string[]
): Record<Language, string[]> {
  return { python, cpp, java, rust, javascript };
}

// --- Dynamic Binary Tree Collision-Free Layout (Inorder Rank X, Depth Y) ---
interface LayoutableBinNode {
  id: string;
  val: number | string;
  left: LayoutableBinNode | null;
  right: LayoutableBinNode | null;
  badge?: string;
}

function layoutBinaryTree(
  root: LayoutableBinNode | null,
  getState: (node: LayoutableBinNode) => TreeNodeVisual['state'] = () => 'idle'
): TreeNodeVisual[] {
  if (!root) return [];
  const entries: {
    node: LayoutableBinNode;
    parentId: string | null;
    depth: number;
    rank: number;
  }[] = [];
  let rankCounter = 0;
  let maxDepth = 0;

  const inorder = (n: LayoutableBinNode | null, parentId: string | null, depth: number) => {
    if (!n) return;
    if (depth > maxDepth) maxDepth = depth;
    inorder(n.left, n.id, depth + 1);
    entries.push({ node: n, parentId, depth, rank: rankCounter++ });
    inorder(n.right, n.id, depth + 1);
  };
  inorder(root, null, 0);

  const count = entries.length;
  return entries.map(({ node, parentId, depth, rank }) => {
    const x = count === 1 ? 50 : 8 + (rank / (count - 1)) * 84;
    const y =
      maxDepth === 0
        ? 44
        : maxDepth <= 3
        ? 15 + depth * 23
        : 13 + (depth / maxDepth) * 74;
    return {
      id: node.id,
      value: node.val,
      x: Number(x.toFixed(2)),
      y: Number(y.toFixed(2)),
      parentId,
      badge: node.badge,
      state: getState(node),
    };
  });
}

// --- Dynamic Graph Auto-Layout ---
interface GraphNodePos {
  id: string;
  label: string;
  x: number;
  y: number;
}

function layoutGraphNodes(
  nodeIds: string[],
  edges: GraphInputEdge[],
  opts: { directed?: boolean; start?: string; goal?: string } = {}
): GraphNodePos[] {
  const n = nodeIds.length;
  if (n === 0) return [];
  if (n === 1) return [{ id: nodeIds[0], label: nodeIds[0], x: 50, y: 50 }];

  const { directed = false, start, goal } = opts;
  const outAdj: Record<string, string[]> = {};
  const undirAdj: Record<string, string[]> = {};
  const indeg: Record<string, number> = {};
  for (const id of nodeIds) {
    outAdj[id] = [];
    undirAdj[id] = [];
    indeg[id] = 0;
  }
  for (const e of edges) {
    if (outAdj[e.from] && outAdj[e.to]) {
      outAdj[e.from].push(e.to);
      indeg[e.to]++;
      undirAdj[e.from].push(e.to);
      undirAdj[e.to].push(e.from);
    }
  }

  const layerOf: Record<string, number> = {};
  if (directed) {
    // Longest-path DAG layering via Kahn; fallback to BFS for cyclic directed graphs
    const tempIn = { ...indeg };
    const q = nodeIds.filter((id) => tempIn[id] === 0);
    if (start && q.includes(start)) {
      q.splice(q.indexOf(start), 1);
      q.unshift(start);
    }
    for (const id of q) layerOf[id] = 0;
    const processed = new Set<string>();
    const queue = [...q];
    while (queue.length > 0) {
      const u = queue.shift()!;
      processed.add(u);
      for (const v of outAdj[u]) {
        layerOf[v] = Math.max(layerOf[v] ?? 0, (layerOf[u] ?? 0) + 1);
        tempIn[v]--;
        if (tempIn[v] === 0) queue.push(v);
      }
    }
    // Any nodes still unassigned (due to cycle) get BFS layer from start or first node
    if (processed.size < n) {
      const seed = start && nodeIds.includes(start) ? start : nodeIds[0];
      const seen = new Set<string>(processed);
      if (!seen.has(seed)) {
        layerOf[seed] = 0;
        seen.add(seed);
      }
      const bfsQ = [seed, ...nodeIds.filter((id) => !seen.has(id))];
      for (const s of bfsQ) {
        if (layerOf[s] === undefined) layerOf[s] = 0;
        const inner = [s];
        const innerSeen = new Set<string>([s]);
        while (inner.length > 0) {
          const u = inner.shift()!;
          for (const v of outAdj[u]) {
            if (!innerSeen.has(v) && !processed.has(v)) {
              innerSeen.add(v);
              if (layerOf[v] === undefined) layerOf[v] = (layerOf[u] ?? 0) + 1;
              inner.push(v);
            }
          }
        }
      }
    }
  } else {
    // Undirected BFS layering from start (or first node)
    const seed = start && nodeIds.includes(start) ? start : nodeIds[0];
    const seen = new Set<string>([seed]);
    layerOf[seed] = 0;
    const q = [seed];
    while (q.length > 0) {
      const u = q.shift()!;
      for (const v of undirAdj[u]) {
        if (!seen.has(v)) {
          seen.add(v);
          layerOf[v] = layerOf[u] + 1;
          q.push(v);
        }
      }
    }
    let nextCompLayer = Math.max(0, ...Object.values(layerOf)) + 1;
    for (const id of nodeIds) {
      if (!seen.has(id)) {
        seen.add(id);
        layerOf[id] = nextCompLayer;
        const cq = [id];
        while (cq.length > 0) {
          const u = cq.shift()!;
          for (const v of undirAdj[u]) {
            if (!seen.has(v)) {
              seen.add(v);
              layerOf[v] = layerOf[u] + 1;
              cq.push(v);
            }
          }
        }
        nextCompLayer = Math.max(...Object.values(layerOf)) + 1;
      }
    }
  }

  // Group nodes by layer
  const layersMap = new Map<number, string[]>();
  for (const id of nodeIds) {
    const l = layerOf[id] ?? 0;
    if (!layersMap.has(l)) layersMap.set(l, []);
    layersMap.get(l)!.push(id);
  }
  const sortedLayerKeys = [...layersMap.keys()].sort((a, b) => a - b);

  // If goal shares the last layer with other nodes, nudge goal to its own rightmost column when helpful
  if (goal && nodeIds.includes(goal) && sortedLayerKeys.length >= 2) {
    const lastKey = sortedLayerKeys[sortedLayerKeys.length - 1];
    const lastList = layersMap.get(lastKey)!;
    if (lastList.includes(goal) && lastList.length > 1 && sortedLayerKeys.length <= 5) {
      layersMap.set(
        lastKey,
        lastList.filter((x) => x !== goal)
      );
      layersMap.set(lastKey + 1, [goal]);
      sortedLayerKeys.push(lastKey + 1);
    }
  }

  const numLayers = sortedLayerKeys.length;
  // Dense / star graphs with too few layers look much cleaner on a wide ellipse
  if (numLayers <= 2 && n >= 5) {
    return nodeIds.map((id, i) => {
      const angle = Math.PI + (2 * Math.PI * i) / n;
      return {
        id,
        label: id,
        x: Number((50 + 38 * Math.cos(angle)).toFixed(2)),
        y: Number((50 + 34 * Math.sin(angle)).toFixed(2)),
      };
    });
  }

  const positions: GraphNodePos[] = [];
  sortedLayerKeys.forEach((lk, colIdx) => {
    const group = layersMap.get(lk)!;
    const baseX = numLayers === 1 ? 50 : 10 + (colIdx / (numLayers - 1)) * 80;
    const m = group.length;
    group.forEach((id, rowIdx) => {
      const y = m === 1 ? 50 : 17 + (rowIdx / (m - 1)) * 66;
      // Subtle horizontal stagger when >= 3 nodes share a column so vertical edges remain visible
      const stagger = m >= 3 ? (rowIdx % 2 === 0 ? -2.2 : 2.2) : 0;
      const x = Math.max(8, Math.min(92, baseX + stagger));
      positions.push({
        id,
        label: id,
        x: Number(x.toFixed(2)),
        y: Number(y.toFixed(2)),
      });
    });
  });

  // Preserve original node ordering
  const posMap = new Map(positions.map((p) => [p.id, p]));
  return nodeIds.map((id) => posMap.get(id)!);
}

// --- Rich Default Graphs (8–9 vertices) ---
const DEFAULT_WEIGHTED_GRAPH = {
  nodes: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
  edges: [
    { from: 'A', to: 'B', weight: 4 },
    { from: 'A', to: 'C', weight: 2 },
    { from: 'B', to: 'C', weight: 1 },
    { from: 'B', to: 'D', weight: 5 },
    { from: 'C', to: 'E', weight: 7 },
    { from: 'D', to: 'E', weight: 2 },
    { from: 'D', to: 'F', weight: 6 },
    { from: 'E', to: 'F', weight: 3 },
    { from: 'D', to: 'G', weight: 4 },
    { from: 'F', to: 'H', weight: 5 },
    { from: 'E', to: 'H', weight: 8 },
    { from: 'G', to: 'H', weight: 2 },
    { from: 'G', to: 'I', weight: 6 },
    { from: 'H', to: 'I', weight: 3 },
    { from: 'F', to: 'I', weight: 9 },
  ] as GraphInputEdge[],
  start: 'A',
  goal: 'I',
};

const DEFAULT_UNWEIGHTED_GRAPH = {
  nodes: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
  edges: [
    { from: 'A', to: 'B' },
    { from: 'A', to: 'C' },
    { from: 'B', to: 'D' },
    { from: 'B', to: 'E' },
    { from: 'C', to: 'E' },
    { from: 'C', to: 'F' },
    { from: 'D', to: 'G' },
    { from: 'E', to: 'G' },
    { from: 'E', to: 'H' },
    { from: 'F', to: 'H' },
    { from: 'G', to: 'I' },
    { from: 'H', to: 'I' },
  ] as GraphInputEdge[],
  start: 'A',
};

const DEFAULT_BELLMAN_GRAPH = {
  nodes: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
  edges: [
    { from: 'A', to: 'B', weight: 6 },
    { from: 'A', to: 'C', weight: 4 },
    { from: 'C', to: 'B', weight: -2 },
    { from: 'B', to: 'D', weight: 3 },
    { from: 'C', to: 'E', weight: 5 },
    { from: 'D', to: 'E', weight: -1 },
    { from: 'D', to: 'F', weight: 4 },
    { from: 'E', to: 'F', weight: 2 },
    { from: 'E', to: 'G', weight: 6 },
    { from: 'F', to: 'G', weight: -3 },
    { from: 'F', to: 'H', weight: 5 },
    { from: 'G', to: 'H', weight: 2 },
  ] as GraphInputEdge[],
  start: 'A',
  goal: 'H',
};

const DEFAULT_DAG_GRAPH = {
  nodes: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H', 'I'],
  edges: [
    { from: 'A', to: 'B' },
    { from: 'A', to: 'C' },
    { from: 'B', to: 'D' },
    { from: 'C', to: 'D' },
    { from: 'C', to: 'E' },
    { from: 'D', to: 'F' },
    { from: 'E', to: 'F' },
    { from: 'E', to: 'G' },
    { from: 'F', to: 'H' },
    { from: 'G', to: 'H' },
    { from: 'H', to: 'I' },
  ] as GraphInputEdge[],
};

export const TREES_AND_GRAPHS_ALGORITHMS: AlgorithmDefinition[] = [
  // Category 8: Trees — BST Search & Insert
  {
    id: 'bst-insert',
    name: 'Binary Search Tree (Insert & Search)',
    category: 'trees',
    shortDesc: 'Routes keys left if smaller and right if larger, preserving sorted tree order in O(h).',
    intuition: 'Every comparison at an internal node eliminates an entire subtree—just like Binary Search on a dynamic linked structure.',
    visualKind: 'tree',
    complexity: {
      best: 'O(log n)',
      average: 'O(log n)',
      worst: 'O(n)',
      space: 'O(h)',
      curveClass: 'O(log n)',
      note: 'Stays O(log n) when balanced (see AVL Tree); skews to O(n) if inserted sorted.',
    },
    inputConfig: {
      type: 'array',
      minLen: 2,
      maxLen: 16,
      defaultDisplay: '50, 30, 70, 20, 40, 60, 80, 15, 35, 65, 85',
      helperText: 'Comma-separated integers (2 to 16 keys).',
    },
    code: makeCode(
      [
        'def bst_insert(root, key):',
        '  if root is None: return Node(key)',
        '  if key < root.val:',
        '    root.left = bst_insert(root.left, key)',
        '  elif key > root.val:',
        '    root.right = bst_insert(root.right, key)',
        '  return root',
      ],
      [
        'Node* bstInsert(Node* root, int key) {',
        '  if (!root) return new Node(key);',
        '  if (key < root->val)',
        '    root->left = bstInsert(root->left, key);',
        '  else if (key > root->val)',
        '    root->right = bstInsert(root->right, key);',
        '  return root; }',
      ],
      [
        'Node bstInsert(Node root, int key) {',
        '  if (root == null) return new Node(key);',
        '  if (key < root.val)',
        '    root.left = bstInsert(root.left, key);',
        '  else if (key > root.val)',
        '    root.right = bstInsert(root.right, key);',
        '  return root; }',
      ],
      [
        'fn bst_insert(root: &mut Link, key: i32) {',
        '  let Some(node) = root else { *root = Some(Node::new(key)); return; };',
        '  if key < node.val {',
        '    bst_insert(&mut node.left, key);',
        '  } else if key > node.val {',
        '    bst_insert(&mut node.right, key);',
        '  } }',
      ],
      [
        'function bstInsert(root, key) {',
        '  if (!root) return { val: key, left: null, right: null };',
        '  if (key < root.val)',
        '    root.left = bstInsert(root.left, key);',
        '  else if (key > root.val)',
        '    root.right = bstInsert(root.right, key);',
        '  return root; }',
      ]
    ),
    run(input) {
      const keys = (input.array ?? [50, 30, 70, 20, 40, 60, 80, 15, 35, 65, 85]).slice(0, 16);
      const tb = new TraceBuilder(240);
      interface BNode extends LayoutableBinNode {
        val: number;
        left: BNode | null;
        right: BNode | null;
      }
      let root: BNode | null = null;
      let uid = 0;

      const flatten = (activeId?: string, cmpId?: string): TreeNodeVisual[] =>
        layoutBinaryTree(root, (n) =>
          n.id === activeId ? 'done' : n.id === cmpId ? 'comparing' : 'idle'
        );

      root = { id: `b${uid++}`, val: keys[0], left: null, right: null };
      tb.init({
        line: 1,
        what: `Initialize Binary Search Tree with root ${keys[0]} (${keys.length} total keys)`,
        why: 'First key becomes the root; each remaining key branches left when smaller and right when larger.',
        next: keys.length > 1 ? `Insert next key ${keys[1]}.` : 'Done.',
        variables: { totalKeys: keys.length, root: keys[0] },
        state: { kind: 'tree', nodes: flatten(root.id) },
      });

      for (const k of keys.slice(1)) {
        let cur: BNode = root;
        const path: string[] = [];
        while (true) {
          path.push(cur.id);
          const goLeft = k < cur.val;
          tb.compare({
            line: goLeft ? 3 : 5,
            what: `Compare inserting ${k} with node ${cur.val}: go ${goLeft ? 'LEFT' : 'RIGHT'}`,
            why: goLeft
              ? `${k} < ${cur.val} belongs in left subtree.`
              : `${k} >= ${cur.val} belongs in right subtree.`,
            next: (goLeft ? cur.left : cur.right)
              ? 'Descend one level.'
              : `Attach ${k} as ${goLeft ? 'left' : 'right'} leaf.`,
            variables: { inserting: k, currentNode: cur.val, branch: goLeft ? 'left' : 'right' },
            state: { kind: 'tree', nodes: flatten(undefined, cur.id), highlightPath: [...path] },
          });
          if (goLeft) {
            if (!cur.left) {
              cur.left = { id: `b${uid++}`, val: k, left: null, right: null };
              tb.write({
                line: 2,
                what: `Attach ${k} as left child of ${cur.val}`,
                why: 'Reached an empty left slot while maintaining BST order.',
                next: 'Insert next key.',
                variables: { inserting: k, parent: cur.val, side: 'left' },
                state: {
                  kind: 'tree',
                  nodes: flatten(cur.left.id),
                  highlightPath: [...path, cur.left.id],
                },
              });
              break;
            }
            cur = cur.left;
          } else {
            if (!cur.right) {
              cur.right = { id: `b${uid++}`, val: k, left: null, right: null };
              tb.write({
                line: 2,
                what: `Attach ${k} as right child of ${cur.val}`,
                why: 'Reached an empty right slot while maintaining BST order.',
                next: 'Insert next key.',
                variables: { inserting: k, parent: cur.val, side: 'right' },
                state: {
                  kind: 'tree',
                  nodes: flatten(cur.right.id),
                  highlightPath: [...path, cur.right.id],
                },
              });
              break;
            }
            cur = cur.right;
          }
        }
      }

      tb.complete({
        line: 7,
        what: `BST construction complete (${keys.length} nodes) — inorder yields sorted keys`,
        why: 'Every node satisfies left < node <= right.',
        next: 'See AVL Tree Rotations to watch self-balancing handle sorted or skewed inputs.',
        variables: { nodesInserted: keys.length },
        state: { kind: 'tree', nodes: flatten() },
      });
      return tb.build();
    },
  },

  // Category 8: AVL Tree Rotation (Dynamic Self-Balancing Engine)
  {
    id: 'avl-rotation',
    name: 'AVL Tree Self-Balancing Rotations',
    category: 'trees',
    shortDesc: 'Maintains height balance factor |h(L) − h(R)| <= 1 via dynamic LL, RR, LR, and RL rotations.',
    intuition: 'When any insertion skews a subtree to balance factor ±2, constant-time O(1) rotations lift the median key to restore logarithmic height.',
    visualKind: 'tree',
    complexity: {
      best: 'O(log n)',
      average: 'O(log n)',
      worst: 'O(log n)',
      space: 'O(n)',
      curveClass: 'O(log n)',
      note: 'Strict height invariant guarantees O(log n) worst-case lookup, insert, and delete on any input order.',
    },
    inputConfig: {
      type: 'array',
      minLen: 3,
      maxLen: 16,
      defaultDisplay: '10, 20, 30, 5, 2, 25, 22, 40, 35',
      helperText: 'Insert sequence (3 to 16 numbers) — try sorted input to watch continuous rotations!',
    },
    code: makeCode(
      [
        'def avl_insert(node, key):',
        '  node = bst_insert(node, key)',
        '  bf = height(node.left) - height(node.right)',
        '  if bf < -1 and key > node.right.val: return rotate_left(node)',
        '  if bf > 1 and key < node.left.val: return rotate_right(node)',
        '  if bf > 1 and key > node.left.val: return lr_rotate(node)',
        '  if bf < -1 and key < node.right.val: return rl_rotate(node)',
        '  return node',
      ],
      [
        'Node* avlInsert(Node* n, int key) {',
        '  n = bstInsert(n, key);',
        '  int bf = height(n->left) - height(n->right);',
        '  if (bf < -1 && key > n->right->val) return rotateLeft(n);',
        '  if (bf > 1 && key < n->left->val) return rotateRight(n);',
        '  if (bf > 1 && key > n->left->val) return lrRotate(n);',
        '  if (bf < -1 && key < n->right->val) return rlRotate(n);',
        '  return n; }',
      ],
      [
        'Node avlInsert(Node n, int key) {',
        '  n = bstInsert(n, key);',
        '  int bf = height(n.left) - height(n.right);',
        '  if (bf < -1 && key > n.right.val) return rotateLeft(n);',
        '  if (bf > 1 && key < n.left.val) return rotateRight(n);',
        '  if (bf > 1 && key > n.left.val) return lrRotate(n);',
        '  if (bf < -1 && key < n.right.val) return rlRotate(n);',
        '  return n; }',
      ],
      [
        'fn avl_insert(n: Node, key: i32) -> Node {',
        '  let n = bst_insert(n, key);',
        '  let bf = height(&n.left) - height(&n.right);',
        '  if bf < -1 && key > n.right.val { return rotate_left(n); }',
        '  if bf > 1 && key < n.left.val { return rotate_right(n); }',
        '  if bf > 1 && key > n.left.val { return lr_rotate(n); }',
        '  if bf < -1 && key < n.right.val { return rl_rotate(n); }',
        '  n }',
      ],
      [
        'function avlInsert(n, key) {',
        '  n = bstInsert(n, key);',
        '  const bf = height(n.left) - height(n.right);',
        '  if (bf < -1 && key > n.right.val) return rotateLeft(n);',
        '  if (bf > 1 && key < n.left.val) return rotateRight(n);',
        '  if (bf > 1 && key > n.left.val) return lrRotate(n);',
        '  if (bf < -1 && key < n.right.val) return rlRotate(n);',
        '  return n; }',
      ]
    ),
    run(input) {
      const raw = (input.array ?? [10, 20, 30, 5, 2, 25, 22, 40, 35]).slice(0, 16);
      // Deduplicate keys while preserving insertion order for strict AVL ordering
      const keys: number[] = [];
      const seenKeys = new Set<number>();
      for (const v of raw) {
        if (!seenKeys.has(v)) {
          seenKeys.add(v);
          keys.push(v);
        }
      }

      const tb = new TraceBuilder(240);

      interface ANode extends LayoutableBinNode {
        val: number;
        h: number;
        left: ANode | null;
        right: ANode | null;
      }

      const h = (n: ANode | null): number => (n ? n.h : 0);
      const bfOf = (n: ANode | null): number => (n ? h(n.left) - h(n.right) : 0);
      const updateH = (n: ANode) => {
        n.h = 1 + Math.max(h(n.left), h(n.right));
      };
      const fmtBf = (bf: number) => (bf > 0 ? `+${bf}` : `${bf}`);

      const rotateRight = (y: ANode): ANode => {
        const x = y.left!;
        const t2 = x.right;
        x.right = y;
        y.left = t2;
        updateH(y);
        updateH(x);
        return x;
      };

      const rotateLeft = (x: ANode): ANode => {
        const y = x.right!;
        const t2 = y.left;
        y.left = x;
        x.right = t2;
        updateH(x);
        updateH(y);
        return y;
      };

      let root: ANode | null = null;
      let uid = 0;
      let rotations = 0;

      const snapshot = (
        highlightId?: string,
        imbalancedId?: string,
        doneIds?: Set<string>
      ): TreeNodeVisual[] => {
        const refreshBadges = (n: ANode | null) => {
          if (!n) return;
          const bf = bfOf(n);
          n.badge = `bf ${fmtBf(bf)}${Math.abs(bf) > 1 ? '!' : ''}`;
          refreshBadges(n.left);
          refreshBadges(n.right);
        };
        refreshBadges(root);
        return layoutBinaryTree(root, (n) =>
          n.id === imbalancedId
            ? 'comparing'
            : doneIds?.has(n.id)
            ? 'done'
            : n.id === highlightId
            ? 'active'
            : 'idle'
        );
      };

      const collectInorder = (n: ANode | null, out: number[]) => {
        if (!n) return;
        collectInorder(n.left, out);
        out.push(n.val);
        collectInorder(n.right, out);
      };

      root = { id: `avl-${uid++}`, val: keys[0], h: 1, left: null, right: null };
      tb.init({
        line: 1,
        what: `Initialize AVL Tree with root ${keys[0]} (${keys.length} total keys: [${keys.join(', ')}])`,
        why: 'After every insertion we check balance factor bf = h(left) − h(right) and rotate whenever |bf| > 1.',
        next: keys.length > 1 ? `Insert next key ${keys[1]}.` : 'Done.',
        variables: { totalKeys: keys.length, root: keys[0], rotations: 0, height: 1 },
        state: { kind: 'tree', nodes: snapshot(root.id) },
      });

      for (const key of keys.slice(1)) {
        // 1. Insert using BST path (keeping ancestor stack for bottom-up rebalancing)
        const newNode: ANode = { id: `avl-${uid++}`, val: key, h: 1, left: null, right: null };
        if (!root) {
          root = newNode;
          continue;
        }

        const path: { node: ANode; dir: 'left' | 'right' }[] = [];
        let cur: ANode = root;
        while (true) {
          if (key < cur.val) {
            path.push({ node: cur, dir: 'left' });
            if (!cur.left) {
              cur.left = newNode;
              break;
            }
            cur = cur.left;
          } else {
            path.push({ node: cur, dir: 'right' });
            if (!cur.right) {
              cur.right = newNode;
              break;
            }
            cur = cur.right;
          }
        }

        // Update heights up the ancestor chain before checking balance
        for (let p = path.length - 1; p >= 0; p--) {
          updateH(path[p].node);
        }

        // Check if any ancestor is now imbalanced
        let firstImbIdx = -1;
        for (let p = path.length - 1; p >= 0; p--) {
          if (Math.abs(bfOf(path[p].node)) > 1) {
            firstImbIdx = p;
            break;
          }
        }

        if (firstImbIdx === -1) {
          tb.write({
            line: 3,
            what: `Insert ${key} — all balance factors remain in {-1, 0, +1}`,
            why: `Tree height is ${h(root)} with zero AVL invariant violations.`,
            next: 'Proceed to next key.',
            variables: { inserted: key, rootBF: fmtBf(bfOf(root)), height: h(root), rotations },
            state: { kind: 'tree', nodes: snapshot(newNode.id) },
          });
          continue;
        }

        // Emit pre-rotation imbalance frame and rebalance bottom-up
        for (let p = path.length - 1; p >= 0; p--) {
          const z = path[p].node;
          updateH(z);
          const bf = bfOf(z);
          if (Math.abs(bf) <= 1) continue;

          let caseLabel = '';
          let lineNo = 4;
          if (bf < -1 && z.right && bfOf(z.right) <= 0) {
            caseLabel = 'RR (Left Rotate)';
            lineNo = 4;
          } else if (bf > 1 && z.left && bfOf(z.left) >= 0) {
            caseLabel = 'LL (Right Rotate)';
            lineNo = 5;
          } else if (bf > 1 && z.left && bfOf(z.left) < 0) {
            caseLabel = 'LR (Left-Right Rotate)';
            lineNo = 6;
          } else {
            caseLabel = 'RL (Right-Left Rotate)';
            lineNo = 7;
          }

          tb.compare({
            line: lineNo,
            what: `Insert ${key} -> Node ${z.val} hits bf = ${fmtBf(bf)} (${caseLabel}!)`,
            why: `Left height (${h(z.left)}) vs right height (${h(z.right)}) violates |bf| <= 1.`,
            next: `Execute ${caseLabel} around node ${z.val} to restore AVL balance.`,
            variables: { inserted: key, imbalancedNode: z.val, bf: fmtBf(bf), case: caseLabel },
            state: { kind: 'tree', nodes: snapshot(newNode.id, z.id) },
          });

          let newSubRoot: ANode;
          if (caseLabel.startsWith('RR')) {
            newSubRoot = rotateLeft(z);
            rotations += 1;
          } else if (caseLabel.startsWith('LL')) {
            newSubRoot = rotateRight(z);
            rotations += 1;
          } else if (caseLabel.startsWith('LR')) {
            z.left = rotateLeft(z.left!);
            newSubRoot = rotateRight(z);
            rotations += 2;
          } else {
            z.right = rotateRight(z.right!);
            newSubRoot = rotateLeft(z);
            rotations += 2;
          }

          if (p === 0) {
            root = newSubRoot;
          } else {
            const parentEntry = path[p - 1];
            if (parentEntry.dir === 'left') parentEntry.node.left = newSubRoot;
            else parentEntry.node.right = newSubRoot;
          }
          for (let q = p - 1; q >= 0; q--) {
            updateH(path[q].node);
          }

          const doneSet = new Set<string>([newSubRoot.id]);
          if (newSubRoot.left) doneSet.add(newSubRoot.left.id);
          if (newSubRoot.right) doneSet.add(newSubRoot.right.id);

          tb.swap({
            line: lineNo,
            what: `${caseLabel} complete: ${newSubRoot.val} becomes subtree root (height = ${h(root)})`,
            why: 'BST order is strictly preserved while every balance factor returns to {-1, 0, +1}.',
            next: 'Continue inserting remaining keys.',
            variables: {
              newSubRoot: newSubRoot.val,
              rotations,
              treeHeight: h(root),
              rootBF: fmtBf(bfOf(root)),
            },
            state: { kind: 'tree', nodes: snapshot(undefined, undefined, doneSet) },
          });
          break; // After rebalancing after an insert, ancestor heights are restored
        }
      }

      const inorder: number[] = [];
      collectInorder(root, inorder);
      let maxAbsBf = 0;
      const checkBf = (n: ANode | null) => {
        if (!n) return;
        maxAbsBf = Math.max(maxAbsBf, Math.abs(bfOf(n)));
        checkBf(n.left);
        checkBf(n.right);
      };
      checkBf(root);

      const allIds = new Set<string>();
      const gather = (n: ANode | null) => {
        if (!n) return;
        allIds.add(n.id);
        gather(n.left);
        gather(n.right);
      };
      gather(root);

      tb.complete({
        line: 8,
        what: `AVL Tree balanced (${keys.length} nodes, height ${h(root)}, ${rotations} rotation${rotations === 1 ? '' : 's'})`,
        why: `Every node satisfies |bf| <= 1 (max |bf| = ${maxAbsBf}) and inorder is sorted.`,
        next: 'Try a sorted sequence like "1, 2, 3, 4, 5, 6, 7, 8, 9" to watch AVL prevent O(n) skew!',
        variables: {
          balanced: maxAbsBf <= 1,
          treeHeight: h(root),
          rotations,
          inorder: inorder.join(', '),
        },
        state: {
          kind: 'tree',
          nodes: snapshot(undefined, undefined, allIds),
          traversalOrder: inorder,
        },
      });
      return tb.build();
    },
  },

  // Category 8: Tree Traversals (Dynamic BST Inorder Traversal)
  {
    id: 'tree-traversals',
    name: 'Binary Tree Inorder Traversal',
    category: 'trees',
    shortDesc: 'Builds a BST from your keys and visits Left -> Root -> Right, streaming sorted ascending order.',
    intuition: 'Because every left descendant is smaller and every right descendant is larger, L-N-R naturally streams sorted keys.',
    visualKind: 'tree',
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(h)',
      curveClass: 'O(n)',
      note: 'Visits every node exactly once; recursion stack depth equals tree height h.',
    },
    inputConfig: {
      type: 'array',
      minLen: 2,
      maxLen: 16,
      defaultDisplay: '50, 30, 70, 20, 40, 60, 80, 15, 35, 65, 75',
      helperText: 'Comma-separated BST keys (2 to 16 numbers).',
    },
    code: makeCode(
      [
        'def inorder(node, out):',
        '  if node is None: return',
        '  inorder(node.left, out)',
        '  out.append(node.val)',
        '  inorder(node.right, out)',
      ],
      [
        'void inorder(Node* n, vector<int>& out) {',
        '  if (!n) return;',
        '  inorder(n->left, out);',
        '  out.push_back(n->val);',
        '  inorder(n->right, out); }',
      ],
      [
        'void inorder(Node n, List<Integer> out) {',
        '  if (n == null) return;',
        '  inorder(n.left, out);',
        '  out.add(n.val);',
        '  inorder(n.right, out); }',
      ],
      [
        'fn inorder(n: &Link, out: &mut Vec<i32>) {',
        '  let Some(node) = n else { return; };',
        '  inorder(&node.left, out);',
        '  out.push(node.val);',
        '  inorder(&node.right, out); }',
      ],
      [
        'function inorder(node, out) {',
        '  if (!node) return;',
        '  inorder(node.left, out);',
        '  out.push(node.val);',
        '  inorder(node.right, out); }',
      ]
    ),
    run(input) {
      const keys = (input.array ?? [50, 30, 70, 20, 40, 60, 80, 15, 35, 65, 75]).slice(0, 16);
      const tb = new TraceBuilder(120);

      interface TNode extends LayoutableBinNode {
        val: number;
        left: TNode | null;
        right: TNode | null;
      }

      let root: TNode | null = null;
      let uid = 0;
      const insert = (n: TNode | null, k: number): TNode => {
        if (!n) return { id: `t${uid++}`, val: k, left: null, right: null };
        if (k < n.val) n.left = insert(n.left, k);
        else n.right = insert(n.right, k);
        return n;
      };
      for (const k of keys) root = insert(root, k);

      const visited = new Set<string>();
      const out: number[] = [];

      const render = (activeId?: string, allDone = false): TreeNodeVisual[] =>
        layoutBinaryTree(root, (n) =>
          allDone ? 'done' : n.id === activeId ? 'active' : visited.has(n.id) ? 'done' : 'idle'
        );

      tb.init({
        line: 1,
        what: `Start Inorder Traversal at root ${root?.val} (${keys.length}-node BST)`,
        why: 'Descend left first until reaching the minimum leaf.',
        next: 'Recurse left subtree before visiting root.',
        variables: { current: root?.val ?? 0, visitedCount: 0, totalNodes: keys.length },
        state: { kind: 'tree', nodes: render(), traversalOrder: [] },
      });

      const walk = (n: TNode | null, depth: number) => {
        if (!n) return;
        walk(n.left, depth + 1);
        visited.add(n.id);
        out.push(n.val);
        tb.visit({
          line: 4,
          what: `Visit node ${n.val} (#${out.length} of ${keys.length}) and append to output`,
          why: 'Its entire left subtree has already been emitted.',
          next:
            out.length < keys.length
              ? n.right
                ? `Explore right subtree of ${n.val}.`
                : 'Backtrack up to parent node.'
              : 'All nodes visited!',
          variables: { current: n.val, visited: out.length, output: out.join(', ') },
          depth,
          state: {
            kind: 'tree',
            nodes: render(n.id),
            traversalOrder: [...out],
          },
        });
        walk(n.right, depth + 1);
      };

      walk(root, 1);

      tb.complete({
        line: 5,
        what: `Inorder output: [${out.join(', ')}] — perfectly sorted!`,
        why: 'L-N-R traversal over any valid BST always produces ascending order.',
        next: 'Try Segment Tree next for O(log n) range queries.',
        variables: { output: out.join(', '), count: out.length },
        state: {
          kind: 'tree',
          nodes: render(undefined, true),
          traversalOrder: [...out],
        },
      });
      return tb.build();
    },
  },

  // Category 8: Segment Tree (Dynamic Build + Recursive Range Sum Query)
  {
    id: 'segment-tree',
    name: 'Segment Tree (Range Sum Query)',
    category: 'trees',
    shortDesc: 'Stores precomputed subarray sums in a binary tree for O(log n) range queries and point updates.',
    intuition: 'Any range [L..R] decomposes into at most O(log n) pre-summed tree segments—no linear scanning required.',
    visualKind: 'tree',
    complexity: {
      best: 'O(log n) query',
      average: 'O(log n) query',
      worst: 'O(log n) query',
      space: 'O(n)',
      curveClass: 'O(log n)',
      note: 'Build is O(n); both range queries and point updates run in O(log n).',
    },
    inputConfig: {
      type: 'rangeQuery',
      minLen: 3,
      maxLen: 12,
      defaultDisplay: '4, 7, 2, 9, 5, 8, 3, 6 | 1..5',
      helperText: 'Format: "leaves | L..R" (3 to 12 integers)',
    },
    code: makeCode(
      [
        'def query(node, l, r, ql, qr):',
        '  if qr < l or r < ql: return 0',
        '  if ql <= l and r <= qr: return tree[node]',
        '  mid = (l + r) // 2',
        '  return query(2*node, l, mid, ql, qr) +',
        '         query(2*node+1, mid+1, r, ql, qr)',
      ],
      [
        'int query(int node, int l, int r, int ql, int qr) {',
        '  if (qr < l || r < ql) return 0;',
        '  if (ql <= l && r <= qr) return tree[node];',
        '  int mid = (l + r) / 2;',
        '  return query(2*node, l, mid, ql, qr) +',
        '         query(2*node+1, mid+1, r, ql, qr); }',
      ],
      [
        'int query(int node, int l, int r, int ql, int qr) {',
        '  if (qr < l || r < ql) return 0;',
        '  if (ql <= l && r <= qr) return tree[node];',
        '  int mid = (l + r) / 2;',
        '  return query(2*node, l, mid, ql, qr) +',
        '         query(2*node+1, mid+1, r, ql, qr); }',
      ],
      [
        'fn query(t: &[i32], node: usize, l: usize, r: usize, ql: usize, qr: usize) -> i32 {',
        '  if qr < l || r < ql { return 0; }',
        '  if ql <= l && r <= qr { return t[node]; }',
        '  let mid = (l + r) / 2;',
        '  query(t, 2*node, l, mid, ql, qr) +',
        '  query(t, 2*node+1, mid+1, r, ql, qr) }',
      ],
      [
        'function query(node, l, r, ql, qr) {',
        '  if (qr < l || r < ql) return 0;',
        '  if (ql <= l && r <= qr) return tree[node];',
        '  const mid = (l + r) >> 1;',
        '  return query(2*node, l, mid, ql, qr) +',
        '         query(2*node+1, mid+1, r, ql, qr); }',
      ]
    ),
    run(input) {
      const arr = (input.array ?? [4, 7, 2, 9, 5, 8, 3, 6]).slice(0, 12);
      const n = arr.length;
      const rawRange = input.queryRange ?? [1, Math.min(5, n - 1)];
      const ql = Math.max(0, Math.min(n - 1, Math.min(rawRange[0], rawRange[1])));
      const qr = Math.max(ql, Math.min(n - 1, Math.max(rawRange[0], rawRange[1])));
      const tb = new TraceBuilder(120);

      interface SegNode {
        id: string;
        l: number;
        r: number;
        sum: number;
        depth: number;
        parentId: string | null;
        left: SegNode | null;
        right: SegNode | null;
        x: number;
        y: number;
      }

      const allSegNodes: SegNode[] = [];
      let maxDepth = 0;

      const build = (idx: number, l: number, r: number, depth: number, parentId: string | null): SegNode => {
        if (depth > maxDepth) maxDepth = depth;
        const id = `s${idx}`;
        if (l === r) {
          const leafX = n === 1 ? 50 : 7 + (l / (n - 1)) * 86;
          const node: SegNode = {
            id,
            l,
            r,
            sum: arr[l],
            depth,
            parentId,
            left: null,
            right: null,
            x: leafX,
            y: 0,
          };
          allSegNodes.push(node);
          return node;
        }
        const mid = Math.floor((l + r) / 2);
        const left = build(idx * 2, l, mid, depth + 1, id);
        const right = build(idx * 2 + 1, mid + 1, r, depth + 1, id);
        const node: SegNode = {
          id,
          l,
          r,
          sum: left.sum + right.sum,
          depth,
          parentId,
          left,
          right,
          x: (left.x + right.x) / 2,
          y: 0,
        };
        allSegNodes.push(node);
        return node;
      };

      const root = build(1, 0, n - 1, 0, null);
      for (const sn of allSegNodes) {
        sn.y = maxDepth === 0 ? 44 : 13 + (sn.depth / maxDepth) * 72;
      }

      const nodeStates: Record<string, TreeNodeVisual['state']> = {};
      const contributions: number[] = [];

      const render = (extra?: Record<string, TreeNodeVisual['state']>): TreeNodeVisual[] =>
        allSegNodes.map((sn) => ({
          id: sn.id,
          value: sn.sum,
          x: Number(sn.x.toFixed(2)),
          y: Number(sn.y.toFixed(2)),
          parentId: sn.parentId,
          badge: sn.l === sn.r ? `[${sn.l}]` : `[${sn.l}..${sn.r}]`,
          state: extra?.[sn.id] ?? nodeStates[sn.id] ?? 'idle',
        }));

      tb.init({
        line: 1,
        what: `Built ${allSegNodes.length}-node Segment Tree for [${arr.join(', ')}] — Query [${ql}..${qr}]`,
        why: 'Each internal node caches the sum of its child range so queries skip full subtrees.',
        next: `Inspect root [0..${n - 1}] against query [${ql}..${qr}].`,
        variables: { n, ql, qr, sum: 0 },
        state: { kind: 'tree', nodes: render({ [root.id]: 'active' }) },
      });

      let runningTotal = 0;
      const query = (sn: SegNode): number => {
        if (qr < sn.l || sn.r < ql) {
          nodeStates[sn.id] = 'comparing';
          tb.compare({
            line: 2,
            what: `Segment [${sn.l}..${sn.r}] is disjoint from [${ql}..${qr}] -> return 0`,
            why: 'No index in this subtree lies inside the query range.',
            next: 'Prune subtree immediately without descending.',
            variables: { segment: `[${sn.l}..${sn.r}]`, overlap: 'none', contributed: 0, total: runningTotal },
            state: { kind: 'tree', nodes: render(), traversalOrder: [...contributions] },
          });
          return 0;
        }
        if (ql <= sn.l && sn.r <= qr) {
          nodeStates[sn.id] = 'done';
          contributions.push(sn.sum);
          runningTotal += sn.sum;
          tb.visit({
            line: 3,
            what: `Segment [${sn.l}..${sn.r}] lies COMPLETELY inside [${ql}..${qr}] -> take cached ${sn.sum}!`,
            why: 'Total overlap returns this node’s cached sum in O(1) without visiting its descendants.',
            next: 'Combine returned segment sums up the tree.',
            variables: { segment: `[${sn.l}..${sn.r}]`, overlap: 'total', contributed: sn.sum, total: runningTotal },
            state: { kind: 'tree', nodes: render(), traversalOrder: [...contributions] },
          });
          return sn.sum;
        }
        nodeStates[sn.id] = 'visited';
        tb.split({
          line: 4,
          what: `Segment [${sn.l}..${sn.r}] partially overlaps [${ql}..${qr}] -> split left & right`,
          why: `Some indices fall outside [${ql}..${qr}], so recurse into both halves.`,
          next: `Query [${sn.left!.l}..${sn.left!.r}] and [${sn.right!.l}..${sn.right!.r}].`,
          variables: { segment: `[${sn.l}..${sn.r}]`, overlap: 'partial', total: runningTotal },
          state: { kind: 'tree', nodes: render({ [sn.id]: 'active' }), traversalOrder: [...contributions] },
        });
        const leftSum = query(sn.left!);
        const rightSum = query(sn.right!);
        return leftSum + rightSum;
      };

      const ans = query(root);

      tb.complete({
        line: 6,
        what: `Range sum [${ql}..${qr}] = ${contributions.join(' + ')} = ${ans} using only ${contributions.length} cached segment${contributions.length === 1 ? '' : 's'}`,
        why: 'Decomposed the query into O(log n) disjoint pre-summed segments.',
        next: 'Try changing the array or query bounds (e.g. "2, 5, 8, 1, 9, 4, 6, 3 | 2..6") in Custom Input.',
        variables: { ql, qr, rangeSum: ans, segmentsUsed: contributions.length },
        state: {
          kind: 'tree',
          nodes: render({ [root.id]: 'done' }),
          traversalOrder: [...contributions, `= ${ans}`],
        },
      });
      return tb.build();
    },
  },

  // Category 9: Graphs — Dijkstra's Shortest Path
  {
    id: 'dijkstra',
    name: "Dijkstra's Shortest Path",
    category: 'graphs',
    shortDesc: 'Greedily settles the closest unvisited vertex via a min-priority queue, relaxing outgoing edges.',
    intuition: 'With non-negative weights, the smallest unsettled distance can never be improved via a longer detour—so it is permanently optimal.',
    visualKind: 'graph',
    complexity: {
      best: 'O((V + E) log V)',
      average: 'O((V + E) log V)',
      worst: 'O((V + E) log V)',
      space: 'O(V + E)',
      curveClass: 'O(n log n)',
      note: 'Optimal for non-negative edge weights; use Bellman-Ford when negative weights exist.',
    },
    inputConfig: {
      type: 'graphWeighted',
      defaultDisplay:
        'A-B:4, A-C:2, B-C:1, B-D:5, C-E:7, D-E:2, D-F:6, E-F:3, D-G:4, F-H:5, E-H:8, G-H:2, G-I:6, H-I:3, F-I:9 | A -> I',
      helperText: 'Format: "A-B:4, B-C:2, ... | Start -> Goal" (non-negative weights)',
    },
    code: makeCode(
      [
        'def dijkstra(graph, start):',
        '  dist = {v: inf for v in graph}; dist[start] = 0',
        '  pq = [(0, start)]',
        '  while pq:',
        '    d, u = heapq.heappop(pq)',
        '    if d > dist[u]: continue',
        '    for v, w in graph[u]:',
        '      if dist[u] + w < dist[v]:',
        '        dist[v] = dist[u] + w; heapq.heappush(pq, (dist[v], v))',
      ],
      [
        'vector<int> dijkstra(Graph& g, int start) {',
        '  vector<int> dist(n, INF); dist[start] = 0;',
        '  priority_queue<P, vector<P>, greater<P>> pq; pq.push({0, start});',
        '  while (!pq.empty()) {',
        '    auto [d, u] = pq.top(); pq.pop();',
        '    if (d > dist[u]) continue;',
        '    for (auto [v, w] : g[u])',
        '      if (dist[u] + w < dist[v]) {',
        '        dist[v] = dist[u] + w; pq.push({dist[v], v}); } } }',
      ],
      [
        'int[] dijkstra(Graph g, int start) {',
        '  int[] dist = fill(INF); dist[start] = 0;',
        '  PriorityQueue<Node> pq = new PriorityQueue<>(); pq.add(new Node(start, 0));',
        '  while (!pq.isEmpty()) {',
        '    Node cur = pq.poll();',
        '    if (cur.d > dist[cur.u]) continue;',
        '    for (Edge e : g.adj(cur.u))',
        '      if (dist[cur.u] + e.w < dist[e.v]) {',
        '        dist[e.v] = dist[cur.u] + e.w; pq.add(new Node(e.v, dist[e.v])); } } }',
      ],
      [
        'fn dijkstra(g: &Graph, start: usize) -> Vec<u32> {',
        '  let mut dist = vec![u32::MAX; g.len()]; dist[start] = 0;',
        '  let mut pq = BinaryHeap::from([Reverse((0, start))]);',
        '  while let Some(Reverse((d, u))) = pq.pop() {',
        '    if d > dist[u] { continue; }',
        '    for &(v, w) in &g[u] {',
        '      if dist[u] + w < dist[v] {',
        '        dist[v] = dist[u] + w;',
        '        pq.push(Reverse((dist[v], v))); } } } dist }',
      ],
      [
        'function dijkstra(graph, start) {',
        '  const dist = initInf(graph); dist[start] = 0;',
        '  const pq = [[0, start]];',
        '  while (pq.length) {',
        '    const [d, u] = popMin(pq);',
        '    if (d > dist[u]) continue;',
        '    for (const [v, w] of graph[u])',
        '      if (dist[u] + w < dist[v]) {',
        '        dist[v] = dist[u] + w; pq.push([dist[v], v]); } } }',
      ]
    ),
    run(input) {
      const g = input.graph ?? DEFAULT_WEIGHTED_GRAPH;
      const nodeIds = g.nodes;
      const start = g.start && nodeIds.includes(g.start) ? g.start : nodeIds[0];
      const goal = g.goal && nodeIds.includes(g.goal) ? g.goal : nodeIds[nodeIds.length - 1];
      const rawEdges = g.edges.map((e) => ({
        from: e.from,
        to: e.to,
        weight: Math.max(0, e.weight ?? 1),
      }));
      const posNodes = layoutGraphNodes(nodeIds, rawEdges, { directed: false, start, goal });

      const tb = new TraceBuilder(240);
      const dist: Record<string, number> = {};
      const prev: Record<string, string | null> = {};
      const adj: Record<string, { to: string; weight: number }[]> = {};
      for (const id of nodeIds) {
        dist[id] = Infinity;
        prev[id] = null;
        adj[id] = [];
      }
      dist[start] = 0;
      for (const e of rawEdges) {
        adj[e.from].push({ to: e.to, weight: e.weight });
        adj[e.to].push({ to: e.from, weight: e.weight });
      }
      const settled = new Set<string>();

      const makeState = (
        activeId?: string,
        activeEdge?: [string, string],
        relaxedEdge?: [string, string],
        finalPath?: Set<string>
      ) => {
        const nodes: GraphNodeVisual[] = posNodes.map((n) => ({
          ...n,
          dist: Number.isFinite(dist[n.id]) ? dist[n.id] : '∞',
          state: finalPath?.has(n.id)
            ? 'path'
            : n.id === activeId
            ? 'active'
            : settled.has(n.id)
            ? 'visited'
            : Number.isFinite(dist[n.id])
            ? 'frontier'
            : 'idle',
        }));
        const edges: GraphEdgeVisual[] = rawEdges.map((e) => {
          const match = (pair?: [string, string]) =>
            pair && ((e.from === pair[0] && e.to === pair[1]) || (e.from === pair[1] && e.to === pair[0]));
          const inPath =
            finalPath &&
            ((prev[e.to] === e.from && finalPath.has(e.to)) || (prev[e.from] === e.to && finalPath.has(e.from)));
          return {
            ...e,
            state: inPath ? 'path' : match(relaxedEdge) ? 'relaxed' : match(activeEdge) ? 'active' : 'idle',
          };
        });
        const frontier = Object.entries(dist)
          .filter(([k, d]) => !settled.has(k) && Number.isFinite(d))
          .sort((a, b) => a[1] - b[1])
          .map(([k, d]) => `${k}:${d}`);
        return {
          kind: 'graph' as const,
          nodes,
          edges,
          frontier: { label: 'Min-Heap Queue', items: frontier },
          order: [...settled],
        };
      };

      tb.init({
        line: 2,
        what: `Set dist[${start}] = 0 and all other ${nodeIds.length - 1} vertices to ∞ (goal: ${goal})`,
        why: `We expand outward from ${start} always settling the closest unvisited vertex first.`,
        next: `Pop minimum-distance vertex ${start} (dist = 0) from priority queue.`,
        variables: { start, goal, vertices: nodeIds.length, edges: rawEdges.length },
        state: makeState(start),
      });

      while (settled.size < nodeIds.length) {
        let u: string | null = null;
        let best = Infinity;
        for (const id of nodeIds) {
          if (!settled.has(id) && dist[id] < best) {
            best = dist[id];
            u = id;
          }
        }
        if (!u) break;
        settled.add(u);

        tb.visit({
          line: 5,
          what: `Pop closest unsettled vertex ${u} (dist = ${dist[u]})`,
          why: `With non-negative edge weights, no future detour can beat distance ${dist[u]} to ${u}.`,
          next: `Relax outgoing edges from ${u}.`,
          variables: { current: u, dist: dist[u], settledCount: settled.size },
          auxSize: nodeIds.length - settled.size,
          state: makeState(u),
        });

        for (const { to: v, weight: w } of adj[u]) {
          if (settled.has(v)) continue;
          const cand = dist[u] + w;
          if (cand < dist[v]) {
            const oldStr = Number.isFinite(dist[v]) ? dist[v] : '∞';
            dist[v] = cand;
            prev[v] = u;
            tb.relax({
              line: 9,
              what: `Relax edge ${u} -> ${v} (w=${w}): dist[${v}] improves ${oldStr} -> ${cand}`,
              why: `Route via ${u} (${dist[u]} + ${w} = ${cand}) beats previous best ${oldStr}.`,
              next: `Push (${cand}, ${v}) into priority queue.`,
              variables: { u, v, weight: w, newDist: cand },
              state: makeState(u, undefined, [u, v]),
            });
          } else {
            tb.compare({
              line: 8,
              what: `Check edge ${u} -> ${v} (w=${w}): ${cand} >= current dist[${v}] (${dist[v]}) — keep existing`,
              why: `Current route to ${v} is already shorter.`,
              next: 'Check next neighbor.',
              variables: { u, v, candidate: cand, existing: dist[v] },
              state: makeState(u, [u, v]),
            });
          }
        }
      }

      const reachable = Number.isFinite(dist[goal]);
      const pathNodes = new Set<string>();
      const pathSeq: string[] = [];
      if (reachable) {
        let cur: string | null = goal;
        while (cur) {
          pathNodes.add(cur);
          pathSeq.push(cur);
          cur = prev[cur];
        }
        pathSeq.reverse();
      }

      tb.complete({
        line: 9,
        what: reachable
          ? `Shortest path ${start} -> ${goal} found: ${pathSeq.join(' -> ')} (cost ${dist[goal]})`
          : `Vertex ${goal} is unreachable from ${start}`,
        why: reachable
          ? 'Every reachable vertex has its guaranteed optimal distance settled.'
          : 'No path connects start and goal in this graph.',
        next: 'Compare Dijkstra with Bellman-Ford in Compare Mode.',
        variables: {
          shortestCost: reachable ? dist[goal] : '∞',
          path: reachable ? pathSeq.join(' -> ') : 'unreachable',
          settled: settled.size,
        },
        state: makeState(undefined, undefined, undefined, reachable ? pathNodes : undefined),
      });
      return tb.build();
    },
  },

  // Category 9: Graphs — BFS
  {
    id: 'graph-bfs',
    name: 'Breadth-First Search (BFS)',
    category: 'graphs',
    shortDesc: 'Explores any graph level by level using a FIFO Queue, finding shortest unweighted paths.',
    intuition: 'Spreads like a ripple on water—every vertex at distance d is visited before any vertex at distance d + 1.',
    visualKind: 'graph',
    complexity: {
      best: 'O(V + E)',
      average: 'O(V + E)',
      worst: 'O(V + E)',
      space: 'O(V)',
      curveClass: 'O(n)',
      note: 'Optimal unweighted shortest-path traversal.',
    },
    inputConfig: {
      type: 'graph',
      defaultDisplay: 'A-B, A-C, B-D, B-E, C-E, C-F, D-G, E-G, E-H, F-H, G-I, H-I | A',
      helperText: 'Format: "A-B, B-C, ... | Start" (up to 14 vertices)',
    },
    code: makeCode(
      [
        'def bfs(graph, start):',
        '  q = deque([start]); seen = {start}',
        '  while q:',
        '    u = q.popleft()',
        '    for v in graph[u]:',
        '      if v not in seen:',
        '        seen.add(v); q.append(v)',
      ],
      [
        'void bfs(Graph& g, int start) {',
        '  queue<int> q; q.push(start); seen[start] = true;',
        '  while (!q.empty()) {',
        '    int u = q.front(); q.pop();',
        '    for (int v : g[u])',
        '      if (!seen[v]) {',
        '        seen[v] = true; q.push(v); } } }',
      ],
      [
        'void bfs(Graph g, int start) {',
        '  Queue<Integer> q = new ArrayDeque<>(); q.add(start); seen[start] = true;',
        '  while (!q.isEmpty()) {',
        '    int u = q.poll();',
        '    for (int v : g.adj(u))',
        '      if (!seen[v]) {',
        '        seen[v] = true; q.add(v); } } }',
      ],
      [
        'fn bfs(g: &Graph, start: usize) {',
        '  let mut q = VecDeque::from([start]); seen[start] = true;',
        '  while let Some(u) = q.pop_front() {',
        '    let curr = u;',
        '    for &v in &g[curr] {',
        '      if !seen[v] {',
        '        seen[v] = true; q.push_back(v); } } } }',
      ],
      [
        'function bfs(graph, start) {',
        '  const q = [start], seen = new Set([start]);',
        '  while (q.length) {',
        '    const u = q.shift();',
        '    for (const v of graph[u])',
        '      if (!seen.has(v)) {',
        '        seen.add(v); q.push(v); } } }',
      ]
    ),
    run(input) {
      const g = input.graph ?? DEFAULT_UNWEIGHTED_GRAPH;
      const nodeIds = g.nodes;
      const start = g.start && nodeIds.includes(g.start) ? g.start : nodeIds[0];
      const posNodes = layoutGraphNodes(nodeIds, g.edges, { directed: false, start });
      const tb = new TraceBuilder(180);

      const adj: Record<string, string[]> = {};
      for (const id of nodeIds) adj[id] = [];
      for (const e of g.edges) {
        if (!adj[e.from].includes(e.to)) adj[e.from].push(e.to);
        if (!adj[e.to].includes(e.from)) adj[e.to].push(e.from);
      }

      const q = [start];
      const seen = new Set<string>([start]);
      const visitedOrder: string[] = [];
      const level: Record<string, number> = { [start]: 0 };

      const makeState = (active?: string, edge?: [string, string]) => ({
        kind: 'graph' as const,
        nodes: posNodes.map((n) => ({
          ...n,
          dist: level[n.id] !== undefined ? `L${level[n.id]}` : '—',
          state:
            n.id === active
              ? ('active' as const)
              : visitedOrder.includes(n.id)
              ? ('visited' as const)
              : seen.has(n.id)
              ? ('frontier' as const)
              : ('idle' as const),
        })),
        edges: g.edges.map((e) => ({
          from: e.from,
          to: e.to,
          state:
            edge && ((e.from === edge[0] && e.to === edge[1]) || (e.from === edge[1] && e.to === edge[0]))
              ? ('relaxed' as const)
              : ('idle' as const),
        })),
        frontier: { label: 'BFS Queue', items: [...q] },
        order: [...visitedOrder],
      });

      tb.init({
        line: 2,
        what: `Enqueue start node ${start} at level 0 (${nodeIds.length} vertices, ${g.edges.length} edges)`,
        why: 'FIFO queue ensures nodes are expanded strictly by hop count.',
        next: `Dequeue ${start} and discover its immediate neighbors.`,
        variables: { start, queue: start, level: 0 },
        state: makeState(start),
      });

      while (q.length > 0) {
        const u = q.shift()!;
        visitedOrder.push(u);
        tb.dequeue({
          line: 4,
          what: `Dequeue vertex ${u} (level ${level[u]})`,
          why: 'Expanding all vertices at the current wave before moving deeper.',
          next: `Inspect neighbors of ${u}.`,
          variables: { current: u, level: level[u], queueSize: q.length },
          auxSize: q.length,
          state: makeState(u),
        });

        for (const v of adj[u]) {
          if (!seen.has(v)) {
            seen.add(v);
            level[v] = level[u] + 1;
            q.push(v);
            tb.enqueue({
              line: 7,
              what: `Discover unvisited neighbor ${v} -> enqueue at level ${level[v]}`,
              why: `First time reaching ${v} guarantees shortest hop distance ${level[v]}.`,
              next: 'Continue scanning neighbors.',
              variables: { from: u, discovered: v, level: level[v], queueSize: q.length },
              auxSize: q.length,
              state: makeState(u, [u, v]),
            });
          }
        }
      }

      tb.complete({
        line: 7,
        what: `BFS complete (${visitedOrder.length}/${nodeIds.length} reached) — order: ${visitedOrder.join(' -> ')}`,
        why: `Every reachable vertex was visited in non-decreasing hop distance from ${start}.`,
        next: 'Compare BFS vs DFS side-by-side in Compare Mode.',
        variables: { order: visitedOrder.join(' -> '), visited: visitedOrder.length },
        state: makeState(),
      });
      return tb.build();
    },
  },

  // Category 9: Graphs — DFS
  {
    id: 'graph-dfs',
    name: 'Depth-First Search (DFS)',
    category: 'graphs',
    shortDesc: 'Plunges as deep as possible along each branch using a Stack before backtracking.',
    intuition: 'LIFO stack commits to one corridor until it hits a dead end, making DFS ideal for cycle detection and topological sorting.',
    visualKind: 'graph',
    complexity: {
      best: 'O(V + E)',
      average: 'O(V + E)',
      worst: 'O(V + E)',
      space: 'O(V)',
      curveClass: 'O(n)',
      note: 'Forms a DFS tree exposing back-edges, bridges, and strongly connected components.',
    },
    inputConfig: {
      type: 'graph',
      defaultDisplay: 'A-B, A-C, B-D, B-E, C-E, C-F, D-G, E-G, E-H, F-H, G-I, H-I | A',
      helperText: 'Format: "A-B, B-C, ... | Start" (up to 14 vertices)',
    },
    code: makeCode(
      [
        'def dfs(graph, start):',
        '  stack = [start]; seen = set()',
        '  while stack:',
        '    u = stack.pop()',
        '    if u in seen: continue',
        '    seen.add(u)',
        '    for v in reversed(graph[u]): stack.append(v)',
      ],
      [
        'void dfs(Graph& g, int start) {',
        '  stack<int> st; st.push(start);',
        '  while (!st.empty()) {',
        '    int u = st.top(); st.pop();',
        '    if (seen[u]) continue;',
        '    seen[u] = true;',
        '    for (int v : g[u]) st.push(v); } }',
      ],
      [
        'void dfs(Graph g, int start) {',
        '  Deque<Integer> st = new ArrayDeque<>(); st.push(start);',
        '  while (!st.isEmpty()) {',
        '    int u = st.pop();',
        '    if (seen[u]) continue;',
        '    seen[u] = true;',
        '    for (int v : g.adj(u)) st.push(v); } }',
      ],
      [
        'fn dfs(g: &Graph, start: usize) {',
        '  let mut st = vec![start];',
        '  while let Some(u) = st.pop() {',
        '    let curr = u;',
        '    if seen[curr] { continue; }',
        '    seen[curr] = true;',
        '    for &v in g[curr].iter().rev() { st.push(v); } } }',
      ],
      [
        'function dfs(graph, start) {',
        '  const st = [start], seen = new Set();',
        '  while (st.length) {',
        '    const u = st.pop();',
        '    if (seen.has(u)) continue;',
        '    seen.add(u);',
        '    for (const v of [...graph[u]].reverse()) st.push(v); } }',
      ]
    ),
    run(input) {
      const g = input.graph ?? DEFAULT_UNWEIGHTED_GRAPH;
      const nodeIds = g.nodes;
      const start = g.start && nodeIds.includes(g.start) ? g.start : nodeIds[0];
      const posNodes = layoutGraphNodes(nodeIds, g.edges, { directed: false, start });
      const tb = new TraceBuilder(180);

      const adj: Record<string, string[]> = {};
      for (const id of nodeIds) adj[id] = [];
      for (const e of g.edges) {
        if (!adj[e.from].includes(e.to)) adj[e.from].push(e.to);
        if (!adj[e.to].includes(e.from)) adj[e.to].push(e.from);
      }

      const st = [start];
      const seen = new Set<string>();
      const order: string[] = [];

      const makeState = (active?: string, edge?: [string, string]) => ({
        kind: 'graph' as const,
        nodes: posNodes.map((n) => ({
          ...n,
          dist: order.includes(n.id) ? `#${order.indexOf(n.id) + 1}` : '—',
          state:
            n.id === active
              ? ('active' as const)
              : seen.has(n.id)
              ? ('visited' as const)
              : st.includes(n.id)
              ? ('frontier' as const)
              : ('idle' as const),
        })),
        edges: g.edges.map((e) => ({
          from: e.from,
          to: e.to,
          state:
            edge && ((e.from === edge[0] && e.to === edge[1]) || (e.from === edge[1] && e.to === edge[0]))
              ? ('active' as const)
              : ('idle' as const),
        })),
        frontier: { label: 'DFS Stack', items: [...st] },
        order: [...order],
      });

      tb.init({
        line: 2,
        what: `Push start vertex ${start} onto DFS stack (${nodeIds.length} vertices)`,
        why: 'Stack LIFO order dives into the newest neighbor first.',
        next: `Pop ${start} and push its neighbors.`,
        variables: { start, stackTop: start, visited: 0 },
        state: makeState(start),
      });

      while (st.length > 0) {
        const u = st.pop()!;
        if (seen.has(u)) continue;
        seen.add(u);
        order.push(u);
        const unvisitedNeighbors = adj[u].filter((v) => !seen.has(v));
        tb.visit({
          line: 6,
          what: `Pop & visit vertex ${u} (discovery #${order.length})`,
          why: 'Exploring deeper along the current corridor.',
          next: unvisitedNeighbors.length
            ? `Push unvisited neighbors of ${u}: [${unvisitedNeighbors.join(', ')}].`
            : 'Dead end — backtrack via stack.',
          variables: { current: u, discovery: order.length, stackSize: st.length },
          depth: st.length + 1,
          state: makeState(u),
        });
        for (const v of [...unvisitedNeighbors].reverse()) {
          st.push(v);
          tb.push({
            line: 7,
            what: `Push neighbor ${v} onto DFS stack from ${u}`,
            why: `${v} will be expanded before older branches.`,
            next: 'Pop top of stack.',
            variables: { from: u, pushed: v, stackSize: st.length },
            auxSize: st.length,
            state: makeState(u, [u, v]),
          });
        }
      }

      tb.complete({
        line: 7,
        what: `DFS complete (${order.length}/${nodeIds.length} reached) — order: ${order.join(' -> ')}`,
        why: 'Every reachable vertex was explored depth-first.',
        next: 'Compare with BFS to see wave vs corridor traversal.',
        variables: { order: order.join(' -> '), visited: order.length },
        state: makeState(),
      });
      return tb.build();
    },
  },

  // Category 9: Kruskal's MST + Union-Find
  {
    id: 'kruskal-mst',
    name: "Kruskal's MST & Union-Find",
    category: 'graphs',
    shortDesc: 'Sorts edges by weight and adds each edge that merges two separate Union-Find sets.',
    intuition: 'Always choosing the cheapest safe edge that does not create a cycle guarantees a Minimum Spanning Tree.',
    visualKind: 'graph',
    complexity: {
      best: 'O(E log E)',
      average: 'O(E log E)',
      worst: 'O(E log E)',
      space: 'O(V)',
      curveClass: 'O(n log n)',
      note: 'Union-Find with path compression + union by rank runs in amortized O(α(V)) ≈ O(1).',
    },
    inputConfig: {
      type: 'graphWeighted',
      defaultDisplay:
        'A-B:4, A-C:2, B-C:1, B-D:5, C-E:7, D-E:2, D-F:6, E-F:3, D-G:4, F-H:5, E-H:8, G-H:2, G-I:6, H-I:3, F-I:9',
      helperText: 'Weighted undirected edges: "A-B:4, B-C:2, ..."',
    },
    code: makeCode(
      [
        'def kruskal(vertices, edges):',
        '  edges.sort(key=lambda e: e.w)',
        '  mst = []',
        '  for u, v, w in edges:',
        '    if find(u) != find(v):',
        '      union(u, v); mst.append((u, v, w))',
        '  return mst',
      ],
      [
        'vector<Edge> kruskal(int n, vector<Edge>& edges) {',
        '  sort(edges.begin(), edges.end());',
        '  vector<Edge> mst;',
        '  for (auto& e : edges)',
        '    if (find(e.u) != find(e.v)) {',
        '      unite(e.u, e.v); mst.push_back(e); }',
        '  return mst; }',
      ],
      [
        'List<Edge> kruskal(int n, List<Edge> edges) {',
        '  edges.sort(Comparator.comparingInt(e -> e.w));',
        '  List<Edge> mst = new ArrayList<>();',
        '  for (Edge e : edges)',
        '    if (find(e.u) != find(e.v)) {',
        '      union(e.u, e.v); mst.add(e); }',
        '  return mst; }',
      ],
      [
        'fn kruskal(edges: &mut [Edge], dsu: &mut Dsu) -> Vec<Edge> {',
        '  edges.sort_by_key(|e| e.w);',
        '  let mut mst = vec![];',
        '  for &e in edges.iter() {',
        '    if dsu.find(e.u) != dsu.find(e.v) {',
        '      dsu.union(e.u, e.v); mst.push(e); } }',
        '  mst }',
      ],
      [
        'function kruskal(edges, dsu) {',
        '  edges.sort((a, b) => a.w - b.w);',
        '  const mst = [];',
        '  for (const e of edges)',
        '    if (dsu.find(e.u) !== dsu.find(e.v)) {',
        '      dsu.union(e.u, e.v); mst.push(e); }',
        '  return mst; }',
      ]
    ),
    run(input) {
      const g = input.graph ?? DEFAULT_WEIGHTED_GRAPH;
      const nodeIds = g.nodes;
      const rawEdges = g.edges.map((e) => ({ from: e.from, to: e.to, weight: e.weight ?? 1 }));
      const posNodes = layoutGraphNodes(nodeIds, rawEdges, { directed: false });
      const tb = new TraceBuilder(180);

      const sortedEdges = [...rawEdges].sort((a, b) => a.weight - b.weight);
      const parent: Record<string, string> = {};
      for (const id of nodeIds) parent[id] = id;
      const find = (x: string): string => (parent[x] === x ? x : (parent[x] = find(parent[x])));
      const mstKeys = new Set<string>();
      const rejectedKeys = new Set<string>();
      let totalWeight = 0;

      const key = (a: string, b: string) => [a, b].sort().join('-');
      const makeState = (activeEdge?: [string, string]) => {
        const roots = [...new Set(nodeIds.map((id) => find(id)))];
        return {
          kind: 'graph' as const,
          nodes: posNodes.map((n) => ({
            ...n,
            dist: `set:${find(n.id)}`,
            group: roots.indexOf(find(n.id)),
            state:
              activeEdge && (n.id === activeEdge[0] || n.id === activeEdge[1])
                ? ('active' as const)
                : ('visited' as const),
          })),
          edges: rawEdges.map((e) => {
            const k = key(e.from, e.to);
            const isAct = activeEdge && key(activeEdge[0], activeEdge[1]) === k;
            return {
              ...e,
              state: isAct
                ? ('active' as const)
                : mstKeys.has(k)
                ? ('mst' as const)
                : rejectedKeys.has(k)
                ? ('rejected' as const)
                : ('idle' as const),
            };
          }),
          frontier: { label: 'MST Edges', items: [...mstKeys] },
        };
      };

      tb.init({
        line: 2,
        what: `Sort all ${sortedEdges.length} edges ascending by weight; ${nodeIds.length} vertices start in separate sets`,
        why: 'Greedy order guarantees we inspect the cheapest bridges first.',
        next:
          sortedEdges.length > 0
            ? `Inspect lightest edge ${sortedEdges[0].from}–${sortedEdges[0].to} (w=${sortedEdges[0].weight}).`
            : 'Done.',
        variables: { mstWeight: 0, components: nodeIds.length },
        state: makeState(),
      });

      for (const e of sortedEdges) {
        const ru = find(e.from);
        const rv = find(e.to);
        const k = key(e.from, e.to);
        if (ru !== rv) {
          parent[ru] = rv;
          mstKeys.add(k);
          totalWeight += e.weight;
          tb.union({
            line: 6,
            what: `Accept edge ${e.from}–${e.to} (w=${e.weight}): union sets(${ru}, ${rv})`,
            why: 'Different roots prove this edge connects two separate components without a cycle.',
            next:
              mstKeys.size === nodeIds.length - 1
                ? `V − 1 = ${nodeIds.length - 1} edges reached! MST complete.`
                : 'Inspect next lightest edge.',
            variables: {
              edge: `${e.from}-${e.to}`,
              weight: e.weight,
              mstWeight: totalWeight,
              edgesPicked: mstKeys.size,
            },
            state: makeState([e.from, e.to]),
          });
          if (mstKeys.size === nodeIds.length - 1) break;
        } else {
          rejectedKeys.add(k);
          tb.find({
            line: 5,
            what: `Reject edge ${e.from}–${e.to} (w=${e.weight}): both already in set ${ru}`,
            why: 'Adding an edge inside the same component would create a cycle.',
            next: 'Skip to next edge.',
            variables: { edge: `${e.from}-${e.to}`, sharedRoot: ru, status: 'cycle avoided' },
            state: makeState([e.from, e.to]),
          });
        }
      }

      const finalComponents = new Set(nodeIds.map((id) => find(id))).size;
      tb.complete({
        line: 7,
        what:
          finalComponents === 1
            ? `Minimum Spanning Tree built with total weight ${totalWeight} (${mstKeys.size} edges)`
            : `Minimum Spanning Forest built (${finalComponents} components, weight ${totalWeight})`,
        why:
          finalComponents === 1
            ? `Connected all ${nodeIds.length} vertices with minimum total edge cost and zero cycles.`
            : 'Input graph is disconnected, so Kruskal produced a minimum spanning forest.',
        next: 'Explore Bellman-Ford for graphs with negative edge weights.',
        variables: { mstWeight: totalWeight, edges: mstKeys.size, components: finalComponents },
        state: makeState(),
      });
      return tb.build();
    },
  },

  // Category 9: Bellman-Ford (Dynamic Directed Graph + Negative Cycle Detection)
  {
    id: 'bellman-ford',
    name: 'Bellman-Ford Shortest Path',
    category: 'graphs',
    shortDesc: 'Relaxes every edge up to V − 1 times to handle negative edge weights and detect negative cycles.',
    intuition: 'After pass k, all shortest paths using at most k edges are guaranteed to be exact; an improvement on pass V proves a negative cycle.',
    visualKind: 'graph',
    complexity: {
      best: 'O(E)',
      average: 'O(V · E)',
      worst: 'O(V · E)',
      space: 'O(V)',
      curveClass: 'O(n^2)',
      note: 'Slower than Dijkstra, but works with negative weights and catches negative cycles.',
    },
    inputConfig: {
      type: 'graphWeighted',
      directed: true,
      allowNegativeWeights: true,
      defaultDisplay:
        'A->B:6, A->C:4, C->B:-2, B->D:3, C->E:5, D->E:-1, D->F:4, E->F:2, E->G:6, F->G:-3, F->H:5, G->H:2 | A -> H',
      helperText: 'Directed weighted edges (negatives OK): "A->B:6, C->B:-2 | Start -> Goal"',
    },
    code: makeCode(
      [
        'def bellman_ford(V, edges, src):',
        '  dist = {v: inf for v in V}; dist[src] = 0',
        '  for _ in range(len(V) - 1):',
        '    changed = False',
        '    for u, v, w in edges:',
        '      if dist[u] + w < dist[v]:',
        '        dist[v] = dist[u] + w; changed = True',
        '    if not changed: break',
      ],
      [
        'vector<int> bellmanFord(int n, vector<Edge>& edges, int src) {',
        '  vector<int> dist(n, INF); dist[src] = 0;',
        '  for (int i = 0; i < n - 1; ++i) {',
        '    bool changed = false;',
        '    for (auto [u, v, w] : edges)',
        '      if (dist[u] < INF && dist[u] + w < dist[v]) {',
        '        dist[v] = dist[u] + w; changed = true; }',
        '    if (!changed) break; } }',
      ],
      [
        'int[] bellmanFord(int n, Edge[] edges, int src) {',
        '  int[] dist = fill(INF); dist[src] = 0;',
        '  for (int i = 0; i < n - 1; i++) {',
        '    boolean changed = false;',
        '    for (Edge e : edges)',
        '      if (dist[e.u] + e.w < dist[e.v]) {',
        '        dist[e.v] = dist[e.u] + e.w; changed = true; }',
        '    if (!changed) break; } }',
      ],
      [
        'fn bellman_ford(n: usize, edges: &[(usize, usize, i32)], src: usize) -> Vec<i32> {',
        '  let mut dist = vec![INF; n]; dist[src] = 0;',
        '  for _ in 0..n - 1 {',
        '    let mut changed = false;',
        '    for &(u, v, w) in edges {',
        '      if dist[u] + w < dist[v] {',
        '        dist[v] = dist[u] + w; changed = true; } }',
        '    if !changed { break; } } dist }',
      ],
      [
        'function bellmanFord(V, edges, src) {',
        '  const dist = initInf(V); dist[src] = 0;',
        '  for (let i = 0; i < V.length - 1; i++) {',
        '    let changed = false;',
        '    for (const [u, v, w] of edges)',
        '      if (dist[u] + w < dist[v]) {',
        '        dist[v] = dist[u] + w; changed = true; }',
        '    if (!changed) break; } }',
      ]
    ),
    run(input) {
      const g = input.graph ?? DEFAULT_BELLMAN_GRAPH;
      const nodeIds = g.nodes;
      const start = g.start && nodeIds.includes(g.start) ? g.start : nodeIds[0];
      const goal = g.goal && nodeIds.includes(g.goal) ? g.goal : nodeIds[nodeIds.length - 1];
      const edges = g.edges.map((e) => ({ from: e.from, to: e.to, weight: e.weight ?? 1 }));
      const posNodes = layoutGraphNodes(nodeIds, edges, { directed: true, start, goal });

      const tb = new TraceBuilder(240);
      const dist: Record<string, number> = {};
      for (const id of nodeIds) dist[id] = Infinity;
      dist[start] = 0;

      const makeState = (relaxed?: [string, string], cycleEdge?: [string, string]) => ({
        kind: 'graph' as const,
        nodes: posNodes.map((n) => ({
          ...n,
          dist: Number.isFinite(dist[n.id]) ? dist[n.id] : '∞',
          state:
            cycleEdge && (n.id === cycleEdge[0] || n.id === cycleEdge[1])
              ? ('active' as const)
              : relaxed && n.id === relaxed[1]
              ? ('active' as const)
              : Number.isFinite(dist[n.id])
              ? ('visited' as const)
              : ('idle' as const),
        })),
        edges: edges.map((e) => ({
          ...e,
          directed: true,
          state:
            cycleEdge && e.from === cycleEdge[0] && e.to === cycleEdge[1]
              ? ('rejected' as const)
              : relaxed && e.from === relaxed[0] && e.to === relaxed[1]
              ? ('relaxed' as const)
              : ('idle' as const),
        })),
      });

      const negEdges = edges.filter((e) => e.weight < 0);
      tb.init({
        line: 2,
        what: `Initialize dist[${start}] = 0 on ${nodeIds.length}-node directed graph (${negEdges.length} negative edge${negEdges.length === 1 ? '' : 's'})`,
        why: 'Bellman-Ford relaxes all edges up to V − 1 times, safely handling negative weights.',
        next: `Run pass 1 over all ${edges.length} directed edges.`,
        variables: { start, goal, pass: 1, vertices: nodeIds.length },
        state: makeState(),
      });

      let convergedEarly = false;
      for (let pass = 1; pass <= nodeIds.length - 1; pass++) {
        let changed = false;
        for (const e of edges) {
          if (Number.isFinite(dist[e.from]) && dist[e.from] + e.weight < dist[e.to]) {
            const old = Number.isFinite(dist[e.to]) ? dist[e.to] : '∞';
            dist[e.to] = dist[e.from] + e.weight;
            changed = true;
            tb.relax({
              line: 7,
              what: `Pass ${pass}: relax ${e.from} -> ${e.to} (w=${e.weight}): dist[${e.to}] ${old} -> ${dist[e.to]}`,
              why: `Edge ${e.from} -> ${e.to} discovers a strictly cheaper path.`,
              next: 'Continue scanning directed edges in this pass.',
              variables: { pass, edge: `${e.from}->${e.to}`, weight: e.weight, newDist: dist[e.to] },
              state: makeState([e.from, e.to]),
            });
          }
        }
        if (!changed) {
          convergedEarly = true;
          tb.mark({
            line: 8,
            what: `Pass ${pass}: zero relaxations — converged early!`,
            why: 'No edge improved any distance, so all shortest paths are permanently optimal.',
            next: 'Report final distances.',
            variables: { pass, converged: true },
            state: makeState(),
          });
          break;
        }
      }

      // V-th pass negative-cycle check
      let negativeCycle = false;
      let cycleWitness: [string, string] | undefined;
      if (!convergedEarly) {
        for (const e of edges) {
          if (Number.isFinite(dist[e.from]) && dist[e.from] + e.weight < dist[e.to]) {
            negativeCycle = true;
            cycleWitness = [e.from, e.to];
            break;
          }
        }
      }

      const goalDist = Number.isFinite(dist[goal]) ? dist[goal] : '∞';
      tb.complete({
        line: 8,
        what: negativeCycle
          ? `Negative-weight cycle detected on pass ${nodeIds.length} (edge ${cycleWitness![0]} -> ${cycleWitness![1]})!`
          : `Bellman-Ford complete: optimal dist[${goal}] = ${goalDist}`,
        why: negativeCycle
          ? 'An edge still relaxed after V − 1 passes, proving shortest paths can decrease indefinitely.'
          : 'Handled all negative edge weights safely without greedy lock-in.',
        next: 'Compare with Dijkstra in Compare Mode.',
        variables: {
          start,
          goal,
          goalDist,
          negativeCycle,
        },
        state: makeState(undefined, cycleWitness),
      });
      return tb.build();
    },
  },

  // Category 9: Topological Sort (Kahn's Algorithm with Cycle Detection)
  {
    id: 'topo-sort',
    name: "Topological Sort (Kahn's Algorithm)",
    category: 'graphs',
    shortDesc: 'Orders DAG tasks by repeatedly peeling vertices with in-degree 0 and detects dependency cycles.',
    intuition: 'A task with zero unmet prerequisites is ready right now; finishing it decrements the prerequisites of downstream tasks.',
    visualKind: 'graph',
    complexity: {
      best: 'O(V + E)',
      average: 'O(V + E)',
      worst: 'O(V + E)',
      space: 'O(V)',
      curveClass: 'O(n)',
      note: 'Also detects cycles: if output length < V, the graph contains a dependency cycle.',
    },
    inputConfig: {
      type: 'graph',
      directed: true,
      defaultDisplay: 'A->B, A->C, B->D, C->D, C->E, D->F, E->F, E->G, F->H, G->H, H->I',
      helperText: 'Directed edges: "A->B, B->C, ..." (try adding a back-edge to test cycle detection)',
    },
    code: makeCode(
      [
        'def kahn_toposort(V, adj):',
        '  indeg = compute_indegrees(V, adj)',
        '  q = deque([v for v in V if indeg[v] == 0])',
        '  order = []',
        '  while q:',
        '    u = q.popleft(); order.append(u)',
        '    for v in adj[u]:',
        '      indeg[v] -= 1',
        '      if indeg[v] == 0: q.append(v)',
      ],
      [
        'vector<int> kahn(int n, Graph& adj) {',
        '  vector<int> indeg = computeIndeg(adj);',
        '  queue<int> q = zeroIndegQueue(indeg);',
        '  vector<int> order;',
        '  while (!q.empty()) {',
        '    int u = q.front(); q.pop(); order.push_back(u);',
        '    for (int v : adj[u]) {',
        '      indeg[v]--;',
        '      if (indeg[v] == 0) q.push(v); } } return order; }',
      ],
      [
        'List<Integer> kahn(int n, Graph adj) {',
        '  int[] indeg = computeIndeg(adj);',
        '  Queue<Integer> q = zeroIndegQueue(indeg);',
        '  List<Integer> order = new ArrayList<>();',
        '  while (!q.isEmpty()) {',
        '    int u = q.poll(); order.add(u);',
        '    for (int v : adj.get(u))',
        '      if (--indeg[v] == 0) q.add(v); }',
        '  return order; }',
      ],
      [
        'fn kahn(adj: &Graph, mut indeg: Vec<usize>) -> Vec<usize> {',
        '  let mut q: VecDeque<_> = (0..adj.len()).filter(|&v| indeg[v] == 0).collect();',
        '  let mut order = vec![];',
        '  while let Some(u) = q.pop_front() {',
        '    order.push(u);',
        '    for &v in &adj[u] {',
        '      indeg[v] -= 1;',
        '      if indeg[v] == 0 { q.push_back(v); } } }',
        '  order }',
      ],
      [
        'function kahnTopoSort(V, adj) {',
        '  const indeg = computeIndegrees(V, adj), order = [];',
        '  const q = V.filter(v => indeg[v] === 0);',
        '  while (q.length) {',
        '    const u = q.shift(); order.push(u);',
        '    for (const v of adj[u]) {',
        '      indeg[v]--;',
        '      if (indeg[v] === 0) q.push(v); } }',
        '  return order; }',
      ]
    ),
    run(input) {
      const g = input.graph ?? DEFAULT_DAG_GRAPH;
      const nodeIds = g.nodes;
      const dagEdges = g.edges;
      const posNodes = layoutGraphNodes(nodeIds, dagEdges, { directed: true });
      const tb = new TraceBuilder(180);

      const indeg: Record<string, number> = {};
      for (const id of nodeIds) indeg[id] = 0;
      for (const e of dagEdges) indeg[e.to] = (indeg[e.to] ?? 0) + 1;

      const q = nodeIds.filter((id) => indeg[id] === 0);
      const order: string[] = [];

      const makeState = (active?: string, edge?: [string, string]) => ({
        kind: 'graph' as const,
        nodes: posNodes.map((n) => ({
          ...n,
          dist: order.includes(n.id) ? 'done' : `in:${indeg[n.id]}`,
          state:
            n.id === active
              ? ('active' as const)
              : order.includes(n.id)
              ? ('visited' as const)
              : q.includes(n.id)
              ? ('frontier' as const)
              : ('idle' as const),
        })),
        edges: dagEdges.map((e) => ({
          from: e.from,
          to: e.to,
          directed: true,
          state:
            edge && e.from === edge[0] && e.to === edge[1]
              ? ('relaxed' as const)
              : order.includes(e.from)
              ? ('mst' as const)
              : ('idle' as const),
        })),
        frontier: { label: 'Zero In-Degree Queue', items: [...q] },
        order: [...order],
      });

      tb.init({
        line: 3,
        what:
          q.length > 0
            ? `Compute in-degrees for ${nodeIds.length} tasks — ready queue: [${q.join(', ')}]`
            : `No vertex has in-degree 0 — every task is locked inside a cycle!`,
        why: 'Tasks with in-degree 0 have zero unmet prerequisites and can run immediately.',
        next: q.length > 0 ? `Pop ${q[0]} and unlock its dependent tasks.` : 'Report cycle detected.',
        variables: { readyQueue: q.join(', ') || 'empty', ordered: 0, total: nodeIds.length },
        state: makeState(q[0]),
      });

      while (q.length > 0) {
        const u = q.shift()!;
        order.push(u);
        tb.dequeue({
          line: 6,
          what: `Schedule task ${u} (#${order.length} of ${nodeIds.length})`,
          why: `All prerequisites of ${u} are satisfied.`,
          next: `Decrement in-degrees of tasks depending on ${u}.`,
          variables: { scheduled: u, order: order.join(' -> ') },
          state: makeState(u),
        });
        for (const e of dagEdges.filter((x) => x.from === u)) {
          indeg[e.to]--;
          if (indeg[e.to] === 0) q.push(e.to);
          tb.visit({
            line: indeg[e.to] === 0 ? 9 : 8,
            what: `Edge ${u} -> ${e.to}: in-degree[${e.to}] drops to ${indeg[e.to]}${indeg[e.to] === 0 ? ' -> READY!' : ''}`,
            why:
              indeg[e.to] === 0
                ? `${e.to} now has zero remaining prerequisites.`
                : `${e.to} still awaits ${indeg[e.to]} prerequisite(s).`,
            next: 'Continue releasing edges.',
            variables: { target: e.to, newIndegree: indeg[e.to] },
            state: makeState(u, [u, e.to]),
          });
        }
      }

      const hasCycle = order.length < nodeIds.length;
      tb.complete({
        line: 9,
        what: hasCycle
          ? `Cycle detected! Only ${order.length}/${nodeIds.length} tasks could be scheduled.`
          : `Valid topological order (${order.length} tasks): ${order.join(' -> ')}`,
        why: hasCycle
          ? 'Remaining vertices form a dependency cycle so their in-degrees never drop to 0.'
          : 'Every dependency arrow flows strictly left-to-right in the final sequence.',
        next: 'Explore Dynamic Programming next.',
        variables: {
          topologicalOrder: order.join(' -> '),
          hasCycle,
          scheduledCount: order.length,
        },
        state: makeState(),
      });
      return tb.build();
    },
  },
];
