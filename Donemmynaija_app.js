/* ==========================================================================
   Divine Grace School (Awoyaya, Lekki, Lagos) — Term & Session Analytics Engine
   Developed by Donemmynaija Software Development
   ========================================================================== */

const Donemmynaija_STORAGE_KEY = "Donemmynaija_DGS_SessionRecords_v1";

function Donemmynaija_loadInitialRecords() {
  try {
    const saved = localStorage.getItem(Donemmynaija_STORAGE_KEY);
    if (saved !== null) {
      return JSON.parse(saved);
    }
  } catch (err) {
    console.warn("Donemmynaija storage load fallback:", err);
  }
  return [...Donemmynaija_STUDENT_RECORDS];
}

function Donemmynaija_saveRecords() {
  try {
    localStorage.setItem(Donemmynaija_STORAGE_KEY, JSON.stringify(Donemmynaija_records));
  } catch (err) {
    console.warn("Donemmynaija storage save fallback:", err);
  }
}

let Donemmynaija_records = Donemmynaija_loadInitialRecords();
let Donemmynaija_sortState = { key: "sessionAvg", asc: false };
let Donemmynaija_charts = {
  termComparison: null,
  classProgression: null,
  sectionPass: null
};

// TERM & OVERALL SESSION HELPERS
function Donemmynaija_getSessionAvg(student) {
  const scores = [student.firstTerm, student.secondTerm, student.thirdTerm]
    .map((v) => Number(v))
    .filter((v) => !Number.isNaN(v));
  if (!scores.length) return 0;
  return Math.round((scores.reduce((a, b) => a + b, 0) / scores.length) * 10) / 10;
}

function Donemmynaija_getActiveViewScore(student, viewMode) {
  if (viewMode === "FIRST") return Number(student.firstTerm);
  if (viewMode === "SECOND") return Number(student.secondTerm);
  if (viewMode === "THIRD") return Number(student.thirdTerm);
  return Donemmynaija_getSessionAvg(student);
}

function Donemmynaija_getAttendancePct(student) {
  return Math.round((Number(student.daysPresent) / Number(student.daysOpened || 195)) * 1000) / 10;
}

function Donemmynaija_getSection(className) {
  return Donemmynaija_CLASS_META[className]?.section || "General";
}

function Donemmynaija_getFeeBalance(student) {
  const billed = Donemmynaija_CLASS_META[student.class]?.sessionFee || 270000;
  return Math.max(0, billed - Number(student.feePaid));
}

function Donemmynaija_getWaecGrade(score) {
  if (score >= 75) return "A1";
  if (score >= 70) return "B2";
  if (score >= 65) return "B3";
  if (score >= 60) return "C4";
  if (score >= 55) return "C5";
  if (score >= 50) return "C6";
  if (score >= 45) return "D7";
  if (score >= 40) return "E8";
  return "F9";
}

function Donemmynaija_formatNaira(amount) {
  return "₦" + Number(amount).toLocaleString("en-NG");
}

function Donemmynaija_getViewLabel(viewMode) {
  if (viewMode === "FIRST") return "First Term Only";
  if (viewMode === "SECOND") return "Second Term Only";
  if (viewMode === "THIRD") return "3rd Term Only";
  return "Overall Term / Session";
}

// FILTER & SORT PIPELINE
function Donemmynaija_getFilteredRecords() {
  const viewMode = document.getElementById("Donemmynaija_termViewSelect").value;
  const sectionVal = document.getElementById("Donemmynaija_sectionSelect").value;
  const classVal = document.getElementById("Donemmynaija_classSelect").value;
  const statusVal = document.getElementById("Donemmynaija_statusFilter").value;
  const queryVal = document.getElementById("Donemmynaija_searchInput").value.trim().toLowerCase();

  return Donemmynaija_records.filter((student) => {
    const activeScore = Donemmynaija_getActiveViewScore(student, viewMode);
    const sessionScore = Donemmynaija_getSessionAvg(student);
    const att = Donemmynaija_getAttendancePct(student);
    const section = Donemmynaija_getSection(student.class);
    const feeBal = Donemmynaija_getFeeBalance(student);

    if (sectionVal !== "ALL" && section !== sectionVal) return false;
    if (classVal !== "ALL" && student.class !== classVal) return false;

    if (statusVal === "AT_RISK" && !(activeScore < 50 || sessionScore < 50 || att < 80)) return false;
    if (statusVal === "DISTINCTION" && activeScore < 75) return false;
    if (statusVal === "FEE_OWING" && feeBal <= 0) return false;

    if (queryVal) {
      const hay = `${student.id} ${student.name} ${student.class} ${section}`.toLowerCase();
      if (!hay.includes(queryVal)) return false;
    }
    return true;
  });
}

function Donemmynaija_sortRecords(list) {
  const { key, asc } = Donemmynaija_sortState;
  return [...list].sort((a, b) => {
    let valA, valB;
    switch (key) {
      case "firstTerm": valA = Number(a.firstTerm); valB = Number(b.firstTerm); break;
      case "secondTerm": valA = Number(a.secondTerm); valB = Number(b.secondTerm); break;
      case "thirdTerm": valA = Number(a.thirdTerm); valB = Number(b.thirdTerm); break;
      case "sessionAvg":
      case "grade":
        valA = Donemmynaija_getSessionAvg(a);
        valB = Donemmynaija_getSessionAvg(b);
        break;
      case "attendance": valA = Donemmynaija_getAttendancePct(a); valB = Donemmynaija_getAttendancePct(b); break;
      case "feeBalance": valA = Donemmynaija_getFeeBalance(a); valB = Donemmynaija_getFeeBalance(b); break;
      case "class":
        valA = Donemmynaija_CLASS_ORDER.indexOf(a.class);
        valB = Donemmynaija_CLASS_ORDER.indexOf(b.class);
        break;
      default:
        valA = String(a[key]).toLowerCase();
        valB = String(b[key]).toLowerCase();
    }
    if (valA < valB) return asc ? -1 : 1;
    if (valA > valB) return asc ? 1 : -1;
    return 0;
  });
}

// KPI UPDATER
function Donemmynaija_renderKpis(filtered, viewMode) {
  const count = filtered.length;
  const viewLabel = Donemmynaija_getViewLabel(viewMode);

  document.getElementById("Donemmynaija_kpiEnrollment").textContent = count;
  document.getElementById("Donemmynaija_kpiPassRateLabel").textContent = `${viewLabel} Pass Rate (≥50%)`;
  document.getElementById("Donemmynaija_kpiMeanScoreLabel").textContent = `${viewLabel} Mean Score`;
  document.getElementById("Donemmynaija_cohortBadge").textContent = viewLabel;

  const classVal = document.getElementById("Donemmynaija_classSelect").value;
  const sectionVal = document.getElementById("Donemmynaija_sectionSelect").value;
  const scopeLabel = classVal !== "ALL" ? classVal : (sectionVal !== "ALL" ? sectionVal : "KG 1 – SS 3");
  document.getElementById("Donemmynaija_kpiEnrollmentSub").textContent = `Scope: ${scopeLabel}`;

  if (count === 0) {
    document.getElementById("Donemmynaija_kpiPassRate").textContent = "0%";
    document.getElementById("Donemmynaija_kpiPassRateSub").textContent = "0 of 0 students passed";
    document.getElementById("Donemmynaija_kpiMeanScore").textContent = "0.0";
    document.getElementById("Donemmynaija_kpiAttendance").textContent = "0%";
    document.getElementById("Donemmynaija_kpiFeeClearance").textContent = "0%";
    document.getElementById("Donemmynaija_kpiFeeSub").textContent = "₦0 collected";
    return;
  }

  const passCount = filtered.filter((s) => Donemmynaija_getActiveViewScore(s, viewMode) >= 50).length;
  const passRate = ((passCount / count) * 100).toFixed(1);
  const meanScore = (filtered.reduce((acc, s) => acc + Donemmynaija_getActiveViewScore(s, viewMode), 0) / count).toFixed(1);
  const meanAtt = (filtered.reduce((acc, s) => acc + Donemmynaija_getAttendancePct(s), 0) / count).toFixed(1);

  const totalBilled = filtered.reduce((acc, s) => acc + (Donemmynaija_CLASS_META[s.class]?.sessionFee || 270000), 0);
  const totalPaid = filtered.reduce((acc, s) => acc + Number(s.feePaid), 0);
  const feePct = totalBilled > 0 ? ((totalPaid / totalBilled) * 100).toFixed(1) : "0.0";

  document.getElementById("Donemmynaija_kpiPassRate").textContent = `${passRate}%`;
  document.getElementById("Donemmynaija_kpiPassRateSub").textContent = `${passCount} of ${count} students passed`;
  document.getElementById("Donemmynaija_kpiMeanScore").textContent = `${meanScore}/100`;
  document.getElementById("Donemmynaija_kpiMeanScoreSub").textContent = viewMode === "SESSION" ? "Mean of 1st, 2nd & 3rd Term" : `${viewLabel} composite`;
  document.getElementById("Donemmynaija_kpiAttendance").textContent = `${meanAtt}%`;
  document.getElementById("Donemmynaija_kpiFeeClearance").textContent = `${feePct}%`;
  document.getElementById("Donemmynaija_kpiFeeSub").textContent = `${Donemmynaija_formatNaira(totalPaid)} of ${Donemmynaija_formatNaira(totalBilled)}`;
}

// EXECUTIVE INSIGHTS
function Donemmynaija_renderInsights(filtered) {
  const container = document.getElementById("Donemmynaija_insightsGrid");
  if (filtered.length === 0) {
    container.innerHTML = `<div class="Donemmynaija_insight_item Donemmynaija_warn"><h4>No Active Records</h4><p>Click <strong>+ Record Student Session</strong> to enter First Term, Second Term, and 3rd Term scores.</p></div>`;
    return;
  }

  const avg1 = (filtered.reduce((s, r) => s + Number(r.firstTerm), 0) / filtered.length).toFixed(1);
  const avg2 = (filtered.reduce((s, r) => s + Number(r.secondTerm), 0) / filtered.length).toFixed(1);
  const avg3 = (filtered.reduce((s, r) => s + Number(r.thirdTerm), 0) / filtered.length).toFixed(1);
  const avgSession = (filtered.reduce((s, r) => s + Donemmynaija_getSessionAvg(r), 0) / filtered.length).toFixed(1);

  const topSession = [...filtered].sort((a, b) => Donemmynaija_getSessionAvg(b) - Donemmynaija_getSessionAvg(a))[0];
  const atRisk = filtered.filter((s) => Donemmynaija_getSessionAvg(s) < 50 || Donemmynaija_getAttendancePct(s) < 80);
  const delta1to3 = (Number(avg3) - Number(avg1)).toFixed(1);

  container.innerHTML = `
    <div class="Donemmynaija_insight_item">
      <h4>Term-to-Session Trajectory</h4>
      <p>1st Term: <strong>${avg1}</strong> &rarr; 2nd Term: <strong>${avg2}</strong> &rarr; 3rd Term: <strong>${avg3}</strong> &rarr; <strong>Overall Session: ${avgSession}/100</strong> (${Number(delta1to3) >= 0 ? "+" : ""}${delta1to3} from 1st to 3rd Term).</p>
    </div>
    <div class="Donemmynaija_insight_item Donemmynaija_good">
      <h4>Top Overall Session Student</h4>
      <p><strong>${topSession.name}</strong> (${topSession.class}) leads the session with <strong>${Donemmynaija_getSessionAvg(topSession)}/100</strong> (Grade ${Donemmynaija_getWaecGrade(Donemmynaija_getSessionAvg(topSession))}; 3rd Term: ${topSession.thirdTerm}).</p>
    </div>
    <div class="Donemmynaija_insight_item ${atRisk.length > 0 ? "Donemmynaija_warn" : "Donemmynaija_good"}">
      <h4>Session Promotion &amp; Support Watch</h4>
      <p><strong>${atRisk.length} student(s)</strong> have an Overall Session average below 50% or session attendance below 80%.</p>
    </div>
  `;
}

// CHARTS RENDERING
function Donemmynaija_renderCharts(filtered, viewMode) {
  Object.values(Donemmynaija_charts).forEach((chart) => {
    if (chart) chart.destroy();
  });

  const sections = ["Early Years", "Primary", "Junior Secondary", "Senior Secondary"];

  // 1. First Term vs Second Term vs 3rd Term vs Overall Session by Section
  const meanBySec = (getter) => sections.map((sec) => {
    const grp = filtered.filter((s) => Donemmynaija_getSection(s.class) === sec);
    if (!grp.length) return 0;
    return Number((grp.reduce((a, s) => a + getter(s), 0) / grp.length).toFixed(1));
  });

  Donemmynaija_charts.termComparison = new Chart(document.getElementById("Donemmynaija_termComparisonChart"), {
    type: "bar",
    data: {
      labels: sections,
      datasets: [
        { label: "First Term (/100)", data: meanBySec((s) => Number(s.firstTerm)), backgroundColor: "#64748b", borderRadius: 5 },
        { label: "Second Term (/100)", data: meanBySec((s) => Number(s.secondTerm)), backgroundColor: "#0284c7", borderRadius: 5 },
        { label: "3rd Term (/100)", data: meanBySec((s) => Number(s.thirdTerm)), backgroundColor: "#d97706", borderRadius: 5 },
        { label: "Overall Session (/100)", data: meanBySec((s) => Donemmynaija_getSessionAvg(s)), backgroundColor: "#0f3d3e", borderRadius: 5 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true, max: 100 } }
    }
  });

  // 2. Class-by-Class Active View Score (KG 1 -> SS 3)
  const classMeans = Donemmynaija_CLASS_ORDER.map((cls) => {
    const grp = filtered.filter((s) => s.class === cls);
    if (!grp.length) return null;
    return Number((grp.reduce((a, s) => a + Donemmynaija_getActiveViewScore(s, viewMode), 0) / grp.length).toFixed(1));
  });

  Donemmynaija_charts.classProgression = new Chart(document.getElementById("Donemmynaija_classProgressionChart"), {
    type: "bar",
    data: {
      labels: Donemmynaija_CLASS_ORDER,
      datasets: [{
        label: `${Donemmynaija_getViewLabel(viewMode)} Mean`,
        data: classMeans,
        backgroundColor: "#0f3d3e",
        borderRadius: 6
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true, max: 100 } }
    }
  });

  // 3. Section Pass Rate: 3rd Term vs Overall Session
  const passRateBySec = (getter) => sections.map((sec) => {
    const grp = filtered.filter((s) => Donemmynaija_getSection(s.class) === sec);
    if (!grp.length) return 0;
    const passed = grp.filter((s) => getter(s) >= 50).length;
    return Number(((passed / grp.length) * 100).toFixed(1));
  });

  Donemmynaija_charts.sectionPass = new Chart(document.getElementById("Donemmynaija_sectionPassChart"), {
    type: "bar",
    data: {
      labels: sections,
      datasets: [
        { label: "3rd Term Pass Rate (%)", data: passRateBySec((s) => Number(s.thirdTerm)), backgroundColor: "#d97706", borderRadius: 5 },
        { label: "Overall Session Pass Rate (%)", data: passRateBySec((s) => Donemmynaija_getSessionAvg(s)), backgroundColor: "#059669", borderRadius: 5 }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      scales: { y: { beginAtZero: true, max: 100 } }
    }
  });
}

// TABLE RENDERER
function Donemmynaija_renderTable(filtered) {
  const sorted = Donemmynaija_sortRecords(filtered);
  const tbody = document.getElementById("Donemmynaija_studentTableBody");
  document.getElementById("Donemmynaija_recordCountBadge").textContent = `${sorted.length} Records`;

  if (sorted.length === 0) {
    tbody.innerHTML = `<tr><td colspan="11" style="text-align:center; padding:24px; color:#64748b;">No records in view. Use <strong>+ Record Student Session</strong> to add First Term, Second Term, and 3rd Term scores.</td></tr>`;
    return;
  }

  tbody.innerHTML = sorted.map((s) => {
    const sessionAvg = Donemmynaija_getSessionAvg(s);
    const grade = Donemmynaija_getWaecGrade(sessionAvg);
    const att = Donemmynaija_getAttendancePct(s);
    const balance = Donemmynaija_getFeeBalance(s);

    let statusBadge = `<span class="Donemmynaija_badge Donemmynaija_badge_success">Promotable</span>`;
    if (sessionAvg < 50 || att < 80) {
      statusBadge = `<span class="Donemmynaija_badge Donemmynaija_badge_danger">At-Risk Watch</span>`;
    } else if (sessionAvg >= 75) {
      statusBadge = `<span class="Donemmynaija_badge Donemmynaija_badge_info">Distinction</span>`;
    }

    return `
      <tr>
        <td><strong>${s.id}</strong></td>
        <td>${s.name}</td>
        <td><strong>${s.class}</strong></td>
        <td>${s.firstTerm}/100</td>
        <td>${s.secondTerm}/100</td>
        <td><strong>${s.thirdTerm}/100</strong></td>
        <td><strong>${sessionAvg.toFixed(1)}/100</strong></td>
        <td><span class="Donemmynaija_badge ${sessionAvg >= 50 ? "Donemmynaija_badge_neutral" : "Donemmynaija_badge_danger"}">${grade}</span></td>
        <td>${att}% (${s.daysPresent}/${s.daysOpened})</td>
        <td>${balance === 0 ? '<span class="Donemmynaija_badge Donemmynaija_badge_success">Cleared</span>' : Donemmynaija_formatNaira(balance)}</td>
        <td>${statusBadge}</td>
      </tr>
    `;
  }).join("");
}

// MASTER DASHBOARD REFRESH
function Donemmynaija_renderDashboard() {
  const viewMode = document.getElementById("Donemmynaija_termViewSelect").value;
  const filtered = Donemmynaija_getFilteredRecords();
  Donemmynaija_renderKpis(filtered, viewMode);
  Donemmynaija_renderInsights(filtered);
  Donemmynaija_renderCharts(filtered, viewMode);
  Donemmynaija_renderTable(filtered);
}

// CSV EXPORT
function Donemmynaija_exportCsv() {
  const filtered = Donemmynaija_sortRecords(Donemmynaija_getFilteredRecords());
  const headers = ["Student_ID", "Full_Name", "Class", "First_Term_100", "Second_Term_100", "Third_Term_100", "Overall_Session_100", "Session_Grade", "Attendance_Pct", "Session_Fee_Balance_NGN"];
  const rows = filtered.map((s) => {
    const sessionAvg = Donemmynaija_getSessionAvg(s);
    return [
      s.id,
      `"${s.name}"`,
      s.class,
      s.firstTerm,
      s.secondTerm,
      s.thirdTerm,
      sessionAvg.toFixed(1),
      Donemmynaija_getWaecGrade(sessionAvg),
      Donemmynaija_getAttendancePct(s),
      Donemmynaija_getFeeBalance(s)
    ];
  });

  const csvContent = "data:text/csv;charset=utf-8," + [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
  const link = document.createElement("a");
  link.setAttribute("href", encodeURI(csvContent));
  link.setAttribute("download", "Divine_Grace_School_1st_2nd_3rd_Term_Session_Donemmynaija.csv");
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// EVENT LISTENERS & MODAL CONTROLS
document.addEventListener("DOMContentLoaded", () => {
  ["Donemmynaija_termViewSelect", "Donemmynaija_sectionSelect", "Donemmynaija_classSelect", "Donemmynaija_statusFilter"].forEach((id) => {
    document.getElementById(id).addEventListener("change", Donemmynaija_renderDashboard);
  });

  document.getElementById("Donemmynaija_searchInput").addEventListener("input", Donemmynaija_renderDashboard);
  document.getElementById("Donemmynaija_exportCsvBtn").addEventListener("click", Donemmynaija_exportCsv);

  document.getElementById("Donemmynaija_clearOldBtn").addEventListener("click", () => {
    Donemmynaija_records = [];
    Donemmynaija_saveRecords();
    Donemmynaija_renderDashboard();
  });

  document.querySelectorAll(".Donemmynaija_table th[data-sort]").forEach((th) => {
    th.addEventListener("click", () => {
      const key = th.getAttribute("data-sort");
      if (Donemmynaija_sortState.key === key) {
        Donemmynaija_sortState.asc = !Donemmynaija_sortState.asc;
      } else {
        Donemmynaija_sortState = { key, asc: true };
      }
      Donemmynaija_renderTable(Donemmynaija_getFilteredRecords());
    });
  });

  const modal = document.getElementById("Donemmynaija_addModal");
  document.getElementById("Donemmynaija_openModalBtn").addEventListener("click", () => { modal.hidden = false; });
  document.getElementById("Donemmynaija_closeModalBtn").addEventListener("click", () => { modal.hidden = true; });
  document.getElementById("Donemmynaija_cancelModalBtn").addEventListener("click", () => { modal.hidden = true; });

  document.getElementById("Donemmynaija_addStudentForm").addEventListener("submit", (e) => {
    e.preventDefault();
    if (document.getElementById("Donemmynaija_clearOldCheckbox").checked) {
      Donemmynaija_records = [];
    }

    const nextNumber = Donemmynaija_records.length + 1;
    const newRecord = {
      id: `DGS-${String(nextNumber).padStart(3, "0")}`,
      name: document.getElementById("Donemmynaija_newName").value.trim(),
      class: document.getElementById("Donemmynaija_newClass").value,
      firstTerm: Number(document.getElementById("Donemmynaija_newFirstTerm").value),
      secondTerm: Number(document.getElementById("Donemmynaija_newSecondTerm").value),
      thirdTerm: Number(document.getElementById("Donemmynaija_newThirdTerm").value),
      daysOpened: 195,
      daysPresent: Number(document.getElementById("Donemmynaija_newAttendance").value),
      feePaid: Number(document.getElementById("Donemmynaija_newFeePaid").value)
    };

    Donemmynaija_records.unshift(newRecord);
    Donemmynaija_saveRecords();
    document.getElementById("Donemmynaija_addStudentForm").reset();
    document.getElementById("Donemmynaija_clearOldCheckbox").checked = false;
    modal.hidden = true;
    Donemmynaija_renderDashboard();
  });

  Donemmynaija_renderDashboard();
});