import test from 'node:test';
import assert from 'node:assert/strict';
import { ALL_ALGORITHMS, CATEGORIES, COMPARE_PAIRS, getAlgorithmById } from './algorithms/registry';
import { generateChallenges } from './challenges';
import { generateArrayPreset, generateRandomInputForAlgorithm, parseCustomInput } from './inputs';
import { ArrayVisualState, BitsVisualState, IntervalsVisualState } from './types';

test('all 19 visualization categories and all 57 algorithms are registered with interactive input schemas', () => {
  assert.equal(CATEGORIES.length, 19);
  assert.equal(ALL_ALGORITHMS.length, 57);
  for (const cat of CATEGORIES) {
    const algos = ALL_ALGORITHMS.filter((a) => a.category === cat.id);
    assert.ok(algos.length >= 1, `Category ${cat.id} should have at least 1 algorithm`);
  }
  for (const algo of ALL_ALGORITHMS) {
    assert.ok(algo.inputConfig.defaultDisplay.trim().length > 0, `${algo.id} must have a non-empty defaultDisplay`);
  }
});

test('every registered algorithm parses its defaultDisplay, runs default and randomized inputs to completion, and has 5-language code', () => {
  for (const algo of ALL_ALGORITHMS) {
    // 1. Default run
    const defaultSteps = algo.run({});
    assert.ok(defaultSteps.length >= 2, `${algo.id} must emit at least 2 trace steps on default`);
    assert.equal(defaultSteps[defaultSteps.length - 1].event, 'complete', `${algo.id} should finish with complete event`);

    // 2. Parse defaultDisplay & execute
    const parsedDefault = parseCustomInput(algo.inputConfig.defaultDisplay, algo.inputConfig);
    assert.equal(
      parsedDefault.valid,
      true,
      `${algo.id} defaultDisplay failed to parse ("${algo.inputConfig.defaultDisplay}"): ${parsedDefault.error}`
    );
    const parsedSteps = algo.run(parsedDefault.input!);
    assert.ok(parsedSteps.length >= 2, `${algo.id} must emit >= 2 steps on parsed defaultDisplay`);
    assert.equal(parsedSteps[parsedSteps.length - 1].event, 'complete', `${algo.id} should complete on parsed defaultDisplay`);

    // 3. Universal random generator & execute
    const rnd = generateRandomInputForAlgorithm(algo, 14, 123);
    const rndSteps = algo.run(rnd.input);
    assert.ok(rndSteps.length >= 2, `${algo.id} must emit >= 2 steps on randomized input`);
    assert.equal(rndSteps[rndSteps.length - 1].event, 'complete', `${algo.id} should complete on randomized input`);

    // 4. Synchronized 5-language code
    for (const lang of ['python', 'cpp', 'java', 'rust', 'javascript'] as const) {
      assert.ok(algo.code[lang].length >= 3, `${algo.id} missing ${lang} code`);
    }
  }
});

test('all 11 sorting algorithms sort larger 18-element custom arrays accurately', () => {
  const sortingIds = [
    'quick-sort',
    'merge-sort',
    'bubble-sort',
    'selection-sort',
    'insertion-sort',
    'heap-sort',
    'shell-sort',
    'bucket-sort',
    'tim-sort',
    'radix-sort',
    'counting-sort',
  ];
  const sample = [42, 17, 93, 8, 65, 24, 51, 3, 78, 12, 39, 86, 5, 61, 29, 74, 19, 48];
  const expected = [...sample].sort((a, b) => a - b);

  for (const id of sortingIds) {
    const algo = getAlgorithmById(id);
    const steps = algo.run({ array: sample });
    const finalState = steps[steps.length - 1].state as ArrayVisualState;
    assert.equal(finalState.kind, 'array');
    assert.deepEqual(finalState.values, expected, `${id} failed to sort 18-element array`);
  }
});

test('searching algorithms locate existing and missing targets on larger arrays', () => {
  const arr = [4, 11, 18, 23, 29, 35, 42, 49, 57, 64, 72, 81, 89, 96];
  for (const id of ['binary-search', 'linear-search', 'jump-search', 'interpolation-search']) {
    const algo = getAlgorithmById(id);
    const hitSteps = algo.run({ array: arr, target: 72 });
    assert.equal(hitSteps[hitSteps.length - 1].variables.found, true, `${id} should find 72`);
    assert.equal(hitSteps[hitSteps.length - 1].variables.index, 10, `${id} should return index 10`);

    const missSteps = algo.run({ array: arr, target: 50 });
    assert.equal(missSteps[missSteps.length - 1].variables.found, false, `${id} should not find 50`);
  }
});

test('tree engines (AVL rotations, traversals, segment tree) compute exact answers on arbitrary custom inputs', () => {
  // AVL on sorted ascending input (stress-tests RR rotations)
  const avlSorted = getAlgorithmById('avl-rotation').run({ array: [1, 2, 3, 4, 5, 6, 7, 8, 9] });
  const avlSortedVars = avlSorted[avlSorted.length - 1].variables;
  assert.equal(avlSortedVars.balanced, true);
  assert.ok(Number(avlSortedVars.rotations) >= 4);
  assert.equal(avlSortedVars.inorder, '1, 2, 3, 4, 5, 6, 7, 8, 9');

  // AVL on mixed input triggering LL/LR/RL rotations
  const avlMixed = getAlgorithmById('avl-rotation').run({ array: [40, 20, 10, 25, 30, 22, 50, 35, 15] });
  const avlMixedVars = avlMixed[avlMixed.length - 1].variables;
  assert.equal(avlMixedVars.balanced, true);
  assert.ok(Number(avlMixedVars.rotations) >= 2);
  assert.equal(avlMixedVars.inorder, '10, 15, 20, 22, 25, 30, 35, 40, 50');

  // Tree Traversals on custom keys
  const trav = getAlgorithmById('tree-traversals').run({ array: [35, 15, 50, 10, 25, 42, 60] });
  assert.equal(trav[trav.length - 1].variables.output, '10, 15, 25, 35, 42, 50, 60');

  // Segment Tree range sum on custom array & bounds
  const segAlgo = getAlgorithmById('segment-tree');
  const segParsed = parseCustomInput('2, 5, 8, 1, 9, 4, 6, 3 | 2..6', segAlgo.inputConfig);
  assert.equal(segParsed.valid, true);
  const segSteps = segAlgo.run(segParsed.input!);
  assert.equal(segSteps[segSteps.length - 1].variables.rangeSum, 8 + 1 + 9 + 4 + 6);
});

test('graph engines (Dijkstra, BFS, DFS, Kruskal, Bellman-Ford, Topo Sort) solve arbitrary custom graphs and edge cases', () => {
  // Dijkstra custom weighted graph
  const dijkAlgo = getAlgorithmById('dijkstra');
  const dijkParsed = parseCustomInput(
    'S-A:3, S-B:9, A-B:2, A-C:7, B-C:1, B-D:4, C-D:2 | S -> D',
    dijkAlgo.inputConfig
  );
  assert.equal(dijkParsed.valid, true);
  const dijkSteps = dijkAlgo.run(dijkParsed.input!);
  assert.equal(dijkSteps[dijkSteps.length - 1].variables.shortestCost, 8);
  assert.equal(dijkSteps[dijkSteps.length - 1].variables.path, 'S -> A -> B -> C -> D');

  // Kruskal MST custom graph
  const kruskalAlgo = getAlgorithmById('kruskal-mst');
  const kruskalParsed = parseCustomInput('A-B:4, A-C:2, B-C:1, B-D:5, C-D:8, C-E:10, D-E:2', kruskalAlgo.inputConfig);
  assert.equal(kruskalParsed.valid, true);
  const kruskalSteps = kruskalAlgo.run(kruskalParsed.input!);
  // Optimal MST: B-C(1) + A-C(2) + D-E(2) + B-D(5) = 10
  assert.equal(kruskalSteps[kruskalSteps.length - 1].variables.mstWeight, 10);

  // Bellman-Ford with negative edge shortcut
  const bfAlgo = getAlgorithmById('bellman-ford');
  const bfGood = parseCustomInput('A-B:4, A-C:5, B-D:3, C-B:-3, D-E:2 | A -> E', bfAlgo.inputConfig);
  assert.equal(bfGood.valid, true);
  const bfGoodSteps = bfAlgo.run(bfGood.input!);
  assert.equal(bfGoodSteps[bfGoodSteps.length - 1].variables.negativeCycle, false);
  // A->C(5)->B(2)->D(5)->E(7)
  assert.equal(bfGoodSteps[bfGoodSteps.length - 1].variables.goalDist, 7);

  // Bellman-Ford negative cycle detection
  const bfCycle = parseCustomInput('A-B:1, B-C:-2, C-A:-2 | A -> C', bfAlgo.inputConfig);
  assert.equal(bfCycle.valid, true);
  const bfCycleSteps = bfAlgo.run(bfCycle.input!);
  assert.equal(bfCycleSteps[bfCycleSteps.length - 1].variables.negativeCycle, true);

  // Topo Sort DAG & cycle detection
  const topoAlgo = getAlgorithmById('topo-sort');
  const topoDag = parseCustomInput('A-B, A-C, B-D, C-D, D-E', topoAlgo.inputConfig);
  assert.equal(topoDag.valid, true);
  const topoDagSteps = topoAlgo.run(topoDag.input!);
  assert.equal(topoDagSteps[topoDagSteps.length - 1].variables.hasCycle, false);
  assert.equal(topoDagSteps[topoDagSteps.length - 1].variables.scheduledCount, 5);

  const topoCyc = parseCustomInput('A-B, B-C, C-A', topoAlgo.inputConfig);
  assert.equal(topoCyc.valid, true);
  const topoCycSteps = topoAlgo.run(topoCyc.input!);
  assert.equal(topoCycSteps[topoCycSteps.length - 1].variables.hasCycle, true);
});

test('DP, greedy, backtracking, recursion, math, geometry, linear, and bit engines compute exact answers on custom inputs', () => {
  // 0/1 Knapsack custom
  const ksAlgo = getAlgorithmById('knapsack-01');
  const ksParsed = parseCustomInput('2:6, 3:10, 4:12, 5:15 | 7', ksAlgo.inputConfig);
  assert.equal(ksParsed.valid, true);
  const ksSteps = ksAlgo.run(ksParsed.input!);
  assert.equal(ksSteps[ksSteps.length - 1].variables.maxValue, 22); // 3:10 + 4:12

  // Edit Distance
  const editSteps = getAlgorithmById('edit-distance').run({ text: 'HORSE', pattern: 'ROS' });
  assert.equal(editSteps[editSteps.length - 1].variables.editDistance, 3);

  // Coin Change solvable and unreachable
  const ccSolvable = getAlgorithmById('coin-change').run({ array: [2, 5, 10], target: 27 });
  assert.equal(ccSolvable[ccSolvable.length - 1].variables.answer, 4); // 10+10+5+2
  const ccUnreachable = getAlgorithmById('coin-change').run({ array: [4, 6], target: 7 });
  assert.equal(ccUnreachable[ccUnreachable.length - 1].variables.answer, -1);

  // Activity Selection custom intervals
  const actAlgo = getAlgorithmById('activity-selection');
  const actParsed = parseCustomInput('1-3, 2-5, 4-6, 6-8, 5-9, 8-10', actAlgo.inputConfig);
  assert.equal(actParsed.valid, true);
  const actSteps = actAlgo.run(actParsed.input!);
  assert.equal(actSteps[actSteps.length - 1].variables.maxActivities, 4); // 1-3, 4-6, 6-8, 8-10

  // Huffman Coding classic CLRS frequency table
  const huffAlgo = getAlgorithmById('huffman-coding');
  const huffParsed = parseCustomInput('A:5, B:9, C:12, D:13, E:16, F:45', huffAlgo.inputConfig);
  assert.equal(huffParsed.valid, true);
  const huffSteps = huffAlgo.run(huffParsed.input!);
  assert.equal(huffSteps[huffSteps.length - 1].variables.totalWeight, 100);
  // CLRS optimal weighted bits = 224 / 100 = 2.24
  assert.equal(huffSteps[huffSteps.length - 1].variables.avgBits, 2.24);

  // N-Queens for N=5 and N=6
  const q5 = getAlgorithmById('n-queens').run({ n: 5 });
  assert.equal(q5[q5.length - 1].variables.solved, true);
  const q6 = getAlgorithmById('n-queens').run({ n: 6 });
  assert.equal(q6[q6.length - 1].variables.solved, true);

  // Rat in a Maze solvable & unsolvable
  const mazeAlgo = getAlgorithmById('rat-maze');
  const mazeOk = parseCustomInput('0010 / 1010 / 1000 / 1110', mazeAlgo.inputConfig);
  assert.equal(mazeOk.valid, true);
  assert.equal(mazeAlgo.run(mazeOk.input!).at(-1)?.variables.found, true);

  const mazeBlocked = parseCustomInput('010 / 110 / 000', mazeAlgo.inputConfig);
  assert.equal(mazeBlocked.valid, true);
  assert.equal(mazeAlgo.run(mazeBlocked.input!).at(-1)?.variables.found, false);

  // Fib(5) & Hanoi(4)
  const fib5 = getAlgorithmById('recursion-fib').run({ n: 5 });
  assert.equal(fib5[fib5.length - 1].variables.result, 5);
  assert.equal(fib5[fib5.length - 1].variables.totalCalls, 15);

  const hanoi4 = getAlgorithmById('tower-of-hanoi').run({ n: 4 });
  assert.equal(hanoi4[hanoi4.length - 1].variables.totalMoves, 15);

  // Sieve up to 60 -> 17 primes
  const sieve60 = getAlgorithmById('sieve-eratosthenes').run({ n: 60 });
  assert.equal(sieve60[sieve60.length - 1].variables.primeCount, 17);

  // Convex Hull with negative & large coordinates (square + interior points -> 4 hull vertices)
  const chAlgo = getAlgorithmById('convex-hull');
  const chParsed = parseCustomInput('(-20,-10), (40,-10), (40,50), (-20,50), (0,10), (15,25)', chAlgo.inputConfig);
  assert.equal(chParsed.valid, true);
  const chSteps = chAlgo.run(chParsed.input!);
  assert.equal(chSteps[chSteps.length - 1].variables.hullCount, 4);

  // Floyd Cycle Detection — both cyclic & acyclic
  const floydAlgo = getAlgorithmById('floyd-cycle');
  const floydCyc = parseCustomInput('5, 10, 15, 20, 25, 30 | cycle=2', floydAlgo.inputConfig);
  assert.equal(floydCyc.valid, true);
  assert.equal(floydAlgo.run(floydCyc.input!).at(-1)?.variables.cycleDetected, true);

  const floydAcyc = parseCustomInput('5, 10, 15, 20, 25 | none', floydAlgo.inputConfig);
  assert.equal(floydAcyc.valid, true);
  assert.equal(floydAlgo.run(floydAcyc.input!).at(-1)?.variables.cycleDetected, false);

  // Merge Intervals custom
  const miAlgo = getAlgorithmById('merge-intervals');
  const miParsed = parseCustomInput('1-4, 2-6, 8-10, 9-12, 15-18', miAlgo.inputConfig);
  assert.equal(miParsed.valid, true);
  const miFinal = miAlgo.run(miParsed.input!).at(-1)?.state as IntervalsVisualState;
  assert.equal(miFinal.merged?.length, 3);

  // 16-bit Bitwise engines
  const xorSteps = getAlgorithmById('bit-xor-single').run({ array: [1024, 512, 1024, 300, 512] });
  assert.equal(xorSteps[xorSteps.length - 1].variables.uniqueNumber, 300);
  const xorState = xorSteps[xorSteps.length - 1].state as BitsVisualState;
  assert.equal(xorState.registers[0].bits.length, 16);

  const kernSteps = getAlgorithmById('bit-count-kernighan').run({ n: 4095 });
  assert.equal(kernSteps[kernSteps.length - 1].variables.setBits, 12);
  const kernState = kernSteps[kernSteps.length - 1].state as BitsVisualState;
  assert.equal(kernState.registers[0].bits.length, 16);

  // KMP & GCD
  const kmpSteps = getAlgorithmById('kmp-search').run({ text: 'ABABDABACDABABC', pattern: 'ABABC' });
  assert.equal(kmpSteps[kmpSteps.length - 1].variables.matches, '10');

  const gcdSteps = getAlgorithmById('euclidean-gcd').run({ a: 1071, b: 462 });
  assert.equal(gcdSteps[gcdSteps.length - 1].variables.gcd, 21);
});

test('input presets and strict custom input validation behave reliably', () => {
  const sorted = generateArrayPreset('sorted', 14);
  assert.equal(sorted.length, 14);
  assert.ok(sorted[0] < sorted[13]);

  const rev = generateArrayPreset('reverse', 18);
  assert.equal(rev.length, 18);
  assert.ok(rev[0] > rev[17]);

  const badArr = parseCustomInput('not, numbers, here', { type: 'array', defaultDisplay: '' });
  assert.equal(badArr.valid, false);
  assert.ok(badArr.error);

  const goodArr = parseCustomInput('12, 4, 19, 8', { type: 'array', defaultDisplay: '' });
  assert.equal(goodArr.valid, true);
  assert.deepEqual(goodArr.input?.array, [12, 4, 19, 8]);

  const badTarget = parseCustomInput('1, 2, 3', { type: 'arrayWithTarget', defaultDisplay: '' });
  assert.equal(badTarget.valid, false);

  // Verify rangeQuery respects config.minLen / config.maxLen bounds
  const segCfg = getAlgorithmById('segment-tree').inputConfig;
  const segTooShort = parseCustomInput('4, 7 | 0..1', segCfg);
  assert.equal(segTooShort.valid, false);
  const segTooLong = parseCustomInput('1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12, 13 | 0..5', segCfg);
  assert.equal(segTooLong.valid, false);
});

test('generated random inputs for all 57 algorithms pass custom validation across all size presets', () => {
  for (const algo of ALL_ALGORITHMS) {
    for (const sz of [4, 8, 12, 14, 18, 24, 32]) {
      const gen = generateRandomInputForAlgorithm(algo, sz, 42);
      const parsed = parseCustomInput(gen.display, algo.inputConfig);
      assert.equal(
        parsed.valid,
        true,
        `${algo.id} generated invalid display at size=${sz} ("${gen.display}"): ${parsed.error}`
      );
      const steps = algo.run(gen.input);
      assert.equal(steps[steps.length - 1].event, 'complete', `${algo.id} failed to complete at size=${sz}`);
    }
  }
});

test('challenge generator and compare pairs reference valid algorithms and produce valid options', () => {
  for (const pair of COMPARE_PAIRS) {
    assert.equal(getAlgorithmById(pair.leftId).id, pair.leftId);
    assert.equal(getAlgorithmById(pair.rightId).id, pair.rightId);
  }
  const steps = getAlgorithmById('quick-sort').run({});
  const challenges = generateChallenges(steps);
  assert.ok(challenges.length >= 2);
  for (const ch of challenges) {
    assert.ok(ch.options.length >= 3);
    assert.ok(ch.correctIndex >= 0 && ch.correctIndex < ch.options.length);
  }
});
