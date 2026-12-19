import { useMemo, useRef, useState } from "react";
import { Focus, Maximize2, Minus, Plus } from "lucide-react";
import type {
  AttentionStatus,
  ConceptNode,
  NodeTier,
  PrerequisiteTree,
} from "../types";
import { getAncestorIds, getTreeSummaryMetrics } from "../lib/storage";
import { STATUS_META, StatusMarker, TIER_META } from "./StatusMarker";

type StatusFilter = "all" | AttentionStatus;

interface PrerequisiteTreeStageProps {
  tree: PrerequisiteTree;
  selectedNodeId: string;
  onSelectNode: (nodeId: string) => void;
  focusPathActive: boolean;
  onToggleFocusPath: () => void;
}

const TIER_ORDER: NodeTier[] = ["foundation", "bridge", "current", "target"];
const NODE_W = 212;
const NODE_H = 104;
const H_GAP = 36;
const V_GAP = 72;
const LABEL_GUTTER = 152;
const PAD_RIGHT = 48;
const PAD_Y = 44;

interface PositionedNode {
  node: ConceptNode;
  x: number;
  y: number;
  cx: number;
  cy: number;
}

export function PrerequisiteTreeStage({
  tree,
  selectedNodeId,
  onSelectNode,
  focusPathActive,
  onToggleFocusPath,
}: PrerequisiteTreeStageProps) {
  const [filter, setFilter] = useState<StatusFilter>("all");
  const [hoveredNodeId, setHoveredNodeId] = useState<string | null>(null);
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const dragState = useRef<{
    active: boolean;
    startX: number;
    startY: number;
    originX: number;
    originY: number;
  }>({ active: false, startX: 0, startY: 0, originX: 0, originY: 0 });

  const metrics = useMemo(() => getTreeSummaryMetrics(tree), [tree]);

  const layout = useMemo(() => {
    const groups = new Map<NodeTier, ConceptNode[]>();
    for (const tier of TIER_ORDER) groups.set(tier, []);
    for (const node of tree.nodes) {
      groups.get(node.tier)?.push(node);
    }

    let maxCols = 1;
    for (const tier of TIER_ORDER) {
      maxCols = Math.max(maxCols, groups.get(tier)?.length ?? 0);
    }

    const innerWidth = maxCols * NODE_W + Math.max(0, maxCols - 1) * H_GAP;
    const totalWidth = LABEL_GUTTER + innerWidth + PAD_RIGHT;
    const totalHeight =
      PAD_Y * 2 + TIER_ORDER.length * NODE_H + (TIER_ORDER.length - 1) * V_GAP;

    const positioned: PositionedNode[] = [];
    const byId = new Map<string, PositionedNode>();
    const tierRows: Array<{ tier: NodeTier; y: number }> = [];

    TIER_ORDER.forEach((tier, rowIdx) => {
      const rowNodes = groups.get(tier) ?? [];
      const rowY = PAD_Y + rowIdx * (NODE_H + V_GAP);
      tierRows.push({ tier, y: rowY });

      const rowWidth =
        rowNodes.length * NODE_W + Math.max(0, rowNodes.length - 1) * H_GAP;
      const startX = LABEL_GUTTER + (innerWidth - rowWidth) / 2;

      rowNodes.forEach((node, colIdx) => {
        const x = startX + colIdx * (NODE_W + H_GAP);
        const item: PositionedNode = {
          node,
          x,
          y: rowY,
          cx: x + NODE_W / 2,
          cy: rowY + NODE_H / 2,
        };
        positioned.push(item);
        byId.set(node.id, item);
      });
    });

    return { positioned, byId, tierRows, totalWidth, totalHeight };
  }, [tree]);

  const activeAnchorId = hoveredNodeId || (focusPathActive ? selectedNodeId : null);
  const highlightedIds = useMemo(() => {
    if (!activeAnchorId) return null;
    return getAncestorIds(activeAnchorId, tree.edges);
  }, [activeAnchorId, tree.edges]);

  function handlePointerDown(e: React.PointerEvent<HTMLDivElement>) {
    const target = e.target as HTMLElement;
    if (target.closest("[data-node-card='true']")) return;
    dragState.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      originX: pan.x,
      originY: pan.y,
    };
    e.currentTarget.setPointerCapture(e.pointerId);
  }

  function handlePointerMove(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragState.current.active) return;
    setPan({
      x: dragState.current.originX + (e.clientX - dragState.current.startX),
      y: dragState.current.originY + (e.clientY - dragState.current.startY),
    });
  }

  function handlePointerUp(e: React.PointerEvent<HTMLDivElement>) {
    if (!dragState.current.active) return;
    dragState.current.active = false;
    e.currentTarget.releasePointerCapture(e.pointerId);
  }

  function handleZoomStep(delta: number) {
    setZoom((prev) => Math.max(0.6, Math.min(1.45, Number((prev + delta).toFixed(2)))));
  }

  function handleResetView() {
    setZoom(1);
    setPan({ x: 0, y: 0 });
  }

  const filterButtons: Array<{ id: StatusFilter; label: string; count: number }> = [
    { id: "all", label: "All", count: metrics.total },
    { id: "needs_focus", label: "Needs Focus", count: metrics.needsFocus },
    { id: "review", label: "Review", count: metrics.review },
    { id: "solid", label: "Solid", count: metrics.solid },
  ];

  return (
    <section
      aria-label="Interactive prerequisite tree"
      className="flex min-w-0 flex-1 flex-col border-b border-hairline lg:border-b-0 lg:border-r"
    >
      {/* Toolbar inside stage workspace */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-hairline bg-ivory px-5 py-3">
        <div
          role="group"
          aria-label="Filter concepts by attention status"
          className="inline-flex items-center gap-1 rounded-md bg-linen p-1"
        >
          {filterButtons.map((btn) => {
            const active = filter === btn.id;
            return (
              <button
                key={btn.id}
                type="button"
                onClick={() => setFilter(btn.id)}
                className={`rounded px-2.5 py-1 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? "bg-ivory text-ink shadow-xs"
                    : "text-graphite hover:text-ink"
                }`}
              >
                {btn.label}
                <span className="ml-1.5 font-mono text-[11px] tabular-nums text-stone-muted">
                  {btn.count}
                </span>
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleFocusPath}
            aria-pressed={focusPathActive}
            className={`inline-flex items-center gap-1.5 rounded-md border px-3 py-1.5 text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
              focusPathActive
                ? "border-botanical bg-botanical-soft text-botanical"
                : "border-hairline bg-ivory text-graphite hover:border-hairline-strong hover:text-ink"
            }`}
          >
            <Focus className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Focus Path</span>
          </button>

          <div className="hidden sm:inline-flex items-center rounded-md border border-hairline bg-ivory">
            <button
              type="button"
              onClick={() => handleZoomStep(-0.15)}
              aria-label="Zoom out"
              className="px-2 py-1.5 text-graphite hover:text-ink transition-colors cursor-pointer"
            >
              <Minus className="h-3.5 w-3.5" />
            </button>
            <span className="min-w-[44px] text-center font-mono text-[11px] tabular-nums text-ink">
              {Math.round(zoom * 100)}%
            </span>
            <button
              type="button"
              onClick={() => handleZoomStep(0.15)}
              aria-label="Zoom in"
              className="px-2 py-1.5 text-graphite hover:text-ink transition-colors cursor-pointer"
            >
              <Plus className="h-3.5 w-3.5" />
            </button>
            <button
              type="button"
              onClick={handleResetView}
              aria-label="Fit tree to view"
              title="Reset view"
              className="border-l border-hairline px-2 py-1.5 text-graphite hover:text-ink transition-colors cursor-pointer"
            >
              <Maximize2 className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </div>

      {/* Interactive dot-grid SVG stage */}
      <div
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        className="notebook-grid relative flex-1 overflow-auto min-h-[460px] lg:min-h-[600px] cursor-grab active:cursor-grabbing select-none"
      >
        <div
          className="flex min-h-full w-full items-start justify-center p-4 lg:p-6 transition-transform duration-150 ease-out origin-top"
          style={{
            transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
          }}
        >
          <svg
            viewBox={`0 0 ${layout.totalWidth} ${layout.totalHeight}`}
            width={layout.totalWidth}
            height={layout.totalHeight}
            className="max-w-none overflow-visible"
            role="img"
            aria-label={`Prerequisite dependency tree for ${tree.topicTitle}`}
          >
            <defs>
              <marker
                id="arrow-default"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6"
                markerHeight="6"
                orient="auto"
              >
                <path d="M 1 1 L 8 5 L 1 9 z" fill="#C4BBAE" />
              </marker>
              <marker
                id="arrow-active"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto"
              >
                <path d="M 1 1 L 8 5 L 1 9 z" fill="#235347" />
              </marker>
              <marker
                id="arrow-gap"
                viewBox="0 0 10 10"
                refX="8"
                refY="5"
                markerWidth="6.5"
                markerHeight="6.5"
                orient="auto"
              >
                <path d="M 1 1 L 8 5 L 1 9 z" fill="#A63A32" />
              </marker>
            </defs>

            {/* Tier editorial guide lines & labels */}
            {layout.tierRows.map(({ tier, y }) => {
              const meta = TIER_META[tier];
              return (
                <g key={tier}>
                  <line
                    x1={16}
                    y1={y + NODE_H / 2}
                    x2={layout.totalWidth - 16}
                    y2={y + NODE_H / 2}
                    stroke="#E5DFD3"
                    strokeWidth="1"
                    strokeDasharray="3 6"
                  />
                  <text
                    x={18}
                    y={y + NODE_H / 2 - 8}
                    className="fill-stone-muted font-mono text-[11px]"
                  >
                    {meta.number}.
                  </text>
                  <text
                    x={18}
                    y={y + NODE_H / 2 + 10}
                    className="fill-graphite text-[12px] font-medium"
                  >
                    {meta.label}
                  </text>
                </g>
              );
            })}

            {/* Dependency Bezier edges */}
            {tree.edges.map((edge) => {
              const from = layout.byId.get(edge.fromId);
              const to = layout.byId.get(edge.toId);
              if (!from || !to) return null;

              const x1 = from.cx;
              const y1 = from.y + NODE_H;
              const x2 = to.cx;
              const y2 = to.y - 3;
              const midY = y1 + (y2 - y1) * 0.5;
              const d = `M ${x1} ${y1} C ${x1} ${midY}, ${x2} ${midY}, ${x2} ${y2}`;

              const inPath =
                highlightedIds !== null &&
                highlightedIds.has(edge.fromId) &&
                highlightedIds.has(edge.toId);
              const isGapEdge =
                inPath &&
                (from.node.status === "needs_focus" || to.node.status === "needs_focus");
              const matchesFilter =
                filter === "all" ||
                from.node.status === filter ||
                to.node.status === filter;

              let stroke = "#C4BBAE";
              let markerEnd = "url(#arrow-default)";
              let strokeWidth = 1.4;
              let opacity = matchesFilter ? 0.85 : 0.16;

              if (highlightedIds !== null) {
                if (inPath) {
                  stroke = isGapEdge ? "#A63A32" : "#235347";
                  markerEnd = isGapEdge ? "url(#arrow-gap)" : "url(#arrow-active)";
                  strokeWidth = 2.2;
                  opacity = 1;
                } else {
                  opacity = 0.16;
                }
              }

              return (
                <path
                  key={`${edge.fromId}->${edge.toId}`}
                  d={d}
                  fill="none"
                  stroke={stroke}
                  strokeWidth={strokeWidth}
                  markerEnd={markerEnd}
                  style={{ opacity, transition: "opacity 160ms ease, stroke 160ms ease" }}
                />
              );
            })}

            {/* Concept nodes */}
            {layout.positioned.map(({ node, x, y }) => {
              const isSelected = node.id === selectedNodeId;
              const statusMeta = STATUS_META[node.status];
              const matchesFilter = filter === "all" || node.status === filter;
              const inHighlight = highlightedIds === null || highlightedIds.has(node.id);
              const dimmed = !matchesFilter || !inHighlight;

              return (
                <foreignObject
                  key={node.id}
                  x={x}
                  y={y}
                  width={NODE_W}
                  height={NODE_H}
                  style={{
                    opacity: dimmed ? 0.28 : 1,
                    transition: "opacity 160ms ease",
                  }}
                >
                  <div
                    data-node-card="true"
                    className="h-full w-full p-0.5"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectNode(node.id)}
                      onMouseEnter={() => setHoveredNodeId(node.id)}
                      onMouseLeave={() => setHoveredNodeId(null)}
                      onFocus={() => setHoveredNodeId(node.id)}
                      onBlur={() => setHoveredNodeId(null)}
                      className={`flex h-full w-full flex-col justify-between rounded-lg border bg-ivory px-3.5 py-2.5 text-left transition-all duration-150 cursor-pointer ${
                        isSelected
                          ? "border-botanical ring-2 ring-botanical/20 shadow-sm"
                          : node.status === "needs_focus"
                          ? "border-gap/60 hover:border-gap"
                          : node.status === "review"
                          ? "border-review/50 hover:border-review"
                          : "border-hairline hover:border-hairline-strong"
                      }`}
                      style={{
                        backgroundColor: isSelected
                          ? "#FDFCFA"
                          : node.status === "needs_focus"
                          ? "#FCF8F7"
                          : node.status === "review"
                          ? "#FCF9F3"
                          : "#FDFCFA",
                      }}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <StatusMarker status={node.status} />
                        <span className="font-mono text-[11px] tabular-nums text-stone-muted shrink-0">
                          {node.estimatedMinutes}m
                        </span>
                      </div>

                      <div className="font-display text-[14px] font-semibold leading-snug text-ink line-clamp-2">
                        {node.title}
                      </div>

                      <div className="flex items-center justify-between gap-2 text-[11px] text-graphite truncate">
                        <span className="truncate">
                          {node.linkedCourseTitle || TIER_META[node.tier].label}
                        </span>
                        {node.refresher && (
                          <span
                            className={`font-mono text-[10px] shrink-0 ${statusMeta.textClass}`}
                          >
                            Saved
                          </span>
                        )}
                      </div>
                    </button>
                  </div>
                </foreignObject>
              );
            })}
          </svg>
        </div>
      </div>

      {/* Quiet stage summary strip */}
      <footer className="flex flex-wrap items-center justify-between gap-3 border-t border-hairline bg-ivory px-5 py-2.5 text-xs text-graphite">
        <div className="flex flex-wrap items-center gap-2 tabular-nums">
          <span className="font-medium text-gap">{metrics.needsFocus} need focus</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-review">{metrics.review} to review</span>
          <span aria-hidden="true">·</span>
          <span className="font-medium text-solid">{metrics.solid} solid</span>
          {metrics.catchUpMinutes > 0 && (
            <>
              <span aria-hidden="true">·</span>
              <span className="font-mono">~{metrics.catchUpMinutes} min catch-up</span>
            </>
          )}
        </div>
        <span className="text-[11px] text-stone-muted">
          Hover a node to trace its roots · Drag empty space to pan
        </span>
      </footer>
    </section>
  );
}
