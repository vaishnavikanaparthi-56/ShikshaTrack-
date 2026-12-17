import { escapeHTML, formatDate, averageAttendance } from "./storage.js";

function lineChart(period = "12") {
  const points = period === "6" ? [74, 83, 81, 100, 106, 119] : [42, 55, 48, 69, 61, 77, 72, 91, 82, 105, 97, 119];
  const step = 528 / (points.length - 1);
  const coords = points.map((value, index) => `${30 + index * step},${165 - value}`).join(" ");
  const area = `30,165 ${coords} 558,165`;
  const firstMonth = new Date();
  firstMonth.setDate(1);
  firstMonth.setMonth(firstMonth.getMonth() - points.length + 1);
  const labelIndexes = period === "6" ? points.map((_, index) => index) : [0, 2, 4, 6, 8, 11];
  const monthLabels = labelIndexes.map(index => {
    const month = new Date(firstMonth.getFullYear(), firstMonth.getMonth() + index, 1)
      .toLocaleDateString("en", { month: "short" });
    const position = 30 + index * step;
    return `<text x="${position}" y="187">${month}</text>`;
  }).join("");
  return `<svg class="line-chart" viewBox="0 0 590 190" role="img" aria-label="Student enrollment increased over the last ${period === "6" ? "six" : "twelve"} months">
    <defs><linearGradient id="chart-fill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stop-color="#4184f4" stop-opacity=".2"/><stop offset="100%" stop-color="#4184f4" stop-opacity="0"/></linearGradient></defs>
    <g class="chart-grid"><path d="M30 45H558M30 85H558M30 125H558M30 165H558"/><text x="0" y="49">120</text><text x="5" y="89">80</text><text x="5" y="129">40</text><text x="14" y="169">0</text></g>
    <polygon points="${area}" fill="url(#chart-fill)"/><polyline points="${coords}" fill="none" stroke="#3478ee" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>
    ${points.map((value, index) => `<circle cx="${30 + index * 48}" cy="${165 - value}" r="3" fill="#fff" stroke="#3478ee" stroke-width="2"/>`).join("")}
    <g class="chart-months">${monthLabels}</g>
  </svg>`;
}

function getUpcomingEvents() {
  const findNextWeekday = weekday => {
    const date = new Date();
    const daysAhead = (weekday - date.getDay() + 7) % 7 || 7;
    date.setDate(date.getDate() + daysAhead);
    return date;
  };
  return [
    { date: findNextWeekday(3), title: "Parent & teacher meet", time: "10:00 AM", program: "Literacy", tag: "" },
    { date: findNextWeekday(5), title: "Young innovators showcase", time: "2:30 PM", program: "STEM", tag: "tag-purple" }
  ].sort((first, second) => first.date - second.date);
}

function attendanceChart(data) {
  const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const values = [86, 92, 78, 94, 88, 65, 72];
  const bars = days.map((day, index) => `<g><rect x="${25 + index * 49}" y="${155 - values[index]}" width="24" height="${values[index]}" rx="7" fill="${index === 3 ? "#3478ee" : "#cfe0ff"}"/><text x="${37 + index * 49}" y="174" text-anchor="middle">${day}</text></g>`).join("");
  return `<div class="attendance-chart-graphic" role="img" aria-label="Weekly attendance average is ${averageAttendance(data)} percent"><svg viewBox="0 0 380 184"><path d="M18 45H365M18 85H365M18 125H365M18 155H365" class="bar-grid"/>${bars}</svg><div class="donut-wrap"><div class="donut" style="--attendance:${averageAttendance(data)}"><span><strong>${averageAttendance(data)}%</strong><small>Average</small></span></div></div></div>`;
}

function initials(name) {
  return name.split(/\s+/).slice(0, 2).map(part => part[0] || "").join("").toUpperCase();
}

export function renderDashboard(data) {
  const activePrograms = data.programs.filter(program => program.status !== "Completed").length;
  const completedActivities = data.completedActivities;
  const recentStudents = [...data.students].slice(-4).reverse();
  const progressPrograms = data.programs.slice(0, 3);
  const upcomingEvents = getUpcomingEvents();
  const period = data.preferences.enrollmentPeriod === "6" ? "6" : "12";
  return `<div class="page-heading"><div><span class="eyebrow">YOUR LEARNING COMMUNITY</span><h1>Good morning, ${escapeHTML(data.profile.name.split(" ")[0])} <span class="wave">✦</span></h1><p>Here’s what’s happening across your learning community today.</p></div><a class="button button-primary" href="#attendance"><span class="button-plus">＋</span> Take attendance</a></div>
    <div class="stats-grid">
      <article class="stat-card"><div class="stat-top"><span>Total students</span><span class="stat-icon stat-blue" data-icon="users"></span></div><div class="stat-value">${data.students.length}<span class="stat-change positive">↗ 12%</span></div><div class="stat-foot">vs. last month</div><div class="stat-spark spark-blue">▂▃▂▄▃▅▄▆▅▇</div></article>
      <article class="stat-card"><div class="stat-top"><span>Active programs</span><span class="stat-icon stat-purple" data-icon="book"></span></div><div class="stat-value">${activePrograms}<span class="stat-change positive">↗ 2</span></div><div class="stat-foot">vs. last month</div><div class="stat-spark spark-purple">▂▄▃▅▄▆▅▆▇▇</div></article>
      <article class="stat-card"><div class="stat-top"><span>Average attendance</span><span class="stat-icon stat-orange" data-icon="calendar"></span></div><div class="stat-value">${averageAttendance(data)}%<span class="stat-change positive">↗ 4.5%</span></div><div class="stat-foot">vs. last month</div><div class="stat-spark spark-orange">▂▃▄▃▅▄▆▅▇▆</div></article>
      <article class="stat-card"><div class="stat-top"><span>Completed activities</span><span class="stat-icon stat-green" data-icon="check"></span></div><div class="stat-value">${completedActivities}<span class="stat-change neutral">This term</span></div><div class="stat-foot">Across all programs</div><div class="stat-spark spark-green">▂▂▄▃▄▅▆▅▇▇</div></article>
    </div>
    <div class="dashboard-main-grid">
      <article class="panel enrollment-panel"><div class="panel-heading"><div><h2>Student enrollment</h2><p>Growth in your learning community</p></div><select class="select-control period-select" aria-label="Enrollment chart period"><option value="12" ${period === "12" ? "selected" : ""}>Last 12 months</option><option value="6" ${period === "6" ? "selected" : ""}>Last 6 months</option></select></div><div class="chart-legend"><span><i></i> Enrolled students</span><strong>${data.students.length} students <small>total</small></strong></div>${lineChart(period)}</article>
      <article class="panel attendance-panel"><div class="panel-heading"><div><h2>Attendance</h2><p>Weekly student presence</p></div><span class="dots-button" aria-hidden="true">···</span></div><div class="attendance-key"><span><i></i> Attendance</span><span><i></i> Target: 85%</span></div>${attendanceChart(data)}</article>
    </div>
    <div class="dashboard-lower-grid">
      <article class="panel programs-panel"><div class="panel-heading"><div><h2>Program progress</h2><p>Keep an eye on your active programs</p></div><a class="text-link" href="#programs">View all <span>→</span></a></div>
        <div class="program-progress-list">${progressPrograms.map(program => `<div class="progress-row"><span class="program-bullet bullet-${escapeHTML(program.color)}"></span><div class="progress-info"><div class="progress-title"><strong>${escapeHTML(program.name)}</strong><span>${program.progress}%</span></div><div class="progress-track"><span class="progress-fill fill-${escapeHTML(program.color)}" style="width:${program.progress}%"></span></div><small>${program.students} students enrolled</small></div></div>`).join("") || `<div class="empty-state compact-empty"><strong>No programs yet</strong><span>Add a program to see its progress here.</span></div>`}</div>
      </article>
      <article class="panel activity-panel"><div class="panel-heading"><div><h2>Recent activity</h2><p>Latest updates from your team</p></div><span class="dots-button" aria-hidden="true">···</span></div>
        <div class="activity-list">${data.activity.slice(0, 4).map(item => `<div class="activity-item"><span class="activity-icon activity-${escapeHTML(item.color)}">${item.icon === "user" ? "＋" : item.icon === "check" ? "✓" : item.icon === "flag" ? "⚑" : "▤"}</span><div><strong>${escapeHTML(item.title)}</strong><p>${escapeHTML(item.detail)}</p><small>${escapeHTML(item.time)}</small></div></div>`).join("") || `<div class="empty-state compact-empty"><strong>No recent activity</strong><span>Updates will appear here as you use the dashboard.</span></div>`}</div>
      </article>
    </div>
    <div class="dashboard-bottom-grid"><article class="panel upcoming-panel"><div class="panel-heading"><div><h2>Upcoming events</h2><p>What’s coming up this week</p></div><a class="text-link" href="#attendance">View calendar <span>→</span></a></div>${upcomingEvents.map((event, index) => `<div class="event-row"><span class="event-date ${index === 1 ? "event-date-lilac" : ""}"><strong>${new Intl.DateTimeFormat("en", { day: "2-digit" }).format(event.date)}</strong><small>${new Intl.DateTimeFormat("en", { month: "short" }).format(event.date).toUpperCase()}</small></span><span><strong>${event.title}</strong><small>${new Intl.DateTimeFormat("en", { weekday: "long" }).format(event.date)} · ${event.time}</small></span><span class="event-tag ${event.tag}">${event.program}</span></div>`).join("")}</article>
      <article class="panel learners-panel"><div class="panel-heading"><div><h2>Recently enrolled</h2><p>Your newest learners</p></div><a class="text-link" href="#students">View all <span>→</span></a></div>${recentStudents.map((student, index) => `<div class="learner-row"><span class="avatar learner-avatar learner-${index % 4}">${initials(escapeHTML(student.name))}</span><span><strong>${escapeHTML(student.name)}</strong><small>${escapeHTML(data.programs.find(item => item.id === student.programId)?.name || "Program not assigned")}</small></span><span class="learner-date">${formatDate(student.enrollmentDate)}</span></div>`).join("") || `<div class="empty-state compact-empty"><strong>No learners yet</strong><span>Add your first student to get started.</span></div>`}</article>
    </div>`;
}

export function renderReports(data) {
  const completed = data.programs.filter(program => program.status === "Completed").length;
  return `<div class="page-heading"><div><span class="eyebrow">MEASURE YOUR IMPACT</span><h1>Reports &amp; insights</h1><p>A clear snapshot of learning outcomes across your programs.</p></div><button class="button button-secondary" type="button" data-action="export-report">↓ <span>Export report</span></button></div>
    <div class="stats-grid report-stats"><article class="stat-card"><div class="stat-top"><span>Total enrollment</span><span class="stat-icon stat-blue" data-icon="users"></span></div><div class="stat-value">${data.students.length}</div><div class="stat-foot">Learners currently registered</div></article><article class="stat-card"><div class="stat-top"><span>Attendance rate</span><span class="stat-icon stat-orange" data-icon="calendar"></span></div><div class="stat-value">${averageAttendance(data)}%</div><div class="stat-foot">Based on all recorded sessions</div></article><article class="stat-card"><div class="stat-top"><span>Program completion</span><span class="stat-icon stat-green" data-icon="check"></span></div><div class="stat-value">${completed}<small class="value-total"> / ${data.programs.length}</small></div><div class="stat-foot">Programs completed</div></article><article class="stat-card"><div class="stat-top"><span>Learning programs</span><span class="stat-icon stat-purple" data-icon="book"></span></div><div class="stat-value">${data.programs.length}</div><div class="stat-foot">Across all learning areas</div></article></div>
    <div class="report-grid"><article class="panel enrollment-panel"><div class="panel-heading"><div><h2>Enrollment over time</h2><p>Student community growth · 2025</p></div></div>${lineChartForReports()}</article><article class="panel"><div class="panel-heading"><div><h2>Program completion</h2><p>Progress by learning program</p></div></div><div class="report-program-list">${data.programs.map(program => `<div class="report-program"><div><strong>${escapeHTML(program.name)}</strong><span>${program.progress}%</span></div><div class="progress-track"><span class="progress-fill fill-${escapeHTML(program.color)}" style="width:${program.progress}%"></span></div><small>${program.status === "Completed" ? "Completed" : `${program.students} learners enrolled`}</small></div>`).join("") || `<div class="empty-state"><strong>No programs to report</strong><span>Add a program to see completion progress.</span></div>`}</div></article></div>
    <article class="panel report-attendance"><div class="panel-heading"><div><h2>Attendance by weekday</h2><p>Recorded attendance, including all saved sessions</p></div></div>${attendanceChart(data)}</article>`;
}

function lineChartForReports() {
  return `<div class="report-chart-note"><span class="chart-dot"></span> Enrollment trend</div>${lineChart("12")}`;
}
