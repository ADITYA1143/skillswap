export const SKILL_CATEGORIES = [
  "Web Development",
  "Programming",
  "Data Science",
  "Artificial Intelligence",
  "UI/UX Design",
  "Graphic Design",
  "Languages",
  "Photography",
  "Communication",
  "Music",
  "Business and Management",
  "Other",
];

export const PROFICIENCY_LEVELS = [
  "Beginner",
  "Intermediate",
  "Advanced",
  "Expert",
];

export const WANTED_LEVELS = [
  "Complete Beginner",
  "Beginner",
  "Intermediate",
  "Advanced",
];

export const EXPERIENCE_LEVELS = ["Beginner", "Intermediate", "Advanced"];

export const AVAILABILITY_OPTIONS = [
  "Flexible",
  "Weekdays",
  "Weekends",
  "Evenings",
  "Mornings",
];

export const LEARNING_PREFERENCE_OPTIONS = [
  "1-on-1 Video Call",
  "Hands-on Projects",
  "Pair Programming",
  "Code & Portfolio Review",
  "Structured Lessons",
  "Casual Practice",
];

export const COMMON_SKILLS = [
  { name: "React", category: "Web Development" },
  { name: "Node.js", category: "Web Development" },
  { name: "HTML", category: "Web Development" },
  { name: "CSS", category: "Web Development" },
  { name: "Tailwind CSS", category: "Web Development" },
  { name: "Next.js", category: "Web Development" },
  { name: "MongoDB", category: "Web Development" },
  { name: "Express.js", category: "Web Development" },
  { name: "JavaScript", category: "Programming" },
  { name: "TypeScript", category: "Programming" },
  { name: "Python", category: "Programming" },
  { name: "Java", category: "Programming" },
  { name: "C++", category: "Programming" },
  { name: "SQL", category: "Programming" },
  { name: "Data Structures & Algorithms", category: "Programming" },
  { name: "Data Analysis", category: "Data Science" },
  { name: "Pandas", category: "Data Science" },
  { name: "Power BI", category: "Data Science" },
  { name: "Machine Learning", category: "Artificial Intelligence" },
  { name: "Deep Learning", category: "Artificial Intelligence" },
  { name: "Prompt Engineering", category: "Artificial Intelligence" },
  { name: "Figma", category: "UI/UX Design" },
  { name: "UI/UX Design", category: "UI/UX Design" },
  { name: "Wireframing", category: "UI/UX Design" },
  { name: "Adobe Photoshop", category: "Graphic Design" },
  { name: "Illustrator", category: "Graphic Design" },
  { name: "Canva", category: "Graphic Design" },
  { name: "English", category: "Languages" },
  { name: "Spanish", category: "Languages" },
  { name: "Japanese", category: "Languages" },
  { name: "French", category: "Languages" },
  { name: "Photography", category: "Photography" },
  { name: "Photo Editing", category: "Photography" },
  { name: "Public Speaking", category: "Communication" },
  { name: "Presentation Skills", category: "Communication" },
  { name: "Interview Prep", category: "Communication" },
  { name: "Guitar", category: "Music" },
  { name: "Piano", category: "Music" },
  { name: "Music Theory", category: "Music" },
  { name: "Product Management", category: "Business and Management" },
  { name: "Digital Marketing", category: "Business and Management" },
];

/**
 * Normalizes a skill name for duplicate detection and matching comparisons.
 */
export const normalizeSkillName = (name) => {
  if (typeof name !== "string") return "";
  return name.trim().replace(/\s+/g, " ").toLowerCase();
};
