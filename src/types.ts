export type CourseConfidence = "solid" | "rusty" | "forgot";

export type NodeTier = "foundation" | "bridge" | "current" | "target";

export type AttentionStatus = "needs_focus" | "review" | "solid" | "unchecked";

export type ActiveView = "map" | "courses" | "trace" | "history";

export interface PrerequisiteCourse {
  id: string;
  title: string;
  subject: string;
  term: string;
  confidence: CourseConfidence;
  rating?: number;
  notes?: string;
}

export interface CheckQuestion {
  id: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export interface WorkedExample {
  prompt: string;
  solution: string;
  takeaway: string;
}

export interface RefresherPacket {
  intuition: string;
  steps: string[];
  workedExample: WorkedExample;
  commonPitfall: string;
  checkQuestions: CheckQuestion[];
}

export interface ConceptNode {
  id: string;
  title: string;
  tier: NodeTier;
  status: AttentionStatus;
  whyItMatters: string;
  estimatedMinutes: number;
  linkedCourseId?: string;
  linkedCourseTitle?: string;
  formulaOrKeyCue?: string;
  refresher?: RefresherPacket;
}

export interface DependencyEdge {
  fromId: string;
  toId: string;
}

export interface PrerequisiteTree {
  id: string;
  currentCourse: string;
  subjectCategory?: string;
  topicTitle: string;
  topicSummary: string;
  sourceText: string;
  createdAt: string;
  updatedAt: string;
  nodes: ConceptNode[];
  edges: DependencyEdge[];
}

export interface ReviewLogEntry {
  id: string;
  timestamp: string;
  treeId: string;
  treeTitle: string;
  nodeId: string;
  nodeTitle: string;
  previousStatus: AttentionStatus;
  nextStatus: AttentionStatus;
  score?: {
    correct: number;
    total: number;
  };
}

export interface AppState {
  version: number;
  courses: PrerequisiteCourse[];
  trees: PrerequisiteTree[];
  activeTreeId: string;
  history: ReviewLogEntry[];
}
