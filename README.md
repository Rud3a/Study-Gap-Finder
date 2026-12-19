Margin — Prerequisite Detective & Attention Map
Margin helps students pinpoint the exact unspoken prerequisite concepts holding them back in a tough course, turning scattered syllabi and confusing lecture notes into an interactive prerequisite tree that clearly directs where to focus attention first.
User Review & Critical Decisions
The plan incorporates all four choices you confirmed during planning. Two small defaults are proposed below—let me know if you want to adjust either before we start building.
Confirmed — Core Attention Mechanism: Interactive prerequisite tree showing weak spots (rather than a static checklist or standalone quiz).
Confirmed — Course & Topic Input: Manual prerequisite course entry paired with pasted syllabus or lecture slide text.
Confirmed — Visual Aesthetic: Warm editorial notebook style—calm, focused, paper-like neutrals with clear typographic hierarchy.
Confirmed — Data Persistence: Local browser storage with no sign-in required for courses, gap trees, and completed refreshers.
Proposed Default — App Name: Margin (inspired by clean notebook margin annotations; easy to rename if you prefer something else).
Proposed Default — Starter Example: Preload one realistic example course tree (e.g., Organic Chemistry I or Calculus II linking back to algebra/trig foundations) so the interactive map feels immediately alive on first visit, alongside a one-click option to start fresh with your own courses.
1. Overview & Core Concept
What It Does: Students log the prerequisite courses they have already taken (plus how confident they feel in each) and paste confusing text from an upcoming syllabus, assignment prompt, or lecture slide. Margin analyzes the text backward to uncover hidden foundational dependencies, draws an interactive Prerequisite Tree, flags likely weak spots based on course confidence and diagnostic check-ins, and opens a calm side notebook with a 3-minute refresher and 2-question verification check for any selected node.
Target Audience / Persona: University and college students taking cumulative courses (STEM, economics, computer science, statistics, linguistics, or humanities theory) who feel stuck mid-lecture and want quiet, pinpoint clarity rather than a bloated planner or generic chatbot.
Key Value: Redirects anxious cramming into surgical attention—students immediately see which single missing link from two semesters ago is causing today's confusion, patch it in three minutes, and watch the tree turn from strained to solid.
2. User Experience & Visual Design
Key User Flows
First Load & Orientation (Zero-State Ready)
The app opens directly into the Two-Zone Workspace featuring a clean top bar and an interactive sample prerequisite tree so the value is obvious in two seconds.
Students can inspect any node in the sample tree right away or click New Analysis to add their own courses and paste syllabus/slide text.
Logging Prerequisite Courses
In the Courses view, students add prior classes manually (course title, subject area, term taken, and self-rated retention: Solid, Rusty, or Forgot Most) and optionally paste short notes on topics that felt rushed.
This lightweight baseline lets the tree personalize attention markers without requiring tedious surveys or logins.
Tracing a Confusing Topic or Syllabus
Students enter their current course, paste a confusing lecture slide, rubric, or syllabus snippet, and run Trace Prerequisites.
The server-side AI engine parses the concepts backward into 3–4 connected tiers (Prior Foundations → Bridge Concepts → Current Course Concepts → Target Topic) and links them directly to the student's logged prerequisite courses.
Exploring the Interactive Prerequisite Tree (Primary Attention Maker)
The left/main stage (~65% width) renders a spacious, interactive SVG prerequisite tree with smooth directional dependency edges.
Students can zoom, pan, filter by attention level (All Concepts, Needs Attention, Solid), or toggle Focus Path to dim unrelated branches and highlight only the prerequisite chain leading into the single highest-priority gap.
Nodes are dual-coded with explicit text labels and geometric markers (never color alone):
Critical Gap (solid warning marker + Needs Focus)
Rusty Link (half-filled marker + Review)
Solid Foundation (check marker + Solid)
Unchecked (open ring + Check)
3-Minute Refresher & Quick Confidence Check
Clicking any node opens the right-hand Margin Notebook (~35% width) without leaving the tree.
Shows: why this concept matters for the pasted topic, which prerequisite course it traces back to, a crisp 3-minute plain-language refresher with one worked mini-example, and an interactive 2-question check.
Answering the check (or clicking Mark Solid / Flag for Review) immediately updates that node's status, recalculates upstream attention alerts across connected nodes, and logs the session in the Refresher History view.
Reviewing Saved Trees & History
A dedicated Saved Maps / History view lists all previous syllabus traces and completed refreshers saved in the browser, with quick reopen, delete, and JSON export/import backup controls.
Visual Identity & Theme
Aesthetic Direction: Warm editorial academic notebook—serene, tactile, intellectual, and deliberately free of loud SaaS gradients or gamified neon.
Color Palette & Mood (60-30-10 Budget):
60% Dominant Neutral Canvas (--background): Soft warm archival paper (#F7F5F0) with subtle dot-grid notebook texture inside the tree stage only.
30% Structural Surfaces (--surface, --border, --ink): Crisp ivory cards (#FDFCFA), warm hairline dividers (#E2DBD0), primary ink charcoal (#1F1E1B), and muted graphite metadata (#625E57).
10% Semantic Focal Accents:
Primary action & focus path (--primary): Deep Botanical Green (#235347)
Critical Gap attention (--gap): Muted Brick Crimson (#A63A32), always paired with ▲ Needs Focus label
Rusty / Review (--review): Warm Ochre (#B06B14), always paired with ● Review label
Solid / Verified (--solid): Slate Cobalt (#2C5E8A), always paired with ✓ Solid label
Typography & Hierarchy:
Display / Brand / Node Titles: Fraunces (editorial serif, weights 400 & 600, text-wrap: balance on headlines).
Body Prose & Controls: Plus Jakarta Sans (clean, warm, highly legible at 15–16px with 1.6 line-height).
Formulas, Tier Numbers & Metrics: IBM Plex Mono with tabular-nums strictly for numeric counts, estimated study minutes, and mathematical/technical notation.
Top Bar Contract & Component Styling:
Single-row, three-zone header: Margin wordmark | Study Map, Courses, Trace Topic, History | primary New Trace action.
Clean unboxed metadata using typographic separators (·, /)—zero pill-badge clutter, zero thick colored left borders, single-level elevation, and calm hairline dividers.
Full 1440px desktop composition using the two-zone educational sandbox split (65% interactive tree stage, 35% contextual notebook deck), collapsing cleanly to stacked panes on smaller screens.
Interactive Feedback & Motion
Smooth transform and opacity transitions (<= 200ms) when switching focus paths, selecting nodes, or filtering tiers.
Clear progressive loading steps while analyzing a pasted syllabus (Reading pasted text → Mapping prerequisite links → Checking course confidence).
Thoughtful empty states with clear next actions if a student deletes all courses or clears history, plus recoverable inline error banners if an AI request fails.
Subtle non-blocking confirmation toast when a node is mastered or a map is saved locally.
3. Key Product Decisions & Trade-Offs
Decision 1: Custom Interactive SVG Tree vs. Heavy Graph Library
Chosen Approach: Build a clean, deterministic layered-tier SVG layout engine directly in React with smooth Bezier dependency connectors, pan/zoom controls, keyboard node navigation, and animated focus-path highlighting.
Why: Gives total visual fidelity for the warm notebook aesthetic, crisp typography at every zoom level, predictable top-to-bottom / left-to-right prerequisite hierarchy, and zero bloated third-party canvas overrides.
Alternatives Considered: Third-party graph engines add unnecessary bundle weight and produce generic box-and-wire aesthetics that clash with an editorial notebook.
Decision 2: Server-Side AI Analysis via Gemini Interactions API
Chosen Approach: Route all prerequisite tracing and refresher generation through Express server endpoints calling @google/genai (ai.interactions.create) with the gemini-helium model, structured JSON schemas (response_format), and store: false.
Why: Keeps API credentials strictly server-side, guarantees valid structured tree graphs every time, avoids retaining student notes on remote servers, and delivers fast responses with low latency for interactive studying.
Alternatives Considered: Free-form markdown responses are fragile to turn into interactive graphs; heavier models add avoidable cost and wait time for day-to-day syllabus checks.
Decision 3: On-Demand Deep Refresher Generation + Caching
Chosen Approach: The initial Trace Prerequisites call builds the complete tree, brief summaries, priority labels, and links to prior courses. When a student clicks a node for its full 3-minute refresher and 2-question check, the app fetches it on demand and caches it locally on that node inside browser storage.
Why: Makes initial tree generation much faster and avoids generating lengthy refreshers for solid concepts the student never needs to open.
Decision 4: Browser-Local Persistence (localStorage)
Chosen Approach: Store prerequisite courses, saved trace trees, cached refreshers, and review logs in versioned localStorage, paired with one-click JSON backup export/import.
Why: Matches your confirmed choice for instant, zero-friction use with no sign-in required. Trade-off: data lives in the current browser, so the export/import utility protects students switching laptops.
4. Technical Architecture & Data Strategy
Architecture & Component Diagram
Text
┌─────────────────────────────────────────────────────────────────────────┐
│                          BROWSER (React SPA)                            │
│                                                                         │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │  Top Bar: Margin | Study Map · Courses · Trace Topic · History    │  │
│  │                                                   [New Trace]     │  │
│  └───────────────────────────────────────────────────────────────────┘  │
│                                                                         │
│  ┌─────────────────────────────────┐  ┌──────────────────────────────┐  │
│  │  Primary Stage (65%)            │  │  Contextual Margin Deck (35%)│  │
│  │  • Interactive Prerequisite     │  │  • Selected Concept Header   │  │
│  │    SVG Tree (tiers + edges)     │  │  • Linked Prior Course Note  │  │
│  │  • Attention Filter Controls    │  │  • 3-Minute Refresher        │  │
│  │  • Focus Path & Zoom Controls   │  │  • 2-Question Check          │  │
│  │  • Upstream Weak-Spot Signals   │  │  • Mark Solid / Review       │  │
│  └───────────────┬─────────────────┘  └──────────────┬───────────────┘  │
│                  └───────────────┬───────────────────┘                  │
│                                  ▼                                      │
│  ┌───────────────────────────────────────────────────────────────────┐  │
│  │  Local Browser Store (localStorage + Export/Import Backup)        │  │
│  │  • Prerequisite Courses   • Saved Trees   • Refresher History     │  │
│  └───────────────────────────────┬───────────────────────────────────┘  │
└──────────────────────────────────┼──────────────────────────────────────┘
                                   │ JSON over HTTP (fetch)
                                   ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                     SERVER (Express + @google/genai)                    │
│                                                                         │
│  • POST /api/trace-prerequisites                                        │
│    Input: current course, pasted syllabus/slide text, logged prereqs    │
│    Calls: ai.interactions.create (gemini-helium, structured JSON)       │
│    Returns: tiered nodes, dependency edges, gap rationale, priority     │
│                                                                         │
│  • POST /api/generate-refresher                                         │
│    Input: selected node, target topic context, prior course status      │
│    Calls: ai.interactions.create (gemini-helium, structured JSON)       │
│    Returns: 3-min explanation, worked mini-example, 2 check questions   │
└─────────────────────────────────────────────────────────────────────────┘
Data Model & State (Plain Terms)
Prerequisite Course: Course ID, title, subject area, term taken, confidence rating (solid, rusty, forgot), and optional short notes on topics that felt unclear.
Prerequisite Tree (Saved Map): Tree ID, current course name, target topic title, raw source snippet, creation date, array of Concept Nodes, and directed Dependency Edges (fromNodeId → toNodeId).
Concept Node: ID, concise title, tier (foundation, bridge, current, target), linked prerequisite course ID (if matched), attention status (needs_focus, review, solid, unchecked), short "why it matters" line, estimated catch-up minutes, and optional cached Refresher Packet.
Refresher Packet: Core intuition summary, step-by-step worked mini-example, common pitfall to avoid, and 2 multiple-choice check questions with brief explanations.
Review Log Entry: Timestamp, tree title, concept title, previous status, updated status, and check score—used to populate the History view and celebrate steady recovery progress.
Interactive Component & State Mapping
Courses Manager: Add, edit, inline-validate, filter by confidence, and delete prerequisite courses; updates immediately affect matching badges during new traces.
Trace Topic Composer: Validates non-empty current course and pasted syllabus/slide text (with sample snippets for instant testing), displays multi-stage progress while awaiting the server route, handles network/API errors visibly with retry, and navigates straight into the newly built tree on success.
Prerequisite Tree Stage: Computes crisp tier coordinates and curved SVG connectors, highlights upstream ancestor chains on hover or Focus Path toggle, supports pan/zoom/reset controls, filters nodes by status without breaking edge legibility, and renders explicit text+shape status labels.
Margin Notebook Drawer/Panel: Handles lazy loading of the 3-minute refresher, grades the 2-question check with instant answer feedback, propagates status updates (e.g., marking a needs_focus foundation as solid recalculates readiness counts and notifies connected downstream nodes), and allows manual status overrides.
History & Saved Maps: Lists saved trees with reopen/delete actions, chronological log of completed refreshers, and JSON export/import backup with schema validation.
Key Sequences & API Safety
Server-Only Gemini Access: All @google/genai calls run exclusively inside Express routes using process.env.GEMINI_API_KEY, store: false, and strict JSON Schema validation for outputs. No API key UI is created in the browser.
Error Handling: Upstream Gemini errors (rate limits, invalid responses, network drops) return clear HTTP status codes and plain-language messages displayed inline with a retry button—never silently masked with fake outputs.
Build & Runtime Setup: Full-stack Express server mounting Vite middleware in development and serving built assets in production on port 3000.
