export interface SubjectGroup {
  group: string;
  categories: string[];
}

export const SUBJECT_GROUPS: SubjectGroup[] = [
  {
    group: "Mathematics & Quantitative",
    categories: [
      "Mathematics",
      "Algebra & Calculus",
      "Statistics & Probability",
      "Data Science & Analytics",
    ],
  },
  {
    group: "Natural & Applied Sciences",
    categories: [
      "Biology & Life Sciences",
      "Chemistry",
      "Physics & Astronomy",
      "Earth & Environmental Science",
      "Ecology & Marine Science",
      "Agriculture & Food Science",
    ],
  },
  {
    group: "Computer Science & Engineering",
    categories: [
      "Computer Science",
      "Software Engineering & AI",
      "Electrical & Mechanical Engineering",
      "Civil & Industrial Engineering",
      "Biomedical Engineering",
      "Robotics & Systems",
    ],
  },
  {
    group: "Social Sciences & Geography",
    categories: [
      "Geography",
      "Human & Cultural Geography",
      "Physical Geography & GIS",
      "Social Studies",
      "Social Science",
      "Psychology",
      "Sociology",
      "Anthropology",
      "Political Science & Civics",
      "International Relations",
      "Criminology & Justice",
      "Gender & Cultural Studies",
    ],
  },
  {
    group: "History & Humanities",
    categories: [
      "History",
      "World & Regional History",
      "Archaeology & Classics",
      "Philosophy & Logic",
      "Ethics & Moral Reasoning",
      "Religious Studies",
    ],
  },
  {
    group: "English, Languages & Communication",
    categories: [
      "English & Literature",
      "Reading & Composition",
      "Creative Writing",
      "Rhetoric & Public Speaking",
      "Linguistics",
      "World Languages",
      "Media & Journalism",
      "Communication Studies",
    ],
  },
  {
    group: "Business, Economics & Law",
    categories: [
      "Economics",
      "Finance & Accounting",
      "Business & Management",
      "Marketing & Strategy",
      "Entrepreneurship",
      "Law & Legal Studies",
      "Public Policy & Administration",
    ],
  },
  {
    group: "Health, Medicine & Education",
    categories: [
      "Health Sciences & Nutrition",
      "Medicine & Pre-Med",
      "Nursing & Allied Health",
      "Public Health",
      "Kinesiology & Sports Science",
      "Education & Pedagogy",
    ],
  },
  {
    group: "Arts, Design & Architecture",
    categories: [
      "Visual Arts & Art History",
      "Graphic & Product Design",
      "Architecture & Urban Planning",
      "Music & Music Theory",
      "Theater & Performing Arts",
      "Film & Cinema Studies",
      "Photography & Digital Media",
    ],
  },
  {
    group: "Interdisciplinary & General",
    categories: [
      "Interdisciplinary Studies",
      "Research Methods",
      "Library & Information Science",
      "General Studies",
    ],
  },
];

export const ALL_SUBJECT_CATEGORIES: string[] = SUBJECT_GROUPS.flatMap(
  (group) => group.categories
);

export const CUSTOM_SUBJECT_VALUE = "__custom__";

export function getSubjectGroupName(category: string): string {
  const normalized = category.trim().toLowerCase();
  for (const group of SUBJECT_GROUPS) {
    if (group.categories.some((c) => c.toLowerCase() === normalized)) {
      return group.group;
    }
  }
  return "Custom";
}
