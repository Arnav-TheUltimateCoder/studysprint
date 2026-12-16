(() => {
  "use strict";

  const STORAGE_KEYS = {
    ENTRIES: "studysprint_entries_v1",
    GOAL: "studysprint_goal_v1"
  };

  const DEFAULT_GOAL_HOURS = 10;

  // Harmonious editorial palette for subjects
  const SUBJECT_COLORS = [
    "#eab308", // Warm Gold
    "#10b981", // Emerald
    "#38bdf8", // Sky
    "#f472b6", // Rose
    "#a78bfa", // Lavender
    "#fb923c", // Tangerine
    "#2dd4bf"  // Teal
  ];

  function getSubjectColor(subject) {
    let hash = 0;
    for (let i = 0; i < subject.length; i++) {
      hash = subject.charCodeAt(i) + ((hash << 5) - hash);
    }
    return SUBJECT_COLORS[Math.abs(hash) % SUBJECT_COLORS.length];
  }

  // --- Date Helpers (Local Calendar Days) ---
  function formatLocalDate(dateObj) {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, "0");
    const d = String(dateObj.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }

  function getTodayISO() {
    return formatLocalDate(new Date());
  }

  function shiftDaysISO(baseISO, deltaDays) {
    const [y, m, d] = baseISO.split("-").map(Number);
    const dt = new Date(y, m - 1, d + deltaDays);
    return formatLocalDate(dt);
  }

  function diffDaysISO(fromISO, toISO) {
    const [y1, m1, d1] = fromISO.split("-").map(Number);
    const [y2, m2, d2] = toISO.split("-").map(Number);
    const utc1 = Date.UTC(y1, m1 - 1, d1);
    const utc2 = Date.UTC(y2, m2 - 1, d2);
    return Math.round((utc2 - utc1) / 86400000);
  }

  function isValidISODate(value) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const [y, m, d] = value.split("-").map(Number);
    const dt = new Date(y, m - 1, d);
    return (
      dt.getFullYear() === y &&
      dt.getMonth() === m - 1 &&
      dt.getDate() === d
    );
  }

  function formatHoursMinutes(totalMinutes) {
    const hrs = Math.floor(totalMinutes / 60);
    const mins = totalMinutes % 60;
    return `${hrs}h ${mins}m`;
  }

  // --- Sample Data ---
  function createSampleEntries() {
    const today = getTodayISO();
    return [
      {
        id: "sample-1",
        date: today,
        subject: "Maths",
        minutes: 60,
        confidence: 4,
        createdAt: 1700000005
      },
      {
        id: "sample-2",
        date: shiftDaysISO(today, -1),
        subject: "Computer Science",
        minutes: 90,
        confidence: 5,
        createdAt: 1700000004
      },
      {
        id: "sample-3",
        date: shiftDaysISO(today, -2),
        subject: "English",
        minutes: 45,
        confidence: 3,
        createdAt: 1700000003
      },
      {
        id: "sample-4",
        date: shiftDaysISO(today, -4),
        subject: "Science",
        minutes: 50,
        confidence: 2,
        createdAt: 1700000002
      },
      {
        id: "sample-5",
        date: shiftDaysISO(today, -5),
        subject: "History",
        minutes: 40,
        confidence: 3,
        createdAt: 1700000001
      }
    ];
  }

  // --- State ---
  const state = {
    entries: [],
    weeklyGoalHours: DEFAULT_GOAL_HOURS,
    editingId: null,
    weakestSubject: null,
    filters: {
      search: "",
      subject: "",
      startDate: "",
      endDate: ""
    }
  };

  // --- DOM Elements ---
  const els = {
    weeklyGoalInput: document.getElementById("weekly-goal-input"),
    goalDecBtn: document.getElementById("goal-dec-btn"),
    goalIncBtn: document.getElementById("goal-inc-btn"),
    goalError: document.getElementById("goal-error"),

    openLogModalBtn: document.getElementById("open-log-modal-btn"),
    openTimerBtn: document.getElementById("open-timer-btn"),
    settingsMenuBtn: document.getElementById("settings-menu-btn"),
    settingsMenu: document.getElementById("settings-menu"),
    exportJsonBtn: document.getElementById("export-json-btn"),
    resetSampleBtn: document.getElementById("reset-sample-btn"),
    clearAllBtn: document.getElementById("clear-all-btn"),

    alertsContainer: document.getElementById("smart-alerts-container"),

    statStreak: document.getElementById("stat-streak"),
    stat7DayHours: document.getElementById("stat-7day-hours"),
    stat7DaySessions: document.getElementById("stat-7day-sessions"),
    statGoalPercent: document.getElementById("stat-goal-percent"),
    goalProgressBarWrap: document.getElementById("goal-progress-bar-wrap"),
    goalProgressFill: document.getElementById("goal-progress-fill"),
    statGoalDetail: document.getElementById("stat-goal-detail"),
    statWeakestSubject: document.getElementById("stat-weakest-subject"),
    statWeakestDetail: document.getElementById("stat-weakest-detail"),
    reviseWeakestBtn: document.getElementById("revise-weakest-btn"),
    chartTotalBadge: document.getElementById("chart-total-badge"),
    subjectChart: document.getElementById("subject-chart"),

    sessionModal: document.getElementById("session-modal"),
    closeModalBtn: document.getElementById("close-modal-btn"),
    formTitle: document.getElementById("form-title"),
    cancelEditBtn: document.getElementById("cancel-edit-btn"),
    studyForm: document.getElementById("study-form"),
    editingIdInput: document.getElementById("editing-id"),
    entryDate: document.getElementById("entry-date"),
    entrySubject: document.getElementById("entry-subject"),
    entryMinutes: document.getElementById("entry-minutes"),
    entryConfidence: document.getElementById("entry-confidence"),
    entryNotes: document.getElementById("entry-notes"),
    submitBtn: document.getElementById("submit-btn"),
    errorDate: document.getElementById("error-date"),
    errorSubject: document.getElementById("error-subject"),
    errorMinutes: document.getElementById("error-minutes"),
    errorConfidence: document.getElementById("error-confidence"),

    filterSearch: document.getElementById("filter-search"),
    subjectFilterPills: document.getElementById("subject-filter-pills"),
    filterStartDate: document.getElementById("filter-start-date"),
    filterEndDate: document.getElementById("filter-end-date"),
    clearFiltersBtn: document.getElementById("clear-filters-btn"),
    historyCountBadge: document.getElementById("history-count-badge"),
    historyList: document.getElementById("history-list"),

    timerModal: document.getElementById("timer-modal"),
    closeTimerBtn: document.getElementById("close-timer-btn"),
    timerDisplay: document.getElementById("timer-display"),
    timerStartBtn: document.getElementById("timer-start-btn"),
    timerResetBtn: document.getElementById("timer-reset-btn"),
    timerLogBtn: document.getElementById("timer-log-btn")
  };

  // --- Persistence ---
  function loadState() {
    try {
      const rawEntries = localStorage.getItem(STORAGE_KEYS.ENTRIES);
      if (rawEntries !== null) {
        const parsed = JSON.parse(rawEntries);
        state.entries = Array.isArray(parsed) ? parsed : [];
      } else {
        state.entries = createSampleEntries();
        saveEntries();
      }
    } catch {
      state.entries = createSampleEntries();
    }

    try {
      const rawGoal = localStorage.getItem(STORAGE_KEYS.GOAL);
      const parsedGoal = Number(rawGoal);
      if (rawGoal !== null && Number.isFinite(parsedGoal) && parsedGoal > 0) {
        state.weeklyGoalHours = parsedGoal;
      } else {
        state.weeklyGoalHours = DEFAULT_GOAL_HOURS;
      }
    } catch {
      state.weeklyGoalHours = DEFAULT_GOAL_HOURS;
    }

    els.weeklyGoalInput.value = String(state.weeklyGoalHours);
  }

  function saveEntries() {
    try {
      localStorage.setItem(STORAGE_KEYS.ENTRIES, JSON.stringify(state.entries));
    } catch {
      // Ignore quota or storage-disabled errors gracefully
    }
  }

  function saveGoal() {
    try {
      localStorage.setItem(STORAGE_KEYS.GOAL, String(state.weeklyGoalHours));
    } catch {
      // Ignore quota or storage-disabled errors gracefully
    }
  }

  // --- Derived Calculations (Pure, Non-Mutating) ---
  function getSortedEntries(entries) {
    return [...entries].sort((a, b) => {
      if (a.date !== b.date) return b.date.localeCompare(a.date);
      return (b.createdAt || 0) - (a.createdAt || 0);
    });
  }

  function getLast7DayEntries(entries) {
    const today = getTodayISO();
    const startISO = shiftDaysISO(today, -6);
    return entries.filter((e) => e.date >= startISO && e.date <= today);
  }

  function getFilteredEntries(entries, filters) {
    const query = filters.search.trim().toLowerCase();
    let start = filters.startDate;
    let end = filters.endDate;
    if (start && end && start > end) {
      [start, end] = [end, start];
    }

    return entries.filter((entry) => {
      if (filters.subject && entry.subject !== filters.subject) return false;
      if (start && entry.date < start) return false;
      if (end && entry.date > end) return false;
      if (query) {
        const haystack = `${entry.subject} ${entry.date} ${entry.notes || ""} confidence ${entry.confidence}`.toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }

  function computeWeakestSubject(entries) {
    if (entries.length === 0) return null;

    const bySubject = new Map();
    for (const entry of entries) {
      const current = bySubject.get(entry.subject) || { totalConf: 0, count: 0 };
      current.totalConf += entry.confidence;
      current.count += 1;
      bySubject.set(entry.subject, current);
    }

    let minAvg = Infinity;
    let weakest = [];

    for (const [subject, stats] of bySubject.entries()) {
      const avg = stats.totalConf / stats.count;
      if (avg < minAvg - 1e-9) {
        minAvg = avg;
        weakest = [subject];
      } else if (Math.abs(avg - minAvg) <= 1e-9) {
        weakest.push(subject);
      }
    }

    return {
      subjects: weakest,
      avgConfidence: minAvg
    };
  }

  function computeInactiveSubjects(entries) {
    if (entries.length === 0) return [];
    const today = getTodayISO();
    const latestBySubject = new Map();

    for (const entry of entries) {
      const prev = latestBySubject.get(entry.subject);
      if (!prev || entry.date > prev) {
        latestBySubject.set(entry.subject, entry.date);
      }
    }

    const inactive = [];
    for (const [subject, lastDate] of latestBySubject.entries()) {
      const daysAgo = diffDaysISO(lastDate, today);
      if (daysAgo >= 3) {
        inactive.push({ subject, daysAgo, lastDate });
      }
    }

    return inactive.sort((a, b) => b.daysAgo - a.daysAgo);
  }

  // Exact integer percentages summing to 100% (largest remainder method)
  function computeExactPercentages(items, total) {
    if (total <= 0 || items.length === 0) return items.map(() => 0);
    const raw = items.map((val) => (val / total) * 100);
    const floored = raw.map((v) => Math.floor(v));
    let remainder = 100 - floored.reduce((s, v) => s + v, 0);

    const indices = raw
      .map((v, idx) => ({ idx, frac: v - floored[idx] }))
      .sort((a, b) => b.frac - a.frac);

    for (let i = 0; i < remainder; i++) {
      floored[indices[i].idx] += 1;
    }
    return floored;
  }

  function computeStreakDays(entries) {
    if (entries.length === 0) return 0;
    const dateSet = new Set(entries.map((e) => e.date));
    const today = getTodayISO();
    let cursor = dateSet.has(today) ? today : shiftDaysISO(today, -1);
    if (!dateSet.has(cursor)) return 0;

    let streak = 0;
    while (dateSet.has(cursor)) {
      streak += 1;
      cursor = shiftDaysISO(cursor, -1);
    }
    return streak;
  }

  // --- Rendering ---
  function renderDashboard(last7Days, allEntries) {
    const streak = computeStreakDays(allEntries);
    els.statStreak.textContent = `${streak}d streak`;

    const totalMinutes7d = last7Days.reduce((sum, e) => sum + e.minutes, 0);
    const totalHours7d = totalMinutes7d / 60;
    const goalHours = state.weeklyGoalHours;
    const pct = goalHours > 0 ? Math.min(100, Math.round((totalHours7d / goalHours) * 100)) : 0;

    els.stat7DayHours.textContent = formatHoursMinutes(totalMinutes7d);
    els.stat7DaySessions.textContent = `${last7Days.length} session${last7Days.length === 1 ? "" : "s"}`;

    els.statGoalPercent.textContent = `${pct}%`;
    els.goalProgressFill.style.width = `${pct}%`;
    els.goalProgressFill.classList.toggle("complete", totalHours7d >= goalHours);
    els.goalProgressBarWrap.setAttribute("aria-valuenow", String(pct));
    els.statGoalDetail.textContent = `${totalHours7d.toFixed(1)} / ${goalHours.toFixed(1)} hrs`;

    const weakest = computeWeakestSubject(allEntries);
    if (!weakest) {
      state.weakestSubject = null;
      els.statWeakestSubject.textContent = "—";
      els.statWeakestDetail.textContent = "Log a session to see confidence";
      els.reviseWeakestBtn.classList.add("hidden");
    } else {
      state.weakestSubject = weakest.subjects[0];
      els.reviseWeakestBtn.classList.remove("hidden");
      if (weakest.subjects.length === 1) {
        els.statWeakestSubject.textContent = weakest.subjects[0];
        els.statWeakestDetail.textContent = `Avg confidence: ${weakest.avgConfidence.toFixed(1)} / 5`;
      } else {
        els.statWeakestSubject.textContent = weakest.subjects.join(", ");
        els.statWeakestDetail.textContent = `Tied at ${weakest.avgConfidence.toFixed(1)} / 5`;
      }
    }

    renderSubjectChart(last7Days, totalMinutes7d);
  }

  function renderSubjectChart(last7Days, totalMinutes7d) {
    els.chartTotalBadge.textContent = `${totalMinutes7d} min`;
    els.subjectChart.innerHTML = "";

    if (last7Days.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent = "No study sessions logged in the last 7 days.";
      els.subjectChart.appendChild(empty);
      return;
    }

    const minutesBySubject = new Map();
    for (const entry of last7Days) {
      minutesBySubject.set(
        entry.subject,
        (minutesBySubject.get(entry.subject) || 0) + entry.minutes
      );
    }

    const sortedSubjects = [...minutesBySubject.entries()].sort((a, b) => b[1] - a[1]);
    const maxMinutes = sortedSubjects[0][1];
    const percentages = computeExactPercentages(
      sortedSubjects.map(([, mins]) => mins),
      totalMinutes7d
    );

    sortedSubjects.forEach(([subject, mins], idx) => {
      const color = getSubjectColor(subject);
      const pct = percentages[idx];

      const row = document.createElement("div");
      row.className = "breakdown-row";

      const label = document.createElement("div");
      label.className = "breakdown-label";

      const dot = document.createElement("span");
      dot.className = "breakdown-dot";
      dot.style.backgroundColor = color;

      const name = document.createElement("span");
      name.className = "breakdown-name";
      name.textContent = subject;
      name.title = subject;

      label.append(dot, name);

      const track = document.createElement("div");
      track.className = "breakdown-track";

      const fill = document.createElement("div");
      fill.className = "breakdown-fill";
      fill.style.width = `${Math.max(4, Math.round((mins / maxMinutes) * 100))}%`;
      fill.style.backgroundColor = color;
      track.appendChild(fill);

      const val = document.createElement("span");
      val.className = "breakdown-val";
      val.textContent = `${mins}m · ${pct}%`;

      row.append(label, track, val);
      els.subjectChart.appendChild(row);
    });
  }

  function renderAlerts(last7Days, allEntries) {
    els.alertsContainer.innerHTML = "";

    // Insight 1: Weekly Goal Remaining
    const totalMinutes7d = last7Days.reduce((sum, e) => sum + e.minutes, 0);
    const totalHours7d = totalMinutes7d / 60;
    const remainingMinutes = Math.max(0, Math.round(state.weeklyGoalHours * 60 - totalMinutes7d));

    const goalPill = document.createElement("div");
    goalPill.className = "insight-pill";

    if (remainingMinutes <= 0) {
      goalPill.innerHTML = `
        <div class="insight-left">
          <span class="insight-dot insight-dot-emerald" aria-hidden="true"></span>
          <span class="insight-text"><strong>Weekly goal reached</strong> — ${totalHours7d.toFixed(1)}h logged</span>
        </div>
      `;
    } else {
      goalPill.innerHTML = `
        <div class="insight-left">
          <span class="insight-dot insight-dot-gold" aria-hidden="true"></span>
          <span class="insight-text"><strong>${formatHoursMinutes(remainingMinutes)}</strong> remaining to reach ${state.weeklyGoalHours.toFixed(1)}h goal</span>
        </div>
      `;
    }
    els.alertsContainer.appendChild(goalPill);

    // Insight 2: Date-based Inactivity Alert (3+ days)
    const inactive = computeInactiveSubjects(allEntries);
    const inactivityPill = document.createElement("div");
    inactivityPill.className = "insight-pill";

    if (allEntries.length === 0) {
      inactivityPill.innerHTML = `
        <div class="insight-left">
          <span class="insight-dot insight-dot-gold" aria-hidden="true"></span>
          <span class="insight-text"><strong>No sessions yet</strong> — log one to track consistency</span>
        </div>
      `;
    } else if (inactive.length > 0) {
      const top = inactive[0];
      const left = document.createElement("div");
      left.className = "insight-left";
      left.innerHTML = `
        <span class="insight-dot insight-dot-coral" aria-hidden="true"></span>
        <span class="insight-text"><strong>${escapeHtml(top.subject)}</strong> inactive for ${top.daysAgo}d</span>
      `;

      const reviseBtn = document.createElement("button");
      reviseBtn.type = "button";
      reviseBtn.className = "btn btn-gold-soft btn-xs";
      reviseBtn.textContent = `Revise ${top.subject}`;
      reviseBtn.addEventListener("click", () => openModalWithSubject(top.subject));

      inactivityPill.append(left, reviseBtn);
    } else {
      inactivityPill.innerHTML = `
        <div class="insight-left">
          <span class="insight-dot insight-dot-emerald" aria-hidden="true"></span>
          <span class="insight-text"><strong>All subjects active</strong> within the last 2 days</span>
        </div>
      `;
    }
    els.alertsContainer.appendChild(inactivityPill);
  }

  function renderSubjectFilterPills(entries) {
    const subjects = [...new Set(entries.map((e) => e.subject))].sort((a, b) =>
      a.localeCompare(b)
    );

    if (state.filters.subject && !subjects.includes(state.filters.subject)) {
      state.filters.subject = "";
    }

    els.subjectFilterPills.innerHTML = "";

    const allBtn = document.createElement("button");
    allBtn.type = "button";
    allBtn.className = `filter-pill ${state.filters.subject === "" ? "active" : ""}`;
    allBtn.textContent = "All";
    allBtn.addEventListener("click", () => {
      state.filters.subject = "";
      updateApp();
    });
    els.subjectFilterPills.appendChild(allBtn);

    for (const subj of subjects) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = `filter-pill ${state.filters.subject === subj ? "active" : ""}`;
      btn.textContent = subj;
      btn.addEventListener("click", () => {
        state.filters.subject = state.filters.subject === subj ? "" : subj;
        updateApp();
      });
      els.subjectFilterPills.appendChild(btn);
    }
  }

  function renderHistory(filteredEntries) {
    els.historyCountBadge.textContent = `${filteredEntries.length} session${
      filteredEntries.length === 1 ? "" : "s"
    }`;
    els.historyList.innerHTML = "";

    if (filteredEntries.length === 0) {
      const empty = document.createElement("p");
      empty.className = "empty-state";
      empty.textContent =
        state.entries.length === 0
          ? 'No study sessions saved yet. Click "+ Log Session" to add one.'
          : "No sessions match your current filters.";
      els.historyList.appendChild(empty);
      return;
    }

    for (const entry of filteredEntries) {
      const item = document.createElement("article");
      item.className = "history-item";

      const color = getSubjectColor(entry.subject);

      let dotsHtml = `<span class="confidence-dots" title="Confidence ${entry.confidence}/5" aria-label="Confidence ${entry.confidence} out of 5">`;
      for (let i = 1; i <= 5; i++) {
        dotsHtml += `<span class="conf-dot ${i <= entry.confidence ? "active" : ""}"></span>`;
      }
      dotsHtml += "</span>";

      const notesHtml = entry.notes
        ? `<div class="history-notes">${escapeHtml(entry.notes)}</div>`
        : "";

      const main = document.createElement("div");
      main.className = "history-main";
      main.innerHTML = `
        <div class="history-top">
          <span class="subject-tag">
            <span class="breakdown-dot" style="background:${color};"></span>
            ${escapeHtml(entry.subject)}
          </span>
          ${dotsHtml}
        </div>
        ${notesHtml}
        <div class="history-meta mono">
          <span>${escapeHtml(entry.date)}</span>
          <span>${entry.minutes} min</span>
        </div>
      `;

      const actions = document.createElement("div");
      actions.className = "history-actions";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "btn btn-outline btn-xs";
      editBtn.textContent = "Edit";
      editBtn.addEventListener("click", () => startEditEntry(entry.id));

      const deleteBtn = document.createElement("button");
      deleteBtn.type = "button";
      deleteBtn.className = "btn btn-danger-outline btn-xs";
      deleteBtn.textContent = "Delete";
      deleteBtn.addEventListener("click", () => deleteEntry(entry.id));

      actions.append(editBtn, deleteBtn);
      item.append(main, actions);
      els.historyList.appendChild(item);
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  // --- Centralized Update Function ---
  function updateApp({ persistEntries = false } = {}) {
    if (persistEntries) {
      saveEntries();
    }

    const sorted = getSortedEntries(state.entries);
    const last7Days = getLast7DayEntries(sorted);
    const filtered = getFilteredEntries(sorted, state.filters);

    renderSubjectFilterPills(sorted);
    renderDashboard(last7Days, sorted);
    renderAlerts(last7Days, sorted);
    renderHistory(filtered);
  }

  // --- Modal & Form Validation (F1 & F3) ---
  function openModal() {
    els.sessionModal.classList.remove("hidden");
  }

  function closeModal() {
    els.sessionModal.classList.add("hidden");
    resetForm();
  }

  function openModalWithSubject(subject) {
    resetForm();
    els.entrySubject.value = subject;
    openModal();
    els.entryMinutes.focus();
  }

  function clearFormErrors() {
    els.errorDate.textContent = "";
    els.errorSubject.textContent = "";
    els.errorMinutes.textContent = "";
    els.errorConfidence.textContent = "";
    els.entryDate.classList.remove("input-invalid");
    els.entrySubject.classList.remove("input-invalid");
    els.entryMinutes.classList.remove("input-invalid");
    els.entryConfidence.classList.remove("input-invalid");
  }

  function validateForm() {
    clearFormErrors();
    let valid = true;

    const dateVal = els.entryDate.value.trim();
    const subjectVal = els.entrySubject.value.trim();
    const minutesRaw = els.entryMinutes.value.trim();
    const minutesVal = Number(minutesRaw);
    const confRaw = els.entryConfidence.value.trim();
    const confVal = Number(confRaw);

    if (!dateVal || !isValidISODate(dateVal)) {
      els.errorDate.textContent = "Please enter a valid date (YYYY-MM-DD).";
      els.entryDate.classList.add("input-invalid");
      valid = false;
    }

    if (!subjectVal) {
      els.errorSubject.textContent = "Subject is required.";
      els.entrySubject.classList.add("input-invalid");
      valid = false;
    }

    if (!/^\d+$/.test(minutesRaw) || !Number.isSafeInteger(minutesVal) || minutesVal <= 0) {
      els.errorMinutes.textContent = "Enter a positive whole number of minutes (> 0).";
      els.entryMinutes.classList.add("input-invalid");
      valid = false;
    }

    if (!/^[1-5]$/.test(confRaw) || !Number.isInteger(confVal)) {
      els.errorConfidence.textContent = "Select a confidence rating from 1 to 5.";
      els.entryConfidence.classList.add("input-invalid");
      valid = false;
    }

    if (!valid) return null;

    return {
      date: dateVal,
      subject: subjectVal,
      minutes: Math.round(minutesVal),
      confidence: confVal,
      notes: els.entryNotes.value.trim()
    };
  }

  function resetForm() {
    state.editingId = null;
    els.editingIdInput.value = "";
    els.studyForm.reset();
    els.entryDate.value = getTodayISO();
    els.formTitle.textContent = "Log Study Session";
    els.submitBtn.textContent = "Add Study Session";
    clearFormErrors();
  }

  function startEditEntry(id) {
    const entry = state.entries.find((e) => e.id === id);
    if (!entry) return;

    state.editingId = id;
    els.editingIdInput.value = id;
    els.entryDate.value = entry.date;
    els.entrySubject.value = entry.subject;
    els.entryMinutes.value = String(entry.minutes);
    els.entryConfidence.value = String(entry.confidence);
    els.entryNotes.value = entry.notes || "";

    els.formTitle.textContent = "Edit Study Session";
    els.submitBtn.textContent = "Save Changes";
    clearFormErrors();
    openModal();
    els.entrySubject.focus();
  }

  function deleteEntry(id) {
    state.entries = state.entries.filter((e) => e.id !== id);
    if (state.editingId === id) {
      closeModal();
    }
    updateApp({ persistEntries: true });
  }

  function updateGoalFromInput(val) {
    if (!Number.isFinite(val) || val <= 0 || val > 168) {
      els.goalError.textContent = "Goal: 0.5–168h";
      return;
    }
    els.goalError.textContent = "";
    state.weeklyGoalHours = val;
    els.weeklyGoalInput.value = String(val);
    saveGoal();
    updateApp();
  }

  // --- Event Listeners ---
  els.openLogModalBtn.addEventListener("click", () => {
    resetForm();
    openModal();
    els.entrySubject.focus();
  });

  els.closeModalBtn.addEventListener("click", closeModal);
  els.cancelEditBtn.addEventListener("click", closeModal);

  els.sessionModal.addEventListener("click", (e) => {
    if (e.target === els.sessionModal) closeModal();
  });

  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") {
      if (!els.sessionModal.classList.contains("hidden")) closeModal();
      els.settingsMenu.classList.add("hidden");
      els.settingsMenuBtn.setAttribute("aria-expanded", "false");
    }
  });

  els.reviseWeakestBtn.addEventListener("click", () => {
    if (state.weakestSubject) {
      openModalWithSubject(state.weakestSubject);
    }
  });

  els.studyForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const data = validateForm();
    if (!data) return;

    if (state.editingId) {
      state.entries = state.entries.map((entry) =>
        entry.id === state.editingId ? { ...entry, ...data } : entry
      );
    } else {
      const newEntry = {
        id: `entry-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        ...data,
        createdAt: Date.now()
      };
      state.entries = [newEntry, ...state.entries];
    }

    closeModal();
    updateApp({ persistEntries: true });
  });

  // Goal Stepper & Input
  els.weeklyGoalInput.addEventListener("change", () => {
    updateGoalFromInput(Number(els.weeklyGoalInput.value));
  });

  els.goalDecBtn.addEventListener("click", () => {
    const next = Math.max(0.5, state.weeklyGoalHours - 0.5);
    updateGoalFromInput(next);
  });

  els.goalIncBtn.addEventListener("click", () => {
    const next = Math.min(168, state.weeklyGoalHours + 0.5);
    updateGoalFromInput(next);
  });

  // Settings Dropdown
  els.settingsMenuBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const isHidden = els.settingsMenu.classList.toggle("hidden");
    els.settingsMenuBtn.setAttribute("aria-expanded", String(!isHidden));
  });

  document.addEventListener("click", (e) => {
    if (!els.settingsMenu.contains(e.target) && e.target !== els.settingsMenuBtn) {
      els.settingsMenu.classList.add("hidden");
      els.settingsMenuBtn.setAttribute("aria-expanded", "false");
    }
  });

  els.resetSampleBtn.addEventListener("click", () => {
    state.entries = createSampleEntries();
    state.weeklyGoalHours = DEFAULT_GOAL_HOURS;
    els.weeklyGoalInput.value = String(DEFAULT_GOAL_HOURS);
    els.goalError.textContent = "";
    saveGoal();
    els.settingsMenu.classList.add("hidden");
    updateApp({ persistEntries: true });
  });

  els.clearAllBtn.addEventListener("click", () => {
    state.entries = [];
    els.settingsMenu.classList.add("hidden");
    updateApp({ persistEntries: true });
  });

  // Export JSON Backup
  els.exportJsonBtn.addEventListener("click", () => {
    const payload = {
      exportedAt: new Date().toISOString(),
      weeklyGoalHours: state.weeklyGoalHours,
      entries: state.entries
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `studysprint-backup-${getTodayISO()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    els.settingsMenu.classList.add("hidden");
  });

  // Focus Timer
  const timerState = {
    mode: "pomodoro25",
    seconds: 25 * 60,
    elapsedSeconds: 0,
    intervalId: null
  };

  function formatTimer(sec) {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
  }

  function renderTimerDisplay() {
    els.timerDisplay.textContent = formatTimer(timerState.seconds);
  }

  function stopTimerInterval() {
    if (timerState.intervalId !== null) {
      clearInterval(timerState.intervalId);
      timerState.intervalId = null;
    }
    els.timerStartBtn.textContent = "Start";
  }

  function setTimerMode(mode) {
    stopTimerInterval();
    timerState.mode = mode;
    timerState.elapsedSeconds = 0;
    if (mode === "pomodoro25") timerState.seconds = 25 * 60;
    else if (mode === "pomodoro45") timerState.seconds = 45 * 60;
    else timerState.seconds = 0;

    document.querySelectorAll("[data-timer-mode]").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.timerMode === mode);
    });
    renderTimerDisplay();
  }

  els.openTimerBtn.addEventListener("click", () => {
    els.timerModal.classList.remove("hidden");
  });

  els.closeTimerBtn.addEventListener("click", () => {
    els.timerModal.classList.add("hidden");
  });

  els.timerModal.addEventListener("click", (e) => {
    if (e.target === els.timerModal) els.timerModal.classList.add("hidden");
  });

  document.querySelectorAll("[data-timer-mode]").forEach((btn) => {
    btn.addEventListener("click", () => setTimerMode(btn.dataset.timerMode));
  });

  els.timerStartBtn.addEventListener("click", () => {
    if (timerState.intervalId !== null) {
      stopTimerInterval();
      return;
    }
    els.timerStartBtn.textContent = "Pause";
    timerState.intervalId = setInterval(() => {
      timerState.elapsedSeconds += 1;
      if (timerState.mode === "stopwatch") {
        timerState.seconds += 1;
      } else {
        timerState.seconds = Math.max(0, timerState.seconds - 1);
        if (timerState.seconds === 0) {
          stopTimerInterval();
        }
      }
      renderTimerDisplay();
    }, 1000);
  });

  els.timerResetBtn.addEventListener("click", () => {
    setTimerMode(timerState.mode);
  });

  els.timerLogBtn.addEventListener("click", () => {
    stopTimerInterval();
    const mins = Math.max(1, Math.round(timerState.elapsedSeconds / 60));
    els.timerModal.classList.add("hidden");
    resetForm();
    els.entryMinutes.value = String(mins);
    openModal();
    els.entrySubject.focus();
  });

  // Filters (F4)
  els.filterSearch.addEventListener("input", (e) => {
    state.filters.search = e.target.value;
    updateApp();
  });

  els.filterStartDate.addEventListener("change", (e) => {
    state.filters.startDate = e.target.value;
    updateApp();
  });

  els.filterEndDate.addEventListener("change", (e) => {
    state.filters.endDate = e.target.value;
    updateApp();
  });

  els.clearFiltersBtn.addEventListener("click", () => {
    state.filters = { search: "", subject: "", startDate: "", endDate: "" };
    els.filterSearch.value = "";
    els.filterStartDate.value = "";
    els.filterEndDate.value = "";
    updateApp();
  });

  // --- Init ---
  loadState();
  els.entryDate.value = getTodayISO();
  updateApp();
})();
