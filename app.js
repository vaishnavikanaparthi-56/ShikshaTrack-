import { loadData, saveData, escapeHTML, averageAttendance, localDateString } from "./storage.js";
import { renderDashboard, renderReports } from "./dashboard.js";
import { renderStudents } from "./students.js";
import { renderPrograms } from "./programs.js";
import { renderAttendance } from "./attendance.js";

const data = loadData();
const pageContent = document.querySelector("#page-content");
const dialog = document.querySelector("#record-dialog");
const form = document.querySelector("#record-form");
const fieldContainer = document.querySelector("#dialog-fields");
let editingId = null;
let currentFormType = "";
let toastTimer;

const icons = {
  grid: '<svg viewBox="0 0 24 24"><rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/></svg>',
  users: '<svg viewBox="0 0 24 24"><circle cx="9" cy="8" r="3.5"/><path d="M2.5 20v-1.6a6.5 6.5 0 0 1 13 0V20zM16 4.8a3.5 3.5 0 0 1 0 6.7m2 3a5 5 0 0 1 3.5 4.8V20h-3"/></svg>',
  book: '<svg viewBox="0 0 24 24"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 1 4 17.5zM4 5.5v12M8 7h8M8 11h7"/></svg>',
  calendar: '<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18M8 14h.01M12 14h.01M16 14h.01M8 17h.01M12 17h.01"/></svg>',
  chart: '<svg viewBox="0 0 24 24"><path d="M4 20V10m5 10V4m5 16v-7m5 7V7M2 20h20"/></svg>',
  settings: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="3"/><path d="m19.4 15 .1.1 1.4 1.1-1.4 2.4-1.7-.7a8 8 0 0 1-1.5.9l-.3 1.8h-2.8l-.3-1.8a8 8 0 0 1-1.5-.9l-1.7.7-1.4-2.4 1.4-1.1a7 7 0 0 1 0-1.8l-1.4-1.1 1.4-2.4 1.7.7a8 8 0 0 1 1.5-.9l.3-1.8h2.8l.3 1.8a8 8 0 0 1 1.5.9l1.7-.7 1.4 2.4-1.4 1.1a7 7 0 0 1 0 1.8Z"/></svg>',
  bell: '<svg viewBox="0 0 24 24"><path d="M18 9a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9M10 21h4"/></svg>',
  search: '<svg viewBox="0 0 24 24"><circle cx="10.8" cy="10.8" r="6.8"/><path d="m16 16 4.5 4.5"/></svg>'
};

function renderIcons(root = document) {
  root.querySelectorAll("[data-icon]").forEach(element => {
    const markup = icons[element.dataset.icon];
    if (markup) element.innerHTML = markup;
  });
}

function toast(message, type = "success") {
  const region = document.querySelector("#toast-region");
  region.innerHTML = `<div class="toast toast-${type}" role="status"><span>${type === "success" ? "✓" : "!"}</span>${escapeHTML(message)}</div>`;
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => { region.innerHTML = ""; }, 3400);
}

function persist(message) {
  if (!saveData(data)) {
    toast("Your changes could not be saved. Check browser storage settings.", "error");
    return false;
  }
  if (message) toast(message);
  return true;
}

function pageName(page) {
  return ({ dashboard: "Dashboard", students: "Students", programs: "Programs", attendance: "Attendance", reports: "Reports", settings: "Settings" })[page] || "Dashboard";
}

function renderPage(page = location.hash.slice(1) || "dashboard") {
  const renderers = {
    dashboard: renderDashboard, students: renderStudents, programs: renderPrograms,
    attendance: renderAttendance, reports: renderReports, settings: renderSettings
  };
  const activePage = renderers[page] ? page : "dashboard";
  pageContent.innerHTML = renderers[activePage](data);
  document.querySelector("#breadcrumb-current").textContent = pageName(activePage);
  document.querySelectorAll(".main-nav [data-page]").forEach(link => {
    const selected = link.dataset.page === activePage;
    link.classList.toggle("active", selected);
    if (selected) link.setAttribute("aria-current", "page");
    else link.removeAttribute("aria-current");
  });
  document.querySelector("#student-nav-count").textContent = data.students.length;
  document.querySelector("#sidebar-profile-name").textContent = data.profile.name;
  document.querySelector(".profile-mini small").textContent = data.profile.role;
  document.querySelectorAll(".avatar").forEach(avatar => {
    if (avatar.textContent.trim() === "AM" || avatar.classList.contains("avatar-blue") || avatar.classList.contains("avatar-purple")) {
      avatar.textContent = data.profile.name.split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
    }
  });
  const now = new Date();
  document.querySelector("#today-label").textContent = new Intl.DateTimeFormat("en", { weekday: "short", month: "short", day: "numeric" }).format(now);
  document.querySelector("#current-year").textContent = now.getFullYear();
  document.querySelector("body").classList.toggle("dark-theme", data.preferences.theme === "dark");
  document.querySelector("body").classList.toggle("compact-mode", Boolean(data.preferences.compact));
  renderIcons(pageContent);
  if (activePage === "students") setupStudentFilters();
  if (activePage === "attendance") setupAttendanceFilter();
}

function renderSettings() {
  return `<div class="page-heading"><div><span class="eyebrow">MAKE IT YOURS</span><h1>Settings</h1><p>Manage your profile and personalize your workspace.</p></div></div>
    <div class="settings-grid"><article class="panel settings-panel"><div class="settings-section-heading"><span class="settings-section-icon" data-icon="users"></span><span><h2>Profile information</h2><p>These details help your team know who’s managing the workspace.</p></span></div>
      <form id="settings-form" class="settings-form"><label>Full name<input name="name" type="text" value="${escapeHTML(data.profile.name)}" required minlength="2" maxlength="60"></label><label>Role<input name="role" type="text" value="${escapeHTML(data.profile.role)}" required maxlength="60"></label><label>Organization<input name="organization" type="text" value="${escapeHTML(data.profile.organization)}" required maxlength="80"></label><label>Email address<input name="email" type="email" value="${escapeHTML(data.profile.email)}" required></label><div class="settings-save-row"><span>Your information is stored only in this browser.</span><button class="button button-primary" type="submit">Save profile</button></div></form></article>
      <article class="panel preferences-panel"><div class="settings-section-heading"><span class="settings-section-icon preference-icon">✦</span><span><h2>Workspace preferences</h2><p>Adjust the dashboard to your liking.</p></span></div>
        <div class="preference-row"><span><strong>Dark theme</strong><small>Use a darker color scheme across the dashboard.</small></span><button type="button" class="toggle-switch ${data.preferences.theme === "dark" ? "toggle-on" : ""}" data-action="toggle-theme" role="switch" aria-checked="${data.preferences.theme === "dark"}" aria-label="Toggle dark theme"><span></span></button></div>
        <div class="preference-row"><span><strong>Compact layout</strong><small>Reduce spacing to fit more information on screen.</small></span><button type="button" class="toggle-switch ${data.preferences.compact ? "toggle-on" : ""}" data-action="toggle-compact" role="switch" aria-checked="${Boolean(data.preferences.compact)}" aria-label="Toggle compact layout"><span></span></button></div>
      </article>
      <article class="panel data-panel"><div class="settings-section-heading"><span class="settings-section-icon data-icon">↻</span><span><h2>Your demo data</h2><p>Everything is saved in this browser using LocalStorage.</p></span></div><div class="data-actions"><button class="button button-secondary" type="button" data-action="export-data">↓ Download a data backup</button><button class="button button-quiet danger-action" type="button" data-action="reset-data">Restore original demo data</button></div><p class="settings-note">Restoring the demo replaces all changes you have made on this device.</p></article></div>`;
}

function field(label, name, value = "", type = "text", required = true, extra = "") {
  return `<label class="form-field">${label}<input name="${name}" type="${type}" value="${escapeHTML(value)}" ${required ? "required" : ""} ${extra}></label>`;
}

function selectField(label, name, options, value = "", required = true) {
  return `<label class="form-field">${label}<select name="${name}" ${required ? "required" : ""}>${options.map(option => `<option value="${escapeHTML(option.value)}" ${option.value === value ? "selected" : ""}>${escapeHTML(option.label)}</option>`).join("")}</select></label>`;
}

function openForm(type, id = null) {
  const record = type === "student" ? data.students.find(item => item.id === id)
    : type === "program" ? data.programs.find(item => item.id === id) : null;
  currentFormType = type;
  editingId = id;
  document.querySelector("#form-error").textContent = "";
  document.querySelector("#dialog-eyebrow").textContent = type === "student" ? "LEARNER DIRECTORY" : "LEARNING PATHWAY";
  document.querySelector("#dialog-title").textContent = `${record ? "Edit" : "Add"} ${type}`;
  document.querySelector("#form-submit").textContent = `${record ? "Save" : "Add"} ${type}`;
  if (type === "student") {
    const today = localDateString();
    const programOptions = [{ value: "", label: "Choose a program" }, ...data.programs.map(program => ({ value: program.id, label: program.name }))];
    fieldContainer.innerHTML = `<div class="form-two-col">${field("Student name", "name", record?.name || "", "text", true, 'maxlength="60"')}${field("Enrollment date", "enrollmentDate", record?.enrollmentDate || today, "date")}</div>${selectField("Program", "programId", programOptions, record?.programId || "")}${selectField("Status", "status", [{ value: "Active", label: "Active" }, { value: "On hold", label: "On hold" }], record?.status || "Active")}`;
  } else {
    fieldContainer.innerHTML = `${field("Program name", "name", record?.name || "", "text", true, 'maxlength="70"')}<label class="form-field">Description<textarea name="description" rows="3" required maxlength="180">${escapeHTML(record?.description || "")}</textarea></label><div class="form-two-col">${field("Number of students", "students", record?.students ?? 0, "number", true, 'min="0" max="9999"')}${field("Progress (%)", "progress", record?.progress ?? 0, "number", true, 'min="0" max="100"')}</div>${selectField("Status", "status", [{ value: "In progress", label: "In progress" }, { value: "Completed", label: "Completed" }], record?.status || "In progress")}`;
  }
  dialog.showModal();
  fieldContainer.querySelector("input, select, textarea")?.focus();
}

function createId(prefix, collection) {
  let id;
  do {
    id = `${prefix}-${Date.now().toString(36)}${Math.random().toString(36).slice(2, 5)}`;
  } while (collection.some(record => record.id === id));
  return id;
}

function submitRecord(event) {
  event.preventDefault();
  const submitted = new FormData(form);
  const values = Object.fromEntries(submitted.entries());
  const name = values.name.trim();
  if (name.length < 2) {
    document.querySelector("#form-error").textContent = "Please enter a name with at least 2 characters.";
    return;
  }
  if (currentFormType === "student") {
    if (!data.programs.some(program => program.id === values.programId)) {
      document.querySelector("#form-error").textContent = "Choose a program before saving this student.";
      return;
    }
    if (data.students.some(student => student.id !== editingId && student.name.trim().toLowerCase() === name.toLowerCase())) {
      document.querySelector("#form-error").textContent = "A student with this name already exists.";
      return;
    }
    const student = { id: editingId || createId("ST", data.students), name, programId: values.programId, enrollmentDate: values.enrollmentDate, status: values.status };
    if (editingId) data.students[data.students.findIndex(item => item.id === editingId)] = student;
    else data.students.push(student);
    persist(`Student ${editingId ? "updated" : "added"} successfully.`);
  } else {
    const studentsCount = Number(values.students);
    const progress = Number(values.progress);
    if (!Number.isInteger(studentsCount) || studentsCount < 0 || !Number.isInteger(progress) || progress < 0 || progress > 100) {
      document.querySelector("#form-error").textContent = "Student count must be 0 or more and progress must be 0–100.";
      return;
    }
    if (data.programs.some(program => program.id !== editingId && program.name.trim().toLowerCase() === name.toLowerCase())) {
      document.querySelector("#form-error").textContent = "A program with this name already exists.";
      return;
    }
    const program = { id: editingId || createId("prg", data.programs), name, description: values.description.trim(), students: studentsCount, progress, status: values.status, color: editingId ? data.programs.find(item => item.id === editingId)?.color || "blue" : ["blue", "purple", "orange", "green"][data.programs.length % 4] };
    if (editingId) data.programs[data.programs.findIndex(item => item.id === editingId)] = program;
    else data.programs.push(program);
    persist(`Program ${editingId ? "updated" : "added"} successfully.`);
  }
  dialog.close();
  renderPage();
}

function deleteStudent(id) {
  const student = data.students.find(item => item.id === id);
  if (!student || !window.confirm(`Delete ${student.name}? Their attendance records will also be removed.`)) return;
  data.students = data.students.filter(item => item.id !== id);
  data.attendance = data.attendance.filter(record => record.studentId !== id);
  persist("Student and related attendance records deleted.");
  renderPage("students");
}

function deleteProgram(id) {
  const program = data.programs.find(item => item.id === id);
  if (!program) return;
  const assignedCount = data.students.filter(student => student.programId === id).length;
  const detail = assignedCount ? ` ${assignedCount} student(s) will become unassigned.` : "";
  if (!window.confirm(`Delete "${program.name}"?${detail}`)) return;
  data.programs = data.programs.filter(item => item.id !== id);
  data.students = data.students.map(student => student.programId === id ? { ...student, programId: "" } : student);
  persist("Program deleted.");
  renderPage("programs");
}

function setupStudentFilters() {
  const search = document.querySelector("#student-search");
  const filter = document.querySelector("#student-status-filter");
  const applyFilter = () => {
    const term = search.value.trim().toLowerCase();
    const status = filter.value;
    const rows = [...document.querySelectorAll("#student-table-body tr")];
    let visible = 0;
    rows.forEach(row => {
      const show = row.dataset.search.includes(term) && (status === "all" || row.dataset.status === status);
      row.classList.toggle("hidden", !show);
      if (show) visible += 1;
    });
    document.querySelector("#visible-student-count").textContent = visible;
    document.querySelector("#students-no-results").classList.toggle("hidden", visible !== 0 || rows.length === 0);
  };
  // Filter the existing table rows to keep the search field focused while typing.
  search.addEventListener("input", applyFilter);
  filter.addEventListener("change", applyFilter);
}

function setupAttendanceFilter() {
  const filter = document.querySelector("#attendance-date");
  filter.addEventListener("input", () => {
    const date = filter.value;
    const rows = [...document.querySelectorAll("#attendance-table-body tr")];
    let visible = 0;
    rows.forEach(row => {
      const show = !date || row.cells[2].textContent === new Intl.DateTimeFormat("en", { day: "numeric", month: "short", year: "numeric" }).format(new Date(`${date}T00:00:00`));
      row.classList.toggle("hidden", !show);
      if (show) visible += 1;
    });
    document.querySelector("#attendance-no-results").classList.toggle("hidden", visible !== 0 || rows.length === 0);
  });
}

function updateAttendance(id, status) {
  const record = data.attendance.find(item => item.id === id);
  if (!record || record.status === status) return;
  record.status = status;
  if (!persist("Attendance updated.")) return;
  renderPage("attendance");
}

function takeAttendance() {
  if (!data.students.length) {
    toast("Add a student before taking attendance.", "error");
    location.hash = "#students";
    return;
  }
  const today = localDateString();
  let added = 0;
  // Avoid duplicate check-ins if the user takes attendance more than once in a day.
  data.students.forEach(student => {
    if (!data.attendance.some(record => record.studentId === student.id && record.date === today)) {
      data.attendance.push({ id: createId("att", data.attendance), studentId: student.id, date: today, status: "Present" });
      added += 1;
    }
  });
  if (!added) {
    toast("Attendance has already been recorded for every student today.", "error");
    return;
  }
  persist(`Attendance recorded for ${added} student${added === 1 ? "" : "s"}.`);
  renderPage("attendance");
}

function downloadFile(filename, content, mimeType) {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

function exportData() {
  downloadFile("shikshatrack-data.json", JSON.stringify(data, null, 2), "application/json");
  toast("Your data backup has been downloaded.");
}

function exportReport() {
  const csvRows = [
    ["ShikshaTrack Impact Report"],
    ["Generated", new Date().toLocaleDateString()],
    ["Total students", data.students.length],
    ["Average attendance", `${averageAttendance(data)}%`],
    ["Programs completed", `${data.programs.filter(program => program.status === "Completed").length} / ${data.programs.length}`],
    [],
    ["Program", "Students", "Progress", "Status"],
    ...data.programs.map(program => [program.name, program.students, `${program.progress}%`, program.status])
  ];
  const csv = csvRows.map(row => row.map(value => `"${String(value ?? "").replace(/"/g, '""')}"`).join(",")).join("\r\n");
  downloadFile("shikshatrack-impact-report.csv", csv, "text/csv;charset=utf-8");
  toast("Your impact report has been downloaded.");
}

function resetData() {
  if (!window.confirm("Restore the original demo data? This will replace all your saved changes.")) return;
  localStorage.removeItem("shikshaTrackData");
  location.reload();
}

document.querySelector("#sidebar").addEventListener("click", event => {
  if (event.target.closest("[data-page]")) closeMobileNavigation();
});
window.addEventListener("hashchange", () => renderPage());
pageContent.addEventListener("click", event => {
  const button = event.target.closest("[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  if (action === "add-student") openForm("student");
  if (action === "edit-student") openForm("student", id);
  if (action === "delete-student") deleteStudent(id);
  if (action === "add-program") openForm("program");
  if (action === "edit-program") openForm("program", id);
  if (action === "delete-program") deleteProgram(id);
  if (action === "take-attendance") takeAttendance();
  if (action === "export-data") exportData();
  if (action === "export-report") exportReport();
  if (action === "toggle-theme") {
    data.preferences.theme = data.preferences.theme === "dark" ? "light" : "dark";
    persist();
    renderPage("settings");
  }
  if (action === "toggle-compact") {
    data.preferences.compact = !data.preferences.compact;
    persist();
    renderPage("settings");
  }
  if (action === "reset-data") resetData();
});
pageContent.addEventListener("change", event => {
  const target = event.target;
  if (target.matches('[data-action="update-attendance"]')) updateAttendance(target.dataset.id, target.value);
  if (target.matches(".period-select")) {
    data.preferences.enrollmentPeriod = target.value;
    if (persist()) renderPage("dashboard");
  }
});
document.querySelector("#record-form").addEventListener("submit", submitRecord);
document.querySelector("#record-dialog").addEventListener("click", event => {
  if (event.target.matches('[data-action="close-dialog"]')) dialog.close();
});
document.querySelector("#record-dialog").addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});
document.querySelector(".notification-button").addEventListener("click", () => toast("You’re all caught up."));
pageContent.addEventListener("submit", event => {
  if (event.target.id !== "settings-form") return;
  event.preventDefault();
  if (!event.target.reportValidity()) return;
  const values = Object.fromEntries(new FormData(event.target).entries());
  data.profile = { ...data.profile, name: values.name.trim(), role: values.role.trim(), organization: values.organization.trim(), email: values.email.trim() };
  if (persist("Profile information saved.")) renderPage("settings");
});
document.querySelector("#menu-toggle").addEventListener("click", () => {
  const open = document.body.classList.toggle("sidebar-open");
  document.querySelector("#menu-toggle").setAttribute("aria-expanded", String(open));
  document.querySelector("#menu-toggle").setAttribute("aria-label", open ? "Close navigation" : "Open navigation");
});
document.querySelector("#sidebar-backdrop").addEventListener("click", closeMobileNavigation);
function closeMobileNavigation() {
  document.body.classList.remove("sidebar-open");
  document.querySelector("#menu-toggle").setAttribute("aria-expanded", "false");
  document.querySelector("#menu-toggle").setAttribute("aria-label", "Open navigation");
}

renderIcons();
renderPage();
