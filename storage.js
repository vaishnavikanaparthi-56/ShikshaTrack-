const STORAGE_KEY = "shikshaTrackData";

export function localDateString(date = new Date()) {
  const localDate = new Date(date.getTime() - date.getTimezoneOffset() * 60000);
  return localDate.toISOString().slice(0, 10);
}

const today = localDateString();
const previousSessionDate = new Date();
previousSessionDate.setDate(previousSessionDate.getDate() - 3);
const previousSession = localDateString(previousSessionDate);

const initialData = {
  profile: { name: "Ananya Mehta", role: "Program Coordinator", organization: "Udaan Learning Foundation", email: "ananya@udaan.org" },
  preferences: { compact: false },
  completedActivities: 28,
  students: [
    { id: "ST-2401", name: "Aarav Sharma", programId: "prg-literacy", enrollmentDate: "2025-01-15", status: "Active" },
    { id: "ST-2402", name: "Diya Patel", programId: "prg-stem", enrollmentDate: "2025-02-03", status: "Active" },
    { id: "ST-2403", name: "Kabir Verma", programId: "prg-literacy", enrollmentDate: "2025-02-18", status: "Active" },
    { id: "ST-2404", name: "Meera Iyer", programId: "prg-digital", enrollmentDate: "2025-03-08", status: "Active" },
    { id: "ST-2405", name: "Ishaan Gupta", programId: "prg-stem", enrollmentDate: "2025-03-21", status: "Active" },
    { id: "ST-2406", name: "Anaya Das", programId: "prg-literacy", enrollmentDate: "2025-04-04", status: "Active" },
    { id: "ST-2407", name: "Rohan Nair", programId: "prg-digital", enrollmentDate: "2025-04-16", status: "On hold" },
    { id: "ST-2408", name: "Sara Khan", programId: "prg-stem", enrollmentDate: "2025-05-02", status: "Active" }
  ],
  programs: [
    { id: "prg-literacy", name: "Foundational Literacy", description: "Building reading, writing and language confidence for young learners.", students: 32, progress: 72, status: "In progress", color: "blue" },
    { id: "prg-stem", name: "STEM Explorers", description: "Hands-on science, mathematics and creative problem-solving.", students: 24, progress: 48, status: "In progress", color: "purple" },
    { id: "prg-digital", name: "Digital Skills Lab", description: "Practical computer and digital literacy for the next generation.", students: 18, progress: 86, status: "In progress", color: "orange" },
    { id: "prg-arts", name: "Creative Arts Club", description: "A welcoming space for expression, art and community.", students: 16, progress: 100, status: "Completed", color: "green" }
  ],
  attendance: [
    { id: "att-1", studentId: "ST-2401", date: today, status: "Present" },
    { id: "att-2", studentId: "ST-2402", date: today, status: "Present" },
    { id: "att-3", studentId: "ST-2403", date: today, status: "Absent" },
    { id: "att-4", studentId: "ST-2404", date: today, status: "Present" },
    { id: "att-5", studentId: "ST-2405", date: today, status: "Present" },
    { id: "att-6", studentId: "ST-2406", date: today, status: "Present" },
    { id: "att-7", studentId: "ST-2407", date: today, status: "Absent" },
    { id: "att-8", studentId: "ST-2408", date: today, status: "Present" },
    { id: "att-9", studentId: "ST-2401", date: previousSession, status: "Present" },
    { id: "att-10", studentId: "ST-2402", date: previousSession, status: "Absent" },
    { id: "att-11", studentId: "ST-2403", date: previousSession, status: "Present" },
    { id: "att-12", studentId: "ST-2404", date: previousSession, status: "Present" },
    { id: "att-13", studentId: "ST-2405", date: previousSession, status: "Present" },
    { id: "att-14", studentId: "ST-2406", date: previousSession, status: "Present" },
    { id: "att-15", studentId: "ST-2407", date: previousSession, status: "Present" },
    { id: "att-16", studentId: "ST-2408", date: previousSession, status: "Present" }
  ],
  activity: [
    { title: "New student enrolled", detail: "Sara Khan joined STEM Explorers", time: "2 hours ago", icon: "user", color: "blue" },
    { title: "Attendance updated", detail: "Foundational Literacy · 8 students", time: "Yesterday", icon: "check", color: "green" },
    { title: "Program milestone reached", detail: "Digital Skills Lab is now 86% complete", time: "2 days ago", icon: "flag", color: "orange" },
    { title: "Learning kits distributed", detail: "24 kits delivered to STEM Explorers", time: "3 days ago", icon: "book", color: "purple" }
  ]
};

function copyInitialData() {
  return JSON.parse(JSON.stringify(initialData));
}

export function loadData() {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (!saved) return copyInitialData();
    const parsed = JSON.parse(saved);
    // Merge current defaults so future app versions can add fields to existing saved data.
    return {
      ...copyInitialData(),
      ...parsed,
      profile: { ...initialData.profile, ...parsed.profile },
      preferences: { ...initialData.preferences, ...parsed.preferences },
      students: Array.isArray(parsed.students) ? parsed.students : copyInitialData().students,
      programs: Array.isArray(parsed.programs) ? parsed.programs : copyInitialData().programs,
      attendance: Array.isArray(parsed.attendance) ? parsed.attendance : copyInitialData().attendance,
      activity: Array.isArray(parsed.activity) ? parsed.activity : copyInitialData().activity
    };
  } catch (error) {
    console.error("Could not read ShikshaTrack data from local storage.", error);
    return copyInitialData();
  }
}

export function saveData(data) {
  try {
    // This project is a single-browser demo; real NGO records belong on a secure backend.
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
    return true;
  } catch (error) {
    console.error("Could not save ShikshaTrack data to local storage.", error);
    return false;
  }
}

export function escapeHTML(value) {
  return String(value ?? "").replace(/[&<>"']/g, character => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[character]);
}

export function formatDate(value) {
  if (!value) return "—";
  return new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${value}T00:00:00`));
}

export function averageAttendance(data) {
  if (!data.attendance.length) return 0;
  const present = data.attendance.filter(record => record.status === "Present").length;
  return Math.round((present / data.attendance.length) * 100);
}
