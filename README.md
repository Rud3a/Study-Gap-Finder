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
