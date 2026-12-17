import { escapeHTML } from "./storage.js";

export function renderPrograms(data) {
  const cards = data.programs.map(program => `<article class="program-card panel">
    <div class="program-card-top"><span class="program-card-icon card-icon-${escapeHTML(program.color)}" data-icon="book"></span><span class="status-pill ${program.status === "Completed" ? "status-complete" : "status-active"}"><i></i>${escapeHTML(program.status)}</span></div>
    <h2>${escapeHTML(program.name)}</h2><p class="program-description">${escapeHTML(program.description)}</p>
    <div class="program-card-meta"><span><strong>${program.students}</strong> students</span><span><strong>${program.progress}%</strong> complete</span></div><div class="progress-track program-track"><span class="progress-fill fill-${escapeHTML(program.color)}" style="width:${program.progress}%"></span></div>
    <div class="program-card-footer"><span class="program-card-students">${program.students} learners enrolled</span><div class="row-actions"><button type="button" class="row-action" data-action="edit-program" data-id="${escapeHTML(program.id)}">Edit</button><button type="button" class="row-action danger-action" data-action="delete-program" data-id="${escapeHTML(program.id)}">Delete</button></div></div>
  </article>`).join("");
  return `<div class="page-heading"><div><span class="eyebrow">LEARNING PATHWAYS</span><h1>Programs</h1><p>Design, track and grow the learning opportunities you provide.</p></div><button class="button button-primary" type="button" data-action="add-program"><span class="button-plus">＋</span> Add program</button></div>
    <div class="program-overview"><div><span class="overview-icon">✦</span><span><strong>${data.programs.length} programs</strong><small>${data.programs.filter(program => program.status === "In progress").length} currently in progress</small></span></div><span class="overview-total">${data.programs.reduce((sum, program) => sum + Number(program.students || 0), 0)}<small>learner places</small></span></div>
    <div class="program-grid">${cards || `<article class="panel full-empty"><div class="empty-state"><span class="empty-icon">▤</span><strong>No programs created yet</strong><span>Set up your first learning program to organize students.</span><button class="button button-primary" type="button" data-action="add-program">Create a program</button></div></article>`}</div>`;
}
