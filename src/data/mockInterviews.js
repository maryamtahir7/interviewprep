// DEMO DATA ONLY — sample sessions and evaluations for frontend demonstration.

export const interviews = [
  { id: "int-1014", date: "2026-12-09", jobRole: "Frontend Developer", type: "Technical", difficulty: "Medium", score: 86, status: "Completed", questions: 10 },
  { id: "int-1013", date: "2026-12-06", jobRole: "Frontend Developer", type: "Behavioral", difficulty: "Medium", score: 81, status: "Completed", questions: 5 },
  { id: "int-1012", date: "2026-12-03", jobRole: "Full Stack Developer", type: "Technical", difficulty: "Hard", score: 72, status: "Completed", questions: 10 },
  { id: "int-1011", date: "2026-11-29", jobRole: "Frontend Developer", type: "HR", difficulty: "Easy", score: 88, status: "Completed", questions: 5 },
  { id: "int-1010", date: "2026-11-25", jobRole: "Frontend Developer", type: "Technical", difficulty: "Medium", score: null, status: "In progress", questions: 15 },
  { id: "int-1009", date: "2026-11-21", jobRole: "Backend Developer", type: "Technical", difficulty: "Hard", score: 68, status: "Completed", questions: 10 },
  { id: "int-1008", date: "2026-11-16", jobRole: "Frontend Developer", type: "General", difficulty: "Easy", score: 83, status: "Completed", questions: 5 },
  { id: "int-1007", date: "2026-11-11", jobRole: "Frontend Developer", type: "Behavioral", difficulty: "Medium", score: 77, status: "Completed", questions: 10 },
  { id: "int-1006", date: "2026-11-05", jobRole: "Full Stack Developer", type: "Technical", difficulty: "Medium", score: 74, status: "Completed", questions: 10 },
  { id: "int-1005", date: "2026-10-30", jobRole: "Frontend Developer", type: "HR", difficulty: "Easy", score: null, status: "Abandoned", questions: 5 },
  { id: "int-1004", date: "2026-10-24", jobRole: "Frontend Developer", type: "Technical", difficulty: "Easy", score: 79, status: "Completed", questions: 5 },
  { id: "int-1003", date: "2026-10-17", jobRole: "Backend Developer", type: "Technical", difficulty: "Medium", score: 65, status: "Completed", questions: 10 },
  { id: "int-1002", date: "2026-10-09", jobRole: "Frontend Developer", type: "Behavioral", difficulty: "Easy", score: 71, status: "Completed", questions: 5 },
  { id: "int-1001", date: "2026-10-02", jobRole: "Frontend Developer", type: "Technical", difficulty: "Easy", score: 62, status: "Completed", questions: 5 },
];

export const platformSessions = [
  { id: "ses-5016", user: "Ayesha Khan", type: "Technical", jobRole: "Frontend Developer", date: "2026-12-10", score: 86, status: "Completed", questions: 10, reviewer: "Bilal Ahmed" },
  { id: "ses-5015", user: "Fatima Noor", type: "Technical", jobRole: "Data Analyst", date: "2026-12-10", score: 91, status: "Completed", questions: 10, reviewer: "Sana Yousaf" },
  { id: "ses-5014", user: "Hamza Tariq", type: "Behavioral", jobRole: "Backend Developer", date: "2026-12-09", score: null, status: "In progress", questions: 5, reviewer: "—" },
  { id: "ses-5013", user: "Zainab Hussain", type: "Technical", jobRole: "ML Engineer", date: "2026-12-09", score: 82, status: "Under review", questions: 15, reviewer: "Sana Yousaf" },
  { id: "ses-5012", user: "Ali Raza", type: "HR", jobRole: "Full Stack Developer", date: "2026-12-08", score: 77, status: "Completed", questions: 5, reviewer: "Kamran Shah" },
  { id: "ses-5011", user: "Hira Baig", type: "Technical", jobRole: "Data Scientist", date: "2026-12-08", score: 89, status: "Completed", questions: 10, reviewer: "Sana Yousaf" },
  { id: "ses-5010", user: "Maryam Siddiqui", type: "General", jobRole: "Marketing Associate", date: "2026-12-07", score: 70, status: "Completed", questions: 5, reviewer: "Faisal Qureshi" },
  { id: "ses-5009", user: "Danish Iqbal", type: "Technical", jobRole: "DevOps Engineer", date: "2026-12-07", score: null, status: "Abandoned", questions: 10, reviewer: "—" },
  { id: "ses-5008", user: "Noor Fatima", type: "Behavioral", jobRole: "ML Engineer", date: "2026-12-06", score: 79, status: "Under review", questions: 5, reviewer: "Kamran Shah" },
  { id: "ses-5007", user: "Saad Mehmood", type: "HR", jobRole: "Business Analyst", date: "2026-12-05", score: 68, status: "Completed", questions: 5, reviewer: "Faisal Qureshi" },
  { id: "ses-5006", user: "Taha Sheikh", type: "Technical", jobRole: "Backend Developer", date: "2026-12-05", score: 72, status: "Completed", questions: 10, reviewer: "Mehwish Anwar" },
  { id: "ses-5005", user: "Ayesha Khan", type: "Behavioral", jobRole: "Frontend Developer", date: "2026-12-04", score: 81, status: "Completed", questions: 5, reviewer: "Kamran Shah" },
  { id: "ses-5004", user: "Usman Riaz", type: "General", jobRole: "Product Manager", date: "2026-12-03", score: 61, status: "Completed", questions: 5, reviewer: "Faisal Qureshi" },
  { id: "ses-5003", user: "Fatima Noor", type: "Technical", jobRole: "Data Analyst", date: "2026-12-02", score: 85, status: "Completed", questions: 15, reviewer: "Sana Yousaf" },
  { id: "ses-5002", user: "Omar Farooq", type: "Technical", jobRole: "QA Engineer", date: "2026-12-01", score: 58, status: "Completed", questions: 5, reviewer: "Mehwish Anwar" },
  { id: "ses-5001", user: "Iqra Javed", type: "HR", jobRole: "Frontend Developer", date: "2026-11-30", score: 54, status: "Completed", questions: 5, reviewer: "Kamran Shah" },
];

// Sample evaluation shown on every results page until real AI evaluation exists.
export const sampleEvaluation = {
  criteria: [
    { key: "relevance", label: "Relevance", score: 88 },
    { key: "technical", label: "Technical accuracy", score: 79 },
    { key: "clarity", label: "Clarity", score: 84 },
    { key: "completeness", label: "Completeness", score: 73 },
    { key: "communication", label: "Communication", score: 86 },
  ],
  strengths: [
    "Answers stay focused on the question that was asked.",
    "Clear structure: you state your point, then support it with an example.",
    "Confident, natural tone with good use of technical vocabulary.",
  ],
  weaknesses: [
    "Some answers stop before covering trade-offs or edge cases.",
    "Examples are sometimes generic rather than drawn from your own projects.",
    "A few definitions were slightly imprecise under harder questions.",
  ],
  suggestions: [
    "Use the STAR method (Situation, Task, Action, Result) for behavioural answers.",
    "Finish technical answers with one trade-off and when you would choose differently.",
    "Prepare two project stories you can adapt to several questions.",
    "Practise harder questions with a timer to build fluency under pressure.",
  ],
  improvedAnswer: {
    question: "How does the virtual DOM work, and why does React use it?",
    original:
      "The virtual DOM is a copy of the DOM that React uses so that things are faster when the page changes.",
    improved:
      "The virtual DOM is a lightweight in-memory description of the UI. When state changes, React builds a new virtual tree, compares it with the previous one, and applies only the differences to the real DOM. Because real DOM updates are expensive, batching and minimising them keeps the UI responsive. The trade-off is extra memory and comparison work, which is why keys and memoisation matter in large lists.",
  },
};

// ---- Worker-facing demo data ----

export const workerAssignedSessions = [
  { id: "ses-5016", user: "Ayesha Khan", jobRole: "Frontend Developer", type: "Technical", assignedOn: "2026-12-10", status: "Pending" },
  { id: "ses-5006", user: "Taha Sheikh", jobRole: "Backend Developer", type: "Technical", assignedOn: "2026-12-09", status: "Pending" },
  { id: "ses-5012", user: "Ali Raza", jobRole: "Full Stack Developer", type: "HR", assignedOn: "2026-12-08", status: "In review" },
  { id: "ses-5002", user: "Omar Farooq", jobRole: "QA Engineer", type: "Technical", assignedOn: "2026-12-07", status: "In review" },
  { id: "ses-4990", user: "Hamza Tariq", jobRole: "Backend Developer", type: "Technical", assignedOn: "2026-12-05", status: "Completed" },
  { id: "ses-4984", user: "Iqra Javed", jobRole: "Frontend Developer", type: "Behavioral", assignedOn: "2026-12-03", status: "Completed" },
  { id: "ses-4979", user: "Danish Iqbal", jobRole: "DevOps Engineer", type: "Technical", assignedOn: "2026-12-01", status: "Completed" },
];

export const workerEvaluations = [
  {
    id: "ev-1", sessionId: "ses-5016", user: "Ayesha Khan", jobRole: "Frontend Developer",
    question: "How does the virtual DOM work, and why does React use it?",
    answer: "The virtual DOM is a copy of the real DOM kept in memory. When state changes React creates a new copy, compares it with the old one and only updates the parts of the page that changed. This is faster than re-rendering everything.",
    aiEvaluation: { score: 78, summary: "Accurate overview of diffing. Missing trade-offs (memory cost, keys) and no concrete example." },
  },
  {
    id: "ev-2", sessionId: "ses-5006", user: "Taha Sheikh", jobRole: "Backend Developer",
    question: "Explain database indexing and its trade-offs.",
    answer: "An index is like the index of a book, it lets the database find rows quickly without scanning the whole table. The downside is that inserts become slower and it uses more disk space.",
    aiEvaluation: { score: 82, summary: "Good analogy and correct trade-offs. Could mention index types and when an index is ignored." },
  },
  {
    id: "ev-3", sessionId: "ses-5012", user: "Ali Raza", jobRole: "Full Stack Developer",
    question: "Tell me about a time you disagreed with a teammate. What did you do?",
    answer: "In my final year project my teammate wanted to use a different framework. We argued for a while and then I just did it my way because the deadline was close.",
    aiEvaluation: { score: 55, summary: "Describes the situation but shows little collaboration. No clear result or reflection." },
  },
  {
    id: "ev-4", sessionId: "ses-5002", user: "Omar Farooq", jobRole: "QA Engineer",
    question: "How do you design a test plan for a checkout flow?",
    answer: "I would list the main paths like adding to cart, paying with card and getting a confirmation, then add negative cases such as declined cards and empty carts, and finally run it on mobile and desktop.",
    aiEvaluation: { score: 74, summary: "Covers happy and negative paths. Missing prioritisation, data setup and regression strategy." },
  },
];

export const workerReviewHistory = [
  { id: "rv-318", user: "Hamza Tariq", jobRole: "Backend Developer", type: "Technical", reviewedOn: "2026-12-06", aiScore: 71, finalScore: 74 },
  { id: "rv-317", user: "Iqra Javed", jobRole: "Frontend Developer", type: "Behavioral", reviewedOn: "2026-12-04", aiScore: 58, finalScore: 54 },
  { id: "rv-316", user: "Danish Iqbal", jobRole: "DevOps Engineer", type: "Technical", reviewedOn: "2026-12-02", aiScore: 76, finalScore: 76 },
  { id: "rv-315", user: "Ali Raza", jobRole: "Full Stack Developer", type: "Technical", reviewedOn: "2026-11-30", aiScore: 80, finalScore: 78 },
  { id: "rv-314", user: "Ayesha Khan", jobRole: "Frontend Developer", type: "HR", reviewedOn: "2026-11-29", aiScore: 85, finalScore: 88 },
  { id: "rv-313", user: "Taha Sheikh", jobRole: "Backend Developer", type: "Behavioral", reviewedOn: "2026-11-27", aiScore: 69, finalScore: 70 },
  { id: "rv-312", user: "Omar Farooq", jobRole: "QA Engineer", type: "General", reviewedOn: "2026-11-25", aiScore: 62, finalScore: 60 },
  { id: "rv-311", user: "Hira Baig", jobRole: "Data Scientist", type: "Technical", reviewedOn: "2026-11-22", aiScore: 90, finalScore: 89 },
];

export const workerActivity = [
  { id: "wa-1", text: "Submitted review for Hamza Tariq — Backend Developer", when: "2026-12-06" },
  { id: "wa-2", text: "Flagged a question in “Data Analyst — Technical, Easy”", when: "2026-12-05" },
  { id: "wa-3", text: "Submitted review for Iqra Javed — Frontend Developer", when: "2026-12-04" },
  { id: "wa-4", text: "Suggested an improvement to a Product Manager question", when: "2026-12-03" },
  { id: "wa-5", text: "Submitted review for Danish Iqbal — DevOps Engineer", when: "2026-12-02" },
];
