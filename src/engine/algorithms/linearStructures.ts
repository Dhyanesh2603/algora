import { TraceBuilder } from '../emitter';
import { AlgorithmDefinition, Language, LinkedListNodeVisual } from '../types';

function makeCode(
  python: string[],
  cpp: string[],
  java: string[],
  rust: string[],
  javascript: string[]
): Record<Language, string[]> {
  return { python, cpp, java, rust, javascript };
}

export const LINEAR_STRUCTURE_ALGORITHMS: AlgorithmDefinition[] = [
  // Category 4: Linked Lists — Reverse Linked List
  {
    id: 'linked-list-reverse',
    name: 'Reverse Linked List',
    category: 'linked-lists',
    shortDesc: 'Rewires every node’s next pointer in-place using prev, curr, and next handles.',
    intuition: 'Save next before flipping curr.next = prev, so you never lose access to the rest of the chain.',
    visualKind: 'linkedList',
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      curveClass: 'O(n)',
      note: 'In-place pointer reversal using only three pointer variables.',
    },
    inputConfig: { type: 'array', minLen: 2, maxLen: 12, defaultDisplay: '12, 24, 36, 48, 60, 72, 84, 96, 108' },
    code: makeCode(
      [
        'def reverse_list(head):',
        '  prev, curr = None, head',
        '  while curr:',
        '    nxt = curr.next',
        '    curr.next = prev',
        '    prev, curr = curr, nxt',
        '  return prev',
      ],
      [
        'Node* reverseList(Node* head) {',
        '  Node *prev = nullptr, *curr = head;',
        '  while (curr) {',
        '    Node* nxt = curr->next;',
        '    curr->next = prev;',
        '    prev = curr; curr = nxt; }',
        '  return prev; }',
      ],
      [
        'Node reverseList(Node head) {',
        '  Node prev = null, curr = head;',
        '  while (curr != null) {',
        '    Node nxt = curr.next;',
        '    curr.next = prev;',
        '    prev = curr; curr = nxt; }',
        '  return prev; }',
      ],
      [
        'fn reverse_list(mut head: Link) -> Link {',
        '  let mut prev = None;',
        '  while let Some(mut node) = head {',
        '    let nxt = node.next.take();',
        '    node.next = prev;',
        '    prev = Some(node); head = nxt; }',
        '  prev }',
      ],
      [
        'function reverseList(head) {',
        '  let prev = null, curr = head;',
        '  while (curr) {',
        '    const nxt = curr.next;',
        '    curr.next = prev;',
        '    prev = curr; curr = nxt; }',
        '  return prev; }',
      ]
    ),
    run(input) {
      const vals = (input.array ?? [12, 24, 36, 48, 60, 72, 84, 96, 108]).slice(0, 12);
      const tb = new TraceBuilder(160);
      const nodes: LinkedListNodeVisual[] = vals.map((v, i) => ({
        id: `n${i}`,
        value: v,
        nextId: i + 1 < vals.length ? `n${i + 1}` : null,
        state: 'idle',
      }));

      tb.init({
        line: 2,
        what: 'Set prev = null and curr = head',
        why: 'The reversed list starts empty; we will detach nodes one by one from the front.',
        next: `Save curr.next before rewiring node ${vals[0]}.`,
        variables: { prev: 'null', curr: vals[0], next: vals[1] ?? 'null' },
        state: { kind: 'linkedList', nodes: nodes.map((n) => ({ ...n })), pointers: { curr: 'n0' } },
      });

      let prevIdx: number | null = null;
      for (let i = 0; i < nodes.length; i++) {
        const nxtIdx = i + 1 < nodes.length ? i + 1 : null;
        tb.visit({
          line: 4,
          what: `Save nxt = ${nxtIdx !== null ? vals[nxtIdx] : 'null'} before breaking link`,
          why: 'Once we flip curr.next backward, nxt is our only bridge to the unreversed tail.',
          next: `Flip ${vals[i]}.next to point to ${prevIdx !== null ? vals[prevIdx] : 'null'}.`,
          variables: {
            prev: prevIdx !== null ? vals[prevIdx] : 'null',
            curr: vals[i],
            nxt: nxtIdx !== null ? vals[nxtIdx] : 'null',
          },
          state: {
            kind: 'linkedList',
            nodes: nodes.map((n, idx) => ({
              ...n,
              state: idx === i ? 'active' : idx < i ? 'done' : 'idle',
            })),
            pointers: {
              ...(prevIdx !== null ? { prev: `n${prevIdx}` } : {}),
              curr: `n${i}`,
              ...(nxtIdx !== null ? { nxt: `n${nxtIdx}` } : {}),
            },
          },
        });

        nodes[i].nextId = prevIdx !== null ? `n${prevIdx}` : null;
        nodes[i].state = 'done';
        tb.swap({
          line: 5,
          what: `Rewire node ${vals[i]}.next -> ${prevIdx !== null ? vals[prevIdx] : 'null'}`,
          why: 'Reverses the arrow direction in O(1) pointer assignment.',
          next: nxtIdx !== null ? `Advance prev = ${vals[i]}, curr = ${vals[nxtIdx]}.` : 'curr becomes null; prev is the new head!',
          variables: {
            prev: vals[i],
            curr: nxtIdx !== null ? vals[nxtIdx] : 'null',
          },
          state: {
            kind: 'linkedList',
            nodes: nodes.map((n, idx) => ({
              ...n,
              state: idx <= i ? 'done' : 'idle',
            })),
            pointers: {
              prev: `n${i}`,
              ...(nxtIdx !== null ? { curr: `n${nxtIdx}` } : {}),
            },
          },
        });
        prevIdx = i;
      }

      tb.complete({
        line: 7,
        what: `List reversed — new head is ${vals[vals.length - 1]}`,
        why: 'All pointers now flow backward cleanly in O(1) extra space.',
        next: 'Explore Floyd Cycle Detection next.',
        variables: { newHead: vals[vals.length - 1] },
        state: {
          kind: 'linkedList',
          nodes: nodes.map((n) => ({ ...n, state: 'done' })),
          pointers: { head: `n${nodes.length - 1}` },
        },
      });
      return tb.build();
    },
  },

  // Category 4: Floyd's Cycle Detection
  {
    id: 'floyd-cycle',
    name: "Floyd's Cycle Detection (Tortoise & Hare)",
    category: 'linked-lists',
    shortDesc: 'Detects a cycle in O(1) space using a 1-step slow pointer and a 2-step fast pointer.',
    intuition: 'Inside a loop, the fast pointer closes the distance to the slow pointer by exactly 1 node per step, guaranteeing a collision.',
    visualKind: 'linkedList',
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(1)',
      curveClass: 'O(n)',
      note: 'Eliminates the O(n) visited hash set.',
    },
    inputConfig: {
      type: 'linkedCycle',
      minLen: 3,
      maxLen: 12,
      defaultDisplay: '3, 7, 11, 19, 25, 31, 38, 44, 52 | cycle=3',
      helperText: 'Format: "values | cycle=idx" or "values | none" for an acyclic list',
    },
    code: makeCode(
      [
        'def has_cycle(head):',
        '  slow = fast = head',
        '  while fast and fast.next:',
        '    slow = slow.next',
        '    fast = fast.next.next',
        '    if slow == fast: return True',
        '  return False',
      ],
      [
        'bool hasCycle(Node* head) {',
        '  Node *slow = head, *fast = head;',
        '  while (fast && fast->next) {',
        '    slow = slow->next;',
        '    fast = fast->next->next;',
        '    if (slow == fast) return true; }',
        '  return false; }',
      ],
      [
        'boolean hasCycle(Node head) {',
        '  Node slow = head, fast = head;',
        '  while (fast != null && fast.next != null) {',
        '    slow = slow.next;',
        '    fast = fast.next.next;',
        '    if (slow == fast) return true; }',
        '  return false; }',
      ],
      [
        'fn has_cycle(head: &Node) -> bool {',
        '  let (mut slow, mut fast) = (head, head);',
        '  while let Some(next2) = fast.next.and_then(|n| n.next) {',
        '    slow = slow.next.unwrap();',
        '    fast = next2;',
        '    if ptr::eq(slow, fast) { return true; } }',
        '  false }',
      ],
      [
        'function hasCycle(head) {',
        '  let slow = head, fast = head;',
        '  while (fast && fast.next) {',
        '    slow = slow.next;',
        '    fast = fast.next.next;',
        '    if (slow === fast) return true; }',
        '  return false; }',
      ]
    ),
    run(input) {
      const vals = (input.array ?? [3, 7, 11, 19, 25, 31, 38, 44, 52]).slice(0, 12);
      const rawCycle = input.cycleIndex !== undefined ? input.cycleIndex : Math.min(3, vals.length - 2);
      const cycleTarget = rawCycle >= 0 && rawCycle < vals.length ? rawCycle : -1;
      const hasCycleEdge = cycleTarget >= 0;
      const nextIdx = (i: number): number | null =>
        i === vals.length - 1 ? (hasCycleEdge ? cycleTarget : null) : i + 1;
      const cycleEdge: [string, string] | null = hasCycleEdge
        ? [`c${vals.length - 1}`, `c${cycleTarget}`]
        : null;

      const baseNodes = (): LinkedListNodeVisual[] =>
        vals.map((v, i) => {
          const nxt = nextIdx(i);
          return {
            id: `c${i}`,
            value: v,
            nextId: nxt !== null ? `c${nxt}` : null,
            state: hasCycleEdge && i >= cycleTarget ? 'cycle' : 'idle',
          };
        });

      const tb = new TraceBuilder(140);
      let slow = 0;
      let fast: number | null = 0;

      tb.init({
        line: 2,
        what: `Start slow and fast pointers at head (node ${vals[0]}) across ${vals.length} nodes`,
        why: hasCycleEdge
          ? `Tail node ${vals[vals.length - 1]} loops back to index ${cycleTarget} (node ${vals[cycleTarget]}).`
          : 'List terminates at null (acyclic) — watch fast reach the end cleanly.',
        next: 'Move slow +1 step and fast +2 steps.',
        variables: { slow: vals[0], fast: vals[0], steps: 0, tailTarget: hasCycleEdge ? vals[cycleTarget] : 'null' },
        state: { kind: 'linkedList', nodes: baseNodes(), pointers: { slow: 'c0', fast: 'c0' }, cycleEdge },
      });

      let collided = false;
      const maxSteps = vals.length * 3 + 4;
      for (let step = 1; step <= maxSteps; step++) {
        if (fast === null) break;
        const fastOne = nextIdx(fast);
        if (fastOne === null) {
          fast = null;
          break;
        }
        const fastTwo = nextIdx(fastOne);
        const slowNext = nextIdx(slow);
        if (slowNext === null) break;
        slow = slowNext;
        fast = fastTwo;

        if (fast === null) {
          tb.compare({
            line: 3,
            what: `Step ${step}: fast reached null while slow is at ${vals[slow]} — no cycle!`,
            why: 'Reaching null proves the linked list terminates cleanly without a loop.',
            next: 'Return False.',
            variables: { step, slow: vals[slow], fast: 'null', collided: false },
            state: {
              kind: 'linkedList',
              nodes: baseNodes().map((n, idx) => ({ ...n, state: idx === slow ? 'active' : 'done' })),
              pointers: { slow: `c${slow}` },
              cycleEdge: null,
            },
          });
          break;
        }

        const met = slow === fast;
        tb.compare({
          line: met ? 6 : 5,
          what: met
            ? `Collision! slow and fast both meet at node ${vals[slow]} (step ${step})`
            : `Step ${step}: slow -> ${vals[slow]}, fast -> ${vals[fast]}`,
          why: met
            ? 'Two pointers moving at different speeds can only meet again if a cycle traps them.'
            : 'Fast advances twice as quickly, closing any cyclic gap by 1 node per step.',
          next: met ? 'Return True — cycle confirmed.' : 'Advance slow by 1 and fast by 2.',
          variables: { step, slow: vals[slow], fast: vals[fast], collided: met },
          state: {
            kind: 'linkedList',
            nodes: baseNodes().map((n, idx) => ({
              ...n,
              state: met && idx === slow ? 'done' : idx === slow || idx === fast ? 'active' : n.state,
            })),
            pointers: met ? { 'slow=fast': `c${slow}` } : { slow: `c${slow}`, fast: `c${fast}` },
            cycleEdge,
          },
        });
        if (met) {
          collided = true;
          break;
        }
      }

      tb.complete({
        line: collided ? 6 : 7,
        what: collided
          ? `Cycle detected at node ${vals[slow]} in O(1) memory`
          : `No cycle detected — fast pointer reached list tail (null)`,
        why: 'Zero extra hash table space was allocated.',
        next: collided ? 'Try appending "| none" in Custom Input to test an acyclic list.' : 'Try "| cycle=2" to add a loop!',
        variables: { cycleDetected: collided, meetNode: collided ? vals[slow] : 'none' },
        state: {
          kind: 'linkedList',
          nodes: baseNodes().map((n, idx) => ({ ...n, state: collided && idx === slow ? 'done' : collided ? n.state : 'done' })),
          pointers: collided ? { meeting: `c${slow}` } : { tail: `c${vals.length - 1}` },
          cycleEdge,
        },
      });
      return tb.build();
    },
  },

  // Category 5: Stack — Monotonic Stack (Next Greater Element)
  {
    id: 'monotonic-stack',
    name: 'Monotonic Stack (Next Greater)',
    category: 'stack',
    shortDesc: 'Maintains a decreasing stack so each element finds its next greater neighbor in O(n) total.',
    intuition: 'Whenever a larger number arrives, it resolves every smaller waiting element on top of the stack—each item is pushed and popped at most once.',
    visualKind: 'stackQueue',
    complexity: {
      best: 'O(n)',
      average: 'O(n)',
      worst: 'O(n)',
      space: 'O(n)',
      curveClass: 'O(n)',
      note: 'Amortized O(1) per element because each index enters and exits the stack at most once.',
    },
    inputConfig: { type: 'array', minLen: 3, maxLen: 16, defaultDisplay: '14, 8, 12, 25, 10, 19, 30, 16, 22, 9, 28' },
    code: makeCode(
      [
        'def next_greater(nums):',
        '  ans = [-1] * len(nums); stack = []',
        '  for i, x in enumerate(nums):',
        '    while stack and nums[stack[-1]] < x:',
        '      ans[stack.pop()] = x',
        '    stack.append(i)',
        '  return ans',
      ],
      [
        'vector<int> nextGreater(vector<int>& a) {',
        '  vector<int> ans(a.size(), -1); stack<int> st;',
        '  for (int i = 0; i < a.size(); ++i) {',
        '    while (!st.empty() && a[st.top()] < a[i]) {',
        '      ans[st.top()] = a[i]; st.pop(); }',
        '    st.push(i); }',
        '  return ans; }',
      ],
      [
        'int[] nextGreater(int[] a) {',
        '  int[] ans = fill(-1); Deque<Integer> st = new ArrayDeque<>();',
        '  for (int i = 0; i < a.length; i++) {',
        '    while (!st.isEmpty() && a[st.peek()] < a[i]) {',
        '      ans[st.pop()] = a[i]; }',
        '    st.push(i); }',
        '  return ans; }',
      ],
      [
        'fn next_greater(a: &[i32]) -> Vec<i32> {',
        '  let (mut ans, mut st) = (vec![-1; a.len()], vec![]);',
        '  for (i, &x) in a.iter().enumerate() {',
        '    while st.last().is_some_and(|&top| a[top] < x) {',
        '      ans[st.pop().unwrap()] = x; }',
        '    st.push(i); }',
        '  ans }',
      ],
      [
        'function nextGreater(a) {',
        '  const ans = Array(a.length).fill(-1), st = [];',
        '  for (let i = 0; i < a.length; i++) {',
        '    while (st.length && a[st[st.length - 1]] < a[i]) {',
        '      ans[st.pop()] = a[i]; }',
        '    st.push(i); }',
        '  return ans; }',
      ]
    ),
    run(input) {
      const nums = (input.array ?? [14, 8, 12, 25, 10, 19, 30, 16, 22, 9, 28]).slice(0, 16);
      const ans: (number | string)[] = Array(nums.length).fill('—');
      const st: number[] = [];
      const tb = new TraceBuilder(220);

      tb.init({
        line: 2,
        what: 'Start with empty monotonic stack and unresolved output',
        why: 'The stack stores indices waiting for a strictly larger element to their right.',
        next: `Inspect nums[0] = ${nums[0]}.`,
        variables: { i: 0, stackSize: 0 },
        state: {
          kind: 'stackQueue',
          mode: 'stack',
          items: [],
          secondaryItems: { label: 'Next Greater Output', values: [...ans] },
        },
      });

      for (let i = 0; i < nums.length; i++) {
        const x = nums[i];
        while (st.length > 0 && nums[st[st.length - 1]] < x) {
          const topIdx = st.pop()!;
          ans[topIdx] = x;
          tb.pop({
            line: 5,
            what: `Pop ${nums[topIdx]} (idx ${topIdx}) — its Next Greater Element is ${x}`,
            why: `${x} > ${nums[topIdx]}, so ${x} is the very first larger element to the right.`,
            next: st.length > 0 ? `Check new stack top ${nums[st[st.length - 1]]}.` : `Push ${x} onto stack.`,
            variables: { i, current: x, popped: nums[topIdx], stackSize: st.length },
            auxSize: st.length,
            state: {
              kind: 'stackQueue',
              mode: 'stack',
              items: st.map((idx) => ({ id: `s${idx}`, value: nums[idx], meta: `idx ${idx}`, state: 'idle' })),
              outgoing: `${nums[topIdx]} -> ${x}`,
              secondaryItems: { label: 'Next Greater Output', values: [...ans], activeIdx: topIdx },
            },
          });
        }
        st.push(i);
        tb.push({
          line: 6,
          what: `Push ${x} (idx ${i}) onto decreasing monotonic stack`,
          why: 'Stack stays strictly decreasing from bottom to top.',
          next: i + 1 < nums.length ? `Advance to nums[${i + 1}] = ${nums[i + 1]}.` : 'Remaining stack elements have no greater right neighbor.',
          variables: { i, pushed: x, stackSize: st.length },
          auxSize: st.length,
          state: {
            kind: 'stackQueue',
            mode: 'stack',
            items: st.map((idx, pos) => ({
              id: `s${idx}`,
              value: nums[idx],
              meta: `idx ${idx}`,
              state: pos === st.length - 1 ? 'active' : 'idle',
            })),
            incoming: x,
            secondaryItems: { label: 'Next Greater Output', values: [...ans], activeIdx: i },
          },
        });
      }

      tb.complete({
        line: 7,
        what: `Computed all Next Greater Elements: [${ans.join(', ')}]`,
        why: 'Every element entered and exited the stack at most once -> O(n).',
        next: 'Explore Circular Queue next.',
        variables: { result: ans.join(', ') },
        state: {
          kind: 'stackQueue',
          mode: 'stack',
          items: st.map((idx) => ({ id: `s${idx}`, value: nums[idx], meta: 'no greater', state: 'done' })),
          secondaryItems: { label: 'Next Greater Output', values: [...ans] },
        },
      });
      return tb.build();
    },
  },

  // Category 5: Min Stack
  {
    id: 'min-stack',
    name: 'Min Stack (O(1) getMin)',
    category: 'stack',
    shortDesc: 'Tracks a parallel minimum-so-far stack so push, pop, and getMin all run in O(1).',
    intuition: 'Pairing each pushed item with the running minimum at that depth remembers prior minimums automatically when popped.',
    visualKind: 'stackQueue',
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(n)',
      curveClass: 'O(1)',
      note: 'Every operation executes in strict O(1) constant time.',
    },
    inputConfig: { type: 'array', minLen: 3, maxLen: 12, defaultDisplay: '18, 25, 11, 16, 7, 14, 9, 21, 5' },
    code: makeCode(
      [
        'class MinStack:',
        '  def push(self, x):',
        '    m = min(x, self.mins[-1]) if self.mins else x',
        '    self.data.append(x); self.mins.append(m)',
        '  def pop(self):',
        '    self.data.pop(); self.mins.pop()',
        '  def get_min(self): return self.mins[-1]',
      ],
      [
        'struct MinStack {',
        '  void push(int x) {',
        '    int m = mins.empty() ? x : min(x, mins.back());',
        '    data.push_back(x); mins.push_back(m); }',
        '  void pop() {',
        '    data.pop_back(); mins.pop_back(); }',
        '  int getMin() { return mins.back(); } };',
      ],
      [
        'class MinStack {',
        '  void push(int x) {',
        '    int m = mins.isEmpty() ? x : Math.min(x, mins.peek());',
        '    data.push(x); mins.push(m); }',
        '  void pop() {',
        '    data.pop(); mins.pop(); }',
        '  int getMin() { return mins.peek(); } }',
      ],
      [
        'impl MinStack {',
        '  fn push(&mut self, x: i32) {',
        '    let m = self.mins.last().map_or(x, |&cur| cur.min(x));',
        '    self.data.push(x); self.mins.push(m); }',
        '  fn pop(&mut self) {',
        '    self.data.pop(); self.mins.pop(); }',
        '  fn get_min(&self) -> i32 { *self.mins.last().unwrap() } }',
      ],
      [
        'class MinStack {',
        '  push(x) {',
        '    const m = this.mins.length ? Math.min(x, this.mins.at(-1)) : x;',
        '    this.data.push(x); this.mins.push(m); }',
        '  pop() {',
        '    this.data.pop(); this.mins.pop(); }',
        '  getMin() { return this.mins.at(-1); } }',
      ]
    ),
    run(input) {
      const vals = (input.array ?? [18, 25, 11, 16, 7, 14, 9, 21, 5]).slice(0, 12);
      const data: number[] = [];
      const mins: number[] = [];
      const tb = new TraceBuilder(160);

      tb.init({
        line: 1,
        what: 'Initialize empty MinStack',
        why: 'We store (value, minSoFar) at every stack level.',
        next: `Push first value ${vals[0]}.`,
        variables: { size: 0, currentMin: 'none' },
        state: { kind: 'stackQueue', mode: 'stack', items: [], secondaryItems: { label: 'Min History', values: [] } },
      });

      for (const x of vals) {
        const m = mins.length ? Math.min(x, mins[mins.length - 1]) : x;
        data.push(x);
        mins.push(m);
        tb.push({
          line: 4,
          what: `Push ${x} — running minimum is now ${m}`,
          why: `min(${x}, ${mins.length > 1 ? mins[mins.length - 2] : x}) = ${m}.`,
          next: 'Continue operations.',
          variables: { pushed: x, currentMin: m, size: data.length },
          auxSize: data.length,
          state: {
            kind: 'stackQueue',
            mode: 'stack',
            items: data.map((v, i) => ({ id: `m${i}`, value: v, meta: `min=${mins[i]}`, state: i === data.length - 1 ? 'active' : 'idle' })),
            incoming: x,
            secondaryItems: { label: 'Min Stack', values: [...mins], activeIdx: mins.length - 1 },
          },
        });
      }

      const popCount = Math.min(3, Math.max(1, data.length - 2));
      for (let k = 0; k < popCount && data.length > 1; k++) {
        const popped = data.pop()!;
        mins.pop();
        tb.pop({
          line: 6,
          what: `Pop ${popped} — getMin() immediately restores to ${mins[mins.length - 1]}`,
          why: 'No scan needed because the prior minimum sat right underneath.',
          next: k === 0 ? 'Pop once more to watch minimum recover.' : 'Done.',
          variables: { popped, currentMin: mins[mins.length - 1], size: data.length },
          auxSize: data.length,
          state: {
            kind: 'stackQueue',
            mode: 'stack',
            items: data.map((v, i) => ({ id: `m${i}`, value: v, meta: `min=${mins[i]}`, state: i === data.length - 1 ? 'done' : 'idle' })),
            outgoing: popped,
            secondaryItems: { label: 'Min Stack', values: [...mins], activeIdx: mins.length - 1 },
          },
        });
      }

      tb.complete({
        line: 7,
        what: `Final O(1) getMin() = ${mins[mins.length - 1]}`,
        why: 'Every push, pop, and min lookup stayed strictly constant time.',
        next: 'Explore Circular Queue next.',
        variables: { currentMin: mins[mins.length - 1] },
        state: {
          kind: 'stackQueue',
          mode: 'stack',
          items: data.map((v, i) => ({ id: `m${i}`, value: v, meta: `min=${mins[i]}`, state: 'done' })),
          secondaryItems: { label: 'Min Stack', values: [...mins] },
        },
      });
      return tb.build();
    },
  },

  // Category 6: Queue — Circular Queue
  {
    id: 'circular-queue',
    name: 'Circular Queue (Ring Buffer)',
    category: 'queue',
    shortDesc: 'Wraps front and rear indices modulo capacity for O(1) enqueue and dequeue with zero shifting.',
    intuition: 'Using (rear + 1) % cap recycles vacated front slots seamlessly in fixed memory.',
    visualKind: 'stackQueue',
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(1)',
      space: 'O(k)',
      curveClass: 'O(1)',
      note: 'Powers OS audio buffers, network packets, and producer-consumer queues.',
    },
    inputConfig: { type: 'array', minLen: 4, maxLen: 12, defaultDisplay: '10, 20, 30, 40, 50, 60, 70, 80, 90, 100' },
    code: makeCode(
      [
        'class CircularQueue:',
        '  def enqueue(self, x):',
        '    self.buf[self.rear] = x',
        '    self.rear = (self.rear + 1) % self.cap',
        '  def dequeue(self):',
        '    val = self.buf[self.front]',
        '    self.front = (self.front + 1) % self.cap',
        '    return val',
      ],
      [
        'struct CircularQueue {',
        '  void enqueue(int x) {',
        '    buf[rear] = x;',
        '    rear = (rear + 1) % cap; }',
        '  int dequeue() {',
        '    int val = buf[front];',
        '    front = (front + 1) % cap;',
        '    return val; } };',
      ],
      [
        'class CircularQueue {',
        '  void enqueue(int x) {',
        '    buf[rear] = x;',
        '    rear = (rear + 1) % cap; }',
        '  int dequeue() {',
        '    int val = buf[front];',
        '    front = (front + 1) % cap;',
        '    return val; } }',
      ],
      [
        'impl CircularQueue {',
        '  fn enqueue(&mut self, x: i32) {',
        '    self.buf[self.rear] = x;',
        '    self.rear = (self.rear + 1) % self.cap; }',
        '  fn dequeue(&mut self) -> i32 {',
        '    let val = self.buf[self.front];',
        '    self.front = (self.front + 1) % self.cap;',
        '    val } }',
      ],
      [
        'class CircularQueue {',
        '  enqueue(x) {',
        '    this.buf[this.rear] = x;',
        '    this.rear = (this.rear + 1) % this.cap; }',
        '  dequeue() {',
        '    const val = this.buf[this.front];',
        '    this.front = (this.front + 1) % this.cap;',
        '    return val; } }',
      ]
    ),
    run(input) {
      const vals = (input.array ?? [10, 20, 30, 40, 50, 60, 70, 80, 90, 100]).slice(0, 12);
      const cap = Math.min(8, Math.max(5, vals.length - 3));
      const initialFill = Math.min(cap - 1, Math.max(3, Math.ceil(vals.length * 0.55)));
      const dequeueCount = Math.min(initialFill - 1, Math.max(2, vals.length - cap + 1));
      const buf: (number | string)[] = Array(cap).fill('—');
      let front = 0;
      let rear = 0;
      let count = 0;
      const tb = new TraceBuilder(160);

      const snapshot = (activeIdx?: number, incoming?: number | null, outgoing?: number | null) => ({
        kind: 'stackQueue' as const,
        mode: 'circular' as const,
        capacity: cap,
        frontIndex: front,
        rearIndex: rear,
        incoming,
        outgoing,
        items: buf.map((v, i) => ({
          id: `q${i}`,
          value: v,
          meta: i === front && i === rear ? 'F/R' : i === front ? 'front' : i === rear ? 'rear' : `[${i}]`,
          state: i === activeIdx ? ('active' as const) : v !== '—' ? ('highlight' as const) : ('idle' as const),
        })),
      });

      tb.init({
        line: 1,
        what: `Initialize Circular Queue of capacity ${cap} for ${vals.length} incoming items`,
        why: 'Fixed ring buffer avoids array resizing and O(n) element shifting.',
        next: `Enqueue ${vals[0]} at rear = 0.`,
        variables: { cap, front, rear, count },
        state: snapshot(),
      });

      for (let i = 0; i < initialFill && i < vals.length; i++) {
        const slot = rear;
        buf[slot] = vals[i];
        rear = (rear + 1) % cap;
        count++;
        tb.enqueue({
          line: 4,
          what: `Enqueue ${vals[i]} into slot ${slot}, advance rear -> ${rear}`,
          why: 'Modulo arithmetic keeps rear cleanly inside [0..cap−1].',
          next: i + 1 < initialFill ? `Enqueue next item ${vals[i + 1]}.` : `Dequeue ${dequeueCount} elements from front to free slots.`,
          variables: { op: 'enqueue', val: vals[i], front, rear, count },
          auxSize: count,
          state: snapshot(slot, vals[i], null),
        });
      }

      for (let d = 0; d < dequeueCount && count > 0; d++) {
        const slot = front;
        const removed = buf[slot] as number;
        buf[slot] = '—';
        front = (front + 1) % cap;
        count--;
        tb.dequeue({
          line: 7,
          what: `Dequeue ${removed} from front slot ${slot}, advance front -> ${front}`,
          why: 'FIFO order removes the oldest item in O(1) without shifting.',
          next: d + 1 < dequeueCount ? 'Dequeue next oldest item.' : 'Enqueue remaining values to watch wrap-around!',
          variables: { op: 'dequeue', removed, front, rear, count },
          auxSize: count,
          state: snapshot(slot, null, removed),
        });
      }

      for (let i = initialFill; i < vals.length && count < cap; i++) {
        const slot = rear;
        buf[slot] = vals[i];
        rear = (rear + 1) % cap;
        count++;
        tb.enqueue({
          line: 4,
          what: `Wrap-around enqueue ${vals[i]} into slot ${slot} (rear -> ${rear})`,
          why: `(slot + 1) % ${cap} reuses vacated front memory seamlessly.`,
          next: i + 1 < vals.length ? `Enqueue ${vals[i + 1]}.` : 'Ring buffer demonstration complete.',
          variables: { op: 'wrap-enqueue', val: vals[i], front, rear, count },
          auxSize: count,
          state: snapshot(slot, vals[i], null),
        });
      }

      tb.complete({
        line: 8,
        what: 'Circular Queue wrap-around verified in O(1) per operation',
        why: 'Zero elements were shifted while recycling slots 0 and 1.',
        next: 'Explore Hashing & Collision Resolution next.',
        variables: { front, rear, count },
        state: snapshot(),
      });
      return tb.build();
    },
  },

  // Category 7: Hashing — Linear Probing & Chaining
  {
    id: 'hash-linear-probing',
    name: 'Hash Table (Linear Probing)',
    category: 'hashing',
    shortDesc: 'Resolves hash collisions by probing consecutive slots (h(k) + i) mod m until empty.',
    intuition: 'Stores all entries inside one flat cache-friendly table; watch how primary clustering forms when keys collide.',
    visualKind: 'hashTable',
    complexity: {
      best: 'O(1)',
      average: 'O(1)',
      worst: 'O(n)',
      space: 'O(m)',
      curveClass: 'O(1)',
      note: 'Fast cache locality while load factor α < 0.7; degrades if clusters merge.',
    },
    inputConfig: { type: 'array', minLen: 3, maxLen: 14, defaultDisplay: '15, 26, 37, 8, 19, 30, 12, 23, 41, 52' },
    code: makeCode(
      [
        'def hash_insert(table, key):',
        '  m = len(table); idx = key % m',
        '  while table[idx] is not None:',
        '    idx = (idx + 1) % m  # linear probe',
        '  table[idx] = key',
      ],
      [
        'void hashInsert(vector<int>& t, int key) {',
        '  int m = t.size(), idx = key % m;',
        '  while (t[idx] != EMPTY)',
        '    idx = (idx + 1) % m;',
        '  t[idx] = key; }',
      ],
      [
        'void hashInsert(Integer[] t, int key) {',
        '  int m = t.length, idx = key % m;',
        '  while (t[idx] != null)',
        '    idx = (idx + 1) % m;',
        '  t[idx] = key; }',
      ],
      [
        'fn hash_insert(t: &mut [Option<i32>], key: i32) {',
        '  let m = t.len(); let mut idx = (key as usize) % m;',
        '  while t[idx].is_some() {',
        '    idx = (idx + 1) % m; }',
        '  t[idx] = Some(key); }',
      ],
      [
        'function hashInsert(table, key) {',
        '  const m = table.length; let idx = key % m;',
        '  while (table[idx] !== null)',
        '    idx = (idx + 1) % m;',
        '  table[idx] = key; }',
      ]
    ),
    run(input) {
      const keys = (input.array ?? [15, 26, 37, 8, 19, 30, 12, 23, 41, 52]).slice(0, 14);
      const primePool = [7, 11, 13, 17];
      const m = primePool.find((p) => p >= Math.ceil(keys.length * 1.2)) ?? 17;
      const slots: (number | null)[] = Array(m).fill(null);
      const tb = new TraceBuilder(220);

      const makeBuckets = (activeSlot?: number, collisionSlot?: number) =>
        slots.map((val, idx) => ({
          index: idx,
          entries: val !== null ? [{ key: val, state: idx === activeSlot ? ('active' as const) : idx === collisionSlot ? ('collision' as const) : ('idle' as const) }] : [],
          probed: idx === collisionSlot,
        }));

      tb.init({
        line: 2,
        what: `Initialize open-addressing hash table of prime size m = ${m} for ${keys.length} keys`,
        why: `Hash function h(k) = k mod ${m} maps keys into slots 0..${m - 1}.`,
        next: `Insert first key ${keys[0]}.`,
        variables: { m, loadFactor: '0.00' },
        state: { kind: 'hashTable', mode: 'openAddressing', buckets: makeBuckets(), loadFactor: 0 },
      });

      let inserted = 0;
      for (const k of keys) {
        const home = ((k % m) + m) % m;
        let idx = home;
        const probes = [idx];

        while (slots[idx] !== null) {
          tb.compare({
            line: 4,
            what: `Collision for key ${k} at slot ${idx} (occupied by ${slots[idx]})`,
            why: `h(${k}) = ${home}; slot ${idx} is full, so linearly probe next slot ${(idx + 1) % m}.`,
            next: `Probe index ${(idx + 1) % m}.`,
            variables: { key: k, homeHash: home, probing: idx, probes: probes.length },
            state: {
              kind: 'hashTable',
              mode: 'openAddressing',
              buckets: makeBuckets(undefined, idx),
              activeKey: k,
              computedHash: home,
              probeSequence: [...probes],
              loadFactor: Number((inserted / m).toFixed(2)),
            },
          });
          idx = (idx + 1) % m;
          probes.push(idx);
          if (probes.length > m) break;
        }

        if (slots[idx] === null) {
          slots[idx] = k;
          inserted++;
          tb.write({
            line: 5,
            what: `Placed key ${k} at slot ${idx} (h=${home}, probes=${probes.length})`,
            why: probes.length === 1 ? 'Home slot was open — O(1) insertion.' : `Found first open slot after ${probes.length - 1} collision(s).`,
            next: 'Proceed to next key.',
            variables: { key: k, homeHash: home, placedAt: idx, loadFactor: (inserted / m).toFixed(2) },
            auxSize: inserted,
            state: {
              kind: 'hashTable',
              mode: 'openAddressing',
              buckets: makeBuckets(idx),
              activeKey: k,
              computedHash: home,
              probeSequence: [...probes],
              loadFactor: Number((inserted / m).toFixed(2)),
            },
          });
        }
      }

      tb.complete({
        line: 5,
        what: `Inserted ${inserted} keys (load factor α = ${(inserted / m).toFixed(2)})`,
        why: 'Notice how colliding multiples of 7 (15, 22, 8, 29, 36) formed a contiguous cluster!',
        next: 'Compare with Separate Chaining to see how linked buckets avoid clustering.',
        variables: { inserted, loadFactor: (inserted / m).toFixed(2) },
        state: {
          kind: 'hashTable',
          mode: 'openAddressing',
          buckets: makeBuckets(),
          loadFactor: Number((inserted / m).toFixed(2)),
        },
      });
      return tb.build();
    },
  },

  {
    id: 'hash-chaining',
    name: 'Hash Table (Separate Chaining)',
    category: 'hashing',
    shortDesc: 'Each bucket holds a linked chain of colliding keys instead of probing neighbor slots.',
    intuition: 'Collisions stay isolated inside their own bucket chain, allowing load factors above 1.0 gracefully.',
    visualKind: 'hashTable',
    complexity: {
      best: 'O(1)',
      average: 'O(1 + α)',
      worst: 'O(n)',
      space: 'O(n + m)',
      curveClass: 'O(1)',
      note: 'Expected chain length equals load factor α = n / m.',
    },
    inputConfig: { type: 'array', minLen: 3, maxLen: 16, defaultDisplay: '15, 22, 8, 19, 26, 12, 33, 40, 29, 47, 54' },
    code: makeCode(
      [
        'def chain_insert(buckets, key):',
        '  idx = key % len(buckets)',
        '  if key not in buckets[idx]:',
        '    buckets[idx].append(key)',
      ],
      [
        'void chainInsert(vector<list<int>>& b, int key) {',
        '  int idx = key % b.size();',
        '  if (find(b[idx].begin(), b[idx].end(), key) == b[idx].end())',
        '    b[idx].push_back(key); }',
      ],
      [
        'void chainInsert(List<Integer>[] b, int key) {',
        '  int idx = key % b.length;',
        '  if (!b[idx].contains(key))',
        '    b[idx].add(key); }',
      ],
      [
        'fn chain_insert(b: &mut [Vec<i32>], key: i32) {',
        '  let idx = (key as usize) % b.len();',
        '  if !b[idx].contains(&key) {',
        '    b[idx].push(key); } }',
      ],
      [
        'function chainInsert(buckets, key) {',
        '  const idx = key % buckets.length;',
        '  if (!buckets[idx].includes(key))',
        '    buckets[idx].push(key); }',
      ]
    ),
    run(input) {
      const keys = (input.array ?? [15, 22, 8, 19, 26, 12, 33, 40, 29, 47, 54]).slice(0, 16);
      const m = keys.length > 12 ? 9 : 7;
      const chains: number[][] = Array.from({ length: m }, () => []);
      const tb = new TraceBuilder(160);

      const render = (activeBucket?: number, activeKey?: number) =>
        chains.map((list, idx) => ({
          index: idx,
          entries: list.map((k) => ({
            key: k,
            state: idx === activeBucket && k === activeKey ? ('active' as const) : ('idle' as const),
          })),
        }));

      tb.init({
        line: 1,
        what: `Initialize Chaining Hash Table with ${m} buckets`,
        why: 'Colliding keys append to the same bucket’s list rather than spilling into neighbors.',
        next: `Hash first key ${keys[0]}.`,
        variables: { m, keys: keys.length },
        state: { kind: 'hashTable', mode: 'chaining', buckets: render(), loadFactor: 0 },
      });

      let count = 0;
      for (const k of keys) {
        const idx = ((k % m) + m) % m;
        const hadCollision = chains[idx].length > 0;
        chains[idx].push(k);
        count++;
        tb.write({
          line: 4,
          what: `Hash ${k} mod ${m} = ${idx} -> ${hadCollision ? 'append to chain' : 'insert as bucket head'}`,
          why: hadCollision ? `Bucket ${idx} now chains ${chains[idx].length} colliding keys cleanly.` : 'Direct O(1) placement into empty bucket.',
          next: 'Hash next key.',
          variables: { key: k, bucket: idx, chainLen: chains[idx].length, loadFactor: (count / m).toFixed(2) },
          auxSize: count,
          state: {
            kind: 'hashTable',
            mode: 'chaining',
            buckets: render(idx, k),
            activeKey: k,
            computedHash: idx,
            loadFactor: Number((count / m).toFixed(2)),
          },
        });
      }

      tb.complete({
        line: 4,
        what: `Inserted ${count} keys with Separate Chaining`,
        why: 'Collisions never contaminated neighboring buckets.',
        next: 'Compare with Linear Probing to contrast cache locality vs clustering.',
        variables: { count, loadFactor: (count / m).toFixed(2) },
        state: { kind: 'hashTable', mode: 'chaining', buckets: render(), loadFactor: Number((count / m).toFixed(2)) },
      });
      return tb.build();
    },
  },
];
