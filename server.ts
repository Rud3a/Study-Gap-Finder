import "dotenv/config";
import express from "express";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import { GoogleGenAI } from "@google/genai";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === "production";

function createGeminiClient(): GoogleGenAI {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error(
      "GEMINI_API_KEY is not configured. Please check the Settings > Secrets panel."
    );
  }
  return new GoogleGenAI({
    apiKey,
    httpOptions: { headers: { "User-Agent": "aistudio-build" } },
  });
}

function extractErrorMessage(error: unknown): { status: number; message: string } {
  if (error && typeof error === "object") {
    const err = error as { status?: number; message?: string; code?: string };
    const status = typeof err.status === "number" ? err.status : 500;
    const raw = err.message || "Unexpected server error while contacting the AI service.";

    if (status === 403 || raw.includes("PERMISSION_DENIED") || raw.includes("API_KEY_INVALID")) {
      return {
        status: 403,
        message: "API key permission error. Please verify your key in Settings > Secrets.",
      };
    }
    if (status === 429 || raw.includes("RESOURCE_EXHAUSTED")) {
      return {
        status: 429,
        message: "The AI service rate limit was reached. Please wait a moment and try again.",
      };
    }
    if (status === 404 || raw.includes("NOT_FOUND")) {
      return {
        status: 404,
        message: "Requested model could not be found. Please try again shortly.",
      };
    }
    return { status: status >= 400 && status < 600 ? status : 500, message: raw };
  }
  return {
    status: 500,
    message: "Unexpected server error while processing your request.",
  };
}

interface IncomingCourse {
  id: string;
  title: string;
  subject: string;
  term: string;
  confidence: "solid" | "rusty" | "forgot";
  rating?: number;
  notes?: string;
}

const TRACE_SCHEMA = {
  type: "object",
  properties: {
    topicSummary: {
      type: "string",
      description: "One calm, concise sentence summarizing what the target topic requires.",
    },
    nodes: {
      type: "array",
      description: "8 to 11 distinct prerequisite and target concept nodes arranged across 4 tiers.",
      items: {
        type: "object",
        properties: {
          id: {
            type: "string",
            description: "Short unique slug identifier using letters, numbers, and hyphens.",
          },
          title: {
            type: "string",
            description: "Concise 2 to 5 word concept title.",
          },
          tier: {
            type: "string",
            enum: ["foundation", "bridge", "current", "target"],
            description:
              "foundation = earlier prerequisite course basics, bridge = connecting concept between courses, current = earlier concept in this course, target = the pasted topic.",
          },
          status: {
            type: "string",
            enum: ["needs_focus", "review", "solid", "unchecked"],
            description:
              "Initial attention status informed by the student's logged course confidence. Use needs_focus for weak/forgot prereqs or critical missing links, review for rusty prereqs, solid for strong prereqs, unchecked for neutral current/target items.",
          },
          whyItMatters: {
            type: "string",
            description: "1 to 2 plain-language sentences explaining why this specific concept unlocks the target topic.",
          },
          estimatedMinutes: {
            type: "integer",
            description: "Realistic catch-up time in minutes between 2 and 12.",
          },
          linkedCourseId: {
            type: "string",
            description:
              "Exact id of the matching student prerequisite course if applicable, or empty string if none matches.",
          },
          linkedCourseTitle: {
            type: "string",
            description:
              "Name of the prerequisite course this concept usually comes from, or empty string for target.",
          },
          formulaOrKeyCue: {
            type: "string",
            description: "Short optional key cue, formula, or mental rule (under 45 characters), or empty string.",
          },
        },
        required: [
          "id",
          "title",
          "tier",
          "status",
          "whyItMatters",
          "estimatedMinutes",
          "linkedCourseId",
          "linkedCourseTitle",
          "formulaOrKeyCue",
        ],
      },
    },
    edges: {
      type: "array",
      description: "Directed dependency edges where fromId must be understood before toId.",
      items: {
        type: "object",
        properties: {
          fromId: { type: "string" },
          toId: { type: "string" },
        },
        required: ["fromId", "toId"],
      },
    },
  },
  required: ["topicSummary", "nodes", "edges"],
};

const REFRESHER_SCHEMA = {
  type: "object",
  properties: {
    intuition: {
      type: "string",
      description:
        "Clear 3-minute plain-language refresher explaining the core idea without textbook fluff (90 to 150 words).",
    },
    steps: {
      type: "array",
      description: "3 concise mental steps or checkpoints to apply the concept.",
      items: { type: "string" },
    },
    workedExample: {
      type: "object",
      properties: {
        prompt: { type: "string", description: "Short concrete problem or scenario." },
        solution: { type: "string", description: "Step-by-step worked walkthrough." },
        takeaway: { type: "string", description: "One-line takeaway linking back to the current course." },
      },
      required: ["prompt", "solution", "takeaway"],
    },
    commonPitfall: {
      type: "string",
      description: "The single most common mistake students make with this prerequisite.",
    },
    checkQuestions: {
      type: "array",
      description: "Exactly 2 multiple-choice self-check questions testing genuine conceptual understanding.",
      items: {
        type: "object",
        properties: {
          id: { type: "string" },
          question: { type: "string" },
          options: {
            type: "array",
            items: { type: "string" },
            description: "Exactly 4 concise answer choices.",
          },
          correctIndex: {
            type: "integer",
            description: "0-based index of the single correct option (0 to 3).",
          },
          explanation: {
            type: "string",
            description: "Calm 1 to 2 sentence explanation of why the correct option holds.",
          },
        },
        required: ["id", "question", "options", "correctIndex", "explanation"],
      },
    },
  },
  required: ["intuition", "steps", "workedExample", "commonPitfall", "checkQuestions"],
};

async function startServer() {
  const app = express();
  app.use(express.json({ limit: "1mb" }));

  app.post("/api/trace-prerequisites", async (req, res) => {
    try {
      const { currentCourse, subjectCategory, topicTitle, sourceText, courses } = req.body as {
        currentCourse?: string;
        subjectCategory?: string;
        topicTitle?: string;
        sourceText?: string;
        courses?: IncomingCourse[];
      };

      if (!currentCourse?.trim() || !sourceText?.trim()) {
        res.status(400).json({
          error: "Please provide both your current course name and pasted syllabus or lecture text.",
        });
        return;
      }

      if (sourceText.trim().length < 20) {
        res.status(400).json({
          error: "Please paste a bit more syllabus, prompt, or lecture note text (at least a sentence).",
        });
        return;
      }

      const safeCourses = Array.isArray(courses) ? courses.slice(0, 30) : [];
      const courseListText =
        safeCourses.length > 0
          ? safeCourses
              .map(
                (c) =>
                  `- id: "${c.id}", title: "${c.title}", subject: "${c.subject}", confidence: "${c.confidence}"${
                    typeof c.rating === "number" && c.rating > 0
                      ? `, rating: ${c.rating.toFixed(1)}/5`
                      : ""
                  }${c.notes ? `, notes: "${c.notes}"` : ""}`
              )
              .join("\n")
          : "No prior prerequisite courses logged yet.";

      const resolvedTopicTitle = topicTitle?.trim() || `${currentCourse.trim()} Topic`;

      const ai = createGeminiClient();
      const prompt = [
        `Current course: ${currentCourse.trim()}`,
        subjectCategory?.trim() ? `Academic category: ${subjectCategory.trim()}` : "",
        `Target topic: ${resolvedTopicTitle}`,
        "",
        "Student's logged prerequisite courses:",
        courseListText,
        "",
        "Pasted syllabus, lecture slide, or homework text:",
        sourceText.trim().slice(0, 6000),
        "",
        "Build a clean, insightful prerequisite dependency tree tracing backward from the target topic.",
        "Adapt the concepts natively to the discipline (for example, rhetorical/analytical skills in English, spatial/map reasoning in Geography, sourcing and context in Social Studies/History, research design in Social Science, quantitative steps in Math/Sciences).",
        "Tier requirements:",
        "- 2 to 3 'foundation' nodes (earlier prerequisite fundamentals)",
        "- 2 to 3 'bridge' nodes (connecting ideas linking foundations to this course)",
        "- 2 to 3 'current' nodes (current-course building blocks)",
        "- 1 'target' node (representing the core topic from the pasted text)",
        "Edge requirements:",
        "- Every non-target node should connect forward to at least one higher-tier node.",
        "- Every target node should have at least 2 incoming edges.",
        "- Never create cycles or self-edges.",
        "- Use exact node ids from your nodes array.",
        "Status calibration:",
        "- If a node maps to a logged course rated 'forgot', mark it 'needs_focus' and include its exact id in linkedCourseId.",
        "- If it maps to a course rated 'rusty', mark it 'review' (or 'needs_focus' if central to the pasted text).",
        "- If it maps to a course rated 'solid', mark it 'solid'.",
        "- Keep tone calm, clear, non-judgmental, and encouraging.",
      ].join("\n");

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction:
          "You are Margin, an academic prerequisite analyst. Instead of solving a student's homework, you trace backward from confusing course material to pinpoint the hidden foundational concepts that quietly block understanding. Be accurate, concise, domain-rigorous, and warm.",
        input: prompt,
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: TRACE_SCHEMA,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: "The AI service returned an empty response. Please try tracing again.",
        });
        return;
      }

      const parsed = JSON.parse(rawText) as {
        topicSummary: string;
        nodes: Array<{
          id: string;
          title: string;
          tier: "foundation" | "bridge" | "current" | "target";
          status: "needs_focus" | "review" | "solid" | "unchecked";
          whyItMatters: string;
          estimatedMinutes: number;
          linkedCourseId: string;
          linkedCourseTitle: string;
          formulaOrKeyCue: string;
        }>;
        edges: Array<{ fromId: string; toId: string }>;
      };

      const validIds = new Set(parsed.nodes.map((n) => n.id));
      const cleanEdges = parsed.edges.filter(
        (e) => e.fromId !== e.toId && validIds.has(e.fromId) && validIds.has(e.toId)
      );

      res.json({
        topicSummary: parsed.topicSummary,
        nodes: parsed.nodes.map((n) => ({
          ...n,
          estimatedMinutes: Math.max(2, Math.min(12, Math.round(n.estimatedMinutes || 3))),
          linkedCourseId: n.linkedCourseId || undefined,
          linkedCourseTitle: n.linkedCourseTitle || undefined,
          formulaOrKeyCue: n.formulaOrKeyCue || undefined,
        })),
        edges: cleanEdges,
      });
    } catch (error) {
      const { status, message } = extractErrorMessage(error);
      res.status(status).json({ error: message });
    }
  });

  app.post("/api/generate-refresher", async (req, res) => {
    try {
      const {
        nodeTitle,
        nodeTier,
        whyItMatters,
        currentCourse,
        subjectCategory,
        targetTopic,
        linkedCourseTitle,
        sourceSnippet,
      } = req.body as {
        nodeTitle?: string;
        nodeTier?: string;
        whyItMatters?: string;
        currentCourse?: string;
        subjectCategory?: string;
        targetTopic?: string;
        linkedCourseTitle?: string;
        sourceSnippet?: string;
      };

      if (!nodeTitle?.trim() || !currentCourse?.trim()) {
        res.status(400).json({ error: "Missing concept or course details for refresher." });
        return;
      }

      const ai = createGeminiClient();
      const prompt = [
        `Concept to refresh: ${nodeTitle.trim()}`,
        `Tier in tree: ${nodeTier || "foundation"}`,
        `Current course: ${currentCourse.trim()}`,
        subjectCategory?.trim() ? `Academic category: ${subjectCategory.trim()}` : "",
        `Target topic this concept unlocks: ${targetTopic || currentCourse.trim()}`,
        linkedCourseTitle ? `Originally learned in: ${linkedCourseTitle}` : "",
        whyItMatters ? `Why it matters here: ${whyItMatters}` : "",
        sourceSnippet ? `Short context from student notes: ${sourceSnippet.slice(0, 1200)}` : "",
        "",
        "Write a calm, sharp 3-minute refresher pocket note that removes embarrassment and rebuilds intuition fast.",
        "Include 3 crisp steps, one concrete worked example directly relevant to the target topic, one common pitfall, and exactly 2 multiple-choice check questions (4 options each, 0-based correctIndex).",
      ]
        .filter(Boolean)
        .join("\n");

      const interaction = await ai.interactions.create({
        model: "gemini-helium",
        system_instruction:
          "You are Margin, a calm and brilliant university tutor writing concise notebook-margin refreshers. Explain missing prerequisites with clarity, warmth, and concrete intuition so students immediately feel capable.",
        input: prompt,
        generation_config: { thinking_level: "low" },
        store: false,
        response_format: {
          type: "text",
          mime_type: "application/json",
          schema: REFRESHER_SCHEMA,
        },
      });

      const rawText = interaction.output_text?.trim();
      if (!rawText) {
        res.status(502).json({
          error: "Could not generate a refresher right now. Please try again.",
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json(parsed);
    } catch (error) {
      const { status, message } = extractErrorMessage(error);
      res.status(status).json({ error: message });
    }
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, "dist");
    if (fs.existsSync(distPath)) {
      app.use(express.static(distPath));
      app.get("*", (_req, res) => {
        res.sendFile(path.join(distPath, "index.html"));
      });
    }
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Margin server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error("Failed to start server:", err);
  process.exit(1);
});
