import type {
  ConceptNode,
  DependencyEdge,
  PrerequisiteCourse,
  RefresherPacket,
} from "../types";

export interface TraceResponse {
  topicSummary: string;
  nodes: ConceptNode[];
  edges: DependencyEdge[];
}

export async function tracePrerequisites(payload: {
  currentCourse: string;
  subjectCategory?: string;
  topicTitle: string;
  sourceText: string;
  courses: PrerequisiteCourse[];
}): Promise<TraceResponse> {
  const response = await fetch("/api/trace-prerequisites", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as TraceResponse & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error || "Could not trace prerequisites right now. Please try again.");
  }

  return data;
}

export async function generateRefresher(payload: {
  nodeTitle: string;
  nodeTier: string;
  whyItMatters: string;
  currentCourse: string;
  subjectCategory?: string;
  targetTopic: string;
  linkedCourseTitle?: string;
  sourceSnippet?: string;
}): Promise<RefresherPacket> {
  const response = await fetch("/api/generate-refresher", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });

  const data = (await response.json().catch(() => ({}))) as RefresherPacket & {
    error?: string;
  };

  if (!response.ok) {
    throw new Error(data.error || "Could not generate the refresher right now. Please try again.");
  }

  return data;
}
