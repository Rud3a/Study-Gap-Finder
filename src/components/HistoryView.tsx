import { useRef, useState } from "react";
import { Download, RotateCcw, Trash2, Upload } from "lucide-react";
import type { AppState, PrerequisiteTree, ReviewLogEntry } from "../types";
import {
  formatShortDate,
  getTreeSummaryMetrics,
  validateImportedState,
} from "../lib/storage";
import { StatusMarker } from "./StatusMarker";

interface HistoryViewProps {
  state: AppState;
  trees: PrerequisiteTree[];
  history: ReviewLogEntry[];
  onOpenTree: (treeId: string) => void;
  onDeleteTree: (treeId: string) => void;
  onImportState: (next: AppState) => void;
  onResetDemo: () => void;
}

export function HistoryView({
  state,
  trees,
  history,
  onOpenTree,
  onDeleteTree,
  onImportState,
  onResetDemo,
}: HistoryViewProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [backupMessage, setBackupMessage] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);
  const [confirmReset, setConfirmReset] = useState(false);

  function handleExport() {
    const blob = new Blob([JSON.stringify(state, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `margin-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setBackupMessage({ type: "success", text: "Exported your local notebook backup." });
  }

  function handleImportFile(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === "string" ? reader.result : "";
      const validated = validateImportedState(content);
      if (!validated) {
        setBackupMessage({
          type: "error",
          text: "That file does not look like a valid Margin backup.",
        });
        return;
      }
      onImportState(validated);
      setBackupMessage({
        type: "success",
        text: "Restored your courses, saved maps, and refresher history.",
      });
    };
    reader.readAsText(file);
    e.target.value = "";
  }

  return (
    <main className="mx-auto max-w-[1040px] px-6 py-10 lg:px-8 space-y-12">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-hairline pb-6">
        <div className="max-w-xl space-y-2">
          <h1 className="font-display text-3xl font-semibold tracking-tight text-ink editorial-balance">
            Saved Maps & History
          </h1>
          <p className="text-[15px] leading-relaxed text-graphite">
            Everything stays saved locally in this browser with no account required. Export a backup anytime to move your trees to another laptop.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleExport}
            className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-ivory px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-hairline-strong cursor-pointer whitespace-nowrap"
          >
            <Download className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Export JSON</span>
          </button>

          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-md border border-hairline bg-ivory px-3 py-2 text-xs font-medium text-ink transition-colors hover:border-hairline-strong cursor-pointer whitespace-nowrap"
          >
            <Upload className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Import JSON</span>
          </button>
          <input
            ref={fileInputRef}
            type="file"
            accept="application/json,.json"
            onChange={handleImportFile}
            className="hidden"
          />

          {!confirmReset ? (
            <button
              type="button"
              onClick={() => setConfirmReset(true)}
              className="inline-flex items-center gap-1.5 rounded-md px-3 py-2 text-xs font-medium text-graphite transition-colors hover:text-ink cursor-pointer whitespace-nowrap"
            >
              <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Reset Starter Data</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-md border border-gap/40 bg-gap-soft px-3 py-1.5 text-xs">
              <span className="text-gap font-medium">Restore sample data?</span>
              <button
                type="button"
                onClick={() => {
                  onResetDemo();
                  setConfirmReset(false);
                  setBackupMessage({ type: "success", text: "Starter examples restored." });
                }}
                className="font-semibold text-gap underline cursor-pointer"
              >
                Confirm
              </button>
              <button
                type="button"
                onClick={() => setConfirmReset(false)}
                className="text-graphite hover:text-ink cursor-pointer"
              >
                Cancel
              </button>
            </div>
          )}
        </div>
      </div>

      {backupMessage && (
        <div
          role={backupMessage.type === "error" ? "alert" : "status"}
          className={`rounded-md border px-4 py-2.5 text-sm ${
            backupMessage.type === "error"
              ? "border-gap/40 bg-gap-soft text-gap"
              : "border-botanical/30 bg-botanical-soft text-botanical"
          }`}
        >
          {backupMessage.text}
        </div>
      )}

      {/* Saved prerequisite maps */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-ink">
          01. Saved Prerequisite Maps
        </h2>

        {trees.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline-strong bg-ivory/60 px-6 py-10 text-center text-sm text-graphite">
            No saved maps yet. Start a new trace from the top bar.
          </div>
        ) : (
          <div className="divide-y divide-hairline rounded-lg border border-hairline bg-ivory">
            {trees.map((tree) => {
              const metrics = getTreeSummaryMetrics(tree);
              const isActive = tree.id === state.activeTreeId;
              return (
                <div
                  key={tree.id}
                  className="flex flex-col gap-3 px-5 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0 space-y-1">
                    <div className="flex flex-wrap items-baseline gap-2">
                      <h3 className="font-display text-lg font-semibold text-ink">
                        {tree.topicTitle}
                      </h3>
                      {isActive && (
                        <span className="text-xs font-medium text-botanical">
                          Open in Map
                        </span>
                      )}
                    </div>
                    <div className="flex flex-wrap items-center gap-2 text-xs text-stone-muted tabular-nums">
                      {tree.subjectCategory && (
                        <>
                          <span className="text-graphite">{tree.subjectCategory}</span>
                          <span aria-hidden="true">·</span>
                        </>
                      )}
                      <span>{tree.currentCourse}</span>
                      <span aria-hidden="true">·</span>
                      <span>{formatShortDate(tree.updatedAt)}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-gap">{metrics.needsFocus} focus</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-review">{metrics.review} review</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-solid">{metrics.solid} solid</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    <button
                      type="button"
                      onClick={() => onOpenTree(tree.id)}
                      className="rounded-md bg-botanical px-3.5 py-1.5 text-xs font-medium text-ivory transition-colors hover:bg-botanical-hover cursor-pointer whitespace-nowrap"
                    >
                      Open Map
                    </button>
                    <button
                      type="button"
                      onClick={() => onDeleteTree(tree.id)}
                      aria-label={`Delete ${tree.topicTitle}`}
                      className="rounded-md border border-hairline p-1.5 text-graphite transition-colors hover:border-gap/50 hover:text-gap cursor-pointer"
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

      {/* Refresher activity log */}
      <section className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-ink">
          02. Refresher & Progress Log
        </h2>

        {history.length === 0 ? (
          <div className="rounded-lg border border-dashed border-hairline-strong bg-ivory/60 px-6 py-10 text-center text-sm text-graphite">
            Complete a 3-minute refresher or update a concept's status to see your recovery log here.
          </div>
        ) : (
          <div className="divide-y divide-hairline rounded-lg border border-hairline bg-ivory">
            {history.map((entry) => (
              <div
                key={entry.id}
                className="flex flex-col gap-2 px-5 py-3.5 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0 space-y-0.5">
                  <div className="text-sm font-medium text-ink">
                    {entry.nodeTitle}
                  </div>
                  <div className="flex flex-wrap items-center gap-2 text-xs text-stone-muted tabular-nums">
                    <span>{entry.treeTitle}</span>
                    <span aria-hidden="true">·</span>
                    <span>{formatShortDate(entry.timestamp)}</span>
                    {entry.score && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-botanical">
                          Check {entry.score.correct}/{entry.score.total}
                        </span>
                      </>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0 text-xs text-stone-muted">
                  <StatusMarker status={entry.previousStatus} />
                  <span aria-hidden="true">→</span>
                  <StatusMarker status={entry.nextStatus} />
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
