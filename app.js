// Builds the dashboard from the CLUBS list in data.js.

const clubs = CLUBS.map(c => ({
  ...c,
  ratio: c.wages == null ? null : c.wages / c.revenue,
  commercialShare: c.commercial / c.revenue,
}));

const STREAMS = [
  { key: "broadcast", label: "Broadcasting (TV & prize money)", color: "var(--broadcast)" },
  { key: "matchday", label: "Matchday (tickets)", color: "var(--matchday)" },
  { key: "commercial", label: "Commercial (sponsors, shirts)", color: "var(--commercial)" },
];

// ---------- Formatting helpers ----------
const fmtMoney = v => (v == null ? "n/a" : "€" + Math.round(v).toLocaleString("en") + "m");
const fmtPct = v => (v == null ? "n/a" : Math.round(v * 100) + "%");
const fmtProfit = v => {
  if (v == null) return "n/a";
  const abs = Math.abs(v);
  const num = abs < 10 ? abs.toFixed(1) : Math.round(abs).toLocaleString("en");
  return (v < 0 ? "−€" : "+€") + num + "m";
};
const sum = (list, key) => list.reduce((s, c) => s + (c[key] ?? 0), 0);

function el(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text != null) node.textContent = text;
  return node;
}

// Top-20 averages used for comparisons.
const totalRevenue = sum(clubs, "revenue");
const avgShare = Object.fromEntries(STREAMS.map(s => [s.key, sum(clubs, s.key) / totalRevenue]));

// ---------- Headline tiles ----------
function renderTiles() {
  const withRatio = clubs.filter(c => c.ratio != null);
  const highest = withRatio.reduce((a, b) => (b.ratio > a.ratio ? b : a));
  const profitable = clubs.filter(c => c.profit > 0).length;
  const bestProfit = clubs.reduce((a, b) => (b.profit > a.profit ? b : a));
  const worstLoss = clubs.reduce((a, b) => (b.profit < a.profit ? b : a));

  const tiles = [
    { label: "Combined revenue, top 20", value: "€" + (totalRevenue / 1000).toFixed(1) + "bn", detail: "2024/25 season", club: null },
    { label: "Biggest earner", value: fmtMoney(clubs[0].revenue), detail: clubs[0].name, club: clubs[0] },
    { label: "Clubs that made a profit", value: profitable + " of 20", detail: "Net result after tax", club: null },
    { label: "Biggest profit", value: fmtProfit(bestProfit.profit), detail: bestProfit.name, club: bestProfit },
    { label: "Biggest loss", value: fmtProfit(worstLoss.profit), detail: worstLoss.name, club: worstLoss },
    { label: "Highest wage ratio", value: fmtPct(highest.ratio), detail: highest.name, club: highest },
  ];

  const box = document.getElementById("tiles");
  box.innerHTML = "";
  for (const t of tiles) {
    const div = el("div", "tile");
    div.append(el("div", "label", t.label), el("div", "value", t.value), el("div", "detail", t.detail));
    if (t.club) makeClickable(div, t.club);
    box.appendChild(div);
  }
}

// ---------- Tooltip ----------
const tooltip = document.getElementById("tooltip");

function showTooltip(event, club) {
  tooltip.innerHTML = "";
  const title = el("div", null, club.name);
  title.style.fontWeight = "600";
  tooltip.append(
    title,
    el("div", null, "Revenue: " + fmtMoney(club.revenue)),
    el("div", null, "TV & prizes " + fmtMoney(club.broadcast) + " · Matchday " + fmtMoney(club.matchday) + " · Commercial " + fmtMoney(club.commercial)),
    el("div", null, "Player wages: " + fmtMoney(club.wages) + " (" + fmtPct(club.ratio) + " of revenue)"),
    el("div", null, "Profit / loss: " + fmtProfit(club.profit)),
    el("div", "hint", "Click for full breakdown"),
  );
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

function hideTooltip() { tooltip.hidden = true; }

function makeClickable(node, club, withTooltip = false) {
  node.tabIndex = 0;
  node.setAttribute("role", "button");
  node.setAttribute("aria-label", "Open breakdown for " + club.name);
  node.style.cursor = "pointer";
  node.addEventListener("click", () => openClub(club));
  node.addEventListener("keydown", e => {
    if (e.key === "Enter" || e.key === " ") { e.preventDefault(); openClub(club); }
  });
  if (withTooltip) {
    node.addEventListener("mouseenter", e => showTooltip(e, club));
    node.addEventListener("mousemove", moveTooltip);
    node.addEventListener("mouseleave", hideTooltip);
  }
}

// ---------- Main chart ----------
const METRICS = {
  revenue: {
    title: "Revenue",
    note: "Total club revenue in 2024/25. Source: Deloitte Football Money League 2026.",
    value: c => c.revenue, fmt: fmtMoney,
  },
  mix: {
    title: "Revenue mix",
    note: "Revenue split into its three sources. Broadcasting includes league TV money and prize money from UEFA competitions. Commercial income (sponsors, shirts, tours) is the biggest earner for the richest clubs.",
    value: c => c.revenue, fmt: fmtMoney, stacked: true,
  },
  wages: {
    title: "Player wage bill",
    note: "Estimated annual player salaries. Source: Capology via FBref. No estimate for Benfica.",
    value: c => c.wages, fmt: fmtMoney,
  },
  ratio: {
    title: "Wages as a share of revenue",
    note: "Estimated player wages divided by revenue. Lower means more money left for everything else. Dashed line: UEFA's 70% squad-cost limit.",
    value: c => c.ratio, fmt: fmtPct, refLine: 0.7,
  },
  profit: {
    title: "Profit or loss after tax",
    note: "Net result for the 2024/25 financial year. Blue bars to the right are profits, red bars to the left are losses.",
    value: c => c.profit, fmt: fmtProfit, diverging: true,
  },
};

function renderLegend(metric) {
  const legend = document.getElementById("legend");
  legend.innerHTML = "";
  let items = [];
  if (metric === "mix") items = STREAMS.map(s => [s.label, s.color]);
  if (metric === "profit") items = [["Profit", "var(--gain)"], ["Loss", "var(--loss)"]];
  for (const [label, color] of items) {
    const span = el("span");
    const sw = el("i", "swatch");
    sw.style.background = color;
    span.append(sw, document.createTextNode(label));
    legend.appendChild(span);
  }
}

function renderChart(metric) {
  const m = METRICS[metric];
  document.getElementById("chart-title").textContent = m.title;
  document.getElementById("chart-note").textContent = m.note;
  renderLegend(metric);
  hideTooltip();

  // Sort biggest first; clubs with no value go to the bottom.
  const sorted = [...clubs].sort((a, b) => (m.value(b) ?? -Infinity) - (m.value(a) ?? -Infinity));
  const values = sorted.map(m.value).filter(v => v != null);
  const max = Math.max(...values, m.refLine ?? 0, 0);
  const min = Math.min(...values, 0);
  const range = max - min;
  const zero = m.diverging ? (-min / range) * 100 : 0; // % position of the zero line

  const chart = document.getElementById("chart");
  chart.innerHTML = "";
  for (const club of sorted) {
    const value = m.value(club);
    const row = el("div", "row" + (value == null ? " missing" : ""));
    const name = el("div", "name", club.name);
    const track = el("div", "track");

    if (m.stacked) {
      const stack = el("div", "stack");
      stack.style.width = (club.revenue / max) * 100 + "%";
      for (const s of STREAMS) {
        const seg = el("div", "bar seg");
        seg.style.flex = String(club[s.key]);
        seg.style.background = s.color;
        stack.appendChild(seg);
      }
      track.appendChild(stack);
    } else if (m.diverging) {
      const bar = el("div", "bar " + (value < 0 ? "neg" : "pos"));
      const width = (Math.abs(value) / range) * 100;
      bar.style.width = width + "%";
      bar.style.left = (value < 0 ? zero - width : zero) + "%";
      track.appendChild(bar);
      const line = el("div", "zeroline");
      line.style.left = zero + "%";
      track.appendChild(line);
    } else {
      const bar = el("div", "bar");
      bar.style.width = value == null ? "0" : (value / max) * 100 + "%";
      track.appendChild(bar);
      if (m.refLine) {
        const line = el("div", "refline");
        line.style.left = (m.refLine / max) * 100 + "%";
        track.appendChild(line);
      }
    }

    row.append(name, track, el("div", "val", m.fmt(value)));
    makeClickable(row, club, true);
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
    const tr = el("tr");
    const cells = [
      [c.rank, true], [c.name], [c.country],
      [fmtMoney(c.revenue), true], [fmtPct(c.commercialShare), true],
      [fmtMoney(c.wages), true], [fmtPct(c.ratio), true], [fmtProfit(c.profit), true],
    ];
    for (const [text, num] of cells) tr.appendChild(el("td", num ? "num" : null, text));
    makeClickable(tr, c);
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
      // Text columns and rank sort A→Z / 1→20; number columns start biggest first.
      sortAsc = key === "name" || key === "country" || key === "rank";
    }
    renderTable();
  });
});

// ---------- Club breakdown dialog ----------
const dialog = document.getElementById("club-dialog");
let currentIndex = 0;

function rankOf(club, key, higherIsBetter = true) {
  const list = clubs.filter(c => c[key] != null);
  if (club[key] == null) return null;
  const sorted = [...list].sort((a, b) => (higherIsBetter ? b[key] - a[key] : a[key] - b[key]));
  return { pos: sorted.indexOf(club) + 1, of: list.length };
}

function drawDonut(club) {
  const svg = document.getElementById("club-donut");
  const ns = "http://www.w3.org/2000/svg";
  svg.innerHTML = "";
  const r = 46, cx = 60, cy = 60, width = 18;
  const circumference = 2 * Math.PI * r;
  const gap = 2; // 2px surface gap between slices
  let offset = 0;
  svg.setAttribute("aria-label", club.name + " revenue mix: " +
    STREAMS.map(s => s.label + " " + fmtPct(club[s.key] / club.revenue)).join(", "));

  for (const s of STREAMS) {
    const share = club[s.key] / club.revenue;
    const len = share * circumference;
    const arc = document.createElementNS(ns, "circle");
    arc.setAttribute("cx", cx);
    arc.setAttribute("cy", cy);
    arc.setAttribute("r", r);
    arc.setAttribute("fill", "none");
    arc.setAttribute("stroke", s.color);
    arc.setAttribute("stroke-width", width);
    arc.setAttribute("stroke-dasharray", Math.max(len - gap, 0) + " " + (circumference - Math.max(len - gap, 0)));
    arc.setAttribute("stroke-dashoffset", -offset);
    arc.setAttribute("transform", "rotate(-90 60 60)");
    arc.style.stroke = s.color;
    svg.appendChild(arc);
    offset += len;
  }

  const big = document.createElementNS(ns, "text");
  big.setAttribute("x", cx); big.setAttribute("y", cy + 2);
  big.setAttribute("text-anchor", "middle");
  big.setAttribute("class", "donut-center-big");
  big.textContent = fmtMoney(club.revenue);
  const small = document.createElementNS(ns, "text");
  small.setAttribute("x", cx); small.setAttribute("y", cy + 13);
  small.setAttribute("text-anchor", "middle");
  small.setAttribute("class", "donut-center-small");
  small.textContent = "total revenue";
  svg.append(big, small);
}

function openClub(club) {
  currentIndex = clubs.indexOf(club);
  hideTooltip();

  document.getElementById("club-kicker").textContent =
    "#" + club.rank + " in the Money League · " + club.country;
  document.getElementById("club-name").textContent = club.name;

  // Key numbers
  const tiles = document.getElementById("club-tiles");
  tiles.innerHTML = "";
  const tileData = [
    ["Revenue", fmtMoney(club.revenue), "2024/25"],
    ["Player wages", fmtMoney(club.wages), club.wages == null ? "No estimate" : "Estimated"],
    ["Wages ÷ revenue", fmtPct(club.ratio), club.ratio == null ? "" : "UEFA limit 70%"],
    [club.profit >= 0 ? "Profit after tax" : "Loss after tax", fmtProfit(club.profit), "2024/25"],
  ];
  for (const [label, value, detail] of tileData) {
    const t = el("div", "tile");
    t.append(el("div", "label", label), el("div", "value", value), el("div", "detail", detail));
    tiles.appendChild(t);
  }

  // Revenue mix donut + legend
  drawDonut(club);
  const mix = document.getElementById("club-mix");
  mix.innerHTML = "";
  for (const s of STREAMS) {
    const li = el("li");
    const sw = el("i", "swatch");
    sw.style.background = s.color;
    li.append(sw, el("span", null, s.label), el("span", "amt", fmtMoney(club[s.key]) + " · " + fmtPct(club[s.key] / club.revenue)));
    mix.appendChild(li);
  }
  const biggest = STREAMS.reduce((a, b) => (club[b.key] > club[a.key] ? b : a));
  const diff = club[biggest.key] / club.revenue - avgShare[biggest.key];
  document.getElementById("club-mix-note").textContent =
    "Biggest source: " + biggest.label.split(" (")[0].toLowerCase() + ", at " + fmtPct(club[biggest.key] / club.revenue) +
    " of revenue (top-20 average " + fmtPct(avgShare[biggest.key]) + ", " +
    (diff >= 0 ? Math.round(diff * 100) + " points above" : Math.round(-diff * 100) + " points below") + "). " +
    "Transfer fees received are not counted as revenue: like Deloitte, we show only the money a club earns from " +
    "running the club. Profit from selling players is included in the profit/loss figure instead.";

  // Where €100 goes
  const split = document.getElementById("club-split");
  const splitLegend = document.getElementById("club-split-legend");
  split.innerHTML = "";
  splitLegend.innerHTML = "";
  if (club.ratio == null) {
    document.getElementById("club-split-note").textContent = "No player wage estimate is available for this club.";
  } else {
    const wagesPart = Math.round(club.ratio * 100);
    const parts = [
      ["Player wages", wagesPart, "var(--wages)"],
      ["Everything else (other staff, transfers, running costs, profit)", 100 - wagesPart, "var(--neutral)"],
    ];
    for (const [label, value, color] of parts) {
      const seg = el("div");
      seg.style.flex = String(value);
      seg.style.background = color;
      split.appendChild(seg);
      const li = el("li");
      const sw = el("i", "swatch");
      sw.style.background = color;
      li.append(sw, el("span", null, "€" + value + " · " + label));
      splitLegend.appendChild(li);
    }
    const avgRatio = sum(clubs.filter(c => c.ratio != null), "wages") / sum(clubs.filter(c => c.ratio != null), "revenue");
    document.getElementById("club-split-note").textContent =
      "Top-20 average: €" + Math.round(avgRatio * 100) + " of every €100 goes on player wages.";
  }

  // Transfers
  const sign = document.getElementById("club-signing");
  sign.innerHTML = "";
  sign.append(el("div", "kind", "Biggest signing"), el("div", "player", club.signing.player),
    el("div", "meta", "from " + club.signing.club + " · " + club.signing.fee));
  const sale = document.getElementById("club-sale");
  sale.innerHTML = "";
  sale.append(el("div", "kind", "Biggest sale"), el("div", "player", club.sale.player),
    el("div", "meta", "to " + club.sale.club + " · " + club.sale.fee));

  // Ranks
  const ranks = document.getElementById("club-ranks");
  ranks.innerHTML = "";
  const rankRows = [
    ["Revenue", rankOf(club, "revenue")],
    ["Broadcasting & prize money", rankOf(club, "broadcast")],
    ["Matchday income", rankOf(club, "matchday")],
    ["Commercial income", rankOf(club, "commercial")],
    ["Player wage bill", rankOf(club, "wages")],
    ["Lowest wages ÷ revenue", rankOf(club, "ratio", false)],
    ["Profit after tax", rankOf(club, "profit")],
  ];
  for (const [label, r] of rankRows) {
    const li = el("li");
    li.append(el("span", null, label), el("span", "pos", r ? r.pos + " of " + r.of : "n/a"));
    ranks.appendChild(li);
  }

  document.getElementById("club-source").textContent = "Profit source: " + club.profitSource + ".";

  if (!dialog.open) dialog.showModal();
}

document.getElementById("club-close").addEventListener("click", () => dialog.close());
document.getElementById("club-prev").addEventListener("click", () =>
  openClub(clubs[(currentIndex - 1 + clubs.length) % clubs.length]));
document.getElementById("club-next").addEventListener("click", () =>
  openClub(clubs[(currentIndex + 1) % clubs.length]));
dialog.addEventListener("click", e => { if (e.target === dialog) dialog.close(); }); // click outside
dialog.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") document.getElementById("club-prev").click();
  if (e.key === "ArrowRight") document.getElementById("club-next").click();
});

renderTiles();
renderChart("revenue");
renderTable();
