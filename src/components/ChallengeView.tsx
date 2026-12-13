import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RotateCcw, XCircle } from 'lucide-react';
import { ALL_ALGORITHMS, getAlgorithmById } from '../engine/algorithms/registry';
import { generateChallenges } from '../engine/challenges';
import { StageViewport } from './StageViewport';

interface ChallengeViewProps {
  initialAlgorithmId: string;
}

export function ChallengeView({ initialAlgorithmId }: ChallengeViewProps) {
  const [algoId, setAlgoId] = useState(initialAlgorithmId);
  const [questionIdx, setQuestionIdx] = useState(0);
  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [answeredCount, setAnsweredCount] = useState(0);

  const algorithm = getAlgorithmById(algoId);
  const steps = useMemo(() => algorithm.run({}), [algorithm]);
  const questions = useMemo(() => generateChallenges(steps), [steps]);

  const currentQ = questions[questionIdx] ?? null;
  const revealed = selectedOption !== null;
  const displayedStep = currentQ
    ? steps[Math.min(steps.length - 1, revealed ? currentQ.stepIndex + 1 : currentQ.stepIndex)]
    : steps[0];

  const handleChoose = (optIdx: number) => {
    if (revealed || !currentQ) return;
    setSelectedOption(optIdx);
    setAnsweredCount((c) => c + 1);
    if (optIdx === currentQ.correctIndex) {
      setScore((s) => s + 1);
    }
  };

  const handleNext = () => {
    setSelectedOption(null);
    setQuestionIdx((i) => (i + 1) % Math.max(questions.length, 1));
  };

  const handleChangeAlgo = (newId: string) => {
    setAlgoId(newId);
    setQuestionIdx(0);
    setSelectedOption(null);
    setScore(0);
    setAnsweredCount(0);
  };

  const featuredChallengeIds = ['quick-sort', 'dijkstra', 'knapsack-01', 'binary-search', 'kmp-search', 'n-queens', 'kruskal-mst'];

  return (
    <main className="max-w-[1440px] mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      {/* Asymmetric Header */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-end pb-6 border-b border-[#D9DDD5] dark:border-[#262C36]">
        <div className="lg:col-span-7">
          <p className="text-xs font-mono text-[#555C63] dark:text-[#9CA4B2] mb-1.5">Active Recall · Predict What Happens Next</p>
          <h1 className="font-display text-3xl font-bold tracking-tight text-[#16181A] dark:text-[#EDF0F5]">
            Challenge Mode
          </h1>
          <p className="text-sm text-[#555C63] dark:text-[#9CA4B2] mt-1.5">
            Execution pauses right before pivotal algorithm decisions. Predict the next state transition, then watch the engine verify your intuition.
          </p>
        </div>

        <div className="lg:col-span-5 flex flex-wrap lg:justify-end items-center gap-4">
          <div className="text-right">
            <div className="text-[11px] text-[#788089] dark:text-[#6E7785]">Session Accuracy</div>
            <div className="font-mono text-lg font-semibold text-[#16181A] dark:text-[#EDF0F5] tabular-nums">
              {score} / {answeredCount} correct
            </div>
          </div>
          <label className="text-xs text-[#555C63] dark:text-[#9CA4B2] flex items-center gap-2">
            <span className="sr-only">Choose algorithm for challenge</span>
            <select
              value={algoId}
              onChange={(e) => handleChangeAlgo(e.target.value)}
              className="px-3 py-2 text-xs font-medium bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-lg text-[#16181A] dark:text-[#EDF0F5] focus:outline-none focus:border-[#1D4ED8] dark:focus:border-[#5B9BFF]"
            >
              {featuredChallengeIds.map((id) => {
                const a = getAlgorithmById(id);
                return (
                  <option key={id} value={id}>
                    {a.name}
                  </option>
                );
              })}
              <optgroup label="All Algorithms">
                {ALL_ALGORITHMS.filter((a) => !featuredChallengeIds.includes(a.id)).map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.name}
                  </option>
                ))}
              </optgroup>
            </select>
          </label>
        </div>
      </div>

      {/* Asymmetric 62% Stage / 38% Prediction Card */}
      {currentQ ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-7 items-start">
          <div className="lg:col-span-7 space-y-3">
            <div className="flex items-center justify-between text-xs font-mono text-[#555C63] dark:text-[#9CA4B2]">
              <span>{algorithm.name}</span>
              <span>
                Checkpoint {questionIdx + 1} of {questions.length} · Step {displayedStep.stepIndex + 1}
              </span>
            </div>
            <StageViewport step={displayedStep} />
          </div>

          <section className="lg:col-span-5 bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl p-6 space-y-5">
            <div className="space-y-1.5">
              <div className="text-xs font-mono text-[#1D4ED8] dark:text-[#5B9BFF] font-semibold">
                {revealed ? 'Execution Stepped Forward' : 'Execution Paused — Predict Next Step'}
              </div>
              <h2 className="font-display text-lg font-semibold text-[#16181A] dark:text-[#EDF0F5] leading-snug">
                {currentQ.question}
              </h2>
            </div>

            <div className="space-y-2.5" role="radiogroup" aria-label="Next step predictions">
              {currentQ.options.map((opt, idx) => {
                const isSelected = selectedOption === idx;
                const isCorrect = idx === currentQ.correctIndex;
                let style =
                  'bg-[#FAFBF9] dark:bg-[#171B22] border-[#D9DDD5] dark:border-[#262C36] text-[#16181A] dark:text-[#EDF0F5] hover:border-[#16181A] dark:hover:border-[#5B9BFF]';
                if (revealed) {
                  if (isCorrect)
                    style =
                      'bg-[#E7F6F3] dark:bg-[#0E2B27] border-[#0D7A68] dark:border-[#2DD4B8] text-[#0F5C4F] dark:text-[#6EE7D5] font-semibold';
                  else if (isSelected)
                    style =
                      'bg-[#FDECEC] dark:bg-[#331519] border-[#C82829] dark:border-[#F86B6B] text-[#991B1B] dark:text-[#FCA5A5]';
                  else
                    style =
                      'bg-[#FAFBF9] dark:bg-[#13171E] border-[#ECEEE9] dark:border-[#1E242D] text-[#788089] dark:text-[#6E7785]';
                }

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={revealed}
                    onClick={() => handleChoose(idx)}
                    className={`w-full text-left px-4 py-3 text-xs sm:text-sm rounded-xl border transition-colors flex items-center justify-between gap-3 cursor-pointer disabled:cursor-default ${style}`}
                  >
                    <span>
                      <span className="font-mono text-xs opacity-60 mr-2.5">{String.fromCharCode(65 + idx)}.</span>
                      {opt}
                    </span>
                    {revealed && isCorrect && <CheckCircle2 className="w-4 h-4 text-[#0D7A68] dark:text-[#2DD4B8] shrink-0" />}
                    {revealed && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-[#C82829] dark:text-[#F86B6B] shrink-0" />}
                  </button>
                );
              })}
            </div>

            {revealed && (
              <div className="p-4 rounded-xl bg-[#F5F6F3] dark:bg-[#171B22] border border-[#D9DDD5] dark:border-[#262C36] space-y-2">
                <div
                  className={`text-xs font-semibold ${
                    selectedOption === currentQ.correctIndex
                      ? 'text-[#0D7A68] dark:text-[#2DD4B8]'
                      : 'text-[#C82829] dark:text-[#F86B6B]'
                  }`}
                >
                  {selectedOption === currentQ.correctIndex ? 'Correct prediction' : 'Not quite — see what happened'}
                </div>
                <p className="text-xs text-[#16181A] dark:text-[#EDF0F5] leading-relaxed">{currentQ.explanation}</p>
                <div className="pt-2 flex items-center gap-3">
                  <button
                    type="button"
                    onClick={handleNext}
                    className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-white bg-[#1D4ED8] hover:bg-[#1E40AF] dark:bg-[#3B82F6] dark:hover:bg-[#2563EB] rounded-lg transition-colors cursor-pointer"
                  >
                    Next Checkpoint
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleChangeAlgo(algoId)}
                    className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium text-[#555C63] dark:text-[#9CA4B2] hover:text-[#16181A] dark:hover:text-[#EDF0F5] rounded-lg cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Reset Score
                  </button>
                </div>
              </div>
            )}
          </section>
        </div>
      ) : (
        <div className="bg-white dark:bg-[#12151A] border border-[#D9DDD5] dark:border-[#262C36] rounded-xl p-8 text-sm text-[#555C63] dark:text-[#9CA4B2]">
          Select another algorithm above to practice step predictions.
        </div>
      )}
    </main>
  );
}
