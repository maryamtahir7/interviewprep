// DEMO DATA ONLY — replaced by real API responses once the backend exists.

export const demoAccounts = {
  user: {
    id: "u-1001",
    role: "user",
    name: "Ayesha Khan",
    email: "ayesha.khan@example.com",
    education: "Bachelor's degree",
    university: "National University of Sciences & Technology",
    fieldOfStudy: "Computer Science",
    experienceLevel: "Beginner",
    targetRole: "Frontend Developer",
    skills: ["JavaScript", "React", "HTML & CSS", "Git", "SQL", "Communication"],
    bio: "Final-year CS student preparing for graduate frontend roles.",
  },
  worker: {
    id: "w-2001",
    role: "worker",
    name: "Bilal Ahmed",
    email: "bilal.ahmed@example.com",
    specialty: "Software Engineering",
    experienceLevel: "Senior reviewer",
    skills: ["Technical interviews", "System design", "Feedback writing"],
    bio: "Reviews technical interview sessions and curates question sets.",
  },
  admin: {
    id: "a-3001",
    role: "admin",
    name: "Sara Malik",
    email: "sara.malik@example.com",
    title: "Platform Administrator",
    bio: "Manages users, reviewers and the question bank.",
  },
};

export const users = [
  { id: "u-1001", name: "Ayesha Khan", email: "ayesha.khan@example.com", field: "Computer Science", targetRole: "Frontend Developer", status: "Active", joined: "2026-09-02", interviews: 14, avgScore: 78 },
  { id: "u-1002", name: "Hamza Tariq", email: "hamza.tariq@example.com", field: "Software Engineering", targetRole: "Backend Developer", status: "Active", joined: "2026-09-05", interviews: 9, avgScore: 71 },
  { id: "u-1003", name: "Fatima Noor", email: "fatima.noor@example.com", field: "Data Science", targetRole: "Data Analyst", status: "Active", joined: "2026-09-11", interviews: 21, avgScore: 84 },
  { id: "u-1004", name: "Usman Riaz", email: "usman.riaz@example.com", field: "Business", targetRole: "Product Manager", status: "Inactive", joined: "2026-09-14", interviews: 3, avgScore: 62 },
  { id: "u-1005", name: "Zainab Hussain", email: "zainab.hussain@example.com", field: "Artificial Intelligence", targetRole: "ML Engineer", status: "Active", joined: "2026-09-20", interviews: 17, avgScore: 81 },
  { id: "u-1006", name: "Ali Raza", email: "ali.raza@example.com", field: "Computer Science", targetRole: "Full Stack Developer", status: "Active", joined: "2026-09-28", interviews: 12, avgScore: 74 },
  { id: "u-1007", name: "Maryam Siddiqui", email: "maryam.siddiqui@example.com", field: "Business", targetRole: "Marketing Associate", status: "Active", joined: "2026-10-03", interviews: 6, avgScore: 69 },
  { id: "u-1008", name: "Omar Farooq", email: "omar.farooq@example.com", field: "Software Engineering", targetRole: "QA Engineer", status: "Inactive", joined: "2026-10-09", interviews: 2, avgScore: 58 },
  { id: "u-1009", name: "Hira Baig", email: "hira.baig@example.com", field: "Data Science", targetRole: "Data Scientist", status: "Active", joined: "2026-10-16", interviews: 19, avgScore: 86 },
  { id: "u-1010", name: "Danish Iqbal", email: "danish.iqbal@example.com", field: "Computer Science", targetRole: "DevOps Engineer", status: "Active", joined: "2026-10-22", interviews: 8, avgScore: 73 },
  { id: "u-1011", name: "Noor Fatima", email: "noor.fatima@example.com", field: "Artificial Intelligence", targetRole: "ML Engineer", status: "Active", joined: "2026-11-01", interviews: 11, avgScore: 77 },
  { id: "u-1012", name: "Saad Mehmood", email: "saad.mehmood@example.com", field: "Business", targetRole: "Business Analyst", status: "Active", joined: "2026-11-08", interviews: 5, avgScore: 66 },
  { id: "u-1013", name: "Iqra Javed", email: "iqra.javed@example.com", field: "Software Engineering", targetRole: "Frontend Developer", status: "Inactive", joined: "2026-11-19", interviews: 1, avgScore: 54 },
  { id: "u-1014", name: "Taha Sheikh", email: "taha.sheikh@example.com", field: "Computer Science", targetRole: "Backend Developer", status: "Active", joined: "2026-12-01", interviews: 4, avgScore: 70 },
];

export const workers = [
  { id: "w-2001", name: "Bilal Ahmed", email: "bilal.ahmed@example.com", specialty: "Software Engineering", status: "Active", assigned: 6, completed: 48, joined: "2026-08-12", currentTask: "Frontend Developer sessions" },
  { id: "w-2002", name: "Sana Yousaf", email: "sana.yousaf@example.com", specialty: "Data Science", status: "Active", assigned: 4, completed: 37, joined: "2026-08-20", currentTask: "Data Analyst question set" },
  { id: "w-2003", name: "Kamran Shah", email: "kamran.shah@example.com", specialty: "HR & Behavioral", status: "Active", assigned: 7, completed: 52, joined: "2026-09-01", currentTask: "Behavioral answer reviews" },
  { id: "w-2004", name: "Rabia Aslam", email: "rabia.aslam@example.com", specialty: "Artificial Intelligence", status: "Inactive", assigned: 0, completed: 19, joined: "2026-09-15", currentTask: "" },
  { id: "w-2005", name: "Faisal Qureshi", email: "faisal.qureshi@example.com", specialty: "Business", status: "Active", assigned: 3, completed: 24, joined: "2026-10-04", currentTask: "Product Manager sessions" },
  { id: "w-2006", name: "Mehwish Anwar", email: "mehwish.anwar@example.com", specialty: "Software Engineering", status: "Active", assigned: 5, completed: 31, joined: "2026-10-18", currentTask: "Flagged question review" },
];

export const reviewTasks = [
  "Frontend Developer sessions",
  "Backend Developer sessions",
  "Data Analyst question set",
  "Behavioral answer reviews",
  "Product Manager sessions",
  "Flagged question review",
];

export const jobRoles = [
  { id: "r-1", title: "Frontend Developer", category: "Engineering", questions: 142 },
  { id: "r-2", title: "Backend Developer", category: "Engineering", questions: 128 },
  { id: "r-3", title: "Full Stack Developer", category: "Engineering", questions: 117 },
  { id: "r-4", title: "DevOps Engineer", category: "Engineering", questions: 64 },
  { id: "r-5", title: "QA Engineer", category: "Engineering", questions: 58 },
  { id: "r-6", title: "Data Analyst", category: "Data & AI", questions: 96 },
  { id: "r-7", title: "Data Scientist", category: "Data & AI", questions: 88 },
  { id: "r-8", title: "ML Engineer", category: "Data & AI", questions: 73 },
  { id: "r-9", title: "Product Manager", category: "Business", questions: 81 },
  { id: "r-10", title: "Business Analyst", category: "Business", questions: 67 },
  { id: "r-11", title: "Marketing Associate", category: "Business", questions: 45 },
  { id: "r-12", title: "UI/UX Designer", category: "Design", questions: 52 },
];

export const roleCategories = ["Engineering", "Data & AI", "Business", "Design"];
