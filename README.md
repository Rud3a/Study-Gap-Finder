<div align="center">

# 🧭 Study Gap Finder (Margin)

### **Find the missing background concept before it slows you down.**

An interactive prerequisite tree & calm study notebook for students across every subject.

[⚡ How It Works](#-how-the-model-works) • [✨ Features](#-key-features) • [🗺️ App Navigation](#️-visual-navigation) • [🚀 Run Locally](#-quick-start)

</div>

---

## 🧠 How the Model Works

Instead of handing out homework answers, the app uses a **server-side Gemini model (`gemini-helium`)** to trace backward from confusing class notes and pinpoint *where* your gap actually starts.

```text
  ┌───────────────────────────┐     ┌─────────────────────────────┐
  │ 1. YOUR BACKGROUND        │     │ 2. CONFUSING CLASS TOPIC    │
  │ 📚 Logged courses (56+)   │  +  │ 📝 Pasted notes / outline   │
  │ ⭐ 5-star course ratings  │     │ 🎯 Course category          │
  └─────────────┬─────────────┘     └──────────────┬──────────────┘
                └─────────────────┬────────────────┘
                                  ▼
                ┌──────────────────────────────────┐
                │  3. BACKWARD TRACE (Server AI)   │
                │  • Extracts hidden foundations   │
                │  • Links to your past courses    │
                │  • Flags weak spots (structured) │
                └─────────────────┬────────────────┘
                                  ▼
                ┌──────────────────────────────────┐
                │  4. INTERACTIVE ATTENTION MAP    │
                │  01. Prior Foundations           │
                │   └─► 02. Bridge Concepts        │
                │        └─► 03. Current Course    │
                │             └─► 04. Target Topic │
                └─────────────────┬────────────────┘
                                  ▼
                ┌──────────────────────────────────┐
                │  5. 3-MIN REFRESHER & CHECK      │
                │  💡 Intuition + worked example   │
                │  ✅ 2-question check + progress  │
                └──────────────────────────────────┘
```

### 🔍 Two Focused AI Steps
1. **Prerequisite Tracer (`/api/trace-prerequisites`)** — Reads your pasted class text alongside your logged courses, confidence levels, and 5-star ratings, returning a clean 4-tier dependency graph.
2. **On-Demand Refresher (`/api/generate-refresher`)** — Runs only when you click a concept node, creating a short 3-minute explanation, worked example, common pitfall, and 2-question quiz (saved locally so you never regenerate it).

---

## 🗺️ Visual Navigation

| Page | Emoji | What You Do There |
| :--- | :---: | :--- |
| **Study Map** | 🌳 | Explore the interactive prerequisite tree, pan/zoom, filter weak spots, toggle **Focus Path**, and open 3-minute refreshers. |
| **Courses** | 📚 | Add past classes across **56 categories** (or custom), rate them by dragging **5 stars** (half-star steps), and tag confidence. |
| **Trace Topic** | 🔍 | Pick a subject, paste a lecture slide or outline (or click a sample prompt), and build a new attention map. |
| **History** | 🗂️ | Reopen saved maps, track your recovery log, and **Export / Import** a JSON backup. |

### 🚦 Status Legend (Always Shape + Text)
* ▲ **Needs Focus** — Critical missing link or low-confidence foundation
* ● **Review** — Rusty concept worth a quick refresh
* ✓ **Solid** — Verified or comfortable foundation
* ○ **Check** — Neutral topic ready to review

---

## ✨ Key Features

- 🌐 **Every Major Subject:** 56 categories across 10 groups — Math, Geography, Social Studies, Social Science, English & Literature, History, Sciences, Computer Science & Engineering, Business & Law, Health, and Arts.
- ⭐ **Draggable 5-Star Ratings:** Scrub left or right for smooth `0.5`-star precision right inside the form or on any course row.
- 🔒 **No Account Needed:** Everything saves automatically in your browser (`localStorage`), and your notes are sent with `store: false` on every AI request.
- 🎨 **Calm Notebook Design:** Warm paper palette with clear typography (`Fraunces`, `Plus Jakarta Sans`, `IBM Plex Mono`).

---

## 🚀 Quick Start

```bash
# 1. Clone & install
git clone https://github.com/YOUR-USERNAME/study-gap-finder.git
cd study-gap-finder
npm install

# 2. Add your key in a local .env file (copy from .env.example)
# GEMINI_API_KEY="YOUR_GEMINI_API_KEY"
# APP_URL="http://localhost:3000"

# 3. Start the app on http://localhost:3000
npm run dev
```

| Command | Action |
| :--- | :--- |
| `npm run dev` | Run Express + Vite dev server |
| `npm run build` | Build production bundle |
| `npm run lint` | Run TypeScript type check |

---

<div align="center">

**Built with React · TypeScript · Tailwind CSS · Express · `@google/genai`**

*Open source under the [MIT License](LICENSE)*

</div>
