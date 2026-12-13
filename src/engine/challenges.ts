import { ChallengeQuestion, TraceStep } from './types';

/**
 * Generates deterministic, meaningful "What happens next?" challenge checkpoints
 * directly from any algorithm's emitted trace steps.
 */
export function generateChallenges(steps: TraceStep[]): ChallengeQuestion[] {
  if (steps.length < 3) return [];

  const checkpoints: ChallengeQuestion[] = [];
  const candidateIndices: number[] = [];

  for (let i = 0; i < steps.length - 1; i++) {
    const nextEvent = steps[i + 1].event;
    if (nextEvent !== 'init' && (i > 0 || steps.length <= 4)) {
      candidateIndices.push(i);
    }
  }

  // Pick up to 5 evenly spaced checkpoints across the execution
  const chosen: number[] = [];
  const count = Math.min(5, candidateIndices.length);
  for (let k = 0; k < count; k++) {
    const idx = candidateIndices[Math.floor(((k + 0.5) * candidateIndices.length) / count)];
    if (!chosen.includes(idx)) chosen.push(idx);
  }

  const eventDescriptions: Record<string, string> = {
    compare: 'Compare two elements or conditions to decide the next branch',
    swap: 'Swap two elements to enforce ordering or partition invariant',
    visit: 'Visit and inspect the next node, cell, or element',
    relax: 'Relax an edge and update a shorter tentative distance',
    merge: 'Merge sub-results or intervals into a combined structure',
    split: 'Split the search space or subarray into smaller halves',
    push: 'Push an element or frame onto the stack',
    pop: 'Pop the top element or backtrack from the current choice',
    enqueue: 'Enqueue a newly discovered frontier item',
    dequeue: 'Dequeue the next frontier item for expansion',
    recurse: 'Make a recursive call into a smaller subproblem',
    return: 'Return a computed value up to the parent frame',
    union: 'Union two disjoint components into one set',
    find: 'Find the representative root of a component',
    write: 'Write a computed value into the table or output array',
    mark: 'Mark an element, bit, or vertex as finalized',
    complete: 'Finish execution with the final verified result',
  };

  const distractorsPool = [
    'compare',
    'swap',
    'visit',
    'relax',
    'write',
    'pop',
    'recurse',
    'mark',
    'complete',
  ];

  for (const stepIdx of chosen) {
    const curr = steps[stepIdx];
    const next = steps[stepIdx + 1];
    const correctDesc =
      eventDescriptions[next.event] ?? `Perform a ${next.event} operation`;

    const wrongEvents = distractorsPool.filter(
      (e) => e !== next.event && eventDescriptions[e] !== correctDesc
    );
    // Deterministic pick of 3 distractors based on stepIdx
    const pickedWrong: string[] = [];
    for (let j = 0; j < 3; j++) {
      const ev = wrongEvents[(stepIdx * 3 + j * 2) % wrongEvents.length];
      if (ev && !pickedWrong.includes(eventDescriptions[ev])) {
        pickedWrong.push(eventDescriptions[ev]);
      }
    }

    const options = [...pickedWrong];
    const correctIndex = (stepIdx + next.line) % (options.length + 1);
    options.splice(correctIndex, 0, correctDesc);

    checkpoints.push({
      stepIndex: stepIdx,
      question: `At step ${stepIdx + 1} (${curr.what}), what happens immediately next?`,
      options,
      correctIndex,
      explanation: `${next.what} — ${next.why}`,
    });
  }

  return checkpoints;
}
