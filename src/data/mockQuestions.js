// DEMO DATA ONLY — question content shown before the AI backend is connected.

export const interviewTypes = ["Technical", "HR", "Behavioral", "General"];
export const fields = ["Computer Science", "Artificial Intelligence", "Software Engineering", "Data Science", "Business"];
export const experienceLevels = ["Beginner", "Intermediate", "Advanced"];
export const difficulties = ["Easy", "Medium", "Hard"];
export const questionCounts = [5, 10, 15, 20];
export const educationLevels = ["High school", "Diploma", "Bachelor's degree", "Master's degree", "PhD"];
export const topics = ["JavaScript", "React", "Data Structures", "Databases", "System Design", "Machine Learning", "Behavioral", "HR & Culture"];
export const jobRoleOptions = [
  "Frontend Developer", "Backend Developer", "Full Stack Developer", "DevOps Engineer", "QA Engineer",
  "Data Analyst", "Data Scientist", "ML Engineer", "Product Manager", "Business Analyst",
];

// Pools used by the mock "generation" so results differ by interview type / topic.
export const questionPools = {
  Technical: [
    "Explain the difference between let, const and var in JavaScript.",
    "What happens between typing a URL in the browser and seeing the page?",
    "How does the virtual DOM work, and why does React use it?",
    "Describe how you would design a URL shortening service.",
    "What is the difference between SQL and NoSQL databases? When would you pick each?",
    "Explain time complexity and give the Big-O of binary search.",
    "What is a closure? Give a practical example of where you used one.",
    "How would you find and fix a memory leak in a web application?",
    "What are REST principles, and how do they differ from GraphQL?",
    "Explain database indexing and its trade-offs.",
    "How do you handle state management in a large React application?",
    "What is the difference between authentication and authorization?",
    "Describe the event loop and how asynchronous code runs in JavaScript.",
    "How would you make a slow page load faster?",
    "What is a race condition and how can you prevent one?",
    "Explain the CAP theorem in simple terms.",
    "How do you write code that is easy to test?",
    "What is the difference between a process and a thread?",
    "How does HTTPS keep data secure?",
    "Walk me through how you would debug a failing production deployment.",
  ],
  HR: [
    "Tell me about yourself.",
    "Why do you want to work for our company?",
    "Where do you see yourself in five years?",
    "What are your salary expectations?",
    "Why should we hire you over other candidates?",
    "What is your greatest strength?",
    "What is a weakness you are working on?",
    "What kind of work environment helps you do your best work?",
    "How do you handle feedback from a manager?",
    "What motivates you at work?",
    "Why are you interested in this role in particular?",
    "How do you prioritise when everything feels urgent?",
    "What do you know about our products?",
    "Are you comfortable working in a hybrid or remote team?",
    "What would your classmates or colleagues say about you?",
    "How do you keep learning outside of class or work?",
    "Describe your ideal manager.",
    "What does success look like to you in the first 90 days?",
    "Is there anything on your CV you would like to explain?",
    "Do you have any questions for us?",
  ],
  Behavioral: [
    "Tell me about a time you disagreed with a teammate. What did you do?",
    "Describe a project that failed. What did you learn?",
    "Give an example of a tight deadline you had to meet.",
    "Tell me about a time you took the lead without being asked.",
    "Describe a situation where you had to learn something quickly.",
    "Tell me about a time you received difficult feedback.",
    "Give an example of a goal you set and how you achieved it.",
    "Describe a time you had to explain something complex to a non-technical person.",
    "Tell me about a mistake you made and how you handled it.",
    "Describe a time you had to work with someone difficult.",
    "Tell me about a decision you made with incomplete information.",
    "Give an example of when you went beyond what was expected.",
    "Describe a time you had to juggle several responsibilities.",
    "Tell me about a time you persuaded others to follow your idea.",
    "Describe a moment you had to adapt to a sudden change.",
    "Tell me about the achievement you are most proud of.",
    "Describe a time you helped a struggling teammate.",
    "Give an example of handling pressure during an exam or project.",
    "Tell me about a time you spotted a problem before others did.",
    "Describe how you handled an unclear requirement.",
  ],
  General: [
    "Walk me through your CV.",
    "What was your favourite university course and why?",
    "Describe your final-year project.",
    "How do you stay organised during a busy week?",
    "What recent trend in your field excites you most?",
    "Which tools do you use every day and why?",
    "How do you approach a problem you have never seen before?",
    "What is the best piece of advice you have received?",
    "How do you balance quality and speed?",
    "What would you like to learn in your first job?",
    "Describe a book, talk or article that changed how you work.",
    "How do you prepare for an important presentation?",
    "What does good teamwork look like to you?",
    "How do you decide what to work on first?",
    "Tell me about a hobby and what it has taught you.",
    "What makes a product great, in your opinion?",
    "How do you handle not knowing an answer in an interview?",
    "What kind of problems do you enjoy solving most?",
    "Describe a time you taught something to someone else.",
    "What would you improve about your university experience?",
  ],
};

export const questionBank = [
  { id: "q-101", text: "Explain the difference between let, const and var in JavaScript.", category: "Technical", jobRole: "Frontend Developer", difficulty: "Easy", source: "Curated", flagged: false },
  { id: "q-102", text: "How does the virtual DOM work, and why does React use it?", category: "Technical", jobRole: "Frontend Developer", difficulty: "Medium", source: "AI", flagged: false },
  { id: "q-103", text: "Describe how you would design a URL shortening service.", category: "Technical", jobRole: "Backend Developer", difficulty: "Hard", source: "Curated", flagged: false },
  { id: "q-104", text: "Explain database indexing and its trade-offs.", category: "Technical", jobRole: "Backend Developer", difficulty: "Medium", source: "AI", flagged: false },
  { id: "q-105", text: "What is React and why is React React?", category: "Technical", jobRole: "Frontend Developer", difficulty: "Easy", source: "AI", flagged: true, flagReason: "Unclear, repetitive wording" },
  { id: "q-106", text: "Tell me about a time you disagreed with a teammate. What did you do?", category: "Behavioral", jobRole: "Product Manager", difficulty: "Medium", source: "Curated", flagged: false },
  { id: "q-107", text: "Why do you want to work for our company?", category: "HR", jobRole: "Business Analyst", difficulty: "Easy", source: "Curated", flagged: false },
  { id: "q-108", text: "How would you evaluate a classification model on imbalanced data?", category: "Technical", jobRole: "ML Engineer", difficulty: "Hard", source: "AI", flagged: false },
  { id: "q-109", text: "Explain the bias–variance trade-off.", category: "Technical", jobRole: "Data Scientist", difficulty: "Medium", source: "Curated", flagged: false },
  { id: "q-110", text: "Write the SQL for everything in a database.", category: "Technical", jobRole: "Data Analyst", difficulty: "Medium", source: "AI", flagged: true, flagReason: "Too vague to answer" },
  { id: "q-111", text: "How would you prioritise features for a product with limited engineering time?", category: "General", jobRole: "Product Manager", difficulty: "Medium", source: "AI", flagged: false },
  { id: "q-112", text: "Describe a project that failed. What did you learn?", category: "Behavioral", jobRole: "Full Stack Developer", difficulty: "Easy", source: "Curated", flagged: false },
  { id: "q-113", text: "What is CI/CD and why does it matter?", category: "Technical", jobRole: "DevOps Engineer", difficulty: "Easy", source: "Curated", flagged: false },
  { id: "q-114", text: "How do you design a test plan for a checkout flow?", category: "Technical", jobRole: "QA Engineer", difficulty: "Medium", source: "AI", flagged: false },
  { id: "q-115", text: "Where do you see yourself in five years?", category: "HR", jobRole: "Frontend Developer", difficulty: "Easy", source: "Curated", flagged: false },
  { id: "q-116", text: "Explain joins in SQL with an example of each type.", category: "Technical", jobRole: "Data Analyst", difficulty: "Easy", source: "Curated", flagged: false },
  { id: "q-117", text: "Describe a tight deadline you had to meet.", category: "Behavioral", jobRole: "Backend Developer", difficulty: "Easy", source: "AI", flagged: false },
  { id: "q-118", text: "What salary do you deserve and why are others paid less?", category: "HR", jobRole: "Business Analyst", difficulty: "Medium", source: "AI", flagged: true, flagReason: "Inappropriate framing" },
  { id: "q-119", text: "How would you scale a service from 1,000 to 1,000,000 users?", category: "Technical", jobRole: "Full Stack Developer", difficulty: "Hard", source: "Curated", flagged: false },
  { id: "q-120", text: "How do you approach a problem you have never seen before?", category: "General", jobRole: "Data Scientist", difficulty: "Easy", source: "Curated", flagged: false },
];

export const workerQuestionSets = [
  {
    id: "qs-1", title: "Frontend Developer — Technical, Medium", jobRole: "Frontend Developer", assignedOn: "2026-12-07",
    questions: [
      { id: "qs-1-1", text: "How does the virtual DOM work, and why does React use it?", difficulty: "Medium", flagged: false, suggestion: "" },
      { id: "qs-1-2", text: "What is React and why is React React?", difficulty: "Easy", flagged: false, suggestion: "" },
      { id: "qs-1-3", text: "How do you handle state management in a large React application?", difficulty: "Medium", flagged: false, suggestion: "" },
      { id: "qs-1-4", text: "How would you make a slow page load faster?", difficulty: "Medium", flagged: false, suggestion: "" },
    ],
  },
  {
    id: "qs-2", title: "Data Analyst — Technical, Easy", jobRole: "Data Analyst", assignedOn: "2026-12-08",
    questions: [
      { id: "qs-2-1", text: "Explain joins in SQL with an example of each type.", difficulty: "Easy", flagged: false, suggestion: "" },
      { id: "qs-2-2", text: "Write the SQL for everything in a database.", difficulty: "Medium", flagged: false, suggestion: "" },
      { id: "qs-2-3", text: "How would you explain a drop in weekly sales to a manager?", difficulty: "Easy", flagged: false, suggestion: "" },
    ],
  },
  {
    id: "qs-3", title: "Product Manager — Behavioral, Medium", jobRole: "Product Manager", assignedOn: "2026-12-09",
    questions: [
      { id: "qs-3-1", text: "Tell me about a time you disagreed with a teammate. What did you do?", difficulty: "Medium", flagged: false, suggestion: "" },
      { id: "qs-3-2", text: "How would you prioritise features for a product with limited engineering time?", difficulty: "Medium", flagged: false, suggestion: "" },
      { id: "qs-3-3", text: "Describe a decision you made with incomplete information.", difficulty: "Hard", flagged: false, suggestion: "" },
    ],
  },
];
