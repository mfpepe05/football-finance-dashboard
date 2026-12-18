// Builds the dashboard from the CLUBS list in data.js.

const clubs = CLUBS.map(c => ({
  ...c,
  ratio: c.wages == null ? null : c.wages / c.revenue,
}));

const fmtMoney = v => (v == null ? "n/a" : "€" + Math.round(v).toLocaleString("en") + "m");
const fmtPct = v => (v == null ? "n/a" : Math.round(v * 100) + "%");

const METRICS = {
  revenue: {
    title: "Revenue",
    note: "Total club revenue in 2024/25 (€ millions). Source: Deloitte Football Money League 2026.",
    fmt: fmtMoney,
  },
  wages: {
    title: "Player wage bill",
    note: "Estimated annual player salaries (€ millions). Source: Capology via FBref. No estimate for Benfica.",
    fmt: fmtMoney,
  },
  ratio: {
    title: "Wages as a share of revenue",
    note: "Estimated player wages divided by revenue. Lower means more money left for everything else. Dashed line: UEFA's 70% squad-cost limit.",
    fmt: fmtPct,
    refLine: 0.7,
  },
};

// ---------- Headline tiles ----------
function renderTiles() {
  const total = clubs.reduce((s, c) => s + c.revenue, 0);
  const withRatio = clubs.filter(c => c.ratio != null);
  const highest = withRatio.reduce((a, b) => (b.ratio > a.ratio ? b : a));
  const lowest = withRatio.reduce((a, b) => (b.ratio < a.ratio ? b : a));

  const tiles = [
    { label: "Combined revenue, top 20", value: "€" + (total / 1000).toFixed(1) + "bn", detail: "2024/25 season" },
    { label: "Biggest earner", value: fmtMoney(clubs[0].revenue), detail: clubs[0].name },
    { label: "Highest wage ratio", value: fmtPct(highest.ratio), detail: highest.name },
    { label: "Lowest wage ratio", value: fmtPct(lowest.ratio), detail: lowest.name },
  ];

  const el = document.getElementById("tiles");
  el.innerHTML = "";
  for (const t of tiles) {
    const div = document.createElement("div");
    div.className = "tile";
    for (const [cls, text] of [["label", t.label], ["value", t.value], ["detail", t.detail]]) {
      const p = document.createElement("div");
      p.className = cls;
      p.textContent = text;
      div.appendChild(p);
    }
    el.appendChild(div);
  }
}

// ---------- Bar chart ----------
const tooltip = document.getElementById("tooltip");

function showTooltip(event, club) {
  tooltip.innerHTML = "";
  const lines = [
    [club.name, true],
    ["Revenue: " + fmtMoney(club.revenue)],
    ["Player wages: " + fmtMoney(club.wages)],
    ["Wages ÷ revenue: " + fmtPct(club.ratio)],
  ];
  for (const [text, bold] of lines) {
    const div = document.createElement("div");
    div.textContent = text;
    if (bold) div.style.fontWeight = "600";
    tooltip.appendChild(div);
  }
  tooltip.hidden = false;
  moveTooltip(event);
}

function moveTooltip(event) {
  const pad = 14;
  let x = event.clientX + pad;
  let y = event.clientY + pad;
  const rect = tooltip.getBoundingClientRect();
  if (x + rect.width > window.innerWidth) x = event.clientX - rect.width - pad;
  if (y + rect.height > window.innerHeight) y = event.clientY - rect.height - pad;
  tooltip.style.left = x + "px";
  tooltip.style.top = y + "px";
}

function renderChart(metric) {
  const m = METRICS[metric];
  document.getElementById("chart-title").textContent = m.title;
  document.getElementById("chart-note").textContent = m.note;

  // Sort biggest first; clubs with no value go to the bottom.
  const sorted = [...clubs].sort((a, b) => (b[metric] ?? -1) - (a[metric] ?? -1));
  const max = Math.max(...sorted.map(c => c[metric] ?? 0), m.refLine ?? 0);

  const chart = document.getElementById("chart");
  chart.innerHTML = "";
  for (const club of sorted) {
    const value = club[metric];
    const row = document.createElement("div");
    row.className = "row" + (value == null ? " missing" : "");

    const name = document.createElement("div");
    name.className = "name";
    name.textContent = club.name;

    const track = document.createElement("div");
    track.className = "track";
    const bar = document.createElement("div");
    bar.className = "bar";
    bar.style.width = value == null ? "0" : (value / max) * 100 + "%";
    track.appendChild(bar);
    if (m.refLine) {
      const line = document.createElement("div");
      line.className = "refline";
      line.style.left = (m.refLine / max) * 100 + "%";
      track.appendChild(line);
    }

    const val = document.createElement("div");
    val.className = "val";
    val.textContent = m.fmt(value);

    row.append(name, track, val);
    row.addEventListener("mouseenter", e => showTooltip(e, club));
    row.addEventListener("mousemove", moveTooltip);
    row.addEventListener("mouseleave", () => (tooltip.hidden = true));
    chart.appendChild(row);
  }
}

document.querySelectorAll(".tabs button").forEach(btn => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tabs button").forEach(b => b.setAttribute("aria-selected", "false"));
    btn.setAttribute("aria-selected", "true");
    renderChart(btn.dataset.metric);
  });
});

// ---------- Sortable table ----------
let sortKey = "rank";
let sortAsc = true;

function renderTable() {
  const sorted = [...clubs].sort((a, b) => {
    const x = a[sortKey], y = b[sortKey];
    if (x == null) return 1;
    if (y == null) return -1;
    const cmp = typeof x === "string" ? x.localeCompare(y) : x - y;
    return sortAsc ? cmp : -cmp;
  });

  const tbody = document.querySelector("#table tbody");
  tbody.innerHTML = "";
  for (const c of sorted) {
    const tr = document.createElement("tr");
    const cells = [
      [c.rank, true], [c.name], [c.country],
      [fmtMoney(c.revenue), true], [fmtMoney(c.wages), true], [fmtPct(c.ratio), true],
    ];
    for (const [text, num] of cells) {
      const td = document.createElement("td");
      td.textContent = text;
      if (num) td.className = "num";
      tr.appendChild(td);
    }
    tbody.appendChild(tr);
  }

  document.querySelectorAll("#table th").forEach(th => {
    th.classList.toggle("sorted", th.dataset.key === sortKey);
    th.classList.toggle("asc", th.dataset.key === sortKey && sortAsc);
  });
}

document.querySelectorAll("#table th").forEach(th => {
  th.addEventListener("click", () => {
    const key = th.dataset.key;
    if (key === sortKey) {
      sortAsc = !sortAsc;
    } else {
      sortKey = key;
      // Text columns and rank sort A→Z / 1→20; money columns start biggest first.
      sortAsc = key === "name" || key === "country" || key === "rank";
    }
    renderTable();
  });
});

renderTiles();
renderChart("revenue");
renderTable();
