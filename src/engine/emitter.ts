import { CallFrame, EventType, StepStats, TraceStep, VisualState } from './types';

export interface EmitPayload {
  event: EventType;
  line: number;
  what: string;
  why: string;
  next: string;
  variables?: Record<string, string | number | boolean>;
  stepComplexity?: string;
  callStack?: CallFrame[];
  state: VisualState;
  delta?: Partial<StepStats>;
  auxSize?: number;
  depth?: number;
  memory?: number;
}

/**
 * Reusable Event-Driven TraceBuilder.
 * Algorithms call semantic methods (compare, swap, visit, push, pop, enqueue, dequeue,
 * recurse, returnFrame, relax, merge, split, union, find, write, complete) without
 * touching animation mechanics.
 */
export class TraceBuilder {
  private steps: TraceStep[] = [];
  private prevVars: Record<string, string | number | boolean> = {};
  private stats: StepStats = {
    comparisons: 0,
    swaps: 0,
    visits: 0,
    auxSize: 0,
    depth: 0,
    memory: 0,
  };
  private maxSteps: number;

  constructor(maxSteps = 480) {
    this.maxSteps = maxSteps;
  }

  public emit(payload: EmitPayload): void {
    if (payload.delta) {
      this.stats.comparisons += payload.delta.comparisons ?? 0;
      this.stats.swaps += payload.delta.swaps ?? 0;
      this.stats.visits += payload.delta.visits ?? 0;
    }
    if (payload.auxSize !== undefined) this.stats.auxSize = payload.auxSize;
    if (payload.depth !== undefined) this.stats.depth = payload.depth;
    if (payload.memory !== undefined) this.stats.memory = payload.memory;

    if (payload.event !== 'complete' && this.steps.length >= this.maxSteps) return;

    const vars = payload.variables ? { ...payload.variables } : { ...this.prevVars };
    const changedVars: string[] = [];
    for (const key of Object.keys(vars)) {
      if (this.prevVars[key] !== vars[key]) {
        changedVars.push(key);
      }
    }
    this.prevVars = { ...vars };

    this.steps.push({
      stepIndex: this.steps.length,
      event: payload.event,
      line: payload.line,
      what: payload.what,
      why: payload.why,
      next: payload.next,
      variables: vars,
      changedVars,
      stats: { ...this.stats },
      stepComplexity: payload.stepComplexity ?? 'O(1)',
      callStack: payload.callStack ? payload.callStack.map((f) => ({ ...f })) : undefined,
      state: structuredClone(payload.state),
    });
  }

  public init(p: Omit<EmitPayload, 'event'>) {
    this.emit({ ...p, event: 'init' });
  }

  public compare(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'compare',
      delta: { comparisons: 1, ...p.delta },
    });
  }

  public swap(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'swap',
      delta: { swaps: 1, ...p.delta },
    });
  }

  public visit(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'visit',
      delta: { visits: 1, ...p.delta },
    });
  }

  public push(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'push',
      delta: { swaps: 1, ...p.delta },
    });
  }

  public pop(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'pop',
      delta: { visits: 1, ...p.delta },
    });
  }

  public enqueue(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'enqueue',
      delta: { swaps: 1, ...p.delta },
    });
  }

  public dequeue(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'dequeue',
      delta: { visits: 1, ...p.delta },
    });
  }

  public recurse(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'recurse',
      delta: { visits: 1, ...p.delta },
    });
  }

  public returnFrame(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'return',
      delta: { ...p.delta },
    });
  }

  public relax(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'relax',
      delta: { comparisons: 1, swaps: 1, ...p.delta },
    });
  }

  public merge(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'merge',
      delta: { swaps: 1, ...p.delta },
    });
  }

  public split(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'split',
      delta: { visits: 1, ...p.delta },
    });
  }

  public union(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'union',
      delta: { swaps: 1, ...p.delta },
    });
  }

  public find(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'find',
      delta: { visits: 1, ...p.delta },
    });
  }

  public write(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'write',
      delta: { swaps: 1, ...p.delta },
    });
  }

  public mark(p: Omit<EmitPayload, 'event'>) {
    this.emit({
      ...p,
      event: 'mark',
      delta: { visits: 1, ...p.delta },
    });
  }

  public complete(p: Omit<EmitPayload, 'event'>) {
    this.emit({ ...p, event: 'complete' });
  }

  public build(): TraceStep[] {
    return this.steps;
  }
}
