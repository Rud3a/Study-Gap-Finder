import { useMemo, useState } from "react";
import { Pencil, Plus, Trash2, X } from "lucide-react";
import type { CourseConfidence, PrerequisiteCourse } from "../types";
import {
  ALL_SUBJECT_CATEGORIES,
  CUSTOM_SUBJECT_VALUE,
  getSubjectGroupName,
  SUBJECT_GROUPS,
} from "../data/subjects";
import { generateId } from "../lib/storage";
import { CONFIDENCE_META } from "./StatusMarker";
import { StarRating } from "./StarRating";

interface CoursesViewProps {
  courses: PrerequisiteCourse[];
  onSaveCourse: (course: PrerequisiteCourse, silent?: boolean) => void;
  onDeleteCourse: (courseId: string) => void;
}

type ConfidenceFilter = "all" | CourseConfidence;

const EMPTY_FORM = {
  title: "",
  subject: "Mathematics",
  customSubject: "",
  term: "",
  confidence: "rusty" as CourseConfidence,
  rating: 3.5,
  notes: "",
};

export function CoursesView({
  courses,
  onSaveCourse,
  onDeleteCourse,
}: CoursesViewProps) {
  const [filter, setFilter] = useState<ConfidenceFilter>("all");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formOpen, setFormOpen] = useState(false);
  const [form, setForm] = useState(EMPTY_FORM);
  const [formError, setFormError] = useState<string | null>(null);

  const availableCategories = useMemo(() => {
    const customFromCourses = courses
      .map((c) => c.subject.trim())
      .filter(
        (sub) =>
          sub.length > 0 &&
          !ALL_SUBJECT_CATEGORIES.some((c) => c.toLowerCase() === sub.toLowerCase())
      );
    return Array.from(new Set(customFromCourses));
  }, [courses]);

  const categoryCounts = useMemo(() => {
    const map = new Map<string, number>();
    for (const c of courses) {
      map.set(c.subject, (map.get(c.subject) ?? 0) + 1);
    }
    return map;
  }, [courses]);

  const visibleCourses = useMemo(() => {
    return courses.filter((c) => {
      const matchConfidence = filter === "all" || c.confidence === filter;
      if (!matchConfidence) return false;
      if (categoryFilter === "all") return true;
      if (categoryFilter.startsWith("group:")) {
        const targetGroup = categoryFilter.slice("group:".length);
        return getSubjectGroupName(c.subject) === targetGroup;
      }
      return c.subject.toLowerCase() === categoryFilter.toLowerCase();
    });
  }, [courses, filter, categoryFilter]);

  const counts = {
    all: courses.length,
    forgot: courses.filter((c) => c.confidence === "forgot").length,
    rusty: courses.filter((c) => c.confidence === "rusty").length,
    solid: courses.filter((c) => c.confidence === "solid").length,
  };

  function openNewForm(prefillCategory?: string) {
    setEditingId(null);
    const isKnown =
      prefillCategory &&
      ALL_SUBJECT_CATEGORIES.some((c) => c === prefillCategory);
    setForm({
      ...EMPTY_FORM,
      subject: isKnown ? prefillCategory : prefillCategory ? CUSTOM_SUBJECT_VALUE : "Mathematics",
      customSubject: isKnown ? "" : prefillCategory ?? "",
    });
    setFormError(null);
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function openEditForm(course: PrerequisiteCourse) {
    const isKnown = ALL_SUBJECT_CATEGORIES.some(
      (c) => c.toLowerCase() === course.subject.toLowerCase()
    );
    const canonical =
      ALL_SUBJECT_CATEGORIES.find(
        (c) => c.toLowerCase() === course.subject.toLowerCase()
      ) ?? CUSTOM_SUBJECT_VALUE;

    setEditingId(course.id);
    setForm({
      title: course.title,
      subject: isKnown ? canonical : CUSTOM_SUBJECT_VALUE,
      customSubject: isKnown ? "" : course.subject,
      term: course.term,
      confidence: course.confidence,
      rating: typeof course.rating === "number" ? course.rating : 0,
      notes: course.notes || "",
    });
    setFormError(null);
    setFormOpen(true);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function closeForm() {
    setFormOpen(false);
    setEditingId(null);
    setFormError(null);
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (!form.title.trim()) {
      setFormError("Please enter a course title.");
      return;
    }
    const resolvedSubject =
      form.subject === CUSTOM_SUBJECT_VALUE
        ? form.customSubject.trim()
        : form.subject.trim();
    if (!resolvedSubject) {
      setFormError("Please pick a subject category or enter your custom subject name.");
      return;
    }

    onSaveCourse({
      id: editingId ?? generateId("course"),
      title: form.title.trim(),
      subject: resolvedSubject,
      term: form.term.trim() || "Earlier term",
      confidence: form.confidence,
      rating: form.rating > 0 ? form.rating : undefined,
      notes: form.notes.trim() || undefined,
    });
    closeForm();
  }

  return (
    <main className="mx-auto max-w-[1040px] px-6 py-10 lg:px-8 space-y-10">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
        <div className="max-w-xl space-y-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink editorial-balance">
            Prerequisite Courses
          </h1>
          <p className="text-[15px] leading-relaxed text-graphite">
            Log classes across any discipline—from math, sciences, and computing to geography, social studies, social science, English, history, arts, business, and health.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openNewForm()}
          className="inline-flex items-center gap-2 rounded-md bg-botanical px-4 py-2 text-sm font-medium text-ivory transition-colors hover:bg-botanical-hover whitespace-nowrap shrink-0 cursor-pointer"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          <span>Add Course</span>
        </button>
      </div>

      {formOpen && (
        <form
          onSubmit={handleSubmit}
          className="rounded-lg border border-hairline bg-ivory p-6 space-y-5"
        >
          <div className="flex items-center justify-between gap-3">
            <h2 className="font-display text-xl font-semibold text-ink">
              {editingId ? "Edit prerequisite course" : "Add a prerequisite course"}
            </h2>
            <button
              type="button"
              onClick={closeForm}
              aria-label="Close form"
              className="text-graphite hover:text-ink transition-colors cursor-pointer"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <label className="space-y-1.5">
              <span className="text-xs font-medium text-graphite">Course title</span>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((prev) => ({ ...prev, title: e.target.value }))}
                placeholder="e.g. World Geography"
                className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-stone-muted focus:border-botanical"
              />
            </label>

            <label className="space-y-1.5">
              <span className="text-xs font-medium text-graphite">Course category</span>
              <select
                value={form.subject}
                onChange={(e) => setForm((prev) => ({ ...prev, subject: e.target.value }))}
                className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink focus:border-botanical cursor-pointer"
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
              <span className="text-xs font-medium text-graphite">Term taken</span>
              <input
                type="text"
                value={form.term}
                onChange={(e) => setForm((prev) => ({ ...prev, term: e.target.value }))}
                placeholder="e.g. Fall 2025"
                className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-stone-muted focus:border-botanical"
              />
            </label>
          </div>

          {form.subject === CUSTOM_SUBJECT_VALUE && (
            <label className="block space-y-1.5 sm:max-w-sm">
              <span className="text-xs font-medium text-graphite">
                Custom subject category
              </span>
              <input
                type="text"
                value={form.customSubject}
                onChange={(e) =>
                  setForm((prev) => ({ ...prev, customSubject: e.target.value }))
                }
                placeholder="e.g. Aerospace Navigation"
                className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-stone-muted focus:border-botanical"
              />
            </label>
          )}

          <fieldset className="space-y-2">
            <legend className="text-xs font-medium text-graphite">
              How steady does this course feel right now?
            </legend>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
              {(["solid", "rusty", "forgot"] as CourseConfidence[]).map((level) => {
                const meta = CONFIDENCE_META[level];
                const selected = form.confidence === level;
                return (
                  <button
                    key={level}
                    type="button"
                    onClick={() => setForm((prev) => ({ ...prev, confidence: level }))}
                    className={`rounded-md border px-3.5 py-2.5 text-left transition-colors cursor-pointer ${
                      selected
                        ? level === "forgot"
                          ? "border-gap bg-gap-soft"
                          : level === "rusty"
                          ? "border-review bg-review-soft"
                          : "border-solid bg-solid-soft"
                        : "border-hairline bg-paper hover:border-hairline-strong"
                    }`}
                  >
                    <div className={`text-sm font-medium ${meta.textClass}`}>
                      {meta.label}
                    </div>
                    <div className="mt-0.5 text-xs text-graphite">
                      {meta.description}
                    </div>
                  </button>
                );
              })}
            </div>
          </fieldset>

          <div className="flex flex-wrap items-center justify-between gap-4 rounded-md border border-hairline bg-paper/70 px-4 py-3">
            <div className="space-y-0.5">
              <div className="text-xs font-medium text-ink">
                Rate this course (drag across stars)
              </div>
              <div className="text-[11px] text-stone-muted">
                Drag left or right for half-star precision out of 5.
              </div>
            </div>
            <StarRating
              value={form.rating}
              onChange={(nextRating) =>
                setForm((prev) => ({ ...prev, rating: nextRating }))
              }
              size="lg"
              label="Course rating"
              allowClear
            />
          </div>

          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-graphite">
              Optional notes on what felt rushed or fuzzy
            </span>
            <textarea
              rows={2}
              value={form.notes}
              onChange={(e) => setForm((prev) => ({ ...prev, notes: e.target.value }))}
              placeholder="e.g. Comfortable with essays, rusty on citation formats or source bias."
              className="w-full rounded-md border border-hairline bg-paper px-3 py-2 text-sm text-ink placeholder:text-stone-muted focus:border-botanical"
            />
          </label>

          {formError && (
            <p role="alert" className="text-xs font-medium text-gap">
              {formError}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-1">
            <button
              type="button"
              onClick={closeForm}
              className="rounded-md px-4 py-2 text-sm font-medium text-graphite hover:text-ink transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="rounded-md bg-botanical px-4 py-2 text-sm font-medium text-ivory transition-colors hover:bg-botanical-hover cursor-pointer"
            >
              {editingId ? "Save Changes" : "Save Course"}
            </button>
          </div>
        </form>
      )}

      {/* Filter bar: confidence segmented control + category selector */}
      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div
            role="group"
            aria-label="Filter courses by confidence"
            className="inline-flex items-center gap-1 rounded-md bg-linen p-1"
          >
            {(
              [
                { id: "all", label: "All", count: counts.all },
                { id: "forgot", label: "Forgot Most", count: counts.forgot },
                { id: "rusty", label: "Rusty", count: counts.rusty },
                { id: "solid", label: "Solid", count: counts.solid },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  filter === tab.id
                    ? "bg-ivory text-ink shadow-xs"
                    : "text-graphite hover:text-ink"
                }`}
              >
                {tab.label}
                <span className="ml-1.5 font-mono text-[11px] tabular-nums text-stone-muted">
                  {tab.count}
                </span>
              </button>
            ))}
          </div>

          <label className="inline-flex items-center gap-2 text-xs text-graphite">
            <span className="whitespace-nowrap">Category</span>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="rounded-md border border-hairline bg-ivory px-3 py-1.5 text-xs font-medium text-ink focus:border-botanical cursor-pointer"
            >
              <option value="all">All categories ({courses.length})</option>
              {SUBJECT_GROUPS.map((grp) => (
                <optgroup key={grp.group} label={grp.group}>
                  <option value={`group:${grp.group}`}>All {grp.group}</option>
                  {grp.categories.map((cat) => {
                    const count = categoryCounts.get(cat) ?? 0;
                    return (
                      <option key={cat} value={cat}>
                        {cat}
                        {count > 0 ? ` (${count})` : ""}
                      </option>
                    );
                  })}
                </optgroup>
              ))}
              {availableCategories.length > 0 && (
                <optgroup label="Custom">
                  {availableCategories.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat} ({categoryCounts.get(cat) ?? 0})
                    </option>
                  ))}
                </optgroup>
              )}
            </select>
          </label>
        </div>

        {/* Course list */}
        {visibleCourses.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline-strong bg-ivory/60 px-6 py-12 text-center">
            <p className="font-display text-lg font-semibold text-ink">
              {courses.length === 0
                ? "No prerequisite courses logged yet"
                : "No courses match these filters"}
            </p>
            <p className="mt-1.5 text-sm text-graphite">
              {courses.length === 0
                ? "Pick any subject category below or click Add Course to begin."
                : "Clear your category or confidence filter, or add a course in this subject."}
            </p>
            {categoryFilter !== "all" && (
              <button
                type="button"
                onClick={() => {
                  if (categoryFilter.startsWith("group:")) {
                    setCategoryFilter("all");
                  } else {
                    openNewForm(categoryFilter);
                  }
                }}
                className="mt-4 rounded-md border border-hairline bg-ivory px-3.5 py-1.5 text-xs font-medium text-botanical hover:border-botanical transition-colors cursor-pointer"
              >
                {categoryFilter.startsWith("group:")
                  ? "Show all categories"
                  : `Add a ${categoryFilter} course`}
              </button>
            )}
          </div>
        ) : (
          <div className="divide-y divide-hairline rounded-lg border border-hairline bg-ivory">
            {visibleCourses.map((course) => {
              const meta = CONFIDENCE_META[course.confidence];
              const broadGroup = getSubjectGroupName(course.subject);
              return (
                <div
                  key={course.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-start sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="font-display text-lg font-semibold text-ink">
                        {course.title}
                      </h3>
                      <span className={`text-xs font-medium ${meta.textClass}`}>
                        {meta.label}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-muted">
                      <span className="text-graphite">{course.subject}</span>
                      {broadGroup !== "Custom" && broadGroup !== course.subject && (
                        <>
                          <span aria-hidden="true">·</span>
                          <span>{broadGroup}</span>
                        </>
                      )}
                      <span aria-hidden="true">·</span>
                      <span>{course.term}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <StarRating
                        value={typeof course.rating === "number" ? course.rating : 0}
                        onChange={(nextRating) =>
                          onSaveCourse(
                            {
                              ...course,
                              rating: nextRating > 0 ? nextRating : undefined,
                            },
                            true
                          )
                        }
                        size="sm"
                        label={`Rate ${course.title}`}
                      />
                    </div>
                    {course.notes && (
                      <p className="pt-0.5 text-sm leading-relaxed text-graphite">
                        {course.notes}
                      </p>
                    )}
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => openEditForm(course)}
                      className="inline-flex items-center gap-1.5 rounded-md border border-hairline px-3 py-1.5 text-xs font-medium text-graphite transition-colors hover:border-hairline-strong hover:text-ink cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>Edit</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteCourse(course.id)}
                      aria-label={`Delete ${course.title}`}
                      className="inline-flex items-center rounded-md border border-hairline p-1.5 text-graphite transition-colors hover:border-gap/50 hover:text-gap cursor-pointer"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Complete Browse by Subject Category Index */}
      <section className="space-y-4 border-t border-hairline pt-8">
        <div className="space-y-1">
          <h2 className="font-display text-2xl font-semibold text-ink">
            Browse All Course Categories
          </h2>
          <p className="text-sm text-graphite">
            Select any subject to add a prerequisite course pre-tagged in that category.
          </p>
        </div>

        <div className="grid grid-cols-1 gap-x-8 gap-y-7 sm:grid-cols-2 lg:grid-cols-3">
          {SUBJECT_GROUPS.map((grp, idx) => (
            <div key={grp.group} className="space-y-2 border-t border-hairline pt-3">
              <h3 className="font-display text-base font-semibold text-ink">
                <span className="mr-1.5 font-mono text-xs tabular-nums text-stone-muted">
                  {String(idx + 1).padStart(2, "0")}.
                </span>
                {grp.group}
              </h3>
              <ul className="space-y-1">
                {grp.categories.map((cat) => {
                  const count = categoryCounts.get(cat) ?? 0;
                  return (
                    <li
                      key={cat}
                      className="flex items-center justify-between gap-2 text-sm"
                    >
                      <button
                        type="button"
                        onClick={() => openNewForm(cat)}
                        className="truncate text-left text-graphite transition-colors hover:text-botanical hover:underline underline-offset-2 cursor-pointer"
                      >
                        {cat}
                      </button>
                      {count > 0 && (
                        <span className="font-mono text-[11px] tabular-nums text-botanical shrink-0">
                          {count}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </main>
  );
}
