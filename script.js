const categoryData = {
  primera: { label: "Plantel Superior", record: "14 victorias · 6 derrotas", for: 756, against: 429, average: "37.8", maximum: "76", matches: "20", difference: "+327" },
  intermedia: { label: "Plantel Intermedio", record: "18 victorias · 3 derrotas", for: 645, against: 308, average: "33.9", maximum: "93", matches: "19", difference: "+337" },
  m18: { label: "Juveniles M18", record: "14 victorias · 13 derrotas · 3 empates", for: 620, against: 624, average: "19.4", maximum: "56", matches: "30", difference: "-4" },
  m2: { label: "Juveniles M2", record: "Sin partidos cargados", for: 0, against: 0, average: "—", maximum: "—", matches: "—", difference: "—" },
  m16: { label: "Juveniles M16", record: "5 victorias · 1 empate · 13 derrotas", for: 353, against: 413, average: "14.12", maximum: "43", matches: "25", difference: "-60" },
  m1: { label: "Juveniles M1", record: "Sin partidos cargados", for: 0, against: 0, average: "—", maximum: "—", matches: "—", difference: "—" },
  m15: { label: "Juveniles M15", record: "12 victorias · 5 derrotas · 3 empates", for: 413, against: 368, average: "20.7", maximum: "42", matches: "20", difference: "+45" }
};

document.querySelectorAll(".tab").forEach((tab) => {
  tab.addEventListener("click", () => {
    document.querySelectorAll(".tab").forEach((item) => item.classList.remove("active"));
    tab.classList.add("active");
    const data = categoryData[tab.dataset.category];
    document.querySelector("#category-label").textContent = data.label;
    document.querySelector("#category-record").textContent = data.record;
    document.querySelector("#points-for").textContent = data.for;
    document.querySelector("#points-against").textContent = data.against;
    document.querySelector("#average-for").textContent = data.average;
    document.querySelector("#maximum").textContent = data.maximum;
    document.querySelector("#matches").textContent = data.matches;
    document.querySelector("#difference").textContent = data.difference;
    document.querySelector("#bar-for-label").textContent = data.for;
    document.querySelector("#bar-against-label").textContent = data.against;
    const total = data.for + data.against;
    document.querySelector("#bar-for").style.width = `${(data.for / total) * 100}%`;
    document.querySelector("#bar-against").style.width = `${(data.against / total) * 100}%`;
  });
});

const menuToggle = document.querySelector(".menu-toggle");
const mainNav = document.querySelector(".main-nav");
menuToggle.addEventListener("click", () => {
  const open = mainNav.classList.toggle("open");
  menuToggle.setAttribute("aria-expanded", String(open));
});
mainNav.addEventListener("click", (event) => {
  if (event.target.matches("a")) {
    mainNav.classList.remove("open");
    menuToggle.setAttribute("aria-expanded", "false");
  }
});

document.querySelectorAll(".club-button").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".club-button").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const season = button.textContent.trim();
    document.querySelector(".eyebrow").textContent = `Temporada ${season} · Buenos Aires`;
  });
});

let athletes = [];
function valueInLatest(player, field) {
  const periods = ["Noviembre", "Junio-Julio", "Febrero-Marzo"];
  for (const period of periods) {
    const value = player.tests?.[period]?.[field];
    if (value !== null && value !== undefined && value !== "") return value;
  }
  return null;
}
function formatValue(value, suffix = "") {
  return value === null || value === undefined || value === "" ? "—" : `${value}${suffix}`;
}

function renderAthletes() {
  const name = document.querySelector("#name-filter").value.trim().toLowerCase();
  const surname = document.querySelector("#surname-filter").value.trim().toLowerCase();
  const age = document.querySelector("#age-filter").value;
  const sport = document.querySelector("#sport-filter").value;
  const category = document.querySelector("#category-filter").value;
  const height = Number(document.querySelector("#height-filter").value || 0);
  const weight = Number(document.querySelector("#weight-filter").value || 0);
  const test = document.querySelector("#test-filter").value;
  const injury = document.querySelector("#injury-filter").value;

  const injuries = JSON.parse(localStorage.getItem("marabunta-injuries") || "[]");
  const filtered = athletes.filter((player) => {
    const fullName = player.name.toLowerCase();
    if (name && !player.firstName.toLowerCase().includes(name)) return false;
    if (surname && !player.lastName.toLowerCase().includes(surname)) return false;
    if (age && String(player.age) !== age) return false;
    if (sport === "Rugby masculino" && player.sport !== "Rugby") return false;
    if (sport === "Rugby femenino" && player.sport !== "Rugby femenino") return false;
    if (sport === "Hockey" && player.sport !== "Hockey") return false;
    if (category && player.category !== category) return false;
    if (height && (!player.height || Number(player.height) < height)) return false;
    if (weight && (!player.weight || Number(player.weight) < weight)) return false;
    if (test === "gps" && !player.gps) return false;
    if (test === "cmj" && !valueInLatest(player, "cmj")) return false;
    if (test === "abalakov" && !valueInLatest(player, "abalakov")) return false;
    if (test === "horizontal" && !valueInLatest(player, "sh")) return false;
    if (test === "bronco" && !valueInLatest(player, "bronco")) return false;
    if (test === "courseNavette") return false;
    const injuryRecord = injuries.find((item) => item.player.toLowerCase() === player.name.toLowerCase() && item.status !== "Recuperada");
    if (injury === "lesionado" && !injuryRecord) return false;
    if (injury === "libre" && injuryRecord) return false;
    return true;
  });

  document.querySelector("#result-count").textContent = `${filtered.length} deportista${filtered.length === 1 ? "" : "s"}`;
  const grid = document.querySelector("#players-grid");
  if (sport === "Rugby femenino" && filtered.length === 0) {
    grid.innerHTML = `<article class="player-card athlete-card"><div class="shirt"><b>RF</b></div><div><p>Rugby femenino</p><h3>Plantel sin registros cargados</h3><p>Agregue las fichas de las jugadoras para completar el plantel.</p></div></article>`;
    return;
  }
  grid.innerHTML = filtered.slice(0, 80).map((player) => {
    const cmj = valueInLatest(player, "cmj");
    const abalakov = valueInLatest(player, "abalakov");
    const horizontal = valueInLatest(player, "sh");
    const bronco = valueInLatest(player, "bronco");
    const gpsMatch = player.gps?.match;
    const injuryRecord = injuries.find((item) => item.player.toLowerCase() === player.name.toLowerCase() && item.status !== "Recuperada");
    return `<article class="player-card athlete-card">
      <div class="shirt"><b>${player.category}</b></div>
      <div>
        <p>${player.sport} · ${player.category}</p>
        <h3>${player.name}</h3>
        <dl>
          <div><dt>Edad</dt><dd>${formatValue(player.age, " años")}</dd></div>
          <div><dt>Talla / peso</dt><dd>${formatValue(player.height, " cm")} · ${formatValue(player.weight, " kg")}</dd></div>
          <div><dt>CMJ</dt><dd>${formatValue(cmj, " cm")}</dd></div>
          <div><dt>ABALAKOV</dt><dd>${formatValue(abalakov, " cm")}</dd></div>
          <div><dt>Salto horizontal</dt><dd>${formatValue(horizontal, " cm")}</dd></div>
          <div><dt>Bronco</dt><dd>${formatValue(bronco, " s")}</dd></div>
          <div><dt>GPS partido</dt><dd>${formatValue(gpsMatch, "")}</dd></div>
        </dl>
        <div class="metrics-table">
          <span>Partidos <strong>${player.matches?.played || "—"}</strong></span>
          <span>Lesiones <strong>${injuryRecord ? "Activa" : "Sin registro"}</strong></span>
          <span>Course Navette <strong>Sin dato</strong></span>
        </div>
      </div>
    </article>`;
  }).join("");
}

fetch("data.json")
  .then((response) => response.json())
  .then((data) => {
    athletes = data;
    const datalist = document.querySelector("#injury-player-list");
    datalist.innerHTML = [...new Set(data.map((item) => item.name))].map((name) => `<option value="${name}"></option>`).join("");
    renderAthletes();
    renderAttendance();
  })
  .catch(() => {
    document.querySelector("#result-count").textContent = "Datos no disponibles";
  });

["#name-filter","#surname-filter","#age-filter","#sport-filter","#category-filter","#height-filter","#weight-filter","#test-filter","#injury-filter"].forEach((selector) => {
  document.querySelector(selector).addEventListener("input", renderAthletes);
  document.querySelector(selector).addEventListener("change", renderAthletes);
});
document.querySelector("#clear-filters").addEventListener("click", () => {
  ["#name-filter","#surname-filter","#age-filter","#sport-filter","#category-filter","#height-filter","#weight-filter","#test-filter","#injury-filter"].forEach((selector) => {
    const element = document.querySelector(selector);
    element.value = "";
  });
  renderAthletes();
});

function renderInjuries() {
  const injuries = JSON.parse(localStorage.getItem("marabunta-injuries") || "[]");
  const list = document.querySelector("#injury-list");
  list.innerHTML = injuries.length ? injuries.map((item, index) => `
    <div class="injury-row">
      <strong>${item.player}</strong>
      <span>${item.type}</span>
      <span>${item.status}</span>
      <span>${item.date || "Sin fecha"} · retorno ${item.returnDate || "por definir"}</span>
      <button type="button" data-injury-index="${index}">Eliminar</button>
    </div>`).join("") : `<p style="color:#66756d;font-size:12px">No hay lesiones registradas.</p>`;
  list.querySelectorAll("[data-injury-index]").forEach((button) => {
    button.addEventListener("click", () => {
      const next = injuries.filter((_, index) => index !== Number(button.dataset.injuryIndex));
      localStorage.setItem("marabunta-injuries", JSON.stringify(next));
      renderInjuries();
      renderAthletes();
    });
  });
}
document.querySelector("#add-injury").addEventListener("click", () => {
  const player = document.querySelector("#injury-player").value.trim();
  const type = document.querySelector("#injury-type").value.trim();
  if (!player || !type) {
    alert("Complete el deportista y la lesión.");
    return;
  }
  const injuries = JSON.parse(localStorage.getItem("marabunta-injuries") || "[]");
  injuries.unshift({
    player,
    type,
    date: document.querySelector("#injury-date").value,
    status: document.querySelector("#injury-status").value,
    returnDate: document.querySelector("#injury-return").value
  });
  localStorage.setItem("marabunta-injuries", JSON.stringify(injuries));
  document.querySelector("#injury-player").value = "";
  document.querySelector("#injury-type").value = "";
  renderInjuries();
  renderAthletes();
});
renderInjuries();

function monthForPlayer(player, month) {
  for (const group of Object.values(player.attendance || {})) {
    if (group.months) {
      const record = group.months.find((item) => item.month === month);
      if (record) return record;
    }
  }
  return null;
}
function renderAnnualAttendanceSummary(year, players) {
  const manual = JSON.parse(localStorage.getItem("marabunta-attendance") || "{}");
  const months = ["Enero","Febrero","Marzo","Abril","Mayo","Junio","Julio","Agosto","Septiembre","Octubre","Noviembre","Diciembre"];
  const totals = { present: 0, absent: 0, late: 0, differentiated: 0, injured: 0, records: 0 };
  players.forEach((player) => {
    months.forEach((month) => {
      const saved = manual[year]?.[month]?.[player.name];
      if (saved) {
        totals.records++;
        if (saved.present) totals.present++;
        if (saved.absent) totals.absent++;
        if (saved.late) totals.late++;
        if (saved.differentiated) totals.differentiated++;
        if (saved.injured) totals.injured++;
        return;
      }
      const record = monthForPlayer(player, month);
      if (record) {
        totals.records++;
        totals.present += Number(record.present || 0);
        totals.absent += Number(record.absent || 0);
        totals.differentiated += Number(record.ed || 0);
        totals.injured += Number(record.injured || 0);
      }
    });
  });
  const pct = (value) => totals.records ? `${Math.round((value / totals.records) * 100)}%` : "0%";
  return `<div class="attendance-summary">
    <h3>Resumen anual ${year}</h3>
    <div><span>Presentes</span><strong>${totals.present}</strong><small>${pct(totals.present)}</small></div>
    <div><span>Ausentes</span><strong>${totals.absent}</strong><small>${pct(totals.absent)}</small></div>
    <div><span>Llegadas tarde</span><strong>${totals.late}</strong><small>${pct(totals.late)}</small></div>
    <div><span>Diferenciados</span><strong>${totals.differentiated}</strong><small>${pct(totals.differentiated)}</small></div>
    <div><span>Lesionados</span><strong>${totals.injured}</strong><small>${pct(totals.injured)}</small></div>
  </div>`;
}
function renderAttendance() {
  const year = document.querySelector("#attendance-year").value;
  const month = document.querySelector("#attendance-month").value;
  const term = document.querySelector("#attendance-name").value.trim().toLowerCase();
  const category = document.querySelector("#attendance-category")?.value || "";
  const absentOnly = document.querySelector("#attendance-absent-only")?.checked;
  const list = document.querySelector("#attendance-list");
  if (year === "2027") {
    list.innerHTML = `<p style="color:#66756d">No hay registros de asistencia cargados para 2027.</p>`;
    return;
  }

  let filtered = athletes.filter((player) => {
    if (term && !player.name.toLowerCase().includes(term)) return false;
    if (!category) return true;
    if (category === "M1") return Boolean(player.attendance?.["M18 Grupo 1"]);
    if (category === "M2") return Boolean(player.attendance?.["M18 Grupo 2"]);
    return player.category === category;
  });

  const manual = JSON.parse(localStorage.getItem("marabunta-attendance") || "{}");
  const monthKey = month || "Año completo";
  if (absentOnly) {
    filtered = filtered.filter((player) => {
      const savedStatus = manual[year]?.[monthKey]?.[player.name];
      if (savedStatus) return savedStatus.absent;
      if (month) {
        const record = monthForPlayer(player, month);
        return record && Number(record.absent || 0) > 0;
      }
      return Object.values(player.attendance || {}).some((group) =>
        (group.months || []).some((record) => Number(record.absent || 0) > 0)
      );
    });
  }

  const categoryOrder = category ? [category] : ["M15", "M16", "M18", "M1", "M2", "Intermedia", "Primera", "Rugby femenino"];
  const grouped = categoryOrder.map((cat) => {
    const players = filtered.filter((player) => {
      if (cat === "M1") return Boolean(player.attendance?.["M18 Grupo 1"]);
      if (cat === "M2") return Boolean(player.attendance?.["M18 Grupo 2"]);
      return player.category === cat;
    });
    if (!players.length) return "";
    const rows = players.map((player) => {
      const group = Object.values(player.attendance || {})[0];
      const record = month ? monthForPlayer(player, month) : null;
      const saved = manual[year]?.[monthKey]?.[player.name];
      const derivedAbsent = month
        ? record && Number(record.absent || 0) > 0
        : (group?.months || []).some((item) => Number(item.absent || 0) > 0);
      const present = saved?.present ?? !(derivedAbsent);
      const absent = saved?.absent ?? derivedAbsent;
      return `<tr>
        <td><strong>${player.name}</strong></td>
        <td><label><input type="checkbox" class="attendance-check attendance-present" data-player="${player.name}" ${present ? "checked" : ""} /> Presente</label></td>
        <td><label><input type="checkbox" class="attendance-check attendance-absent" data-player="${player.name}" ${absent ? "checked" : ""} /> Ausente</label></td>
        <td><label><input type="checkbox" class="attendance-check attendance-late" data-player="${player.name}" ${saved?.late ? "checked" : ""} /> Llegada tarde</label></td>
        <td><label><input type="checkbox" class="attendance-check attendance-differentiated" data-player="${player.name}" ${saved?.differentiated ? "checked" : ""} /> Entrenamiento diferenciado</label></td>
        <td><label><input type="checkbox" class="attendance-check attendance-injured" data-player="${player.name}" ${saved?.injured ? "checked" : ""} /> Lesionado</label></td>
      </tr>`;
    }).join("");
    return `<h3 class="attendance-category">${cat}</h3>
      <table class="attendance-table">
        <thead><tr><th>Jugador</th><th>Presente</th><th>Ausente</th><th>Llegada tarde</th><th>Diferenciado</th><th>Lesionado</th></tr></thead>
        <tbody>${rows}</tbody>
      </table>`;
  }).join("");

  const summaries = month
    ? ""
    : renderAnnualAttendanceSummary(year, filtered);
  list.innerHTML = summaries + (grouped || `<p style="color:#66756d">No se encontraron deportistas.</p>`);
}
["#attendance-year","#attendance-month","#attendance-name","#attendance-category"].forEach((selector) => {
  document.querySelector(selector).addEventListener("input", renderAttendance);
  document.querySelector(selector).addEventListener("change", renderAttendance);
});
document.querySelector("#attendance-absent-only")?.addEventListener("change", renderAttendance);
document.querySelector("#attendance-list")?.addEventListener("change", (event) => {
  const input = event.target;
  if (!input.classList.contains("attendance-check")) return;
  const row = input.closest("tr");
  if (input.classList.contains("attendance-present") && input.checked) {
    row.querySelector(".attendance-absent").checked = false;
  }
  if (input.classList.contains("attendance-absent") && input.checked) {
    row.querySelector(".attendance-present").checked = false;
  }
});
document.querySelector("#save-attendance")?.addEventListener("click", () => {
  const year = document.querySelector("#attendance-year").value;
  const month = document.querySelector("#attendance-month").value;
  if (year === "2027") {
    alert("El año 2027 todavía no tiene cargada una plantilla de asistencia.");
    return;
  }
  const monthKey = month || "Año completo";
  const manual = JSON.parse(localStorage.getItem("marabunta-attendance") || "{}");
  manual[year] ||= {};
  manual[year][monthKey] ||= {};

  const rows = document.querySelectorAll("#attendance-list tr");
  if (!rows.length) {
    alert("No hay registros visibles para guardar.");
    return;
  }
  rows.forEach((row) => {
    const presentInput = row.querySelector(".attendance-present");
    if (!presentInput) return;
    const name = presentInput.dataset.player;
    manual[year][monthKey][name] = {
      present: presentInput.checked,
      absent: row.querySelector(".attendance-absent")?.checked || false,
      late: row.querySelector(".attendance-late")?.checked || false,
      differentiated: row.querySelector(".attendance-differentiated")?.checked || false,
      injured: row.querySelector(".attendance-injured")?.checked || false
    };
  });
  localStorage.setItem("marabunta-attendance", JSON.stringify(manual));
  renderAttendance();
  const toast = document.createElement("div");
  toast.className = "attendance-toast";
  toast.textContent = `Asistencia guardada · ${month || "Año completo"} ${year}`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 3000);
});
document.querySelector("#download-attendance-pdf")?.addEventListener("click", () => {
  const year = document.querySelector("#attendance-year").value;
  const month = document.querySelector("#attendance-month").value || "Año completo";
  const absentOnly = document.querySelector("#attendance-absent-only").checked;
  const term = document.querySelector("#attendance-name").value.trim().toLowerCase();
  const category = document.querySelector("#attendance-category")?.value || "";
  let rows = athletes.filter((player) => {
    if (term && !player.name.toLowerCase().includes(term)) return false;
    if (!category) return true;
    if (category === "M1") return Boolean(player.attendance?.["M18 Grupo 1"]);
    if (category === "M2") return Boolean(player.attendance?.["M18 Grupo 2"]);
    return player.category === category;
  });
  if (absentOnly) {
    rows = rows.filter((player) => {
      if (month === "Año completo") {
        return Object.values(player.attendance || {}).some((group) =>
          (group.months || []).some((record) => Number(record.absent || 0) > 0)
        );
      }
      const record = monthForPlayer(player, month);
      return record && Number(record.absent || 0) > 0;
    });
  }
  const printable = rows.map((player) => {
    const manual = JSON.parse(localStorage.getItem("marabunta-attendance") || "{}");
    const saved = manual[year]?.[month]?.[player.name];
    if (month === "Año completo") {
      const group = Object.values(player.attendance || {})[0];
      return `<tr><td>${player.name}</td><td>${saved?.present ? "Sí" : (group?.total ?? "—")}</td><td>${saved?.absent ? "Sí" : "No"}</td><td>${saved?.late ? "Sí" : "No"}</td><td>${saved?.differentiated ? "Sí" : "No"}</td><td>${saved?.injured ? "Sí" : "No"}</td></tr>`;
    }
    const record = monthForPlayer(player, month);
    return `<tr><td>${player.name}</td><td>${saved ? (saved.present ? "Sí" : "No") : (record?.present ?? "—")}</td><td>${saved ? (saved.absent ? "Sí" : "No") : (record?.absent ?? "—")}</td><td>${saved?.late ? "Sí" : "No"}</td><td>${saved?.differentiated ? "Sí" : "No"}</td><td>${saved?.injured ? "Sí" : "No"}</td></tr>`;
  }).join("");
  const monthTable = month === "Año completo"
    ? `<tr><th>Deportista</th><th>Presente</th><th>Ausente</th><th>Llegada tarde</th><th>Diferenciado</th><th>Lesionado</th></tr>`
    : `<tr><th>Deportista</th><th>Presente</th><th>Ausente</th><th>Llegada tarde</th><th>Diferenciado</th><th>Lesionado</th></tr>`;
  const popup = window.open("", "_blank", "width=900,height=700");
  popup.document.write(`<!doctype html><html><head><title>Asistencia ${year} - ${month}</title><style>@page{size:A4;margin:18mm}body{font-family:Arial,sans-serif;color:#14231a}h1{color:#08743d}table{width:100%;border-collapse:collapse}th,td{border:1px solid #dde7e1;padding:8px;text-align:left;font-size:12px}th{background:#edf7f1}.summary{margin:12px 0;color:#66756d}</style></head><body><h1>Marabunta Rugby · Asistencia</h1><p class="summary">${year} · ${month}${absentOnly ? " · Solo ausentes" : ""}</p><table>${monthTable}${printable}</table><p class="summary">${rows.length} deportistas en el resumen</p><script>window.onload=()=>window.print()<\/script></body></html>`);
  popup.document.close();
});

const plans = [
  { category: "M18", month: "Marzo", name: "Plan de fuerza marzo-abril.pdf", url: "assets/planes/MARZO_ABRIL_M18.pdf" },
  { category: "M18", month: "Mayo", name: "Plan de fuerza mayo-junio.pdf", url: "assets/planes/MAYO_JUNIO_M18.pdf" }
];
document.querySelector("#add-plan").addEventListener("click", () => {
  const fileInput = document.querySelector("#plan-file");
  if (!fileInput.files.length) {
    alert("Seleccione un archivo de planificación.");
    return;
  }
  const file = fileInput.files[0];
  if (file.type !== "application/pdf" && !file.name.toLowerCase().endsWith(".pdf")) {
    alert("Solo se permiten archivos PDF.");
    return;
  }
  plans.unshift({
    category: document.querySelector("#plan-category").value,
    month: document.querySelector("#plan-month").value,
    name: file.name,
    url: URL.createObjectURL(file)
  });
  renderPlans();
  fileInput.value = "";
});
function renderPlans() {
  document.querySelector("#planning-list").innerHTML = plans.length ? plans.map((plan, index) => `
    <article class="plan-row">
      <div><span>${plan.category} · ${plan.month}</span><strong>${plan.name}</strong></div>
      <div class="plan-actions">
        <button type="button" data-plan-preview="${index}">Ver PDF</button>
        <a href="${plan.url}" download="${plan.name}">Descargar PDF</a>
      </div>
    </article>
  `).join("") : `<p style="color:#66756d;font-size:12px">No hay planificaciones cargadas.</p>`;
  document.querySelectorAll("[data-plan-preview]").forEach((button) => {
    button.addEventListener("click", () => {
      const plan = plans[Number(button.dataset.planPreview)];
      const preview = document.querySelector("#planning-preview");
      preview.classList.remove("empty");
      preview.innerHTML = `<iframe src="${plan.url}" title="${plan.name}"></iframe>`;
      preview.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  });
}
renderPlans();

document.querySelectorAll("[data-library]").forEach((button) => {
  button.addEventListener("click", () => {
    if (!button.classList.contains("position-tab")) return;
    document.querySelectorAll("[data-library].position-tab").forEach((item) => item.classList.remove("active"));
    button.classList.add("active");
    const filter = button.dataset.library;
    document.querySelectorAll("#library-grid article").forEach((card) => {
      card.classList.toggle("hidden", filter !== "todos" && card.dataset.library !== filter);
    });
  });

  document.querySelector("#add-library-material")?.addEventListener("click", () => {
    const area = document.querySelector("#library-area").value;
    const titleInput = document.querySelector("#library-title");
    const fileInput = document.querySelector("#library-file");
    const title = titleInput.value.trim();
    if (!title || !fileInput.files.length) {
      alert("Complete el título y seleccione un archivo.");
      return;
    }
    const file = fileInput.files[0];
    const card = document.createElement("article");
    card.dataset.library = area;
    card.innerHTML = `<span>${area === "tecnica" ? "Técnica" : "Pedagógica"}</span><h3>${title}</h3><p><a href="${URL.createObjectURL(file)}" target="_blank" rel="noopener">${file.name}</a></p>`;
    document.querySelector("#library-grid").appendChild(card);
    titleInput.value = "";
    fileInput.value = "";
  });
});
