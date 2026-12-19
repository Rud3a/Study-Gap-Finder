import type { AppState, PrerequisiteCourse, PrerequisiteTree, ReviewLogEntry } from "../types";

export const SEED_COURSES: PrerequisiteCourse[] = [
  {
    id: "calc-1",
    title: "Calculus I",
    subject: "Mathematics",
    term: "Fall 2025",
    confidence: "rusty",
    rating: 3.5,
    notes: "Derivatives felt fine, rushed through u-substitution and L'Hôpital's rule before finals.",
  },
  {
    id: "precalc",
    title: "Precalculus & Trigonometry",
    subject: "Mathematics",
    term: "Spring 2025",
    confidence: "solid",
    rating: 4.5,
    notes: "Strong on unit circle and logarithms; occasionally forget trig identities under time pressure.",
  },
  {
    id: "alg-2",
    title: "Algebra & Rational Functions",
    subject: "Mathematics",
    term: "Fall 2024",
    confidence: "forgot",
    rating: 2.0,
    notes: "Haven't factored tricky polynomials or used partial fraction setup in over a year.",
  },
  {
    id: "matrix-intro",
    title: "Vectors & Matrix Basics",
    subject: "Mathematics",
    term: "Fall 2025",
    confidence: "rusty",
    rating: 3.0,
    notes: "Comfortable multiplying 2x2 matrices; determinants and linear independence felt abstract.",
  },
  {
    id: "world-geo",
    title: "World Regional Geography",
    subject: "Geography",
    term: "Spring 2025",
    confidence: "solid",
    rating: 4.5,
    notes: "Good with climate zones and regional trade routes; rusty on map projections and scale distortion.",
  },
  {
    id: "soc-studies-civics",
    title: "Foundations of Social Studies & Civics",
    subject: "Social Studies",
    term: "Fall 2024",
    confidence: "rusty",
    rating: 3.5,
    notes: "Remember branches of government; fuzzy on federalism debates and primary source sourcing.",
  },
  {
    id: "eng-comp",
    title: "Academic Writing & Composition",
    subject: "English & Literature",
    term: "Spring 2025",
    confidence: "solid",
    rating: 5.0,
    notes: "Confident crafting clear topic sentences; need sharper close-reading and counterargument transitions.",
  },
  {
    id: "psych-101",
    title: "Introduction to Psychology",
    subject: "Social Science",
    term: "Fall 2025",
    confidence: "rusty",
    rating: 3.5,
    notes: "Understand conditioning terms; research design and confounding variables still take extra thought.",
  },
];

export const SEED_TREES: PrerequisiteTree[] = [
  {
    id: "tree-calc-2-improper",
    currentCourse: "Calculus II",
    subjectCategory: "Mathematics",
    topicTitle: "Integration by Parts & Improper Integrals",
    topicSummary:
      "Combining product-rule reversal with limit behavior at infinity reveals two rusty foundations from Calculus I and Algebra.",
    sourceText:
      "Week 5 Lecture Notes: Evaluate ∫ x·e^(-2x) dx from 0 to ∞. First rewrite the improper integral as a limit as b → ∞, apply integration by parts choosing u = x and dv = e^(-2x) dx, and evaluate the boundary term lim(b→∞) (-b·e^(-2b)/2) using L'Hôpital's rule.",
    createdAt: "2026-12-17T14:20:00.000Z",
    updatedAt: "2026-12-18T19:05:00.000Z",
    nodes: [
      {
        id: "product-rule",
        title: "Product Rule Fluency",
        tier: "foundation",
        status: "solid",
        whyItMatters:
          "Integration by parts is literally the product rule run in reverse; knowing which term shrinks under differentiation lets you pick u cleanly.",
        estimatedMinutes: 2,
        linkedCourseId: "calc-1",
        linkedCourseTitle: "Calculus I",
        formulaOrKeyCue: "(fg)' = f'g + fg'",
      },
      {
        id: "indeterminate-limits",
        title: "Limits & L'Hôpital's Rule",
        tier: "foundation",
        status: "needs_focus",
        whyItMatters:
          "When you evaluate the upper bound of ∫₀^∞ x·e^(-2x) dx, you hit ∞ · 0. Without rewriting it as a fraction for L'Hôpital's rule, the boundary term looks impossible.",
        estimatedMinutes: 4,
        linkedCourseId: "calc-1",
        linkedCourseTitle: "Calculus I",
        formulaOrKeyCue: "∞·0 → rewrite as f / (1/g)",
        refresher: {
          intuition:
            "L'Hôpital's rule is simply a tie-breaker for races at infinity. When a numerator and denominator both grow to infinity (or both shrink to zero), comparing their slopes tells you who wins the race. It never works directly on products like ∞ · 0—first tuck one factor underneath as a reciprocal so it becomes a fraction.",
          steps: [
            "Plug in the limit first and confirm you truly have 0/0 or ∞/∞ (never use the rule otherwise).",
            "For a product like b · e^(-2b), move the negative exponent to the bottom as b / e^(2b).",
            "Differentiate the top and bottom separately—never use the quotient rule—and re-evaluate.",
          ],
          workedExample: {
            prompt: "Evaluate lim(b → ∞) b · e^(-2b) from the upper boundary of an improper integral.",
            solution:
              "Rewrite as b / e^(2b). As b → ∞, both top and bottom approach ∞. Differentiate top (1) and bottom (2e^(2b)). Now lim(b → ∞) 1 / (2e^(2b)) = 0 because the exponential dominates.",
            takeaway:
              "Whenever a polynomial fights a decaying exponential at ∞, the exponential always pulls the boundary term to zero.",
          },
          commonPitfall:
            "Students often apply the quotient rule to the fraction instead of taking the derivative of the numerator and denominator independently.",
          checkQuestions: [
            {
              id: "lhop-q1",
              question: "Before applying L'Hôpital's rule to lim(b→∞) b·e^(-2b), what is the essential first step?",
              options: [
                "Apply the product rule directly inside the limit",
                "Rewrite it as the fraction b / e^(2b) to get an ∞/∞ form",
                "Drop the b factor because infinity times anything is zero",
                "Integrate e^(-2b) once more before evaluating",
              ],
              correctIndex: 1,
              explanation:
                "L'Hôpital's rule only applies to 0/0 or ∞/∞ fractions. Moving e^(-2b) into the denominator converts the product into ∞/∞.",
            },
            {
              id: "lhop-q2",
              question: "Why does the derivative step in L'Hôpital's rule work with (top') / (bottom')?",
              options: [
                "Because the quotient rule cancels out at infinity",
                "Because we only care about comparing the instantaneous rates of growth near the limit",
                "Because integrals and derivatives are interchangeable inside limits",
                "Because exponents turn into constants after one derivative",
              ],
              correctIndex: 1,
              explanation:
                "When two quantities race to 0 or ∞ together, the ratio of their slopes reveals which one pulls ahead.",
            },
          ],
        },
      },
      {
        id: "exp-log-behavior",
        title: "Exponential Decay & Negative Powers",
        tier: "foundation",
        status: "solid",
        whyItMatters:
          "Recognizing e^(-2x) as 1/e^(2x) immediately clarifies why the tail shrinks fast enough for an infinite area to stay finite.",
        estimatedMinutes: 2,
        linkedCourseId: "precalc",
        linkedCourseTitle: "Precalculus & Trigonometry",
        formulaOrKeyCue: "e^(-kx) = 1 / e^(kx) → 0",
      },
      {
        id: "partial-decomp",
        title: "Algebraic Decomposition & Factoring",
        tier: "foundation",
        status: "needs_focus",
        whyItMatters:
          "Later sections of this same unit mix rational denominators into improper integrals, where weak factoring stalls every setup before calculus begins.",
        estimatedMinutes: 5,
        linkedCourseId: "alg-2",
        linkedCourseTitle: "Algebra & Rational Functions",
        formulaOrKeyCue: "A/(x-r₁) + B/(x-r₂)",
      },
      {
        id: "u-sub-bridge",
        title: "Mental U-Substitution (Chain Rule Inversion)",
        tier: "bridge",
        status: "review",
        whyItMatters:
          "Finding v from dv = e^(-2x) dx requires instantly remembering the -1/2 scaling factor without losing momentum inside integration by parts.",
        estimatedMinutes: 3,
        linkedCourseId: "calc-1",
        linkedCourseTitle: "Calculus I",
        formulaOrKeyCue: "∫ e^(kx) dx = (1/k)e^(kx)",
      },
      {
        id: "limit-notation",
        title: "Proper Limit Rewrite Notation",
        tier: "bridge",
        status: "review",
        whyItMatters:
          "Treating ∞ like a regular number leads to arithmetic errors; swapping ∞ for a finite variable b keeps every step valid.",
        estimatedMinutes: 2,
        linkedCourseId: "calc-1",
        linkedCourseTitle: "Calculus I",
        formulaOrKeyCue: "∫₀^∞ = lim(b→∞) ∫₀^b",
      },
      {
        id: "ibp-formula",
        title: "Choosing u and dv (LIATE Strategy)",
        tier: "current",
        status: "unchecked",
        whyItMatters:
          "Picking u = x simplifies the remaining integral; swapping u and dv accidentally makes the second integral harder than the first.",
        estimatedMinutes: 3,
        linkedCourseTitle: "Calculus II",
        formulaOrKeyCue: "∫ u dv = uv − ∫ v du",
      },
      {
        id: "convergence-check",
        title: "Convergence vs. Divergence Logic",
        tier: "current",
        status: "solid",
        whyItMatters:
          "An improper integral converges only if the final limit yields a single finite real number—not ∞ or an oscillating expression.",
        estimatedMinutes: 3,
        linkedCourseTitle: "Calculus II",
        formulaOrKeyCue: "Finite limit ⇒ converges",
      },
      {
        id: "target-improper-ibp",
        title: "Improper Integrals via Parts",
        tier: "target",
        status: "unchecked",
        whyItMatters:
          "Your lecture problem blends three independent habits at once: reversing the product rule, scaling by -1/2, and evaluating a boundary limit at infinity.",
        estimatedMinutes: 4,
        linkedCourseTitle: "Calculus II",
        formulaOrKeyCue: "lim(b→∞) [uv − ∫v du]₀^b",
      },
    ],
    edges: [
      { fromId: "product-rule", toId: "ibp-formula" },
      { fromId: "u-sub-bridge", toId: "ibp-formula" },
      { fromId: "exp-log-behavior", toId: "u-sub-bridge" },
      { fromId: "exp-log-behavior", toId: "indeterminate-limits" },
      { fromId: "partial-decomp", toId: "convergence-check" },
      { fromId: "indeterminate-limits", toId: "limit-notation" },
      { fromId: "limit-notation", toId: "convergence-check" },
      { fromId: "ibp-formula", toId: "target-improper-ibp" },
      { fromId: "convergence-check", toId: "target-improper-ibp" },
      { fromId: "indeterminate-limits", toId: "target-improper-ibp" },
    ],
  },
  {
    id: "tree-linalg-eigen",
    currentCourse: "Linear Algebra",
    subjectCategory: "Mathematics",
    topicTitle: "Eigenvalues & Matrix Diagonalization",
    topicSummary:
      "Diagonalizing a matrix leans directly on determinant setup, polynomial factoring, and understanding when vectors truly span a space.",
    sourceText:
      "Problem Set 6: Given a 3×3 matrix A, solve det(A − λI) = 0 to find eigenvalues, determine each eigenspace via the null space of (A − λI), and decide whether A = PDP⁻¹ exists.",
    createdAt: "2026-12-14T11:10:00.000Z",
    updatedAt: "2026-12-15T16:40:00.000Z",
    nodes: [
      {
        id: "poly-roots",
        title: "Factoring Cubic & Quadratic Roots",
        tier: "foundation",
        status: "needs_focus",
        whyItMatters:
          "Finding eigenvalues reduces to finding roots of the characteristic polynomial; missing one root breaks every eigenvector downstream.",
        estimatedMinutes: 4,
        linkedCourseId: "alg-2",
        linkedCourseTitle: "Algebra & Rational Functions",
        formulaOrKeyCue: "det(A − λI) = 0",
      },
      {
        id: "det-geometry",
        title: "Determinants as Area Scaling",
        tier: "foundation",
        status: "review",
        whyItMatters:
          "Setting det(A − λI) = 0 simply asks which values of λ squash space down so a nonzero vector collapses to zero.",
        estimatedMinutes: 3,
        linkedCourseId: "matrix-intro",
        linkedCourseTitle: "Vectors & Matrix Basics",
        formulaOrKeyCue: "det = 0 ⇔ singular",
      },
      {
        id: "linear-indep",
        title: "Linear Independence",
        tier: "bridge",
        status: "review",
        whyItMatters:
          "You can only invert P in A = PDP⁻¹ when the eigenvectors you collect don't duplicate each other's directions.",
        estimatedMinutes: 3,
        linkedCourseId: "matrix-intro",
        linkedCourseTitle: "Vectors & Matrix Basics",
        formulaOrKeyCue: "No redundant directions",
      },
      {
        id: "null-space",
        title: "Null Space & Row Reduction",
        tier: "current",
        status: "solid",
        whyItMatters:
          "Each eigenspace is just the null space of (A − λI), found by row-reducing to identify free variables.",
        estimatedMinutes: 3,
        linkedCourseTitle: "Linear Algebra",
        formulaOrKeyCue: "(A − λI)v = 0",
      },
      {
        id: "char-poly",
        title: "Characteristic Polynomial",
        tier: "current",
        status: "unchecked",
        whyItMatters:
          "Connects determinant expansion directly to eigenvalue candidates before checking geometric multiplicity.",
        estimatedMinutes: 3,
        linkedCourseTitle: "Linear Algebra",
        formulaOrKeyCue: "p(λ) = det(A − λI)",
      },
      {
        id: "target-diag",
        title: "Diagonalization (A = PDP⁻¹)",
        tier: "target",
        status: "unchecked",
        whyItMatters:
          "Turns repeated matrix multiplication into simple scalar powers along each eigenvector axis.",
        estimatedMinutes: 4,
        linkedCourseTitle: "Linear Algebra",
        formulaOrKeyCue: "Aᵏ = PDᵏP⁻¹",
      },
    ],
    edges: [
      { fromId: "poly-roots", toId: "char-poly" },
      { fromId: "det-geometry", toId: "char-poly" },
      { fromId: "char-poly", toId: "null-space" },
      { fromId: "linear-indep", toId: "target-diag" },
      { fromId: "null-space", toId: "target-diag" },
      { fromId: "char-poly", toId: "target-diag" },
    ],
  },
];

export const SEED_HISTORY: ReviewLogEntry[] = [
  {
    id: "log-1",
    timestamp: "2026-12-18T19:05:00.000Z",
    treeId: "tree-calc-2-improper",
    treeTitle: "Integration by Parts & Improper Integrals",
    nodeId: "product-rule",
    nodeTitle: "Product Rule Fluency",
    previousStatus: "review",
    nextStatus: "solid",
    score: { correct: 2, total: 2 },
  },
  {
    id: "log-2",
    timestamp: "2026-12-17T16:30:00.000Z",
    treeId: "tree-calc-2-improper",
    treeTitle: "Integration by Parts & Improper Integrals",
    nodeId: "exp-log-behavior",
    nodeTitle: "Exponential Decay & Negative Powers",
    previousStatus: "unchecked",
    nextStatus: "solid",
  },
];

export const INITIAL_APP_STATE: AppState = {
  version: 1,
  courses: SEED_COURSES,
  trees: SEED_TREES,
  activeTreeId: SEED_TREES[0].id,
  history: SEED_HISTORY,
};

export const TRACE_SAMPLES = [
  {
    label: "Mathematics · Improper Integrals",
    category: "Mathematics",
    course: "Calculus II",
    topic: "Partial Fractions & Improper Integrals",
    text: "Homework 6: Decompose (3x + 5) / (x² - x - 6) into partial fractions before integrating from 4 to ∞. Confirm whether the resulting logarithmic terms cancel or diverge as the upper limit approaches infinity.",
  },
  {
    label: "Geography · Urban Heat & GIS",
    category: "Geography",
    course: "Physical Geography & GIS",
    topic: "Spatial Autocorrelation & Urban Heat Islands",
    text: "Lab 5 Prompt: Map surface temperature anomalies across metropolitan census tracts using Choropleth classification. Discuss how modifiable areal unit problem (MAUP) and projection distortion influence your Moran's I spatial clustering result.",
  },
  {
    label: "Social Studies · Primary Sources",
    category: "Social Studies",
    course: "Modern Civics & Social Studies",
    topic: "Federalism & Reconstruction Amendments",
    text: "Seminar Essay: Compare two primary source speeches from the 1860s debating federal oversight versus state sovereignty. Evaluate historical perspective, corroboration, and how the 14th Amendment reshaped citizenship and equal protection.",
  },
  {
    label: "Social Science · Research Design",
    category: "Social Science",
    course: "Research Methods in Social Science",
    topic: "Quasi-Experimental Designs & Confounding",
    text: "Week 7 Reading: Critique a survey-based longitudinal study linking social media use and teen sleep quality. Distinguish correlation from causation, identify potential third-variable confounders, and propose a stronger operational definition.",
  },
  {
    label: "English · Literary Analysis",
    category: "English & Literature",
    course: "British Literature & Composition",
    topic: "Close Reading Unreliable Narration",
    text: "Essay 2 Rubric: Build a defensible thesis analyzing how shifts in focalization and ironic diction signal an unreliable narrator. Integrate textual evidence cleanly and address at least one competing critical interpretation.",
  },
  {
    label: "History · Industrialization",
    category: "History",
    course: "Modern World History",
    topic: "Global Trade & Industrialization",
    text: "Unit 4 Prompt: Explain how shifts from mercantilist trade networks to mechanized textile manufacturing altered labor migration and colonial resource extraction between 1750 and 1900, grounding your argument in continuity and change.",
  },
  {
    label: "Economics · Marginal Utility",
    category: "Economics",
    course: "Intermediate Microeconomics",
    topic: "Constrained Optimization with Lagrange Multipliers",
    text: "Lecture 8 Slide: Maximize U(x, y) = x^0.4 · y^0.6 subject to budget constraint Pₓx + Pᵧy = I. Take partial derivatives of the Lagrangian L(x, y, λ) = U(x, y) - λ(Pₓx + Pᵧy - I) and show that MRS equals the price ratio.",
  },
  {
    label: "Biology · Cellular Respiration",
    category: "Biology & Life Sciences",
    course: "Cell Biology",
    topic: "Chemiosmosis & Oxidative Phosphorylation",
    text: "Exam Review: Trace how NADH and FADH₂ donate electrons to the inner mitochondrial membrane chain, establishing a proton-motive gradient across ATP synthase, and explain how an uncoupler protein reduces ATP yield while raising heat.",
  },
  {
    label: "Computer Science · Graph Algorithms",
    category: "Computer Science",
    course: "Data Structures & Algorithms",
    topic: "Dijkstra's Shortest Path & Priority Queues",
    text: "Lab 4 Prompt: Implement Dijkstra's algorithm using a binary min-heap on a sparse directed graph with non-negative edge weights. Prove correctness by induction and explain why negative edges break the greedy relaxation invariant.",
  },
];
