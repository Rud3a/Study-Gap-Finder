import type {
  AppState,
  AttentionStatus,
  ConceptNode,
  DependencyEdge,
  PrerequisiteTree,
} from "../types";
import { INITIAL_APP_STATE } from "../data/seed";

const STORAGE_KEY = "margin_prerequisite_detective_v1";

export function loadAppState(): AppState {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return INITIAL_APP_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<AppState>;
    if (
      !parsed ||
      !Array.isArray(parsed.courses) ||
      !Array.isArray(parsed.trees) ||
      !Array.isArray(parsed.history)
    ) {
      return INITIAL_APP_STATE;
    }
    const activeExists = parsed.trees.some((t) => t.id === parsed.activeTreeId);
    return {
      version: 1,
      courses: parsed.courses,
      trees: parsed.trees,
      activeTreeId: activeExists
        ? (parsed.activeTreeId as string)
        : parsed.trees[0]?.id ?? "",
      history: parsed.history,
    };
  } catch {
    return INITIAL_APP_STATE;
  }
}

export function saveAppState(state: AppState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota failures silently
  }
}

export function validateImportedState(rawText: string): AppState | null {
  try {
    const parsed = JSON.parse(rawText) as Partial<AppState>;
    if (
      !parsed ||
      typeof parsed !== "object" ||
      !Array.isArray(parsed.courses) ||
      !Array.isArray(parsed.trees) ||
      !Array.isArray(parsed.history)
    ) {
      return null;
    }
    const activeTreeId =
      typeof parsed.activeTreeId === "string" &&
      parsed.trees.some((t) => t.id === parsed.activeTreeId)
        ? parsed.activeTreeId
        : parsed.trees[0]?.id ?? "";
    return {
      version: 1,
      courses: parsed.courses,
      trees: parsed.trees,
      activeTreeId,
      history: parsed.history,
    };
  } catch {
    return null;
  }
}

export function getAncestorIds(nodeId: string, edges: DependencyEdge[]): Set<string> {
  const parents = new Map<string, string[]>();
  for (const edge of edges) {
    const list = parents.get(edge.toId) ?? [];
    list.push(edge.fromId);
    parents.set(edge.toId, list);
  }
  const visited = new Set<string>([nodeId]);
  const queue: string[] = [nodeId];
  while (queue.length > 0) {
    const current = queue.shift() as string;
    for (const parent of parents.get(current) ?? []) {
      if (!visited.has(parent)) {
        visited.add(parent);
        queue.push(parent);
      }
    }
  }
  return visited;
}

export function getUpstreamNodes(
  nodeId: string,
  nodes: ConceptNode[],
  edges: DependencyEdge[]
): ConceptNode[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return edges
    .filter((e) => e.toId === nodeId)
    .map((e) => byId.get(e.fromId))
    .filter((n): n is ConceptNode => Boolean(n));
}

export function getDownstreamNodes(
  nodeId: string,
  nodes: ConceptNode[],
  edges: DependencyEdge[]
): ConceptNode[] {
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return edges
    .filter((e) => e.fromId === nodeId)
    .map((e) => byId.get(e.toId))
    .filter((n): n is ConceptNode => Boolean(n));
}

export function getTreeSummaryMetrics(tree: PrerequisiteTree) {
  let needsFocus = 0;
  let review = 0;
  let solid = 0;
  let unchecked = 0;
  let catchUpMinutes = 0;

  for (const node of tree.nodes) {
    if (node.status === "needs_focus") {
      needsFocus += 1;
      catchUpMinutes += node.estimatedMinutes;
    } else if (node.status === "review") {
      review += 1;
      catchUpMinutes += node.estimatedMinutes;
    } else if (node.status === "solid") {
      solid += 1;
    } else {
      unchecked += 1;
    }
  }

  return {
    total: tree.nodes.length,
    needsFocus,
    review,
    solid,
    unchecked,
    catchUpMinutes,
  };
}

export function getPriorityNode(tree: PrerequisiteTree): ConceptNode | undefined {
  const statusRank: Record<AttentionStatus, number> = {
    needs_focus: 0,
    review: 1,
    unchecked: 2,
    solid: 3,
  };
  const tierRank = {
    foundation: 0,
    bridge: 1,
    current: 2,
    target: 3,
  };

  return [...tree.nodes].sort((a, b) => {
    const s = statusRank[a.status] - statusRank[b.status];
    if (s !== 0) return s;
    return tierRank[a.tier] - tierRank[b.tier];
  })[0];
}

export function formatShortDate(iso: string): string {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return iso;
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
  });
}

export function generateId(prefix: string): string {
  return `${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
