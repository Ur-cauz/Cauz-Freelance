/* C-LAB /lab: visitor-facing, read-only live view (feed schema v2).
 * Reads the redacted public snapshot from api.github.com (ETag / If-None-Match) and renders it with
 * textContent and DOM calls only (no innerHTML). No cookies, no login, no actions.
 * Gauge, tile, badge and LED markup follow the control panel (dashboard/public/app.js). */
"use strict";

const FEED = "https://api.github.com/repos/Ur-cauz/lab-status-data/contents/status.json?ref=main";
const POLL_MS = 60000;
const STALE_S = 300;
const DEAD_S = 1800;
const SCHEMA = 2;
const SVGNS = "http://www.w3.org/2000/svg";

// Public service names (as published) -> card on the page. Unknown names land in "platform".
const GROUPS = {
  media: ["Media server", "Media requests", "Movie library", "TV library", "Indexer manager", "Download client", "Subtitle manager", "VPN gateway"],
  cloud: ["Cloud storage", "Credentials vault", "Cloud media storage", "Cloud media database", "Database", "Cache"],
  dns: ["DNS filter"],
  monitor: ["Host monitor", "Host monitor agent", "Metrics database", "Host telemetry", "Alert router", "Security sentinel"],
  auto: ["Automation engine", "Chat-ops bot", "Update notifier", "TV remote bridge"],
  games: ["Game server", "Game tunnel"],
};
const GROUP_OF = new Map(Object.entries(GROUPS).flatMap(([g, names]) => names.map((n) => [n, g])));

// Phosphor icons (MIT), fill weight, 256 viewBox: the same set as the control panel.
const ICONS = {"check-circle": "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm45.66,85.66-56,56a8,8,0,0,1-11.32,0l-24-24a8,8,0,0,1,11.32-11.32L112,148.69l50.34-50.35a8,8,0,0,1,11.32,11.32Z", "warning": "M236.8,188.09,149.35,36.22h0a24.76,24.76,0,0,0-42.7,0L19.2,188.09a23.51,23.51,0,0,0,0,23.72A24.35,24.35,0,0,0,40.55,224h174.9a24.35,24.35,0,0,0,21.33-12.19A23.51,23.51,0,0,0,236.8,188.09ZM120,104a8,8,0,0,1,16,0v40a8,8,0,0,1-16,0Zm8,88a12,12,0,1,1,12-12A12,12,0,0,1,128,192Z", "warning-circle": "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm-8,56a8,8,0,0,1,16,0v56a8,8,0,0,1-16,0Zm8,104a12,12,0,1,1,12-12A12,12,0,0,1,128,184Z", "info": "M128,24A104,104,0,1,0,232,128,104.11,104.11,0,0,0,128,24Zm-4,48a12,12,0,1,1-12,12A12,12,0,0,1,124,72Zm12,112a16,16,0,0,1-16-16V128a8,8,0,0,1,0-16,16,16,0,0,1,16,16v40a8,8,0,0,1,0,16Z", "prohibit": "M200,128a71.69,71.69,0,0,1-15.78,44.91L83.09,71.78A71.95,71.95,0,0,1,200,128ZM56,128a71.95,71.95,0,0,0,116.91,56.22L71.78,83.09A71.69,71.69,0,0,0,56,128Zm180,0A108,108,0,1,1,128,20,108.12,108.12,0,0,1,236,128Zm-20,0a88,88,0,1,0-88,88A88.1,88.1,0,0,0,216,128Z", "pulse": "M216,40H40A16,16,0,0,0,24,56V200a16,16,0,0,0,16,16H216a16,16,0,0,0,16-16V56A16,16,0,0,0,216,40Zm-8,96H188.64L159,188a8,8,0,0,1-6.95,4h-.46a8,8,0,0,1-6.89-4.84L103,89.92,79,132a8,8,0,0,1-7,4H48a8,8,0,0,1,0-16H67.36L97.05,68a8,8,0,0,1,14.3.82L153,166.08l24-42.05a8,8,0,0,1,6.95-4h24a8,8,0,0,1,0,16Z"};

const $ = (s, r = document) => r.querySelector(s);
const feed = { data: null, etag: null, timer: null, stale: false, failed: false };
const isNum = (v) => typeof v === "number" && Number.isFinite(v);
const fmt = (v, d = 0) => (isNum(v) ? v.toFixed(d) : "–");

function h(tag, props, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(props || {})) {
    if (v == null || v === false) continue;
    if (k === "class") el.className = v;
    else if (k === "text") el.textContent = v;
    else if (k === "value" || k === "max") el[k] = v;
    else el.setAttribute(k, String(v));
  }
  for (const kid of kids.flat()) if (kid != null && kid !== false) el.append(kid);
  return el;
}
function s(tag, attrs) {
  const el = document.createElementNS(SVGNS, tag);
  for (const [k, v] of Object.entries(attrs || {})) el.setAttribute(k, String(v));
  return el;
}
function icon(name) {
  const svg = s("svg", { viewBox: "0 0 256 256", class: "ic", "aria-hidden": "true", focusable: "false" });
  svg.append(s("path", { d: ICONS[name] || "" }));
  return svg;
}

function ago(sec) {
  if (!isNum(sec) || sec < 0) return "–";
  if (sec < 90) return Math.round(sec) + " s ago";
  if (sec < 5400) return Math.round(sec / 60) + " min ago";
  if (sec < 172800) return Math.round(sec / 3600) + " h ago";
  return Math.round(sec / 86400) + " d ago";
}

/* ---------- Gauge: same geometry and parts as the control panel (270-degree dial, ticks, W/C setpoints) ---------- */
function drawGauge(fig, { value, readText, unit, caption, warn, crit, tone: forced }) {
  const dial = $(".gauge-dial", fig);
  const cx = 60, cy = 60, r = 46;
  const pt = (f, rr) => { const a = (135 + 270 * f) * Math.PI / 180; return [cx + rr * Math.cos(a), cy + rr * Math.sin(a)]; };
  const frac = (v) => Math.max(0, Math.min(1, v / 100));
  const [sx, sy] = pt(0, r), [ex, ey] = pt(1, r);
  const arc = `M${sx.toFixed(2)} ${sy.toFixed(2)} A${r} ${r} 0 1 1 ${ex.toFixed(2)} ${ey.toFixed(2)}`;
  let tone = "";
  if (forced !== undefined) tone = forced;
  else if (isNum(value)) tone = isNum(crit) && value >= crit ? "err" : isNum(warn) && value >= warn ? "warn" : "";
  fig.dataset.tone = tone;
  let val = $(".g-val", dial);
  const dash = `${((isNum(value) ? frac(value) : 0) * 100).toFixed(2)} 100`;
  if (!val) {
    const svg = s("svg", { viewBox: "0 0 120 108", class: "gauge-svg", "aria-hidden": "true", focusable: "false" });
    svg.append(s("path", { d: arc, class: "g-track", pathLength: 100 }));
    for (const [a, b, t] of [[warn, crit, "warn"], [crit, 100, "err"]]) {
      if (!isNum(a) || !isNum(b)) continue;
      const [ax, ay] = pt(frac(a), r + 7), [bx, by] = pt(frac(b), r + 7);
      const large = (frac(b) - frac(a)) * 270 > 180 ? 1 : 0;
      svg.append(s("path", { d: `M${ax.toFixed(2)} ${ay.toFixed(2)} A${r + 7} ${r + 7} 0 ${large} 1 ${bx.toFixed(2)} ${by.toFixed(2)}`, class: "g-band", "data-tone": t }));
    }
    for (let i = 0; i <= 10; i++) {
      const [x1, y1] = pt(i / 10, r - 8), [x2, y2] = pt(i / 10, r - (i % 5 === 0 ? 13 : 10.5));
      svg.append(s("line", { x1: x1.toFixed(2), y1: y1.toFixed(2), x2: x2.toFixed(2), y2: y2.toFixed(2), class: "g-tick" }));
    }
    for (const [v, t] of [[warn, "warn"], [crit, "err"]]) {
      if (!isNum(v)) continue;
      const [x1, y1] = pt(frac(v), r - 6), [x2, y2] = pt(frac(v), r + 11);
      svg.append(s("line", { x1: x1.toFixed(2), y1: y1.toFixed(2), x2: x2.toFixed(2), y2: y2.toFixed(2), class: "g-sp", "data-tone": t }));
    }
    val = s("path", { d: arc, class: "g-val", pathLength: 100, "stroke-dasharray": dash });
    svg.append(val);
    const read = h("div", { class: "gauge-read" }, h("span", { class: "val val-lg" }, h("span", { class: "val-n" }), h("span", { class: "val-u" })));
    dial.replaceChildren(svg, read);
    requestAnimationFrame(() => requestAnimationFrame(() => val.classList.add("on")));
  } else val.setAttribute("stroke-dasharray", dash);
  // A zero-length dash with round caps still paints dots (two, since the pattern repeats): use butt caps at 0.
  val.setAttribute("stroke-linecap", isNum(value) && value > 0.4 ? "round" : "butt");
  $(".val-n", dial).textContent = readText;
  $(".val-u", dial).textContent = unit || "";
  $(".gauge-cap", fig).textContent = caption || "";
  const sp = [isNum(warn) ? `W ${warn}` : null, isNum(crit) ? `C ${crit}` : null].filter(Boolean).join(" · ");
  $(".gauge-sp", fig).textContent = sp ? `SP ${sp}` : "";
  fig.setAttribute("role", "img");
  fig.setAttribute("aria-label", `${$(".gauge-name", fig).textContent}: ${readText}${unit || ""}${tone === "err" ? ", critical" : tone === "warn" ? ", high" : ""}`);
}

function tile(key, tone, value, unit, sub, meter) {
  const t = $(`.lg-stat[data-key="${key}"]`);
  if (!t) return;
  if (tone) t.dataset.tone = tone; else delete t.dataset.tone;
  $(".val-n", t).textContent = value;
  let u = $(".val-u", t);
  if (unit && !u) { u = h("span", { class: "val-u" }); $(".val", t).append(u); }
  if (u) u.textContent = unit || "";
  $(".tile-sub", t).textContent = sub;
  const old = $(".meter", t);
  if (old) old.remove();
  if (meter) {
    const bar = h("span");
    t.append(h("div", { class: "meter", role: "progressbar", "aria-valuemin": 0, "aria-valuemax": 100, "aria-valuenow": Math.round(meter.pct), "aria-label": meter.label }, bar));
    requestAnimationFrame(() => requestAnimationFrame(() => { bar.style.transform = `scaleX(${(Math.min(100, meter.pct) / 100).toFixed(3)})`; }));
  }
}

const isUp = (c) => (c.status ?? c.state) === "running" && c.health !== "unhealthy" && c.health !== "starting";

/* Honest summary of one snapshot: counts what is down from both the summary and the container list, never assumes. */
function assess(d) {
  const sum = d.summary || {}, host = d.host || {}, b = d.backup || {};
  const list = d.containers || [];
  const tot = Math.max(isNum(sum.containers_total) ? sum.containers_total : 0, list.length);
  const listUp = list.filter(isUp).length;
  const up = Math.min(isNum(sum.running) ? sum.running : 0, list.length ? listUp : Infinity);
  const sick = Math.max(sum.unhealthy || 0, list.filter((c) => (c.status ?? c.state) === "running" && !isUp(c)).length);
  const down = Math.max(sum.stopped || 0, list.filter((c) => (c.status ?? c.state) !== "running").length, Math.max(0, tot - up - sick));
  const alarms = sum.alarms_active || 0;
  const checksBad = isNum(sum.services_total) && isNum(sum.services_ok) ? Math.max(0, sum.services_total - sum.services_ok) : 0;
  const online = host.status === "online";
  const backup = b.status === "success" ? "ok" : b.status === "running" ? "running" : "check";
  let tone = "ok", head = "", rest = "";
  const plural = (n, w) => `${n} ${w}${n === 1 ? "" : "s"}`;
  const allRunning = `All ${tot} services are running.`;
  if (!online) { tone = "crit"; head = "The lab is offline"; rest = host.status ? `Host reports “${host.status}”.` : "The host did not report a status."; }
  else if (down > 0) { tone = "warn"; head = `${plural(down, "service")} stopped`; rest = `${up} of ${tot} running.`; }
  else if (sick > 0) { tone = "warn"; head = `${plural(sick, "service")} not healthy`; rest = `${up} of ${tot} healthy.`; }
  else if (checksBad > 0) { tone = "warn"; head = `${plural(checksBad, "service check")} failing`; rest = allRunning; }
  else if (alarms > 0) { tone = "warn"; head = `${plural(alarms, "alert")} active`; rest = allRunning; }
  else if (backup === "check") { tone = "warn"; head = "The last backup needs a look"; rest = allRunning; }
  else { head = `All ${tot} services running`; rest = backup === "running" ? "A backup is in progress." : ""; }
  return { tone, head, rest, up, tot, down, sick, alarms, online, backup, bad: down + sick + checksBad };
}

const SEV = { ok: ["check-circle", "ok"], warn: ["warning", "warn"], crit: ["warning-circle", "crit"], info: ["info", "info"], off: ["prohibit", "info"] };

/* State badge: icon, label and a faint wash, never colour alone. */
function paintState(el, tone, text) {
  const [ic, cls] = SEV[tone] || SEV.off;
  el.classList.remove("ok", "warn", "crit", "info");
  el.classList.add("lg-state", cls);
  el.dataset.tone = tone;
  el.replaceChildren(icon(ic), h("span", { class: "st-text", text }));
}

function paintVerdict(a, prefix) {
  const v = $("#verdict");
  const em = h("em", { text: a.head });
  v.replaceChildren(...[prefix ? h("span", { text: prefix }) : null, em, a.rest ? h("span", { text: " · " + a.rest }) : null].filter(Boolean));
  v.dataset.tone = a.tone;
}

function render(d) {
  const sum = d.summary || {}, m = d.metrics || {}, host = d.host || {}, b = d.backup || {};
  const a = assess(d);
  const alarms = a.alarms;
  const allUp = a.bad === 0;
  // Stale or dead data: keep the last known numbers but never colour them as current health.
  const S = feed.stale, T = (tone) => (S ? "info" : tone), last = S ? "Last known: " : "";

  $("#uptime-text").textContent = host.uptime_human ? `Up ${host.uptime_human}` : "";
  $("#sp-up").textContent = host.uptime_human || "–";
  $("#sp-mem").textContent = isNum(m.mem_total_gib) ? `${fmt(m.mem_total_gib)} GiB RAM` : "–";
  $("#sp-disk").textContent = isNum(m.disk_total_gib) ? `${fmt(m.disk_total_gib)} GiB SSD storage` : "–";

  const g = (k) => $(`.gauge[data-key="${k}"]`);
  drawGauge(g("cpu"), { value: m.cpu_percent, readText: fmt(m.cpu_percent, 1), unit: "%", caption: `${host.cpu_threads || "–"} threads`, warn: 85, crit: 95 });
  drawGauge(g("mem"), { value: m.mem_percent, readText: fmt(m.mem_percent, 1), unit: "%", caption: isNum(m.mem_used_gib) ? `${fmt(m.mem_used_gib, 1)} / ${fmt(m.mem_total_gib, 1)} GiB` : "", warn: 85, crit: 92 });
  drawGauge(g("disk"), { value: m.disk_percent, readText: fmt(m.disk_percent, 1), unit: "%", caption: isNum(m.disk_used_gib) ? `${fmt(m.disk_used_gib)} / ${fmt(m.disk_total_gib)} GiB used` : "", warn: 85, crit: 95 });
  drawGauge(g("ct"), { value: a.tot ? (a.up / a.tot) * 100 : null, readText: String(a.up), unit: a.tot ? `/${a.tot}` : "", caption: S ? "Last known" : allUp ? "All running" : `${a.bad} not healthy`, tone: S ? "off" : allUp ? "" : "err" });

  tile("alerts", S ? "" : alarms ? "err" : allUp ? "ok" : "warn", String(alarms), "active", last + (alarms ? "Something needs attention" : allUp ? "All systems normal. Every service is up." : `No alerts raised, but ${a.bad} service${a.bad === 1 ? " is" : "s are"} not healthy`));
  tile("backup", S ? "" : a.backup === "ok" ? "ok" : a.backup === "running" ? "warn" : "err", a.backup === "ok" ? "OK" : a.backup === "running" ? "Running" : "Check", "", last + (isNum(b.last_success_at) ? `Last good backup ${ago(b.last_success_age_seconds)}` : "No good backup on record"));

  const migs = (Array.isArray(d.migrations) ? d.migrations : []).filter((x) => isNum(x.percent));
  if (migs.length) {
    const done = migs.reduce((acc, x) => acc + (x.done_gib || 0), 0), total = migs.reduce((acc, x) => acc + (x.total_gib || 0), 0);
    const pct = total > 0 ? (done / total) * 100 : migs.reduce((acc, x) => acc + x.percent, 0) / migs.length;
    const active = migs.some((x) => x.active);
    tile("sync", S ? "" : active ? "info" : "ok", pct.toFixed(0), "% synced", last + (active ? "Moving the media library to cloud storage" : "Paused between runs"), { pct, label: "Cloud sync progress" });
  } else tile("sync", S ? "" : "ok", "Idle", "", last + "No transfer in progress");

  const st = d.media?.active_streams;
  tile("streams", "", isNum(st) ? String(st) : "–", "", isNum(st) ? last + (st === 1 ? "stream playing right now" : "streams playing right now") : "Not reported");

  // Service cards from the container list (generic public names only)
  const by = new Map(Object.keys(GROUPS).concat("platform").map((k) => [k, []]));
  for (const c of d.containers || []) by.get(GROUP_OF.get(c.name) || "platform").push(c);
  for (const [key, list] of by) {
    const card = $(`.lg-svc[data-group="${key}"]`);
    if (!card) continue;
    const upN = list.filter(isUp).length;
    const tone = !list.length || S ? "off" : upN === list.length ? "ok" : upN === 0 ? "crit" : "warn";
    paintState($(".lg-state", card), tone, !list.length ? "No data" : S ? `${upN}/${list.length} last seen up` : `${upN}/${list.length} up`);
    $(".lg-chips", card).replaceChildren(...list.map((c) => h("li", {}, h("span", { class: "dot", "data-tone": S ? "off" : isUp(c) ? "ok" : "err", "aria-hidden": "true" }), c.name, h("span", { class: "sr-only", text: isUp(c) ? " (up)" : " (down)" }))));
  }
  paintPills(a, host);
}

/* Summary pills under the headline: real counts only. */
function paintPills(a, host) {
  const S = feed.stale, T = (tone) => (S ? "info" : tone), pre = S ? "Last known: " : "";
  const bad = a.bad > 0;
  const pills = [];
  pills.push(h("span", { class: `lg-pill ${T(bad ? "warn" : "ok")}` }, icon(S ? "info" : bad ? "warning" : "check-circle"), `${pre}${a.up}/${a.tot} up`));
  pills.push(h("span", { class: `lg-pill ${T(a.alarms ? "crit" : "info")}` }, icon(!S && a.alarms ? "warning-circle" : "info"), a.alarms ? `${pre}${a.alarms} alert${a.alarms === 1 ? "" : "s"}` : `${pre}0 alerts`));
  pills.push(h("span", { class: `lg-pill ${T(a.backup === "ok" ? "ok" : "warn")}` }, icon(S ? "info" : a.backup === "ok" ? "check-circle" : "warning"), pre + (a.backup === "ok" ? "Backup OK" : a.backup === "running" ? "Backup running" : "Backup needs a look")));
  if (host.uptime_human) pills.push(h("span", { class: "lg-pill info" }, icon("pulse"), `${pre}Up ${host.uptime_human}`));
  $("#pills").replaceChildren(...pills);
}

function validate(d) {
  if (!d || typeof d !== "object" || d.schema_version !== SCHEMA || !isNum(d.generated_at) || !d.summary || typeof d.summary !== "object") return false;
  if (!Array.isArray(d.containers) || !d.containers.every((c) => c && typeof c === "object" && typeof c.name === "string")) return false;
  const { containers_total: tot, running } = d.summary;
  // An empty or self-contradicting snapshot must read as unusable, never as "all 0 services running".
  return Number.isInteger(tot) && tot > 0 && Number.isInteger(running) && running >= 0 && running <= tot;
}

function setState(tone, pulseText, commsText) {
  paintState($("#pulse"), tone, pulseText);
  paintState($("#comms-pulse"), tone, commsText);
}

function banner(text, tone) {
  const el = $("#banner");
  if (!text) { el.hidden = true; return; }
  el.hidden = false; el.dataset.tone = tone || "warn"; el.textContent = text;
}

function tick() {
  const d = feed.data;
  if (!d) return;
  const age = Date.now() / 1000 - d.generated_at;
  const stale = age > STALE_S;
  const a = assess(d);
  if (stale !== feed.stale) { feed.stale = stale; render(d); }
  $("#updated").textContent = "Updated " + (age < 90 ? "just now" : ago(age));
  if (age > DEAD_S) {
    setState("crit", "No report", "Feed stopped " + ago(age));
    paintVerdict({ tone: "crit", head: "No report from the lab for " + ago(age).replace(" ago", ""), rest: "What you see is the last known state." });
    banner("The lab has not reported for " + ago(age).replace(" ago", "") + ". What you see is the last known state, not current.", "err");
  } else if (stale) {
    setState("warn", "Stale", "Updated " + ago(age));
    paintVerdict({ ...a, tone: "info" }, `Last report ${ago(age)}: `);
    banner("Data is " + ago(age).replace(" ago", "") + " old. The lab may be briefly offline.", "warn");
  } else {
    const label = a.tone === "ok" ? "Online" : a.tone === "crit" ? "Offline" : "Degraded";
    setState(a.tone, label, "Live");
    if (feed.failed) paintState($("#comms-pulse"), "warn", "Refresh failed");
    paintVerdict(a);
    banner(feed.failed ? "Could not refresh just now. Showing the last data received." : null, "warn");
  }
}

async function load() {
  clearTimeout(feed.timer);
  try {
    const headers = { Accept: "application/vnd.github.raw+json" };
    if (feed.etag) headers["If-None-Match"] = feed.etag;
    const res = await fetch(FEED, { headers, cache: "no-cache", credentials: "omit", referrerPolicy: "no-referrer" });
    if (res.status === 304) { feed.failed = false; tick(); }
    else if (res.ok) {
      const data = await res.json();
      if (!validate(data)) throw new Error("unexpected data format");
      feed.data = data; feed.etag = res.headers.get("ETag") || null;
      feed.failed = false;
      feed.stale = Date.now() / 1000 - data.generated_at > STALE_S;
      render(data); tick();
    } else if (res.status === 403 || res.status === 429) throw new Error("busy, retrying");
    else throw new Error("feed error " + res.status);
  } catch (e) {
    if (feed.data) { feed.failed = true; tick(); banner("Could not refresh just now (" + (e.message || "network") + "). Showing the last data received.", "warn"); }
    else {
      setState("info", "Unavailable", "Offline");
      paintVerdict({ tone: "info", head: "Status unavailable right now", rest: "The published snapshot could not be loaded." });
      banner("Could not load live data (" + (e.message || "network") + "). Retrying.", "err");
    }
  }
  feed.timer = setTimeout(load, POLL_MS);
}

// Tab and tab-bar current-section marking (scroll spy). Reduced motion is handled in CSS.
function initNav() {
  const links = new Map();
  for (const a of document.querySelectorAll("[data-spy]")) {
    const list = links.get(a.dataset.spy) || [];
    list.push(a);
    links.set(a.dataset.spy, list);
  }
  const mark = (id) => { for (const [k, list] of links) for (const a of list) { if (k === id) a.setAttribute("aria-current", "page"); else a.removeAttribute("aria-current"); } };
  mark("top");
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver((entries) => {
      for (const e of entries) if (e.isIntersecting) mark(e.target.id);
    }, { rootMargin: "-20% 0px -65% 0px" });
    for (const id of links.keys()) { const el = document.getElementById(id); if (el) io.observe(el); }
  }
}

document.addEventListener("DOMContentLoaded", () => {
  initNav();
  load();
  setInterval(tick, 15000);
  document.addEventListener("visibilitychange", () => { if (!document.hidden) load(); });
});
