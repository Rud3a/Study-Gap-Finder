import { useEffect, useState } from "react";
import { ArrowDownRight, ArrowUpLeft, BookOpen, CheckCircle2, Loader2, RotateCcw } from "lucide-react";
import type {
  AttentionStatus,
  ConceptNode,
  PrerequisiteCourse,
  PrerequisiteTree,
  RefresherPacket,
} from "../types";
import { generateRefresher } from "../lib/api";
import { getDownstreamNodes, getUpstreamNodes } from "../lib/storage";
import { CONFIDENCE_META, StatusMarker, TIER_META } from "./StatusMarker";
import { StarRating } from "./StarRating";

interface MarginNotebookProps {
  tree: PrerequisiteTree;
  node: ConceptNode;
  courses: PrerequisiteCourse[];
  onSelectNode: (nodeId: string) => void;
  onCacheRefresher: (treeId: string, nodeId: string, refresher: RefresherPacket) => void;
  onUpdateNodeStatus: (
    treeId: string,
    nodeId: string,
    nextStatus: AttentionStatus,
    score?: { correct: number; total: number }
  ) => void;
}

export function MarginNotebook({
  tree,
  node,
  courses,
  onSelectNode,
  onCacheRefresher,
  onUpdateNodeStatus,
}: MarginNotebookProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  // Reset local quiz picks whenever user selects a different concept node
  useEffect(() => {
    setError(null);
    setLoading(false);
    setSelectedAnswers({});
  }, [node.id]);

  const linkedCourse = node.linkedCourseId
    ? courses.find((c) => c.id === node.linkedCourseId)
    : undefined;

  const upstream = getUpstreamNodes(node.id, tree.nodes, tree.edges);
  const downstream = getDownstreamNodes(node.id, tree.nodes, tree.edges);

  async function handleGenerateRefresher() {
    setLoading(true);
    setError(null);
    try {
      const refresher = await generateRefresher({
        nodeTitle: node.title,
        nodeTier: node.tier,
        whyItMatters: node.whyItMatters,
        currentCourse: tree.currentCourse,
        subjectCategory: tree.subjectCategory,
        targetTopic: tree.topicTitle,
        linkedCourseTitle: linkedCourse?.title || node.linkedCourseTitle,
        sourceSnippet: tree.sourceText,
      });
      onCacheRefresher(tree.id, node.id, refresher);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not load the refresher. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const questions = node.refresher?.checkQuestions ?? [];
  const answeredCount = questions.filter(
    (q) => typeof selectedAnswers[q.id] === "number"
  ).length;
  const allAnswered = questions.length > 0 && answeredCount === questions.length;
  const correctCount = questions.filter(
    (q) => selectedAnswers[q.id] === q.correctIndex
  ).length;

  return (
    <aside
      aria-label="Concept margin notebook"
      className="flex w-full shrink-0 flex-col bg-ivory lg:w-[410px] xl:w-[440px]"
    >
      <div className="flex-1 overflow-y-auto px-6 py-6 space-y-6">
        {/* Header metadata + title */}
        <header className="space-y-2 border-b border-hairline pb-5">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <StatusMarker status={node.status} />
            <span className="font-mono text-xs tabular-nums text-stone-muted">
              {TIER_META[node.tier].number}. {TIER_META[node.tier].label} · {node.estimatedMinutes} min
            </span>
          </div>

          <h2 className="font-display text-2xl font-semibold leading-tight text-ink editorial-balance">
            {node.title}
          </h2>

          {node.formulaOrKeyCue && (
            <div className="mt-2 rounded-md border border-hairline bg-paper px-3 py-2 font-mono text-xs text-ink">
              {node.formulaOrKeyCue}
            </div>
          )}
        </header>

        {/* Linked prior course note */}
        {(linkedCourse || node.linkedCourseTitle) && (
          <section className="space-y-1.5">
            <h3 className="text-xs font-medium text-stone-muted">
              Traces back to
            </h3>
            <div className="rounded-md border border-hairline bg-paper/70 px-3.5 py-2.5 text-sm">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-medium text-ink">
                  {linkedCourse ? linkedCourse.title : node.linkedCourseTitle}
                </span>
                {linkedCourse && (
                  <span
                    className={`text-xs font-medium ${CONFIDENCE_META[linkedCourse.confidence].textClass}`}
                  >
                    Rated {CONFIDENCE_META[linkedCourse.confidence].label}
                  </span>
                )}
              </div>
              {linkedCourse && typeof linkedCourse.rating === "number" && linkedCourse.rating > 0 && (
                <div className="mt-1.5">
                  <StarRating
                    value={linkedCourse.rating}
                    readOnly
                    size="sm"
                    label={`${linkedCourse.title} rating`}
                  />
                </div>
              )}
              {linkedCourse?.notes && (
                <p className="mt-1 text-xs leading-relaxed text-graphite">
                  {linkedCourse.notes}
                </p>
              )}
            </div>
          </section>
        )}

        {/* Why it matters */}
        <section className="space-y-1.5">
          <h3 className="text-xs font-medium text-stone-muted">
            Why it matters here
          </h3>
          <p className="text-[15px] leading-relaxed text-ink">
            {node.whyItMatters}
          </p>
        </section>

        {/* Upstream & Downstream jump links */}
        {(upstream.length > 0 || downstream.length > 0) && (
          <section className="grid grid-cols-1 gap-3 border-y border-hairline py-4 sm:grid-cols-2 lg:grid-cols-1 xl:grid-cols-2">
            {upstream.length > 0 && (
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1 text-xs font-medium text-stone-muted">
                  <ArrowUpLeft className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Needs first</span>
                </div>
                <ul className="space-y-1">
                  {upstream.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onSelectNode(item.id)}
                        className="text-left text-xs font-medium text-botanical underline-offset-2 hover:underline cursor-pointer"
                      >
                        {item.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {downstream.length > 0 && (
              <div className="space-y-1.5">
                <div className="inline-flex items-center gap-1 text-xs font-medium text-stone-muted">
                  <ArrowDownRight className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>Unlocks</span>
                </div>
                <ul className="space-y-1">
                  {downstream.map((item) => (
                    <li key={item.id}>
                      <button
                        type="button"
                        onClick={() => onSelectNode(item.id)}
                        className="text-left text-xs font-medium text-botanical underline-offset-2 hover:underline cursor-pointer"
                      >
                        {item.title}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </section>
        )}

        {/* 3-Minute Refresher section */}
        <section className="space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h3 className="font-display text-lg font-semibold text-ink">
              3-Minute Refresher
            </h3>
            {node.refresher && (
              <button
                type="button"
                onClick={handleGenerateRefresher}
                disabled={loading}
                className="inline-flex items-center gap-1 text-xs text-graphite hover:text-ink transition-colors cursor-pointer disabled:opacity-50"
              >
                <RotateCcw className="h-3 w-3" aria-hidden="true" />
                <span>Refresh note</span>
              </button>
            )}
          </div>

          {!node.refresher && !loading && (
            <div className="space-y-3 rounded-lg border border-hairline bg-paper p-4">
              <p className="text-sm leading-relaxed text-graphite">
                Generate a concise pocket refresher tailored to {tree.currentCourse} with one worked example and a 2-question check.
              </p>
              {error && (
                <p
                  role="alert"
                  className="rounded-md border border-gap/40 bg-gap-soft px-3 py-2 text-xs text-gap"
                >
                  {error}
                </p>
              )}
              <button
                type="button"
                onClick={handleGenerateRefresher}
                className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-botanical px-4 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-botanical-hover cursor-pointer"
              >
                <BookOpen className="h-4 w-4" aria-hidden="true" />
                <span>{error ? "Retry Refresher" : "Open 3-Minute Refresher"}</span>
              </button>
            </div>
          )}

          {loading && (
            <div className="flex items-center gap-3 rounded-lg border border-hairline bg-paper p-4 text-sm text-graphite">
              <Loader2 className="h-4 w-4 animate-spin text-botanical shrink-0" />
              <span>Writing your margin refresher and worked example…</span>
            </div>
          )}

          {node.refresher && !loading && (
            <div className="space-y-5">
              {error && (
                <p
                  role="alert"
                  className="rounded-md border border-gap/40 bg-gap-soft px-3 py-2 text-xs text-gap"
                >
                  {error}
                </p>
              )}

              <p className="text-[14.5px] leading-relaxed text-ink">
                {node.refresher.intuition}
              </p>

              <div className="space-y-2">
                <h4 className="text-xs font-medium text-stone-muted">
                  Three quick checkpoints
                </h4>
                <ol className="space-y-2">
                  {node.refresher.steps.map((step, idx) => (
                    <li
                      key={idx}
                      className="flex gap-2.5 text-sm leading-relaxed text-ink"
                    >
                      <span className="font-mono text-xs tabular-nums text-botanical pt-0.5 shrink-0">
                        0{idx + 1}.
                      </span>
                      <span>{step}</span>
                    </li>
                  ))}
                </ol>
              </div>

              <div className="space-y-2 rounded-lg border border-hairline bg-paper p-4">
                <h4 className="text-xs font-medium text-stone-muted">
                  Worked example
                </h4>
                <p className="text-sm font-medium text-ink">
                  {node.refresher.workedExample.prompt}
                </p>
                <p className="text-sm leading-relaxed text-graphite">
                  {node.refresher.workedExample.solution}
                </p>
                <p className="border-t border-hairline pt-2 text-xs font-medium text-botanical">
                  {node.refresher.workedExample.takeaway}
                </p>
              </div>

              <div className="rounded-md border border-review/30 bg-review-soft/60 px-3.5 py-2.5 text-xs leading-relaxed text-ink">
                <span className="font-semibold text-review">Watch out for: </span>
                {node.refresher.commonPitfall}
              </div>

              {/* 2-question check */}
              <div className="space-y-4 border-t border-hairline pt-4">
                <div className="flex items-baseline justify-between gap-2">
                  <h4 className="font-display text-base font-semibold text-ink">
                    Quick 2-Question Check
                  </h4>
                  {allAnswered && (
                    <span className="font-mono text-xs tabular-nums text-botanical">
                      {correctCount}/{questions.length} right
                    </span>
                  )}
                </div>

                {questions.map((q, qIdx) => {
                  const chosen = selectedAnswers[q.id];
                  const isAnswered = typeof chosen === "number";
                  const isCorrect = isAnswered && chosen === q.correctIndex;

                  return (
                    <div key={q.id} className="space-y-2">
                      <p className="text-sm font-medium leading-snug text-ink">
                        <span className="mr-1.5 font-mono text-xs tabular-nums text-stone-muted">
                          {qIdx + 1}.
                        </span>
                        {q.question}
                      </p>
                      <div className="space-y-1.5">
                        {q.options.map((opt, optIdx) => {
                          const picked = chosen === optIdx;
                          const revealRight = isAnswered && optIdx === q.correctIndex;
                          const revealWrong = picked && optIdx !== q.correctIndex;

                          return (
                            <button
                              key={optIdx}
                              type="button"
                              onClick={() =>
                                setSelectedAnswers((prev) => ({
                                  ...prev,
                                  [q.id]: optIdx,
                                }))
                              }
                              className={`w-full rounded-md border px-3 py-2 text-left text-xs leading-snug transition-colors cursor-pointer ${
                                revealRight
                                  ? "border-solid bg-solid-soft text-ink font-medium"
                                  : revealWrong
                                  ? "border-gap bg-gap-soft text-gap"
                                  : picked
                                  ? "border-botanical bg-botanical-soft text-ink"
                                  : "border-hairline bg-ivory text-graphite hover:border-hairline-strong hover:text-ink"
                              }`}
                            >
                              {opt}
                            </button>
                          );
                        })}
                      </div>
                      {isAnswered && (
                        <p
                          className={`text-xs leading-relaxed ${
                            isCorrect ? "text-solid" : "text-gap"
                          }`}
                        >
                          {isCorrect ? "Spot on — " : "Not quite — "}
                          {q.explanation}
                        </p>
                      )}
                    </div>
                  );
                })}

                {allAnswered && (
                  <button
                    type="button"
                    onClick={() =>
                      onUpdateNodeStatus(
                        tree.id,
                        node.id,
                        correctCount === questions.length ? "solid" : "review",
                        { correct: correctCount, total: questions.length }
                      )
                    }
                    className="inline-flex w-full items-center justify-center gap-2 rounded-md bg-botanical px-4 py-2 text-sm font-medium text-ivory transition-colors hover:bg-botanical-hover cursor-pointer"
                  >
                    <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                    <span>
                      {correctCount === questions.length
                        ? "Log check & mark Solid"
                        : "Log check & keep on Review"}
                    </span>
                  </button>
                )}
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Persistent calm status update bar */}
      <footer className="border-t border-hairline bg-paper px-6 py-3.5">
        <div className="mb-2 text-[11px] font-medium text-stone-muted">
          Update concept status
        </div>
        <div className="grid grid-cols-3 gap-2">
          {(["needs_focus", "review", "solid"] as const).map((status) => {
            const active = node.status === status;
            const labels: Record<typeof status, string> = {
              needs_focus: "Needs Focus",
              review: "Review",
              solid: "Solid",
            };
            const activeStyle: Record<typeof status, string> = {
              needs_focus: "border-gap bg-gap-soft text-gap font-semibold",
              review: "border-review bg-review-soft text-review font-semibold",
              solid: "border-solid bg-solid-soft text-solid font-semibold",
            };
            return (
              <button
                key={status}
                type="button"
                onClick={() => onUpdateNodeStatus(tree.id, node.id, status)}
                className={`rounded-md border px-2 py-2 text-xs transition-colors whitespace-nowrap cursor-pointer ${
                  active
                    ? activeStyle[status]
                    : "border-hairline bg-ivory text-graphite hover:border-hairline-strong hover:text-ink"
                }`}
              >
                {labels[status]}
              </button>
            );
          })}
        </div>
      </footer>
    </aside>
  );
}
