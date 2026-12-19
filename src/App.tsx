import { useEffect, useMemo, useState } from "react";
import { ArrowRight } from "lucide-react";
import type {
  ActiveView,
  AppState,
  AttentionStatus,
  PrerequisiteCourse,
  PrerequisiteTree,
  RefresherPacket,
} from "./types";
import { INITIAL_APP_STATE } from "./data/seed";
import {
  generateId,
  getPriorityNode,
  getTreeSummaryMetrics,
  loadAppState,
  saveAppState,
} from "./lib/storage";
import { TopBar } from "./components/TopBar";
import { PrerequisiteTreeStage } from "./components/PrerequisiteTreeStage";
import { MarginNotebook } from "./components/MarginNotebook";
import { CoursesView } from "./components/CoursesView";
import { TraceTopicView } from "./components/TraceTopicView";
import { HistoryView } from "./components/HistoryView";

export default function App() {
  const [state, setState] = useState<AppState>(() => loadAppState());
  const [activeView, setActiveView] = useState<ActiveView>("map");
  const [selectedNodeId, setSelectedNodeId] = useState<string>(() => {
    const initial = loadAppState();
    const activeTree = initial.trees.find((t) => t.id === initial.activeTreeId) ?? initial.trees[0];
    return activeTree ? getPriorityNode(activeTree)?.id ?? activeTree.nodes[0]?.id ?? "" : "";
  });
  const [focusPathActive, setFocusPathActive] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    saveAppState(state);
  }, [state]);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 2800);
    return () => window.clearTimeout(timer);
  }, [toast]);

  const activeTree = useMemo(
    () => state.trees.find((t) => t.id === state.activeTreeId) ?? state.trees[0],
    [state.trees, state.activeTreeId]
  );

  const selectedNode = useMemo(() => {
    if (!activeTree) return undefined;
    return (
      activeTree.nodes.find((n) => n.id === selectedNodeId) ??
      getPriorityNode(activeTree) ??
      activeTree.nodes[0]
    );
  }, [activeTree, selectedNodeId]);

  const activeMetrics = useMemo(
    () => (activeTree ? getTreeSummaryMetrics(activeTree) : null),
    [activeTree]
  );

  function showToast(message: string) {
    setToast(message);
  }

  function handleSaveCourse(course: PrerequisiteCourse, silent = false) {
    setState((prev) => {
      const exists = prev.courses.some((c) => c.id === course.id);
      return {
        ...prev,
        courses: exists
          ? prev.courses.map((c) => (c.id === course.id ? course : c))
          : [course, ...prev.courses],
      };
    });
    if (!silent) {
      showToast(`Saved ${course.title}`);
    }
  }

  function handleDeleteCourse(courseId: string) {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== courseId),
    }));
    showToast("Removed prerequisite course");
  }

  function handleTreeCreated(tree: PrerequisiteTree) {
    setState((prev) => ({
      ...prev,
      trees: [tree, ...prev.trees],
      activeTreeId: tree.id,
    }));
    const priority = getPriorityNode(tree) ?? tree.nodes[0];
    setSelectedNodeId(priority?.id ?? "");
    setFocusPathActive(false);
    setActiveView("map");
    showToast(`Mapped ${tree.nodes.length} prerequisite concepts`);
  }

  function handleOpenTree(treeId: string) {
    const target = state.trees.find((t) => t.id === treeId);
    if (!target) return;
    setState((prev) => ({ ...prev, activeTreeId: treeId }));
    setSelectedNodeId(getPriorityNode(target)?.id ?? target.nodes[0]?.id ?? "");
    setFocusPathActive(false);
    setActiveView("map");
  }

  function handleDeleteTree(treeId: string) {
    setState((prev) => {
      const nextTrees = prev.trees.filter((t) => t.id !== treeId);
      const nextActive =
        prev.activeTreeId === treeId ? nextTrees[0]?.id ?? "" : prev.activeTreeId;
      return {
        ...prev,
        trees: nextTrees,
        activeTreeId: nextActive,
      };
    });
    showToast("Deleted saved map");
  }

  function handleCacheRefresher(
    treeId: string,
    nodeId: string,
    refresher: RefresherPacket
  ) {
    setState((prev) => ({
      ...prev,
      trees: prev.trees.map((tree) =>
        tree.id === treeId
          ? {
              ...tree,
              updatedAt: new Date().toISOString(),
              nodes: tree.nodes.map((node) =>
                node.id === nodeId ? { ...node, refresher } : node
              ),
            }
          : tree
      ),
    }));
    showToast("Saved 3-minute refresher to this browser");
  }

  function handleUpdateNodeStatus(
    treeId: string,
    nodeId: string,
    nextStatus: AttentionStatus,
    score?: { correct: number; total: number }
  ) {
    let loggedLabel = "";
    setState((prev) => {
      const targetTree = prev.trees.find((t) => t.id === treeId);
      const targetNode = targetTree?.nodes.find((n) => n.id === nodeId);
      if (!targetTree || !targetNode) return prev;

      const previousStatus = targetNode.status;
      loggedLabel = targetNode.title;
      const now = new Date().toISOString();

      const updatedTrees = prev.trees.map((tree) =>
        tree.id === treeId
          ? {
              ...tree,
              updatedAt: now,
              nodes: tree.nodes.map((node) =>
                node.id === nodeId ? { ...node, status: nextStatus } : node
              ),
            }
          : tree
      );

      const newEntry = {
        id: generateId("log"),
        timestamp: now,
        treeId,
        treeTitle: targetTree.topicTitle,
        nodeId,
        nodeTitle: targetNode.title,
        previousStatus,
        nextStatus,
        score,
      };

      return {
        ...prev,
        trees: updatedTrees,
        history: [newEntry, ...prev.history].slice(0, 60),
      };
    });

    if (loggedLabel) {
      const friendly =
        nextStatus === "solid"
          ? "Solid"
          : nextStatus === "review"
          ? "Review"
          : "Needs Focus";
      showToast(`Marked "${loggedLabel}" as ${friendly}`);
    }
  }

  function handleImportState(next: AppState) {
    setState(next);
    const active = next.trees.find((t) => t.id === next.activeTreeId) ?? next.trees[0];
    setSelectedNodeId(active ? getPriorityNode(active)?.id ?? active.nodes[0]?.id ?? "" : "");
    showToast("Imported backup");
  }

  function handleResetDemo() {
    setState(INITIAL_APP_STATE);
    const first = INITIAL_APP_STATE.trees[0];
    setSelectedNodeId(getPriorityNode(first)?.id ?? first.nodes[0]?.id ?? "");
    setFocusPathActive(false);
    setActiveView("map");
  }

  return (
    <div className="flex min-h-screen flex-col bg-paper text-ink">
      <TopBar
        activeView={activeView}
        onNavigate={setActiveView}
        onNewTrace={() => setActiveView("trace")}
      />

      {activeView === "map" && (
        activeTree && selectedNode ? (
          <div className="flex flex-1 flex-col">
            {/* Editorial study-map heading strip */}
            <div className="border-b border-hairline bg-paper">
              <div className="mx-auto flex max-w-[1440px] flex-wrap items-end justify-between gap-4 px-6 py-5 lg:px-8">
                <div className="max-w-3xl space-y-1">
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-muted">
                    {activeTree.subjectCategory && (
                      <>
                        <span className="text-graphite">{activeTree.subjectCategory}</span>
                        <span aria-hidden="true">·</span>
                      </>
                    )}
                    <span>{activeTree.currentCourse}</span>
                    <span aria-hidden="true">·</span>
                    <span>Prerequisite Attention Map</span>
                    {state.trees.length > 1 && (
                      <>
                        <span aria-hidden="true">·</span>
                        <label className="inline-flex items-center gap-1.5">
                          <span className="sr-only">Switch saved map</span>
                          <select
                            value={activeTree.id}
                            onChange={(e) => handleOpenTree(e.target.value)}
                            className="rounded border border-hairline bg-ivory px-2 py-0.5 text-xs font-medium text-ink cursor-pointer"
                          >
                            {state.trees.map((t) => (
                              <option key={t.id} value={t.id}>
                                {t.topicTitle}
                              </option>
                            ))}
                          </select>
                        </label>
                      </>
                    )}
                  </div>
                  <h1 className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-[28px] editorial-balance">
                    {activeTree.topicTitle}
                  </h1>
                  <p className="text-sm leading-relaxed text-graphite">
                    {activeTree.topicSummary}
                  </p>
                </div>

                {activeMetrics && activeMetrics.needsFocus > 0 && (
                  <button
                    type="button"
                    onClick={() => {
                      const topGap = getPriorityNode(activeTree);
                      if (topGap) {
                        setSelectedNodeId(topGap.id);
                        setFocusPathActive(true);
                      }
                    }}
                    className="inline-flex items-center gap-1.5 rounded-md border border-gap/40 bg-gap-soft px-3.5 py-2 text-xs font-medium text-gap transition-colors hover:border-gap cursor-pointer whitespace-nowrap shrink-0"
                  >
                    <span>Jump to top gap</span>
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                )}
              </div>
            </div>

            {/* Two-Zone Sandbox Split: 65% Tree Stage / 35% Margin Notebook */}
            <div className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col lg:flex-row">
              <PrerequisiteTreeStage
                tree={activeTree}
                selectedNodeId={selectedNode.id}
                onSelectNode={setSelectedNodeId}
                focusPathActive={focusPathActive}
                onToggleFocusPath={() => setFocusPathActive((prev) => !prev)}
              />
              <MarginNotebook
                tree={activeTree}
                node={selectedNode}
                courses={state.courses}
                onSelectNode={setSelectedNodeId}
                onCacheRefresher={handleCacheRefresher}
                onUpdateNodeStatus={handleUpdateNodeStatus}
              />
            </div>
          </div>
        ) : (
          <main className="mx-auto flex max-w-lg flex-1 flex-col items-center justify-center px-6 py-20 text-center">
            <h1 className="font-display text-2xl font-semibold text-ink">
              Start your first prerequisite map
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-graphite">
              Paste a confusing lecture slide, syllabus topic, or homework prompt to see which earlier foundations quietly need your attention.
            </p>
            <button
              type="button"
              onClick={() => setActiveView("trace")}
              className="mt-6 rounded-md bg-botanical px-5 py-2.5 text-sm font-medium text-ivory transition-colors hover:bg-botanical-hover cursor-pointer"
            >
              Trace a Topic
            </button>
          </main>
        )
      )}

      {activeView === "courses" && (
        <CoursesView
          courses={state.courses}
          onSaveCourse={handleSaveCourse}
          onDeleteCourse={handleDeleteCourse}
        />
      )}

      {activeView === "trace" && (
        <TraceTopicView
          courses={state.courses}
          onTreeCreated={handleTreeCreated}
          onManageCourses={() => setActiveView("courses")}
        />
      )}

      {activeView === "history" && (
        <HistoryView
          state={state}
          trees={state.trees}
          history={state.history}
          onOpenTree={handleOpenTree}
          onDeleteTree={handleDeleteTree}
          onImportState={handleImportState}
          onResetDemo={handleResetDemo}
        />
      )}

      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 left-1/2 z-50 -translate-x-1/2 rounded-md border border-hairline-strong bg-ink px-4 py-2 text-xs font-medium text-ivory shadow-md"
        >
          {toast}
        </div>
      )}
    </div>
  );
}
