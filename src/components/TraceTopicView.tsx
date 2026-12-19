import { useEffect, useState } from "react";
import { ArrowRight, Loader2 } from "lucide-react";
import type { PrerequisiteCourse, PrerequisiteTree } from "../types";
import { TRACE_SAMPLES } from "../data/seed";
import {
  ALL_SUBJECT_CATEGORIES,
  CUSTOM_SUBJECT_VALUE,
  SUBJECT_GROUPS,
} from "../data/subjects";
import { tracePrerequisites } from "../lib/api";
import { generateId } from "../lib/storage";

interface TraceTopicViewProps {
  courses: PrerequisiteCourse[];
  onTreeCreated: (tree: PrerequisiteTree) => void;
  onManageCourses: () => void;
}

const PROGRESS_STEPS = [
  "Reading pasted syllabus and lecture cues…",
  "Tracing prerequisite dependencies backward…",
  "Cross-checking your logged course confidence…",
];

export function TraceTopicView({
  courses,
  onTreeCreated,
  onManageCourses,
}: TraceTopicViewProps) {
  const [subjectCategory, setSubjectCategory] = useState("Mathematics");
  const [customCategory, setCustomCategory] = useState("");
  const [currentCourse, setCurrentCourse] = useState("");
  const [topicTitle, setTopicTitle] = useState("");
  const [sourceText, setSourceText] = useState("");
  const [loading, setLoading] = useState(false);
  const [progressIdx, setProgressIdx] = useState(0);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!loading) {
      setProgressIdx(0);
      return;
    }
    const timer = window.setInterval(() => {
      setProgressIdx((prev) => Math.min(prev + 1, PROGRESS_STEPS.length - 1));
    }, 1700);
    return () => window.clearInterval(timer);
  }, [loading]);

  function applySample(sample: (typeof TRACE_SAMPLES)[number]) {
    const isKnown = ALL_SUBJECT_CATEGORIES.includes(sample.category);
    setSubjectCategory(isKnown ? sample.category : CUSTOM_SUBJECT_VALUE);
    setCustomCategory(isKnown ? "" : sample.category);
    setCurrentCourse(sample.course);
    setTopicTitle(sample.topic);
    setSourceText(sample.text);
    setError(null);
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    const resolvedCategory =
      subjectCategory === CUSTOM_SUBJECT_VALUE
        ? customCategory.trim()
        : subjectCategory.trim();

    if (!currentCourse.trim() || !sourceText.trim()) {
      setError("Enter your current course name and paste a syllabus snippet or lecture note.");
      return;
    }
    if (sourceText.trim().length < 20) {
      setError("Paste at least a full sentence so Margin can spot hidden prerequisites.");
      return;
    }

    setLoading(true);
    setError(null);
    try {
      const result = await tracePrerequisites({
        currentCourse: currentCourse.trim(),
        subjectCategory: resolvedCategory || undefined,
        topicTitle: topicTitle.trim() || `${currentCourse.trim()} Concept Map`,
        sourceText: sourceText.trim(),
        courses,
      });

      const now = new Date().toISOString();
      const newTree: PrerequisiteTree = {
        id: generateId("tree"),
        currentCourse: currentCourse.trim(),
        subjectCategory: resolvedCategory || undefined,
        topicTitle: topicTitle.trim() || `${currentCourse.trim()} Concept Map`,
        topicSummary: result.topicSummary,
        sourceText: sourceText.trim(),
        createdAt: now,
        updatedAt: now,
        nodes: result.nodes,
        edges: result.edges,
      };
      onTreeCreated(newTree);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "Could not trace prerequisites right now. Please try again."
      );
    } finally {
      setLoading(false);
    }
  }

  const weakCount = courses.filter((c) => c.confidence !== "solid").length;

  return (
    <main className="mx-auto max-w-[920px] px-6 py-10 lg:px-8">
      <div className="space-y-2 border-b border-hairline pb-6">
        <h1 className="font-display text-3xl font-semibold tracking-tight text-ink editorial-balance">
          Trace a Confusing Topic
        </h1>
        <p className="max-w-2xl text-[15px] leading-relaxed text-graphite">
          Pick any subject category and paste a syllabus line, lecture slide, or rubric prompt. Margin maps the earlier foundations quietly required to understand it.
        </p>
      </div>

      {/* Multi-discipline sample prompts */}
      <div className="mt-6 space-y-2">
        <div className="text-xs font-medium text-stone-muted">
          Or load a sample note across subjects
        </div>
        <div className="flex flex-wrap gap-2">
          {TRACE_SAMPLES.map((sample) => (
            <button
              key={sample.label}
              type="button"
              onClick={() => applySample(sample)}
              disabled={loading}
              className="rounded-md border border-hairline bg-ivory px-3 py-1.5 text-xs font-medium text-graphite transition-colors hover:border-botanical hover:text-ink cursor-pointer disabled:opacity-50"
            >
              {sample.label}
            </button>
          ))}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-6 rounded-lg border border-hairline bg-ivory p-6 space-y-5"
      >
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <label className="space-y-1.5">
            <span className="text-xs font-medium text-graphite">Course category</span>
            <select
              value={subjectCategory}
              onChange={(e) => setSubjectCategory(e.target.value)}
              disabled={loading}
              className="w-full rounded-md border border-hairline bg-paper px-3 py-2.5 text-sm text-ink focus:border-botanical cursor-pointer"
            >
              {SUBJECT_GROUPS.map((grp) => (
                <optgroup key={grp.group} label={grp.group}>
                  {grp.categories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </optgroup>
              ))}
              <optgroup label="Other">
                <option value={CUSTOM_SUBJECT_VALUE}>Custom category…</option>
              </optgroup>
            </select>
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium text-graphite">Current course</span>
            <input
              type="text"
              value={currentCourse}
              onChange={(e) => setCurrentCourse(e.target.value)}
              disabled={loading}
              placeholder="e.g. World Geography"
              className="w-full rounded-md border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-stone-muted focus:border-botanical"
            />
          </label>

          <label className="space-y-1.5">
            <span className="text-xs font-medium text-graphite">
              Topic title (optional)
            </span>
            <input
              type="text"
              value={topicTitle}
              onChange={(e) => setTopicTitle(e.target.value)}
              disabled={loading}
              placeholder="e.g. Map Projections"
              className="w-full rounded-md border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-stone-muted focus:border-botanical"
            />
          </label>
        </div>

        {subjectCategory === CUSTOM_SUBJECT_VALUE && (
          <label className="block space-y-1.5 sm:max-w-sm">
            <span className="text-xs font-medium text-graphite">
              Custom category name
            </span>
            <input
              type="text"
              value={customCategory}
              onChange={(e) => setCustomCategory(e.target.value)}
              disabled={loading}
              placeholder="e.g. Maritime History"
              className="w-full rounded-md border border-hairline bg-paper px-3.5 py-2.5 text-sm text-ink placeholder:text-stone-muted focus:border-botanical"
            />
          </label>
        )}

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-graphite">
            Pasted syllabus, slide text, or assignment prompt
          </span>
          <textarea
            rows={7}
            value={sourceText}
            onChange={(e) => setSourceText(e.target.value)}
            disabled={loading}
            placeholder="Paste the exact paragraph, reading question, rubric requirement, or lecture slide where you lost the thread…"
            className="w-full rounded-md border border-hairline bg-paper px-3.5 py-3 text-sm leading-relaxed text-ink placeholder:text-stone-muted focus:border-botanical"
          />
        </label>

        {/* Cross-check summary */}
        <div className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-hairline bg-paper/70 px-4 py-3 text-xs text-graphite">
          <span className="tabular-nums">
            Checking against <strong className="text-ink">{courses.length}</strong> logged{" "}
            {courses.length === 1 ? "course" : "courses"}
            {weakCount > 0 && ` (${weakCount} marked rusty or forgot most)`}
          </span>
          <button
            type="button"
            onClick={onManageCourses}
            className="font-medium text-botanical underline-offset-2 hover:underline cursor-pointer"
          >
            Update courses
          </button>
        </div>

        {error && (
          <div
            role="alert"
            className="rounded-md border border-gap/40 bg-gap-soft px-4 py-3 text-sm text-gap"
          >
            {error}
          </div>
        )}

        {loading && (
          <div className="flex items-center gap-3 rounded-md border border-botanical/30 bg-botanical-soft px-4 py-3 text-sm text-botanical">
            <Loader2 className="h-4 w-4 animate-spin shrink-0" />
            <span>{PROGRESS_STEPS[progressIdx]}</span>
          </div>
        )}

        <div className="flex items-center justify-end pt-1">
          <button
            type="submit"
            disabled={loading}
            className="inline-flex items-center gap-2 rounded-md bg-botanical px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-botanical-hover disabled:opacity-60 cursor-pointer"
          >
            <span>{loading ? "Building Tree…" : "Trace Prerequisites"}</span>
            {!loading && <ArrowRight className="h-4 w-4" aria-hidden="true" />}
          </button>
        </div>
      </form>
    </main>
  );
}
