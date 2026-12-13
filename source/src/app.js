import { TRIP, COUNTRIES, STAGES, DAYS, SEED_RESAS, CHECKLIST } from "./data.js";
import { PLAN } from "./plan.js";
import { dayMapHtml, initDayMap } from "./daymap.js";
import { STAYS, STAY_SITES, STAY_PRICE, ACT_EST, staySites } from "./stays.js";
import { initStore, store, isDemo } from "./store.js";
import { landscape, MOTIFS, TOOL_ICONS } from "./decor.js";
import { FOODS, foodId, foodsForStage } from "./food.js";
import { MAP_W, MAP_H, LAND, VISITED, PTS, LL } from "./mapdata.js";
import { TIPS, APPS } from "./tips.js";
import { guideFor, guideOnDay } from "./guide.js";
import { scene } from "./scenes.js";
import { splash, stampOverlay, confetti, flap, countUp, moment, pullToRefresh, calm } from "./anim.js";
import { pdfText, parseConfirmation, pdfPages } from "./pdfread.js";
import { LEGS, legKm } from "./stats.js";
import { WMO, cachedForecast, fetchForecast, fetchClimateAll, cachedClimate, cachedAlerts, fetchAlerts, kmBetween } from "./weather.js";
import { bookingFor as bkByTitle, bookingPeriod } from "./booking.js";
// retrouve les infos même si le titre a été modifié (fiches créées au départ)
const bookingFor = (r) => bkByTitle(r) || (r && String(r.id).startsWith("seed-") ? bkByTitle({ title: SEED_RESAS[+String(r.id).slice(5, 7)]?.[1] }) : null);
import { CURRENCIES, CURRENCY_OF, CATEGORIES, PHRASES, LOCAL_PLACES, EMERGENCY, VAULT_SEED } from "./extras.js";

/* ---------- utilitaires ---------- */
const $ = (s, el = document) => el.querySelector(s);
const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const D = (iso) => { const [y, m, d] = iso.split("-").map(Number); return new Date(y, m - 1, d); };
const isoOf = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const fmt = (iso, opt = { weekday: "short", day: "numeric", month: "short" }) => iso ? D(iso).toLocaleDateString("fr-FR", opt).replace(".", "") : "";
const fmtLong = (iso) => fmt(iso, { weekday: "long", day: "numeric", month: "long" });
const daysBetween = (a, b) => Math.round((D(b) - D(a)) / 86400000);
const todayIso = () => new URLSearchParams(location.search).get("date") || isoOf(new Date());
const slug = (s) => s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, "-").slice(0, 40);

const stageOn = (iso) => STAGES.find((s) => (iso >= s.from && iso < s.to) || (s.extra || []).some(([a, b]) => iso >= a && iso < b));
const stageById = Object.fromEntries(STAGES.map((s) => [s.id, s]));
const dayRow = (iso) => DAYS.find((d) => d[0] === iso);

const ICONS = {
  vol: '<path d="M21 15.5v-2l-8-5V3.5a1.5 1.5 0 0 0-3 0V8.5l-8 5v2l8-2.5V18l-2 1.5V21l3.5-1 3.5 1v-1.5L13 18v-5z"/>',
  train: '<path d="M12 2c-4 0-8 .5-8 4v9.5A3.5 3.5 0 0 0 7.5 19L6 20.5v.5h2.2l2-2h3.6l2 2H18v-.5L16.5 19a3.5 3.5 0 0 0 3.5-3.5V6c0-3.5-4-4-8-4zM7.5 17a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm3.5-7H6V6h5v4zm2 0V6h5v4h-5zm3.5 7a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/>',
  bus: '<path d="M4 16c0 .9.4 1.7 1 2.2V20a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1h8v1a1 1 0 0 0 1 1h1a1 1 0 0 0 1-1v-1.8c.6-.5 1-1.3 1-2.2V6c0-3.5-3.6-4-8-4S4 2.5 4 6v10zm3.5 1a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm9 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM18 11H6V6h12v5z"/>',
  hotel: '<path d="M7 13a3 3 0 1 0 0-6 3 3 0 0 0 0 6zm12-6h-8v7H3V5H1v15h2v-3h18v3h2v-9a4 4 0 0 0-4-4z"/>',
  activite: '<path d="M22 10V6a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2v4a2 2 0 1 1 0 4v4a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-4a2 2 0 1 1 0-4zm-9 7.5h-2v-2h2v2zm0-4.5h-2v-2h2v2zm0-4.5h-2v-2h2v2z"/>',
  moto: '<path d="M19.4 10.2 17 5h-4v2h2.7l1.1 2.4L13 13h-2.5L9 11h2V9H5v2h2l2 3.2A4 4 0 1 0 9.9 17H13l4.1-5.3.5 1A4 4 0 1 0 19.4 10.2zM6 19a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm12 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4z"/>',
  bateau: '<path d="M20 21c-1.4 0-2.8-.5-4-1.3a7 7 0 0 1-8 0A7 7 0 0 1 4 21H2v2h2c1.4 0 2.7-.3 4-1a8.5 8.5 0 0 0 8 0c1.3.7 2.6 1 4 1h2v-2h-2zM3.9 19H4c1.6 0 3-.9 4-2 1 1.1 2.4 2 4 2s3-.9 4-2c1 1.1 2.4 2 4 2h.1l1.9-6.6a1 1 0 0 0-.7-1.3L20 10.6V6a2 2 0 0 0-2-2h-3V1H9v3H6a2 2 0 0 0-2 2v4.6l-1.3.5a1 1 0 0 0-.7 1.3L3.9 19zM6 6h12v4l-6-2-6 2V6z"/>',
  admin: '<path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8l-6-6zm2 16H8v-2h8v2zm0-4H8v-2h8v2zm-3-5V3.5L18.5 9H13z"/>',
};
const TYPES = { vol: "Vol", train: "Train", bus: "Bus / ferry", hotel: "Hébergement", activite: "Activité", moto: "Moto", admin: "Formalité" };
const STATUS = { a_reserver: "À réserver", repere: "Repéré", reserve: "Réservé" };
const icon = (t, cls = "") => `<svg class="ico ${cls}" viewBox="0 0 24 24" aria-hidden="true">${ICONS[t] || ICONS.activite}</svg>`;

/* ---------- état ---------- */
const S = { user: null, resas: [], checks: [], files: [], expenses: [], vault: [], food: [], journal: [], wx: null, settings: {}, tab: "today", sub: null, filter: "todo", sync: { fromCache: true, pending: false }, unsubs: [] };

function setSync(meta) {
  if (meta) S.sync = { ...S.sync, ...meta };
  const el = $("#sync"); if (!el) return;
  const online = navigator.onLine;
  let txt, cls;
  if (isDemo()) { txt = "Démo"; cls = "demo"; }
  else if (!online) { txt = S.sync.pending ? "Hors ligne · à envoyer" : "Hors ligne"; cls = "off"; }
  else if (S.sync.pending) { txt = "Envoi…"; cls = "wait"; }
  else { txt = "Synchronisé"; cls = "ok"; }
  el.className = "sync " + cls; el.textContent = txt;
}

/* ---------- démarrage ---------- */
const getTheme = () => { try { return localStorage.getItem("voyage-theme") || "light"; } catch { return "light"; } };
function applyTheme(t) {
  document.documentElement.dataset.theme = t;
  const dark = t === "dark" || (t === "auto" && matchMedia("(prefers-color-scheme: dark)").matches);
  document.querySelectorAll('meta[name="theme-color"]').forEach((m) => m.setAttribute("content", dark ? "#0F1A17" : "#EAF4EF"));
}
applyTheme(getTheme());

/* ---------- prononciation (voix de l'iPhone, marche hors ligne) ---------- */
const LANG_OF_GROUP = { Mandarin: "zh-CN", Cantonais: "zh-HK", Vietnamien: "vi-VN", Khmer: "km-KH", Malais: "ms-MY" };
const LANG_OF_COUNTRY = { hk: "zh-HK", cn: "zh-CN", vn: "vi-VN", kh: "km-KH", my: "ms-MY" };
const voiceFor = (lang) => {
  const vs = (window.speechSynthesis?.getVoices() || []).map((v) => ({ v, l: v.lang.replace("_", "-").toLowerCase() }));
  const L = lang.toLowerCase();
  return (vs.find((x) => x.l === L) || vs.find((x) => x.l.startsWith(L.slice(0, 2))))?.v || null;
};
if (window.speechSynthesis) { speechSynthesis.getVoices(); speechSynthesis.onvoiceschanged = () => {}; }
function speak(text, lang, btn) {
  if (!window.speechSynthesis) return noVoice(btn, lang);
  const v = voiceFor(lang);
  if (!v && lang !== "zh-CN" && lang !== "vi-VN") return noVoice(btn, lang);
  speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text.replace(/\s*\/\s*/g, ", "));
  u.lang = lang; if (v) u.voice = v; u.rate = 0.8;
  btn?.classList.add("playing"); u.onend = u.onerror = () => btn?.classList.remove("playing");
  speechSynthesis.speak(u);
}
function noVoice(btn, lang) {
  const msg = `Pas de voix ${({ "zh-CN": "chinoise", "zh-HK": "cantonaise", "vi-VN": "vietnamienne", "km-KH": "khmère", "ms-MY": "malaise" })[lang] || ""} sur cet appareil. Sur iPhone : Réglages › Accessibilité › Contenu énoncé › Voix, pour en télécharger une.`;
  if (btn) { btn.title = msg; } const t = document.createElement("div"); t.className = "toast"; t.textContent = msg; document.body.appendChild(t); setTimeout(() => t.remove(), 5000);
}
const playBtn = (text, lang) => `<button type="button" class="play" data-say="${esc(text)}" data-lang="${esc(lang)}" aria-label="Écouter"><svg viewBox="0 0 24 24">${TOOL_ICONS.play}</svg></button>`;

async function boot() {
  introMap();
  await initStore();
  window.addEventListener("online", () => setSync()); window.addEventListener("offline", () => setSync());
  store().onAuth((u) => { S.user = u; u ? startData() : renderLogin(); });
}

// Furong Zhen ajouté (nuit bonus du 2 juillet)
const FURONG_PATCH = [
  { i: 7, oldTitle: "Guesthouse Wulingyuan (2 nuits)", ifSame: { notes: ["Près de l'entrée du parc. +1 nuit le 2 juillet si la nuit bonus se passe ici", "Près de l'entrée du parc"] } },
  { i: 9, oldTitle: "Train Zhangjiajie → Fenghuang", data: ["title", "notes", "price"], ifSame: {} },
  { i: 46, create: true }, { i: 47, create: true },
];
// Nouvelles dates (vols du 25 juin et du 19 août) : fiches déjà créées à mettre à jour une fois
const DATE_PATCH = [[0, "Vol Nice → Hong Kong", "Vol de nuit, escale sur le même billet"], [1, "Vol Kuala Lumpur → Nice", "Départ le soir, arrivée le 20 au matin"],
  [2, "Assurance voyage"], [3, "Hôtel Hong Kong (2 nuits)"], [4, "Train G6080 Hong Kong → Zhangjiajie-Ouest"], [5, "Hôtel Zhangjiajie ville (1 nuit)"],
  [6, "Mont Tianmen (billet nominatif)"], [7, "Guesthouse Wulingyuan (2 nuits)", "Près de l'entrée du parc"], [8, "Parc de Wulingyuan (billet 4 jours)"],
  [45, "Hôtel Kuala Lumpur (2 nuits)", "Piscine sur le toit"]];

function startData() {
  S.unsubs.forEach((f) => f && f()); S.unsubs = [];
  renderShell();
  const seed = { resas: SEED_RESAS.map((r, i) => ({ id: "seed-" + String(i).padStart(2, "0") + "-" + slug(r[1]), type: r[0], title: r[1], date: r[2], notes: r[3], status: r[4], price: r[5], files: [] })), vault: VAULT_SEED.map((v) => ({ ...v, files: [] })) };
  store().seedIfNeeded(seed).catch(() => {}).then(() => store().migrate("dates-2026-11-14", DATE_PATCH.map(([i, oldTitle, oldNotes]) => {
    const r = SEED_RESAS[i];
    return { coll: "resas", id: "seed-" + String(i).padStart(2, "0") + "-" + slug(oldTitle), data: { title: r[1], date: r[2] }, ifSame: oldNotes ? { notes: [oldNotes, r[3]] } : {} };
  }))).then(() => store().migrate("furong-2026-11-14", FURONG_PATCH.map((p) => {
    const r = SEED_RESAS[p.i], full = { type: r[0], title: r[1], date: r[2], notes: r[3], status: r[4], price: r[5], files: [] };
    if (p.create) return { coll: "resas", id: "seed-" + p.i + "-" + slug(r[1]), create: full };
    return { coll: "resas", id: "seed-" + String(p.i).padStart(2, "0") + "-" + slug(p.oldTitle), data: Object.fromEntries((p.data || []).map((k) => [k, full[k]])), ifSame: p.ifSame };
  }))).then(() => store().migrate("timing-2026-11-14", [
    { coll: "resas", id: "seed-39-" + slug("Vol Siem Reap → Kuala Lumpur"), data: {}, ifSame: { notes: ["Le soir (AirAsia)", SEED_RESAS[39][3]] } },
    { coll: "resas", id: "seed-36-" + slug("Vol Hô Chi Minh-Ville → Siem Reap"), data: {}, ifSame: { notes: ["", SEED_RESAS[36][3]] } },
  ])).then(() => store().migrate("porte-ouest-2026-11-14", [
    { coll: "resas", id: "seed-07-" + slug("Guesthouse Wulingyuan (2 nuits)"), data: {}, ifSame: { title: ["Guesthouse Wulingyuan (2 nuits)", SEED_RESAS[7][1]], notes: ["Près de l'entrée du parc", SEED_RESAS[7][3]] } },
  ])).then(() => store().migrate("ninhbinh-2026-12-08", [
    { coll: "resas", id: "seed-24-" + slug("Bungalow Ninh Binh (3 nuits)"), data: {}, ifSame: { title: ["Bungalow Ninh Binh (3 nuits)", SEED_RESAS[24][1]], notes: ["17 juillet + 20 au 22 juillet", SEED_RESAS[24][3]] } },
    { coll: "resas", id: "seed-48-" + slug(SEED_RESAS[48][1]), create: { type: "hotel", title: SEED_RESAS[48][1], date: SEED_RESAS[48][2], notes: SEED_RESAS[48][3], status: "a_reserver", price: "", files: [] } },
  ])).then(() => store().migrate("vol-srkl-2026-12-08", [
    { coll: "resas", id: "seed-39-" + slug("Vol Siem Reap → Kuala Lumpur"), data: {}, ifSame: { price: ["50-100 €", SEED_RESAS[39][5]], notes: ["Vers 15 h (AirAsia, dernier vol du jour)", SEED_RESAS[39][3]] } },
  ])).catch(() => {});
  S.unsubs.push(store().subscribe("resas", (items, m) => { if (items) S.resas = items; setSync(m); render(); }));
  S.unsubs.push(store().subscribe("checks", (items) => { if (items) S.checks = items; render(); }));
  S.unsubs.push(store().subscribe("expenses", (items) => { if (items) S.expenses = items; render(); }));
  S.unsubs.push(store().subscribe("journal", (items) => { if (items) S.journal = items; render(); }));
  S.unsubs.push(store().subscribe("food", (items) => { if (items) S.food = items; render(); }));
  S.unsubs.push(store().subscribe("vault", (items) => { if (items) S.vault = items; render(); }));
  S.unsubs.push(store().subscribe("settings", (items) => { if (items) S.settings = Object.fromEntries(items.map((i) => [i.id, i])); render(); refreshRates(); ensureWeather(); }));
  S.unsubs.push(store().subscribe("files", (items) => {
    if (!items) return;
    const fresh = items.filter((f) => !S.files.some((g) => g.id === f.id));
    S.files = items; if (fresh.length && navigator.onLine) store().prefetchFiles(fresh);
    render();
  }));
}

/* ---------- connexion ---------- */
function renderLogin(msg = "") {
  document.body.innerHTML = `
  <main class="login">
    <div class="login-card">
      <h1>Asie, été 2027</h1>
      <p class="muted">Connectez-vous pour retrouver le voyage, synchronisé entre vos deux téléphones.</p>
      <form id="lf">
        <label>Email<input name="e" type="email" autocomplete="username" required></label>
        <label>Mot de passe<input name="p" type="password" autocomplete="current-password" minlength="6" required></label>
        ${msg ? `<p class="err">${esc(msg)}</p>` : ""}
        <button class="btn primary" type="submit">Se connecter</button>
        <button class="btn" type="button" id="su">Créer mon compte</button>
        <button class="link" type="button" id="fp">Mot de passe oublié</button>
      </form>
    </div>
  </main>`;
  const f = $("#lf"); const val = () => [f.e.value.trim(), f.p.value];
  const errMsg = (e) => ({ "auth/invalid-credential": "Email ou mot de passe incorrect.", "auth/email-already-in-use": "Ce compte existe déjà : connectez-vous.", "auth/weak-password": "Mot de passe trop court (6 caractères minimum).", "auth/network-request-failed": "Pas de réseau : la première connexion demande internet." }[e.code] || "Erreur : " + (e.code || e.message));
  f.onsubmit = async (ev) => { ev.preventDefault(); try { await store().signIn(...val()); } catch (e) { renderLogin(errMsg(e)); } };
  $("#su").onclick = async () => { if (!f.reportValidity()) return; try { await store().signUp(...val()); } catch (e) { renderLogin(errMsg(e)); } };
  $("#fp").onclick = async () => { const e = f.e.value.trim(); if (!e) return renderLogin("Indiquez votre email d'abord."); try { await store().resetPassword(e); renderLogin("Email de réinitialisation envoyé."); } catch (er) { renderLogin(errMsg(er)); } };
}

/* ---------- squelette ---------- */
let ptrOn = false;
function renderShell() {
  if (!ptrOn) { ptrOn = true; pullToRefresh(async () => { await ensureWeather(true); await refreshRates?.(); render(); }); }
  document.body.innerHTML = `
  <header class="top"><div class="ttlw"><h1 id="ttl">Asie, été 2027</h1><small id="clock" class="clock" hidden></small></div><span id="sync" class="sync"></span></header>
  <main id="view"></main>
  <button class="fab" id="fab" aria-label="Ajouter une réservation">+</button>
  <nav class="tabs">
    ${[["today", "Aujourd'hui", '<path d="M19 4h-1V2h-2v2H8V2H6v2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6a2 2 0 0 0-2-2zm0 16H5V9h14v11zM7 11h5v5H7z"/>'],
       ["days", "Jours", '<path d="M3 13h2v-2H3v2zm0 4h2v-2H3v2zm0-8h2V7H3v2zm4 4h14v-2H7v2zm0 4h14v-2H7v2zM7 7v2h14V7H7z"/>'],
       ["resas", "Billets", ICONS.activite],
       ["money", "Dépenses", '<path d="M21 7H5a1 1 0 0 1 0-2h14V3H5a3 3 0 0 0-3 3v12a3 3 0 0 0 3 3h16a1 1 0 0 0 1-1V8a1 1 0 0 0-1-1zm-3 8a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3z"/>'],
       ["more", "Outils", '<path d="M4 4h7v7H4zm9 0h7v7h-7zM4 13h7v7H4zm9 0h7v7h-7z"/>']]
      .map(([k, l, p]) => `<button data-tab="${k}"><svg viewBox="0 0 24 24">${p}</svg><span>${l}</span></button>`).join("")}
  </nav>
  <div id="sheet" class="sheet" hidden></div>`;
  document.querySelectorAll(".tabs button").forEach((b) => (b.onclick = () => { S.tab = b.dataset.tab; S.sub = null; window.scrollTo(0, 0); render(); }));
  $("#fab").onclick = () => (S.tab === "money" ? openExpense(null) : openResa(null));
  setSync(); render();
}

function render() {
  const v = $("#view"); if (!v) return;
  document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === S.tab));
  $("#fab").hidden = !["resas", "today", "money"].includes(S.tab);
  $("#fab").setAttribute("aria-label", S.tab === "money" ? "Ajouter une dépense" : "Ajouter une réservation");
  setTint(); tickClock(); setTimeout(moments, 400);
  v.innerHTML = ({ today: viewToday, days: viewDays, resas: viewResas, money: viewMoney, more: viewMore })[S.tab]();
  bindView(v);
  setSync();
}

// Couleur du fond : celle du pays où on est (avant le départ : vert jade)
function setTint() {
  const row = dayRow(todayIso());
  const st = row && STAGES.find((x) => x.id === row[1]);
  const col = st && COUNTRIES[st.c] && COUNTRIES[st.c].color;
  if (col) document.documentElement.style.setProperty("--tint", col);
  else document.documentElement.style.removeProperty("--tint");
}

/* ---------- vues ---------- */
const resasOn = (iso) => S.resas.filter((r) => r.date === iso).sort(byDate);
const bkFrom = (r) => bookingFor(r)?.from || r.date || "9";
const byBooking = (a, b) => bkFrom(a).localeCompare(bkFrom(b)) || byDate(a, b);
const byDate = (a, b) => (a.date || "9").localeCompare(b.date || "9") || (a.time || "").localeCompare(b.time || "");
// tout ce qui reste à réserver pour une étape (hors hôtels), y compris le trajet pour y arriver
const todoFor = (st) => {
  const ranges = [[st.from, st.to], ...(st.extra || [])];
  if (st === STAGES[0]) ranges.push([TRIP.start, st.from]);
  if (st.id === "kl2") { const k1 = stageById.kl1; ranges.push([k1.from, k1.to], [st.to, isoOf(new Date(D(TRIP.end).getTime() + 86400000))]); }
  return S.resas.filter((r) => r.type !== "hotel" && r.status !== "reserve" && ranges.some(([f, t]) => r.date >= f && r.date < t)).sort((a, b) => (a.date + (a.time || "")).localeCompare(b.date + (b.time || ""))); };
const hotelsFor = (stage) => stage ? S.resas.filter((r) => r.type === "hotel" && [[stage.from, stage.to], ...(stage.extra || [])].some(([f, t]) => r.date >= f && r.date < t)) : [];

function resaCard(r) {
  const nf = (r.files || []).length;
  const bk = bookingFor(r);
  return `<button class="card resa ${r.status}" data-resa="${esc(r.id)}">
    <span class="rico t-${r.type}">${icon(r.type)}</span>
    <span class="rmain"><strong>${esc(r.title)}</strong>
      <small>${esc(fmt(r.date))}${r.time ? " · " + esc(r.time) : ""}${r.ref ? " · n° " + esc(r.ref) : ""}${isPaid(r) ? " · payé " + esc(money(r.paid)) : r.payOnSite && r.paid ? " · " + esc(money(r.paid)) + " sur place" : r.price ? " · " + esc(r.price) : ""}</small>${bk && r.status !== "reserve" ? `<small class="bk ${bk.from <= todayIso() ? "now" : ""}">${bk.from <= todayIso() ? "À faire maintenant" : "À réserver : " + esc(bk.when)}${bk.sites.length ? " · " + esc(bk.sites.slice(0, 3).map((x) => x[0]).join(", ")) : ""}</small>` : ""}${(r.cancelBy && r.cancelBy >= todayIso()) || (r.payOn && r.payOn >= todayIso() && !r.paid) ? `<small class="dlline">${r.cancelBy && r.cancelBy >= todayIso() ? `⏳ Annulable jusqu'au ${esc(fmt(r.cancelBy))}` : ""}${r.cancelBy && r.cancelBy >= todayIso() && r.payOn && r.payOn >= todayIso() && !r.paid ? " · " : ""}${r.payOn && r.payOn >= todayIso() && !r.paid ? `💳 Paiement le ${esc(fmt(r.payOn))}` : ""}</small>` : ""}${r.payOnSite && !r.paid ? `<small class="dlline">💵 À payer sur place</small>` : ""}</span>
    <span class="rside"><span class="badge ${r.status}">${STATUS[r.status] || "—"}</span>${nf ? `<span class="clip">${nf} ${nf > 1 ? "fichiers" : "fichier"}</span>` : ""}</span>
  </button>`;
}

function stageBlock(st, iso, opt = {}) {
  if (!st) return "";
  const c = COUNTRIES[st.c];
  const hotels = hotelsFor(st);
  return `<section class="card stage" style="--c:${c.color}">
    <span class="motif">${MOTIFS[st.c] || ""}</span>
    <p class="kicker">Étape ${stageNum(st.id)} sur ${MAP_STAGES.length} · ${esc(c.name)}</p>
    <h2>${esc(st.name)}</h2>
    <p class="muted">${esc(fmt(st.from))} → ${esc(fmt(st.to))} · ${daysBetween(st.from, st.to)} ${daysBetween(st.from, st.to) > 1 ? "nuits" : "nuit"}</p>
    ${wxLine(st)}
    ${opt.noGuide ? "" : guideFor(st.id).length ? `<h3>Le programme en détail</h3><div class="guide">${guideFor(st.id).map((g) => guideItem(st, g, false)).join("")}</div>`
      : `<h3>À faire</h3><ul>${st.todo.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`}
    <h3>Où dormir</h3>${stayBooked(st) ? `<details class="staytips"><summary>Où chercher (déjà réservé)</summary>${stayBlock(st, true)}</details>` : stayBlock(st)}
    ${hotels.length ? hotels.map(resaCard).join("") : ""}
    ${(() => { const g = foodsForStage(st.id); return g ? `<h3>À goûter</h3><p class="foodline">${g.items.map(([fr]) => esc(fr)).join(" · ")}</p>` : ""; })()}
    ${showList(st)}
    ${st.tip ? `<p class="tip">${esc(st.tip)}</p>` : ""}
    ${(() => { const todo = todoFor(st); return todo.length ? `<h3>Encore à réserver · ${todo.length}</h3><p class="muted small">Billets, trajets et entrées de cette étape, tant qu'ils ne sont pas marqués « Réservé ».</p>${todo.map(resaCard).join("")}` : ""; })()}
  </section>`;
}

// Une fiche « lieu ou activité » dépliable
function guideItem(st, [day, name, loc, what, how], open) {
  const lang = LANG_OF_COUNTRY[st.c] || "";
  const locMain = (loc || "").split(" · ")[0];
  return `<details class="gitem" ${open ? "open" : ""} style="--c:${COUNTRIES[st.c].color}"><summary>${day ? `<small>${esc(fmt(day, { weekday: "short", day: "numeric", month: "short" }))}</small>` : ""}<b>${esc(name)}</b></summary>
    <div class="gbody">${loc ? `<div class="gloc"><button class="showitem" data-show-loc="${esc(locMain)}" data-show-fr="${esc(name)}" data-show-lang="${lang}"><span class="loc">${esc(loc)}</span><small>à montrer</small></button>${lang && /[^\x00-\x7F]/.test(locMain) ? playBtn(locMain, lang) : ""}${goBtn(locMain, name, st.id)}</div>` : ""}
      <p>${esc(what)}</p>${how ? `<p class="ghow">ℹ️ ${esc(how)}</p>` : ""}</div></details>`;
}

function dayBlock(iso) {
  const d = dayRow(iso); if (!d) return "";
  const st0 = stageById[d[1]] || stageOn(iso); const c0 = COUNTRIES[st0?.c || "fr"];
  const n = DAYS.findIndex((x) => x[0] === iso) + 1;
  return `<section class="card day" style="--c:${c0.color}">
    <p class="kicker">${esc(fmtLong(iso))} · jour ${n} sur ${DAYS.length}</p>
    ${d[2] ? `<p class="trajet">${icon("train", "sm")} ${esc(d[2])}</p>` : ""}
    ${d[3] ? `<p>${esc(d[3])}</p>` : ""}
    <p class="muted">Nuit : ${esc(d[4])}</p>
  </section>`;
}

/* ---------- heure locale ---------- */
const TZ = { hk: "Asia/Hong_Kong", cn: "Asia/Shanghai", vn: "Asia/Ho_Chi_Minh", kh: "Asia/Phnom_Penh", my: "Asia/Kuala_Lumpur" };
function tickClock() {
  const el = $("#clock"); if (!el) return;
  const t = todayIso(), c = whereOn(t)?.c, tz = TZ[c];
  if (t < TRIP.start || t > TRIP.end || !tz) { el.hidden = true; return; }
  const h = (z) => new Date().toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit", timeZone: z });
  el.hidden = false; el.textContent = `Ici ${h(tz)} · France ${h("Europe/Paris")}`;
}
setInterval(tickClock, 30000);

/* ---------- météo ---------- */
S.wx = cachedForecast(); S.alerts = cachedAlerts();
let climateBusy = false, wxBusy = false;
const WX_STAGES = STAGES.filter((s) => s.id !== "kl1");
let wxErr = "";
const climate = () => ({ ...(cachedClimate() || {}), ...(S.settings.climate || {}) });
async function ensureWeather(force) {
  if (!navigator.onLine) { wxErr = "Pas de réseau : la météo se chargera dès que possible."; return; }
  const t = todayIso();
  if ((!climateBusy || force) && t <= TRIP.end) {
    const have = climate();
    if (WX_STAGES.some((st) => !have[st.id])) {
      climateBusy = true;
      try { const got = await fetchClimateAll(WX_STAGES); wxErr = ""; if (Object.keys(got).length) { store().put("settings", "climate", got).catch(() => {}); render(); } }
      catch (e) { wxErr = "Météo indisponible pour l'instant (" + e.message + ")."; climateBusy = false; render(); }
    }
  }
  if ((!wxBusy || force) && t <= TRIP.end) {
    const end = isoOf(new Date(D(t).getTime() + 15 * 86400000));
    const ids = STAGES.filter((st) => st.to > t && st.from <= end).map((st) => st.id);
    if (ids.length) { wxBusy = true; try { const r = await fetchForecast(ids, force); if (r) { S.wx = r; render(); } } catch (e) { wxErr = "Prévisions indisponibles (" + e.message + ")."; } wxBusy = false; }
  }
  try { const a = await fetchAlerts(); if (a && a.at !== S.alerts?.at) { S.alerts = a; render(); } } catch {}
}
setInterval(ensureWeather, 3600e3);
// services météo officiels du pays (pour les alertes et le détail)
const WX_LOCAL = {
  hk: [["Observatoire de Hong Kong", "https://www.hko.gov.hk/fr/myobservatory.htm"]],
  cn: [["Météo chinoise officielle", "https://www.weather.com.cn"]],
  vn: [["Météo vietnamienne officielle", "https://nchmf.gov.vn"]],
  my: [["Météo malaisienne officielle", "https://www.met.gov.my"]],
};
const wxIco = (c) => { const e = WMO(c)[0], k = c == null ? "" : c <= 1 ? "sun" : c <= 3 ? "cloud" : c <= 48 ? "fog" : c < 95 ? "rain" : "storm"; return `<span class="wxa wx-${k}">${e}</span>`; };
const wxDay = (sid, iso) => S.wx?.data?.[sid]?.find((d) => d.date === iso);
const deg = (v) => Math.round(v) + "°";
function wxLine(st) {
  const days = [];
  for (let iso = st.from; iso <= st.to; iso = isoOf(new Date(D(iso).getTime() + 86400000))) { const d = wxDay(st.id, iso); if (d) days.push(d); }
  if (days.length) return `<div class="wxchips">${days.map((d) => `<span class="wxchip"><small>${esc(fmt(d.date, { weekday: "short" }))}</small>${WMO(d.code)[0]} <b>${deg(d.max)}</b>/${deg(d.min)}${d.rain ? `<small>${d.rain} %</small>` : ""}</span>`).join("")}</div>`;
  const c = climate()[st.id === "kl1" ? "kl2" : st.id];
  if (c) return `<p class="wxnorm">🌡️ D'habitude à ces dates : <b>${c.max}°</b> / ${c.min}° · ${c.wet < 20 ? "peu de pluie" : c.wet < 45 ? "quelques averses" : c.wet < 65 ? "une averse un jour sur deux" : "averses fréquentes, souvent courtes"}</p>`;
  return "";
}
const wxIcon = (c) => (c.wet < 20 ? "☀️" : c.wet < 45 ? "🌤️" : "🌦️");
// Alertes : cyclones proches du parcours, avis de Hong Kong, vent et pluies fortes prévus
const HKO_FR = { TC1: "Signal typhon n° 1 (cyclone à moins de 800 km)", TC3: "Signal typhon n° 3 (vents forts)", TC8NE: "Signal typhon n° 8 (tempête)", TC8SE: "Signal typhon n° 8 (tempête)", TC8NW: "Signal typhon n° 8 (tempête)", TC8SW: "Signal typhon n° 8 (tempête)", TC9: "Signal typhon n° 9 (tempête qui s'intensifie)", TC10: "Signal typhon n° 10 (ouragan)",
  WRAINA: "Pluies torrentielles (orange)", WRAINR: "Pluies torrentielles (rouge)", WRAINB: "Pluies torrentielles (noir)", WTS: "Orages", WHOT: "Très chaud", WMSGNL: "Mousson forte", WL: "Glissements de terrain", WTMW: "Tsunami" };
function alertsList(t) {
  const out = [], A = S.alerts, inTrip = t >= TRIP.start && t <= TRIP.end;
  const soon = inTrip ? STAGES.filter((st) => st.to > t && st.from <= isoOf(new Date(D(t).getTime() + 7 * 86400000))) : WX_STAGES;
  (A?.cyclones || []).forEach((c) => {
    let best = null; soon.forEach((st) => { const d = kmBetween([c.lat, c.lon], LL[st.id]); if (!best || d < best.d) best = { d, st }; });
    if (!best) return;
    const lvl = inTrip ? (best.d < 500 || c.level === "Red" ? "red" : best.d < 1000 || c.level === "Orange" ? "orange" : "info") : "info";
    if (inTrip && best.d > 1800) return;
    out.push({ lvl, icon: "🌀", title: `${c.kind.split(" (")[0].replace("Tropical Depression", "Dépression tropicale").replace("Tropical Storm", "Tempête tropicale").replace("Hurricane/Typhoon > 74 mph", "Typhon").replace("Remnant Low", "Dépression résiduelle")} ${c.name}`,
      text: `Vents jusqu'à ${c.wind} km/h, à environ ${best.d.toLocaleString("fr-FR")} km de ${best.st.name.split(" (")[0]}${inTrip ? "" : " (en ce moment, pas pendant votre voyage)"}.`, url: c.url, src: "GDACS" });
  });
  const hkSoon = inTrip && soon.some((st) => st.id === "hongkong");
  if (hkSoon) (A?.hko || []).forEach((w) => out.push({ lvl: /^TC(8|9|10)|WRAINR|WRAINB/.test(w.code) ? "red" : /^TC|WRAIN/.test(w.code) ? "orange" : "info", icon: "🇭🇰", title: HKO_FR[w.code] || w.name, text: "Avis en cours de l'Observatoire de Hong Kong.", url: "https://www.hko.gov.hk/fr/myobservatory.htm", src: "HKO" }));
  if (inTrip) [0, 1, 2].forEach((k) => {
    const iso = isoOf(new Date(D(t).getTime() + k * 86400000)), st = stageOn(iso) || stageById[dayRow(iso)?.[1]], d = st && wxDay(st.id, iso);
    if (!d) return; const when = k === 0 ? "aujourd'hui" : k === 1 ? "demain" : fmt(iso, { weekday: "long" });
    if (d.gust >= 70) out.push({ lvl: d.gust >= 90 ? "red" : "orange", icon: "💨", title: `Rafales à ${Math.round(d.gust)} km/h ${when}`, text: `À ${st.name.split(" (")[0]} : prudence à moto et en bateau.`, wx: `${st.id}|${iso}` });
    if (d.mm >= 40) out.push({ lvl: d.mm >= 80 ? "red" : "orange", icon: "🌧️", title: `Fortes pluies ${when} (${Math.round(d.mm)} mm)`, text: `À ${st.name.split(" (")[0]} : routes et sentiers glissants, risque d'inondations.`, wx: `${st.id}|${iso}` });
  });
  const rank = { red: 0, orange: 1, info: 2 };
  return out.sort((a, b) => rank[a.lvl] - rank[b.lvl]);
}
function alertCards(list) {
  return list.map((a) => `<div class="card alert ${a.lvl}"><span class="aico">${a.icon}</span><div><b>${esc(a.title)}</b><p>${esc(a.text)}</p>
    ${a.url ? `<a href="${esc(a.url)}" target="_blank" rel="noopener">Voir la trajectoire (${esc(a.src)}) ↗</a>` : a.wx ? `<button class="link" data-wxday="${esc(a.wx)}">Voir le détail heure par heure</button>` : ""}</div></div>`).join("");
}
// échéances : dernier jour pour annuler gratuitement, date de paiement (dans les 14 jours)
function deadlines(t, days = 14) {
  const lim = isoOf(new Date(D(t).getTime() + days * 86400000)), out = [];
  const inN = (d) => { const n = daysBetween(t, d); return n === 0 ? "aujourd'hui" : n === 1 ? "demain" : `dans ${n} jours`; };
  S.resas.forEach((r) => {
    if (r.cancelBy && r.cancelBy >= t && r.cancelBy <= lim) out.push({ d: r.cancelBy, r, icon: "⏳", title: `Annulation gratuite jusqu'au ${fmt(r.cancelBy)} (${inN(r.cancelBy)})`, text: r.title });
    if (r.payOnSite && !isPaid(r) && r.date && r.date >= t && r.date <= isoOf(new Date(D(t).getTime() + 2 * 86400000))) out.push({ d: r.date, r, icon: "💵", title: `À payer sur place ${inN(r.date)}`, text: r.title + (r.price ? " · " + r.price : "") + " · prévoir la carte ou du liquide" });
    if (r.payOn && r.payOn >= t && r.payOn <= lim) out.push({ d: r.payOn, r, icon: "💳", title: `Paiement le ${fmt(r.payOn)} (${inN(r.payOn)})`, text: r.title + (r.price ? " · " + r.price : "") });
  });
  return out.sort((a, b) => a.d.localeCompare(b.d));
}
function deadlineCards(t) {
  return deadlines(t).map((a) => `<button class="card alert warn dl" data-resa="${esc(a.r.id)}"><span class="aico">${a.icon}</span><div><b>${esc(a.title)}</b><p>${esc(a.text)}</p></div></button>`).join("");
}
function homeAlerts(t) { const l = alertsList(t).filter((a) => a.lvl !== "info"); return l.length ? alertCards(l) : ""; }

function viewMeteo() {
  const t = todayIso(), al = alertsList(t), A = S.alerts;
  const upcoming = STAGES.filter((st) => S.wx?.data?.[st.id] && st.to > t);
  const rows = [];
  upcoming.forEach((st) => (S.wx.data[st.id] || []).forEach((d) => { if (d.date >= t && d.date >= st.from && d.date < st.to && !rows.some((r) => r.d.date === d.date)) rows.push({ st, d }); }));
  return `<h2 class="sect">Alertes typhon et intempéries</h2>
    ${al.length ? alertCards(al) : `<div class="card alert ok"><span class="aico">✅</span><div><b>Rien à signaler</b><p>${A ? "Aucun cyclone actif dans la région" + (t >= TRIP.start ? " près de votre parcours" : "") + "." : "Vérification en cours…"}</p></div></div>`}
    <p class="muted small pad">${A ? `Vérifié à ${new Date(A.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} · cyclones : GDACS (ONU et Commission européenne) · Hong Kong : Observatoire (HKO)` : ""}. Pendant le voyage, les alertes importantes s'affichent aussi sur l'accueil. <a href="https://www.hko.gov.hk/fr/myobservatory.htm" target="_blank" rel="noopener">MyObservatory ↗</a></p>
    <h2 class="sect">Prévisions détaillées</h2>
    ${rows.length ? `<div class="card list">${rows.map(({ st, d }) => `<button class="wxrowd" data-wxday="${st.id}|${d.date}"><span class="wxdd">${esc(fmt(d.date, { weekday: "short", day: "numeric", month: "short" }))}<small>${esc(st.name.split(" (")[0])}</small></span><span class="wxe">${wxIco(d.code)}</span><span class="wxt"><b>${deg(d.max)}</b> ${deg(d.min)}</span><span class="wxr">${d.rain ?? 0} %<small>${d.mm != null ? Math.round(d.mm) + " mm" : ""}</small></span><span class="chev">›</span></button>`).join("")}</div>
      <p class="muted small pad">Touchez un jour pour le détail heure par heure (7 premiers jours). <button class="link" data-wxretry>Actualiser</button></p>`
    : `<div class="card"><p class="muted">Les prévisions jour par jour arrivent 16 jours avant chaque étape (à partir de mi-juin 2027 pour Hong Kong). En attendant, voici le temps habituel.</p></div>`}
    ${climateCard()}`;
}
function openWxDay(sid, iso) {
  const st = stageById[sid], d = wxDay(sid, iso); if (!st || !d) return;
  const hours = (d.hours || []).filter((h, i) => i % 2 === 0 || d.hours.length < 13);
  const sh = openSheet(`<div class="sheet-head"><h2>${esc(fmtLong(iso))}</h2><button class="x" data-close aria-label="Fermer">✕</button></div>
    <section class="card wxsum"><p class="kicker">${esc(st.name)}</p><div class="wxbig"><span class="wxe">${wxIco(d.code)}</span><b>${deg(d.max)}</b><span>${deg(d.min)}</span></div><p>${esc(WMO(d.code)[1])}</p>
      <div class="kvgrid">
        <div><small>Ressenti</small><b>${d.feel != null ? deg(d.feel) : "—"}</b></div>
        <div><small>Pluie</small><b>${d.rain ?? 0} % · ${d.mm != null ? Math.round(d.mm * 10) / 10 + " mm" : "—"}</b></div>
        <div><small>Vent / rafales</small><b>${d.wind != null ? Math.round(d.wind) : "—"} / ${d.gust != null ? Math.round(d.gust) : "—"} km/h</b></div>
        <div><small>UV max</small><b>${d.uv != null ? Math.round(d.uv) + (d.uv >= 8 ? " (très fort)" : d.uv >= 6 ? " (fort)" : "") : "—"}</b></div>
        <div><small>Lever / coucher</small><b>${esc(d.sunrise || "—")} / ${esc(d.sunset || "—")}</b></div>
      </div></section>
    ${hours.length ? `<h2 class="sect">Heure par heure</h2><div class="card hours">${hours.map((h) => `<div class="hrow"><span class="hh">${esc(h.h)}</span><span class="wxe">${wxIco(h.code)}</span><b>${deg(h.temp)}</b><span class="hp">${h.pp ?? 0} %${h.mm ? ` · ${Math.round(h.mm * 10) / 10} mm` : ""}</span><span class="hw">💨 ${Math.round(h.wind || 0)}${h.gust >= 50 ? `<small> (${Math.round(h.gust)})</small>` : ""}</span></div>`).join("")}</div>`
      : `<p class="muted pad">Le détail heure par heure est disponible pour les 7 prochains jours.</p>`}
    <p class="muted small pad">Open-Meteo · mis à jour à ${new Date(S.wx.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })}</p>`);
}
function climateCard() {
  const c = climate();
  const rows = MAP_STAGES.filter((st) => c[st.id === "kl1" ? "kl2" : st.id]);
  return `<h2 class="sect">Le temps qui vous attend</h2><section class="card climcard">
    ${rows.length ? `<div class="climgrid">${rows.map((st) => { const x = c[st.id]; return `<button class="clim" data-stage="${st.id}" style="--c:${COUNTRIES[st.c].color}"><span class="wxe">${wxIcon(x)}</span><span><b>${esc(st.name.replace(/ \(.*\)/, "").replace("Cascade de ", "").replace("Gorges du ", "").replace(" et Angkor", ""))}</b><small>${x.max}°/${x.min}° · ☔ ${x.wet} %</small></span></button>`; }).join("")}</div>
      <p class="muted small">Moyennes des étés 2023 à 2025 aux dates de chaque étape (Open-Meteo) ; ☔ = part des jours avec au moins une averse : en été, ce sont surtout des orages courts, souvent en fin de journée, pas de la pluie toute la journée. Les vraies prévisions arrivent 16 jours avant.</p>`
    : `<p class="muted">${esc(wxErr || "Chargement de la météo…")}</p><button class="btn sm" data-wxretry>Réessayer</button>`}
  </section>`;
}
function wxCard(t) {
  const days = [0, 1, 2, 3].map((k) => isoOf(new Date(D(t).getTime() + k * 86400000))).filter((iso) => iso <= TRIP.end);
  const rows = days.map((iso) => { const st = stageOn(iso) || stageById[dayRow(iso)?.[1]]; const d = st && wxDay(st.id, iso); return d ? { iso, st, d } : null; }).filter(Boolean);
  if (!rows.length) return "";
  return `<section class="card wxcard"><div class="wxrow">${rows.map(({ iso, st, d }, i) => `<div class="wxd ${i ? "" : "today"}" data-wxday="${st.id}|${iso}" role="button"><small>${i ? esc(fmt(iso, { weekday: "short" })) : "Auj."}</small><span class="wxe">${wxIco(d.code)}</span><b>${deg(d.max)}</b><small>${deg(d.min)}${d.rain ? ` · ${d.rain} %` : ""}</small>${i && st.id !== rows[i - 1].st.id ? `<small class="wxst">${esc(st.name.split(" (")[0])}</small>` : ""}</div>`).join("")}</div>
    <p class="muted small">${esc(WMO(rows[0].d.code)[1])} · Open-Meteo, mis à jour à ${new Date(S.wx.at).toLocaleTimeString("fr-FR", { hour: "2-digit", minute: "2-digit" })} </p>
    <div class="wxlinks">${(WX_LOCAL[countryOn(t)] || []).concat([["Alertes typhon (Observatoire de Hong Kong)", "https://www.hko.gov.hk/fr/myobservatory.htm"]]).filter((x, i, a) => a.findIndex((y) => y[1] === x[1]) === i).map(([n, u]) => `<a class="chip" href="${u}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join("")}</div></section>`;
}

/* ---------- y aller (Organic Maps / Plans) ---------- */
function goBtn(q, label, sid) { return `<button class="play go" data-go-q="${esc(q)}" data-go-l="${esc(label || "")}" data-go-s="${esc(sid || "")}" aria-label="Y aller"><svg viewBox="0 0 24 24">${TOOL_ICONS.pin}</svg></button>`; }
const GO_M = { w: "à pied", d: "en voiture", r: "en transports" };
function openGo(q, label, sid, m) {
  const c = LL[sid] || LL.hongkong, e = encodeURIComponent(q);
  const ov = document.createElement("div"); ov.className = "goshow";
  ov.innerHTML = `<div class="gobox"><p class="kicker">Y aller</p><p class="golbl">${esc(label || q)}</p>
    <a class="btn primary wide" href="https://maps.apple.com/?daddr=${e}&dirflg=${m || "w"}" target="_blank" rel="noopener">Itinéraire ${GO_M[m] || "à pied"} dans Plans</a>
    <a class="btn wide" href="om://search?cll=${c[0]},${c[1]}&query=${e}">Ouvrir dans Organic Maps</a>
    <a class="btn wide" href="https://www.google.com/maps/search/?api=1&query=${e}" target="_blank" rel="noopener">Ouvrir dans Google Maps</a>
    <button class="btn wide" data-gx>Fermer</button>
    <p class="muted small">Plans part de là où vous êtes et donne le temps de trajet. Organic Maps marche sans réseau si vous avez téléchargé la carte du pays (sentiers compris). Google Maps est bloqué en Chine sans VPN. Pas encore installée ? <a href="https://organicmaps.app/fr/" target="_blank" rel="noopener">organicmaps.app</a></p></div>`;
  ov.onclick = (ev) => { if (ev.target === ov || ev.target.closest("[data-gx]")) ov.remove(); };
  document.body.appendChild(ov);
}

/* ---------- passages de frontière et moments clés ---------- */
const WELCOME = { hk: ["à Hong Kong", "Néih hóu !"], cn: ["en Chine", "Nǐ hǎo !"], vn: ["au Vietnam", "Xin chào !"], kh: ["au Cambodge", "Suosdei !"], my: ["en Malaisie", "Selamat datang !"] };
function moments() {
  if (S.tab !== "today" || !S.user) return;
  const t = todayIso(); if (t < TRIP.start || t > TRIP.end) return;
  const kmAll = LEGS.reduce((a, l) => a + legKm(l), 0), food = (S.food || []).filter((f) => f.done).length;
  if (t === TRIP.start) return moment({ key: "go-" + t, emoji: "✈️", title: "C'est parti !", text: `${daysBetween(TRIP.start, TRIP.end) + 1} jours, 5 pays, ${kmAll.toLocaleString("fr-FR")} km. Bon vol jusqu'à Hong Kong.` });
  if (t === "2027-07-22") return moment({ key: "mid-" + t, emoji: "🌗", title: "La moitié du voyage !", text: `Jour 28 sur ${daysBetween(TRIP.start, TRIP.end) + 1}.${food ? ` Déjà ${food} spécialité${food > 1 ? "s" : ""} goûtée${food > 1 ? "s" : ""}.` : ""} Encore le centre du Vietnam, Saigon, Angkor et Tioman devant vous.`, color: "#2F7A52" });
  if (t === "2027-08-18") return moment({ key: "last-" + t, emoji: "🌇", title: "Dernier soir en Asie", text: `${kmAll.toLocaleString("fr-FR")} km, 5 pays${food ? `, ${food} plats goûtés` : ""}. Un dernier verre face aux tours Petronas ?`, color: "#1C7489" });
  if (t === TRIP.end) return moment({ key: "back-" + t, emoji: "🏡", title: "Bon retour !", text: "Et bon mariage samedi 🥂", color: "#B5810F" });
  const c = countryOn(t), prev = countryOn(isoOf(new Date(D(t).getTime() - 86400000)));
  if (c !== prev && WELCOME[c]) stampOverlay({ title: "Bienvenue " + WELCOME[c][0], sub: WELCOME[c][1] + " · " + fmt(t), color: COUNTRIES[c].color, big: true, key: "border-" + t });
}

/* ---------- heure pour les décors ---------- */
function hourIn(tz) {
  const q = new URLSearchParams(location.search).get("hour"); if (q) return +q;
  const [h, m] = new Intl.DateTimeFormat("en-GB", { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date()).split(":").map(Number);
  return (h % 24) + m / 60;
}
setInterval(() => { if (S.tab === "today" && !document.body.classList.contains("locked")) render(); }, 10 * 60 * 1000);
let mapT0 = 0;
const VEH = { train: "🚄", vol: "✈️", bateau: "⛴️", bus: "🚌", moto: "🏍️" };

/* ---------- ouverture de l'appli : le trajet se dessine sur la carte ---------- */
function introMap() {
  try { if (calm() || sessionStorage.getItem("intro")) return; sessionStorage.setItem("intro", "1"); } catch { return; }
  const segs = [];
  for (let i = 1; i < ROUTE.length; i++) {
    const fly = ROUTE[i].startsWith("✈"), id = ROUTE[i].replace("✈", ""), a = PTS[ROUTE[i - 1].replace("✈", "")], b = PTS[id];
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], k = fly ? 0.18 : 0.08;
    segs.push(`<path d="M${a} Q${mx - dy * k},${my + dx * k} ${b}" pathLength="1" class="iseg ${fly ? "fly" : ""}" style="--c:${COUNTRIES[stageById[id]?.c || "fr"].color};--i:${i}"/>`);
  }
  const dots = MAP_STAGES.map((st, i) => `<circle cx="${PTS[st.id][0]}" cy="${PTS[st.id][1]}" r="6" class="idot" style="--c:${COUNTRIES[st.c].color};--i:${i}"/>`).join("");
  const el = document.createElement("div"); el.className = "intro";
  el.innerHTML = `<svg viewBox="0 0 ${MAP_W} ${MAP_H}" class="introsvg" aria-hidden="true"><rect width="${MAP_W}" height="${MAP_H}" class="sea"/><path d="${LAND}" class="land"/>
    ${Object.entries(VISITED).map(([c, d]) => `<path d="${d}" class="land v" style="--c:${COUNTRIES[c].color}"/>`).join("")}${segs.join("")}${dots}</svg><p class="introt">Asie, été 2027</p>`;
  el.onclick = () => el.classList.add("out");
  document.documentElement.appendChild(el);
  setTimeout(() => el.classList.add("out"), 1450); setTimeout(() => el.remove(), 1850);
}

/* ---------- carte du parcours ---------- */
const ROUTE = ["hongkong", "zhangjiajie", "furong", "fenghuang", "huangguoshu", "kunming", "gorges", "shangrila", "dali", "kunming",
  "✈hanoi", "croisiere", "ninhbinh", "puluong", "ninhbinh", "phongnha", "hoian", "quynhon", "hcmc", "✈siemreap", "✈kl1", "tioman", "kl2"];
const MAP_STAGES = STAGES.filter((s) => s.id !== "kl1");
const LABELS = { hongkong: ["Hong Kong", -6, 18, "end"], zhangjiajie: ["Zhangjiajie", 12, 4], kunming: ["Kunming", 12, 14], hanoi: ["Hanoi", -12, -8, "end"],
  hoian: ["Hội An", 12, 4], hcmc: ["Saigon", 12, 6], siemreap: ["Siem Reap", -12, 4, "end"], kl2: ["Kuala Lumpur", -12, 4, "end"], tioman: ["Tioman", 12, 4],
  shangrila: ["Yunnan", -12, -6, "end"] };
function wherePos(t) {
  if (t < TRIP.start || t > TRIP.end) return null;
  const st = stageOn(t) || stageById[dayRow(t)?.[1]];
  if (st) return { p: PTS[st.id], st };
  const prev = [...STAGES].reverse().find((s) => s.to <= t) || STAGES[0], next = STAGES.find((s) => s.from > t) || prev;
  const a = PTS[prev.id], b = PTS[next.id];
  return { p: [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], st: null };
}
function tripMap(t) {
  const pos = wherePos(t);
  const segs = [];
  for (let i = 1; i < ROUTE.length; i++) {
    const fly = ROUTE[i].startsWith("✈"), id = ROUTE[i].replace("✈", ""), from = ROUTE[i - 1].replace("✈", "");
    const a = PTS[from], b = PTS[id], st = stageById[id];
    const done = st && st.from <= t;
    const mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1];
    const bend = fly ? 0.18 : 0.08;
    segs.push(`<path d="M${a} Q${mx - dy * bend},${my + dx * bend} ${b}" pathLength="1" class="seg ${fly ? "fly" : ""} ${done ? "done" : ""}" style="--c:${COUNTRIES[st?.c || "fr"].color};--i:${i}"/>`);
  }
  // le véhicule du jour glisse sur le trajet
  const leg = LEGS.find((l) => l[3] === t && PTS[l[0]] && PTS[l[1]]);
  let veh = "";
  if (leg && !calm()) { const a = PTS[leg[0]], b = PTS[leg[1]], mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], k = leg[2] === "vol" ? 0.18 : 0.08;
    veh = `<g class="veh"><text font-size="15" text-anchor="middle" y="5">${VEH[leg[2]] || "🚄"}<animateMotion dur="6s" repeatCount="indefinite" path="M${a} Q${mx - dy * k},${my + dx * k} ${b}"/></text></g>`; }
  // le tracé se dessine à chaque ouverture de l'appli, juste après l'écran d'accueil (et continue si l'écran se rafraîchit)
  let drawCls = "", drawStyle = "";
  // (le tracé animé se fait maintenant à l'ouverture de l'appli)
  // avant et après le voyage : une petite valise parcourt tout l'itinéraire en boucle
  let tour = "";
  if (false && !calm() && (t < TRIP.start || t > TRIP.end)) {
    let d = "";
    for (let i = 1; i < ROUTE.length; i++) { const a = PTS[ROUTE[i - 1].replace("✈", "")], b = PTS[ROUTE[i].replace("✈", "")], fly = ROUTE[i].startsWith("✈"), mx = (a[0] + b[0]) / 2, my = (a[1] + b[1]) / 2, dx = b[0] - a[0], dy = b[1] - a[1], k = fly ? 0.18 : 0.08;
      d += (i === 1 ? `M${a}` : "") + ` Q${mx - dy * k},${my + dx * k} ${b}`; }
    tour = `<g class="tour"><circle r="10" fill="#F0775A" opacity=".3"><animateMotion dur="26s" begin="2.2s" repeatCount="indefinite" path="${d}"/></circle><circle r="4" fill="#F0775A" stroke="#fff" stroke-width="1.5"><animateMotion dur="26s" begin="2.2s" repeatCount="indefinite" path="${d}"/></circle><text font-size="13" text-anchor="middle" y="-6">🧳<animateMotion dur="26s" begin="2.2s" repeatCount="indefinite" path="${d}"/></text></g>`;
  }
  const dots = MAP_STAGES.map((st, i) => {
    const [x, y] = PTS[st.id], c = COUNTRIES[st.c].color, past = st.to <= t, cur = pos?.st && (pos.st.id === st.id || (pos.st.id === "kl1" && st.id === "kl2"));
    const L = LABELS[st.id];
    return `<g class="mdot ${past ? "past" : ""} ${cur ? "cur" : ""}" data-stage="${st.id}" data-x="${x}" data-y="${y}" style="--c:${c}" role="button" aria-label="${esc(st.name)}">
      <circle cx="${x}" cy="${y}" r="16" class="hit"/><circle cx="${x}" cy="${y}" r="8.5" class="pin"/>
      <text x="${x}" y="${y + 3.2}" class="num">${i + 1}</text>
      ${L ? `<text x="${x + L[1]}" y="${y + L[2]}" class="lbl" text-anchor="${L[3] || "start"}">${esc(L[0])}</text>` : ""}</g>`;
  }).join("");
  const me = pos ? `<g class="me mdot-like" data-x="${pos.p[0]}" data-y="${pos.p[1]}"><circle cx="${pos.p[0]}" cy="${pos.p[1]}" r="14" class="halo"/><circle cx="${pos.p[0]}" cy="${pos.p[1]}" r="5"/></g>` : "";
  const caption = pos ? (pos.st ? `Vous êtes à <b>${esc(pos.st.name)}</b>` : "En route vers la prochaine étape")
    : t < TRIP.start ? `${MAP_STAGES.length} étapes, ${daysBetween(TRIP.start, TRIP.end) + 1} jours` : "Le voyage est terminé";
  const vb = S.mapVB || [0, 0, MAP_W, MAP_H];
  return `<section class="card mapcard">
    <div class="mapwrap"><svg viewBox="${vb.join(" ")}" class="tripmap ${drawCls} ${vb[2] < MAP_W ? "zoomed" : ""}" style="${drawStyle}" aria-label="Carte du parcours">
      <rect width="${MAP_W}" height="${MAP_H}" class="sea"/>
      <path d="${LAND}" class="land"/>
      ${Object.entries(VISITED).map(([k, d]) => `<path d="${d}" class="land v" style="--c:${COUNTRIES[k].color}"/>`).join("")}
      ${segs.join("")}${dots}${me}${veh}${tour}
    </svg>
    <div class="mapbtns"><button data-mz="in" aria-label="Zoomer">+</button><button data-mz="out" aria-label="Dézoomer">−</button><button data-mz="reset" aria-label="Vue entière">⤢</button></div></div>
    <p class="mapcap">${caption}<span class="muted"> · pincez pour zoomer, touchez une étape</span></p>
    <div class="mapchips">${MAP_STAGES.map((st, i) => `<button class="chip" data-stage="${st.id}" style="--c:${COUNTRIES[st.c].color}"><i>${i + 1}</i>${esc(st.name.replace(" (nuit tampon)", ""))}</button>`).join("")}</div>
  </section>`;
}
function stageNum(id) { const i = MAP_STAGES.findIndex((x) => x.id === (id === "kl1" ? "kl2" : id)); return i + 1; }
// Zoom de la carte : pincer à deux doigts, glisser à un doigt une fois zoomé, boutons + / −
function bindMap(v) {
  const svg = v.querySelector(".tripmap"); if (!svg) return;
  const full = [0, 0, MAP_W, MAP_H];
  let vb = [...(S.mapVB || full)], moved = false, g = null;
  const clamp = (b) => { let [x, y, w] = b; w = Math.max(MAP_W / 6, Math.min(MAP_W, w)); const h = (w * MAP_H) / MAP_W;
    x = Math.max(0, Math.min(MAP_W - w, x)); y = Math.max(0, Math.min(MAP_H - h, y)); return [x, y, w, h]; };
  const marks = svg.querySelectorAll("[data-x]");
  const apply = (b) => { vb = clamp(b); S.mapVB = vb[2] >= MAP_W - 0.5 ? null : vb; svg.setAttribute("viewBox", vb.join(" ")); svg.classList.toggle("zoomed", !!S.mapVB);
    const k = Math.pow(vb[2] / MAP_W, 0.75); // les points grossissent un peu en zoomant, mais pas autant que la carte
    marks.forEach((m) => { const x = +m.dataset.x, y = +m.dataset.y; m.setAttribute("transform", k > 0.99 ? "" : `translate(${x} ${y}) scale(${k}) translate(${-x} ${-y})`); }); };
  apply(vb);
  const toSvg = (cx, cy, b = vb) => { const r = svg.getBoundingClientRect(); return [b[0] + ((cx - r.left) / r.width) * b[2], b[1] + ((cy - r.top) / r.height) * b[3]]; };
  const zoomAt = (k, px, py) => { const w = vb[2] / k, h = (w * MAP_H) / MAP_W; apply([px - ((px - vb[0]) / vb[2]) * w, py - ((py - vb[1]) / vb[3]) * h, w, h]); };
  const mid = (t) => [(t[0].clientX + t[1].clientX) / 2, (t[0].clientY + t[1].clientY) / 2];
  const dist = (t) => Math.hypot(t[0].clientX - t[1].clientX, t[0].clientY - t[1].clientY);
  svg.addEventListener("touchstart", (e) => {
    moved = false;
    if (e.touches.length === 2) { const m = mid(e.touches); g = { type: "pinch", d0: dist(e.touches), vb0: [...vb], p0: toSvg(m[0], m[1]) }; e.preventDefault(); }
    else if (e.touches.length === 1 && S.mapVB) g = { type: "pan", x0: e.touches[0].clientX, y0: e.touches[0].clientY, vb0: [...vb] };
    else g = null;
  }, { passive: false });
  svg.addEventListener("touchmove", (e) => {
    if (!g) return;
    const r = svg.getBoundingClientRect();
    if (g.type === "pinch" && e.touches.length === 2) {
      e.preventDefault(); moved = true;
      const w = g.vb0[2] * (g.d0 / dist(e.touches)), h = (w * MAP_H) / MAP_W, m = mid(e.touches);
      apply([g.p0[0] - ((m[0] - r.left) / r.width) * w, g.p0[1] - ((m[1] - r.top) / r.height) * h, w, h]);
    } else if (g.type === "pan" && e.touches.length === 1) {
      const dx = e.touches[0].clientX - g.x0, dy = e.touches[0].clientY - g.y0;
      if (Math.hypot(dx, dy) > 6) moved = true;
      if (moved) { e.preventDefault(); apply([g.vb0[0] - (dx / r.width) * g.vb0[2], g.vb0[1] - (dy / r.height) * g.vb0[3], g.vb0[2], g.vb0[3]]); }
    }
  }, { passive: false });
  svg.addEventListener("touchend", (e) => { if (e.touches.length === 0) g = null; });
  svg.addEventListener("gesturestart", (e) => e.preventDefault());
  svg.addEventListener("click", (e) => { if (moved) { e.stopPropagation(); e.preventDefault(); moved = false; } }, true);
  svg.addEventListener("dblclick", (e) => { const p = toSvg(e.clientX, e.clientY); zoomAt(2, p[0], p[1]); });
  v.querySelectorAll("[data-mz]").forEach((b) => (b.onclick = () => {
    const c = [vb[0] + vb[2] / 2, vb[1] + vb[3] / 2];
    if (b.dataset.mz === "reset") apply(full); else zoomAt(b.dataset.mz === "in" ? 1.8 : 1 / 1.8, c[0], c[1]);
  }));
}
function openStage(id, dir) {
  if (id === "kl1") id = "kl2";
  const st = stageById[id]; if (!st) return;
  const days = DAYS.filter(([iso, sid]) => (sid || (stageOn(iso) || {}).id) === id);
  const k = MAP_STAGES.findIndex((x) => x.id === id), prev = MAP_STAGES[k - 1]?.id, next = MAP_STAGES[k + 1]?.id;
  const sh = openSheet(`<div class="sheet-head"><div class="daynav">${prev ? `<button class="x" data-snav="${prev}" data-dir="prev" aria-label="Étape précédente">‹</button>` : ""}<h2><span class="stnum big" style="--c:${COUNTRIES[st.c].color}">${stageNum(st.id)}</span>${esc(st.name.replace(" (croisière)", ""))}</h2>${next ? `<button class="x" data-snav="${next}" data-dir="next" aria-label="Étape suivante">›</button>` : ""}</div><button class="x" data-close aria-label="Fermer">✕</button></div>
    <div class="dayscene">${scene(st.id, hourIn(TZ[st.c] || "Europe/Paris"), "ss")}</div>
    ${(() => { const inc = LEGS.find((l) => l[1] === id || (id === "kl2" && l[1] === "kl1")); if (!inc) return "";
      return `<div class="legstrip" style="--c:${COUNTRIES[st.c].color}"><b>${esc(legName(inc[0]))}</b><span class="legline"><span class="legveh">${VEH[inc[2]] || "🚄"}</span></span><b>${esc(legName(id))}</b><small>Pour y arriver · ${esc(fmt(inc[3]))} · ≈ ${legKm(inc).toLocaleString("fr-FR")} km${inc[4] ? " · de nuit" : ""}${inc[5] ? `<br>⏱ ${esc(inc[5])}` : ""}</small></div>`; })()}
    ${stageBlock(st, st.from)}
    <h2 class="sect">Les jours</h2>
    ${days.map(([iso, , trj, act, nuit]) => `<button class="row" style="--c:${COUNTRIES[st.c].color}" data-day="${iso}"><span class="date">${esc(fmt(iso))}</span><span class="txt"><strong>${esc(act || trj || "")}</strong><small>${esc(nuit)}</small></span></button>`).join("")}`);
  sh.querySelectorAll("[data-resa]").forEach((b) => (b.onclick = () => openResa(S.resas.find((r) => r.id === b.dataset.resa))));
  sh.querySelectorAll("[data-day]").forEach((b) => (b.onclick = () => openDay(b.dataset.day)));
  const go = (to, d) => { if (!to) return;
    const a = d === "next" ? id : to, b = d === "next" ? to : id, leg = LEGS.find((l) => l[0] === a && (l[1] === b || (b === "kl2" && l[1] === "kl1"))) || LEGS.find((l) => l[1] === b);
    pageSwap(sh, d, (cls) => openStage(to, cls), { icon: VEH[leg?.[2]] || "🚄", km: leg ? legKm(leg) : 0, color: COUNTRIES[stageById[to].c].color }); };
  sh.querySelectorAll("[data-snav]").forEach((b) => (b.onclick = () => go(b.dataset.snav, b.dataset.dir)));
  bindShow(sh);
  const body = sh.querySelector(".sheet-body"); if (dir && !calm()) body.classList.add("turn-" + dir);
  let sx = null, sy = 0;
  body.addEventListener("touchstart", (e) => { sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  body.addEventListener("touchend", (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) go(dx < 0 ? next : prev, dx < 0 ? "next" : "prev"); }, { passive: true });
}
const legName = (sid) => sid === "nice" ? "Nice" : (stageById[sid]?.name || "").replace(/ \(.*\)/, "").replace("Cascade de ", "").replace("Gorges du ", "").replace(" et Angkor", "");

function viewToday() {
  const t = todayIso();
  if (t < TRIP.start) {
    const left = daysBetween(t, TRIP.start);
    const todo = S.resas.filter((r) => r.status !== "reserve").sort(byBooking);
    const done = S.resas.length - todo.length;
    const checksDone = CHECKLIST.filter((_, i) => S.checks.some((c) => c.id === "c" + i && c.done)).length;
    return `
    <section class="hero deco">${scene("home", hourIn("Europe/Paris"), "h1")}<div class="hero-in"><p class="kicker">Départ le vendredi 25 juin 2027</p><p class="big" id="jcount">J−${left}</p>
      <div class="bars">
        <div><span>Réservations</span><b>${done}/${S.resas.length}</b><i style="--p:${S.resas.length ? done / S.resas.length : 0}"></i></div>
        <div><span>Préparatifs</span><b>${checksDone}/${CHECKLIST.length}</b><i style="--p:${checksDone / CHECKLIST.length}"></i></div>
      </div></div></section>
    ${deadlineCards(t)}
    ${tripMap(t)}
    <h2 class="sect">Prochaines réservations à faire</h2>
    ${todo.slice(0, 6).map(resaCard).join("") || `<p class="muted pad">Tout est réservé.</p>`}
    <button class="link pad" data-go="resas">Voir toutes les réservations</button>
    ${isDemo() ? `<p class="note">Mode démo : les données restent sur cet appareil. La synchronisation entre vos deux téléphones s'active une fois Firebase configuré.</p>` : ""}`;
  }
  if (t > TRIP.end) return `<section class="hero deco">${scene("home", hourIn("Europe/Paris"), "h3")}<div class="hero-in"><p class="big">Bon retour !</p><p class="muted">Le voyage est terminé. Tout reste consultable dans l'onglet Jours.</p></div></section>${tripMap(t)}`;
  const tomorrow = isoOf(new Date(D(t).getTime() + 86400000));
  const st = stageOn(t) || stageById[dayRow(t)?.[1]];
  const today = resasOn(t), tom = resasOn(tomorrow);
  const here = whereOn(t);
  return `<section class="hero deco scenehero">${scene(here?.id, hourIn(TZ[here?.c] || "Asia/Hong_Kong"), "sc")}</section>${homeAlerts(t)}${deadlineCards(t)}${dayBlock(t)}
    ${wxCard(t)}
    ${tripMap(t)}
    ${today.length ? `<h2 class="sect">Aujourd'hui</h2>${today.map(resaCard).join("")}` : ""}
    ${tom.length ? `<h2 class="sect">Demain</h2>${tom.map(resaCard).join("")}` : ""}
    ${stageBlock(st, t)}`;
}

function viewDays() {
  const t = todayIso();
  let last = null;
  return `<h2 class="sect">Jour par jour</h2>` + DAYS.map(([iso, sid, trj, act, nuit]) => {
    const st = stageById[sid] || stageOn(iso);
    const c = COUNTRIES[st?.c || "fr"];
    const head = st && st.id !== last ? `<p class="group" style="--c:${c.color}">${c.name === st.name ? "" : esc(c.name) + " · "}${esc(st.name)}</p>` : "";
    if (st) last = st.id;
    const rs = resasOn(iso);
    return `${head}<button class="row ${iso === t ? "now" : ""}" style="--c:${c.color}" data-day="${iso}">
      <span class="date">${esc(fmt(iso))}</span>
      <span class="txt"><strong>${esc(act || trj || "")}</strong><small>${esc(nuit)}</small></span>
      ${rs.length ? `<span class="dbadges">${rs.map((r) => { const ty = /ferry|croisi|bateau|speedboat/i.test(r.title || "") ? "bateau" : r.type, ok = r.status === "reserve";
        return `<span class="dbadge ${ok ? "ok" : "todo"}" title="${esc(r.title)} · ${ok ? "réservé" : "à réserver"}">${icon(ty)}</span>`; }).join("")}</span>` : ""}
    </button>`;
  }).join("");
}

function viewResas() {
  const list = S.resas.filter((r) => S.filter === "all" || (S.filter === "todo" ? r.status !== "reserve" : r.status === "reserve")).sort(S.filter === "todo" ? byBooking : byDate);
  let lastM = "";
  const counts = { todo: S.resas.filter((r) => r.status !== "reserve").length, done: S.resas.filter((r) => r.status === "reserve").length };
  return `<button class="btn wide paste" data-paste>📋 Coller une réservation préparée par Claude</button><div class="chips">
    ${[["todo", `À faire (${counts.todo})`], ["done", `Réservé (${counts.done})`], ["all", "Tout"]].map(([k, l]) => `<button class="chip ${S.filter === k ? "on" : ""}" data-filter="${k}">${l}</button>`).join("")}
  </div>` + (list.map((r) => {
    const m = S.filter === "todo" ? "À réserver : " + bookingPeriod(bookingFor(r)?.from || (r.date < TRIP.start ? r.date : "2027-06-27"))
      : r.date ? fmt(r.date, { month: "long", year: "numeric" }) : "Sans date";
    const h = m !== lastM ? `<h2 class="sect">${esc(m)}</h2>` : ""; lastM = m;
    return h + resaCard(r);
  }).join("") || `<p class="muted pad">Rien ici.</p>`);
}

// Import d'une réservation préparée (texte JSON copié depuis la conversation avec Claude)
function openPaste() {
  const sh = openSheet(`<div class="sheet-head"><h2>Coller une réservation</h2><button class="x" data-close aria-label="Fermer">✕</button></div>
    <p class="muted small">Copiez le bloc de texte que Claude vous a donné (il commence par une accolade) et collez-le ici.</p>
    <textarea id="pt" rows="6" placeholder='{"match": "…", "status": "reserve", …}'></textarea>
    <p class="err" id="pe"></p><div id="pv"></div>
    <div class="actions"><button class="btn" id="pr">Lire</button><button class="btn primary" id="ps" disabled>Enregistrer</button></div>`);
  let items = [];
  const LBL = { title: "Titre", type: "Type", status: "Statut", date: "Date", time: "Heure", ref: "N° de réservation", paid: "Montant payé (€)", paidBy: "Payé par", price: "Prix estimé", place: "Adresse", localAddr: "Adresse locale", notes: "Notes" };
  $("#pr", sh).onclick = () => {
    $("#pe", sh).textContent = ""; $("#ps", sh).disabled = true;
    try {
      let raw = $("#pt", sh).value.trim().replace(/^```\w*|```$/g, "").trim().replace(/[“”]/g, '"');
      const data = JSON.parse(raw); items = (Array.isArray(data) ? data : [data]).map((d) => {
        const target = d.match ? S.resas.find((r) => r.title === d.match) || S.resas.find((r) => r.title.toLowerCase().includes(String(d.match).toLowerCase())) : null;
        const { match, ...fields } = d; if (fields.paidBy && !["p1", "p2"].includes(fields.paidBy)) delete fields.paidBy;
        return { target, fields };
      });
      $("#pv", sh).innerHTML = items.map(({ target, fields }) => `<div class="card"><p class="kicker">${target ? "Mise à jour de" : "Nouvelle réservation"}</p><h3>${esc(target?.title || fields.title || "Sans titre")}</h3>
        ${Object.entries(fields).map(([k, v]) => `<div class="kv"><span>${esc(LBL[k] || k)}</span><b>${esc(k === "status" ? STATUS[v] || v : k === "type" ? TYPES[v] || v : v)}</b></div>`).join("")}</div>`).join("");
      $("#ps", sh).disabled = false;
    } catch { $("#pe", sh).textContent = "Je n'arrive pas à lire ce texte : vérifiez qu'il est copié en entier, de { à }."; }
  };
  $("#ps", sh).onclick = () => {
    items.forEach(({ target, fields }) => { const id = target?.id || "r" + Date.now().toString(36) + Math.random().toString(36).slice(2, 5);
      store().put("resas", id, { ...(target ? {} : { type: "hotel", status: "reserve", files: [] }), ...fields, by: S.user?.email || "" }); });
    closeSheet();
    if (items.some(({ target, fields }) => fields.status === "reserve" && target?.status !== "reserve")) stampOverlay({ title: "RÉSERVÉ", sub: items.length > 1 ? items.length + " réservations" : esc(items[0].target?.title || items[0].fields.title || ""), color: "#C9462B" });
  };
}

const stayBooked = (st) => { const h = hotelsFor(st); return h.length > 0 && h.every((r) => r.status === "reserve"); };
function stayBlock(st, noBadge) {
  const s = STAYS[st.id]; if (!s) return `<p>${esc(st.sleep)}</p>`;
  return `<div class="stay">${s[3] && !noBadge ? `<span class="stayfirst">À réserver en premier</span>` : ""}<p><b>${esc(s[0])}</b></p>${STAY_PRICE[st.id] ? `<p class="stayprice">≈ ${esc(STAY_PRICE[st.id])}${STAY_PRICE[st.id].includes("personne") ? "" : " la nuit pour 2"}</p>` : ""}<p class="muted small">${esc(s[1])}</p>${staySites(st.id).length ? `<div class="bksites">${staySites(st.id).map(([n, u]) => `<a class="chip" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join("")}</div>` : ""}</div>`;
}
function staysPrep() {
  const nights = (st) => daysBetween(st.from, st.to) + (st.extra || []).reduce((a, [f, t]) => a + daysBetween(f, t), 0);
  const list = STAGES.filter((st) => STAYS[st.id] && st.id !== "croisiere"), nb = list.filter(stayBooked).length;
  const rows = list.map((st) => { const ok = stayBooked(st);
    return `<details class="stayrow${ok ? " booked" : ""}"><summary><span class="stnum" style="--c:${COUNTRIES[st.c].color}">${stageNum(st.id)}</span><span><b>${esc(st.name.replace(" (nuit tampon)", ", 1re nuit"))}</b>${ok ? `<span class="staybooked">✓ Réservé</span>` : STAYS[st.id][3] ? `<span class="stayfirst">en premier</span>` : ""}<small>${esc(fmt(st.from))} · ${nights(st)} ${nights(st) > 1 ? "nuits" : "nuit"}${STAY_PRICE[st.id] ? " · ≈ " + esc(STAY_PRICE[st.id].replace(/ville .*porte ouest /, "")) : ""}</small></span></summary>${ok ? `<div class="stay">${hotelsFor(st).map((r) => `<p>✓ <b>${esc(r.title)}</b>${r.ref ? ` · n° ${esc(r.ref)}` : ""}</p>`).join("")}</div>` : stayBlock(st, true)}</details>`; }).join("");
  return `<h2 class="sect">Logements : où chercher · ${nb}/${list.length} réservés</h2>
    <p class="muted small">Prix : estimation pour une chambre double en juillet-août, milieu de gamme. Ça peut varier, comparez toujours.</p>
    <details class="card stayrow"><summary><span class="stnum" style="--c:#5B6964">?</span><span><b>Quels sites selon le pays</b></span></summary><div class="stay">${STAY_SITES.map(([p, t]) => `<p><b>${esc(p)}</b> · ${esc(t)}</p>`).join("")}</div></details>
    <div class="card list">${rows}</div>`;
}
function viewPrep() {
  const custom = S.checks.filter((c) => c.label).sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
  const item = (id, label, done) => `<label class="check"><input type="checkbox" data-check="${esc(id)}" ${done ? "checked" : ""}><span>${esc(label)}</span></label>`;
  const isDone = (id) => S.checks.some((c) => c.id === id && c.done);
  const group = (g, title) => `<h2 class="sect">${title}</h2><div class="card list">${CHECKLIST.map((c, i) => c[0] === g ? item("c" + i, c[1], isDone("c" + i)) : "").join("")}${custom.filter((c) => c.group === g).map((c) => item(c.id, c.label, c.done)).join("")}
    <form class="addcheck" data-group="${g}"><input placeholder="Ajouter…" aria-label="Ajouter un élément"><button class="btn sm">OK</button></form></div>`;
  return staysPrep() + group("avant", "Avant de partir") + group("sac", "Dans le sac");
}

/* ---------- interactions ---------- */
function bindView(v) {
  v.querySelectorAll("[data-resa]").forEach((b) => (b.onclick = () => openResa(S.resas.find((r) => r.id === b.dataset.resa))));
  v.querySelectorAll("[data-day]").forEach((b) => (b.onclick = () => openDay(b.dataset.day)));
  v.querySelectorAll("[data-wxday]").forEach((b) => (b.onclick = () => { const [sid, iso] = b.dataset.wxday.split("|"); openWxDay(sid, iso); }));
  v.querySelectorAll("[data-wxretry]").forEach((b) => (b.onclick = () => { b.textContent = "Chargement…"; ensureWeather(true); }));
  const phq = $("#phq", v); if (phq) phq.oninput = () => { const q = phq.value.trim().toLowerCase();
    v.querySelectorAll(".phr").forEach((d) => { let n = 0;
      d.querySelectorAll(".phrow").forEach((r) => { const ok = !q || r.dataset.q.includes(q); r.hidden = !ok; if (ok) n++; });
      d.querySelectorAll(".phsec").forEach((h) => (h.hidden = !!q));
      if (q) { d.open = n > 0; d.hidden = n === 0; } else d.hidden = false; }); };
  v.querySelectorAll("[data-paste]").forEach((b) => (b.onclick = openPaste));
  v.querySelectorAll("[data-journal]").forEach((b) => (b.onclick = () => openJournal(b.dataset.journal)));
  hydrateThumbs(v);
  v.querySelectorAll("[data-food]").forEach((c) => (c.onchange = () => {
    if (c.checked) { const b = c.parentElement.getBoundingClientRect(); confetti(b.left + b.width / 2, b.top + b.height / 2); }
    store().put("food", c.dataset.food, { done: c.checked, by: S.user?.email || "" }); }));
  flap($("#jcount", v)); countUp(v);
  v.querySelectorAll("[data-stage]").forEach((b) => (b.onclick = () => openStage(b.dataset.stage)));
  bindMap(v);
  const chips = v.querySelector(".mapchips");
  if (chips) { chips.scrollLeft = S.chipsX || 0; chips.addEventListener("scroll", () => (S.chipsX = chips.scrollLeft), { passive: true }); }
  bindShow(v); bindExtras(v);
  v.querySelectorAll("[data-filter]").forEach((b) => (b.onclick = () => { S.filter = b.dataset.filter; render(); }));
  v.querySelectorAll("[data-go]").forEach((b) => (b.onclick = () => { S.tab = b.dataset.go; render(); }));
  v.querySelectorAll("[data-check]").forEach((c) => (c.onchange = () => store().put("checks", c.dataset.check, { done: c.checked, by: S.user?.email || "" })));
  v.querySelectorAll(".addcheck").forEach((f) => (f.onsubmit = (e) => {
    e.preventDefault(); const val = f.querySelector("input").value.trim(); if (!val) return;
    store().put("checks", "u" + Date.now().toString(36), { label: val, group: f.dataset.group, done: false, createdAt: Date.now() });
  }));
}

// Passage animé d'une page à l'autre : l'ancienne part, la nouvelle arrive ;
// s'il y a un trajet, le véhicule suit la ligne du trajet d'un bord de l'écran à l'autre
function pageSwap(sh, d, show, v) {
  if (calm()) return show("");
  const old = sh.querySelector(".sheet-body"), r = old.getBoundingClientRect(), top0 = old.scrollTop;
  const ghost = old.cloneNode(true); ghost.className = "sheet-body ghost out-" + d;
  Object.assign(ghost.style, { position: "fixed", left: r.left + "px", top: r.top + "px", width: r.width + "px", height: r.height + "px", maxHeight: "none", margin: "0", zIndex: 25 });
  document.body.appendChild(ghost); ghost.scrollTop = top0;
  show("in-" + d);
  const nb = sh.querySelector(".sheet-body");
  let veh = null;
  if (false && v) {
    const line = nb.querySelector(".legline") || ghost.querySelector(".legline");
    const lr = line ? line.getBoundingClientRect() : null;
    const y = lr && lr.top > 0 && lr.top < innerHeight ? lr.top + lr.height / 2 : Math.max(r.top + 160, 180);
    ghost.classList.add("swapping"); nb.classList.add("swapping");
    veh = document.createElement("div"); veh.className = "travveh " + d; veh.style.top = (y - 22) + "px"; veh.style.setProperty("--c", v.color);
    veh.innerHTML = `<span class="trail"></span><span class="v">${v.icon}</span>${v.km ? `<span class="vkm">≈ ${v.km.toLocaleString("fr-FR")} km</span>` : ""}`;
    document.body.appendChild(veh);
  }
  setTimeout(() => { ghost.remove(); veh?.remove(); nb.classList.remove("swapping"); }, 1450);
}

let backDay = null; // fiche ouverte depuis un jour : la fermer ramène au jour
function openSheet(html) {
  const sh = $("#sheet"); delete sh.dataset.day; sh.innerHTML = `<div class="sheet-bg" data-close></div><div class="sheet-body">${html}</div>`; sh.hidden = false;
  document.body.classList.add("locked");
  sh.querySelectorAll("[data-close]").forEach((b) => (b.onclick = closeSheet));
  return sh;
}
function closeSheet() { const sh = $("#sheet");
  if (!sh.dataset.day && backDay && !sh.hidden) return openDay(backDay);
  backDay = null; sh.hidden = true; sh.innerHTML = ""; document.body.classList.remove("locked"); }

function openDay(iso, dir) {
  const st = stageById[dayRow(iso)?.[1]] || stageOn(iso);
  const k = DAYS.findIndex((d) => d[0] === iso), prev = DAYS[k - 1]?.[0], next = DAYS[k + 1]?.[0];
  const here = whereOn(iso) || st;
  const leg = LEGS.find((l) => l[3] === iso);
  const nm = (id) => id === "nice" ? "Nice" : (stageById[id]?.name || "").replace(/ \(.*\)/, "").replace("Cascade de ", "").replace("Gorges du ", "").replace(" et Angkor", "");
  const n = DAYS.findIndex((d) => d[0] === iso) + 1;
  const top = `<div class="dayscene">${scene(here?.id || "home", hourIn(TZ[here?.c] || "Europe/Paris"), "ds")}<div class="dayprog"><i style="--p:${n / DAYS.length}"></i></div></div>
    ${leg ? `<div class="legstrip" style="--c:${COUNTRIES[(stageById[leg[1]] || here || {}).c || "fr"].color}"><b>${esc(nm(leg[0]))}</b><span class="legline"><span class="legveh">${VEH[leg[2]] || "🚄"}</span></span><b>${esc(nm(leg[1]))}</b><small>≈ ${legKm(leg).toLocaleString("fr-FR")} km${leg[4] ? " · de nuit" : ""}${leg[5] ? `<br>⏱ ${esc(leg[5])}` : ""}</small></div>` : ""}`;
  const sh = openSheet(`<div class="sheet-head"><div class="daynav">${prev ? `<button class="x" data-dnav="${prev}" aria-label="Jour précédent">‹</button>` : ""}<h2>${esc(fmtLong(iso))}</h2>${next ? `<button class="x" data-dnav="${next}" aria-label="Jour suivant">›</button>` : ""}</div><button class="x" data-close aria-label="Fermer">✕</button></div>
    ${top}
    ${PLAN[iso] ? `<button class="btn wide travelbtn${travelMode() ? " on" : ""}" data-travel>${travelMode() ? "📋 Revenir à la préparation" : "🧭 Passer en mode voyage"}</button>` : ""}
    ${travelMode() && PLAN[iso] ? dayTimeline(iso, here) + `<details class="moreinfo"><summary>Toutes les infos du jour : guide, logement, réservations</summary>` : ""}
    ${dayBlock(iso)}
    ${(() => { const g = travelMode() && PLAN[iso] ? [] : guideOnDay(iso); return g.length ? `<h2 class="sect">Au programme</h2><div class="card guide">${g.map(([sid, it]) => guideItem(stageById[sid], it, false)).join("")}</div>` : ""; })()}
    ${resasOn(iso).map(resaCard).join("")}
    ${stageBlock(st, iso, { noGuide: guideOnDay(iso).length > 0 })}
    ${st && guideOnDay(iso).length ? `<button class="btn wide" data-stage="${st.id}">Tout le programme de l'étape ›</button>` : ""}
    ${travelMode() && PLAN[iso] ? "</details>" : ""}`);
  sh.dataset.day = iso; backDay = iso;
  sh.querySelectorAll(".tl.hasg").forEach((r) => (r.onclick = (e) => { if (e.target.closest("button,a,summary")) return; const d = r.querySelector("details.gitem"); if (d) d.open = !d.open; }));
  if (travelMode() && PLAN[iso]) initDayMap(sh, iso, (ref) => { const r = S.resas.find((x) => (x.title || "").toLowerCase().includes(ref.toLowerCase()));
    return r && { title: r.title, q: r.localAddr || r.place || "" }; }, (q) => openGo(q, q, here?.id, "w"));
  sh.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => viewFile(b.dataset.f)));
  const tb = sh.querySelector("[data-travel]"); if (tb) tb.onclick = () => { try { localStorage.setItem("voyage-travel", travelMode() ? "0" : "1"); } catch {} openDay(iso); };
  sh.querySelectorAll("[data-stage]").forEach((b) => (b.onclick = () => openStage(b.dataset.stage)));
  const goDay = (to, d) => { if (!to) return;
    const lg = LEGS.find((l) => l[3] === (d === "next" ? to : iso)), cst = whereOn(to) || st;
    pageSwap(sh, d, (cls) => openDay(to, cls), lg ? { icon: VEH[lg[2]] || "🚄", km: legKm(lg), color: COUNTRIES[cst?.c || "fr"].color } : null); };
  sh.querySelectorAll("[data-dnav]").forEach((b) => (b.onclick = () => goDay(b.dataset.dnav, b.dataset.dnav > iso ? "next" : "prev")));
  const body = sh.querySelector(".sheet-body"); if (dir && !calm()) body.classList.add("turn-" + dir);
  let sx = null, sy = 0;
  body.addEventListener("touchstart", (e) => { if (e.target.closest(".daymapwrap")) { sx = null; return; } sx = e.touches[0].clientX; sy = e.touches[0].clientY; }, { passive: true });
  body.addEventListener("touchend", (e) => { if (sx == null) return; const dx = e.changedTouches[0].clientX - sx, dy = e.changedTouches[0].clientY - sy; sx = null;
    if (Math.abs(dx) > 70 && Math.abs(dx) > Math.abs(dy) * 1.5) goDay(dx < 0 ? next : prev, dx < 0 ? "next" : "prev"); }, { passive: true });
  sh.querySelectorAll("[data-journal]").forEach((b) => (b.onclick = () => openJournal(b.dataset.journal)));
  hydrateThumbs(sh);
  sh.querySelectorAll("[data-resa]").forEach((b) => (b.onclick = () => openResa(S.resas.find((r) => r.id === b.dataset.resa))));
  bindShow(sh);
}

function openResa(r) {
  const isNew = !r;
  r = r || { id: "r" + Date.now().toString(36), type: "hotel", status: "reserve", date: todayIso() < TRIP.start ? TRIP.start : todayIso(), files: [] };
  let files = [...(r.files || [])];
  const sh = openSheet(`
    <div class="sheet-head"><h2>${isNew ? "Nouvelle réservation" : "Réservation"}</h2><button class="x" data-close aria-label="Fermer">✕</button></div>
    ${(() => { const bk = bookingFor(r); return bk && r.status !== "reserve" ? `<div class="bkbox"><p class="kicker">Quand réserver</p><p><b>${esc(bk.when)}</b></p>${bk.tip ? `<p class="muted small">${esc(bk.tip)}</p>` : ""}${bk.sites.length ? `<div class="bksites">${bk.sites.map(([n, u]) => `<a class="chip" href="${esc(u)}" target="_blank" rel="noopener">${esc(n)} ↗</a>`).join("")}</div>` : ""}</div>` : ""; })()}
    <form id="rf" class="form">
      <div class="files"><div id="fl"></div>
        <label class="btn addfile">+ Ajouter un billet (photo, capture, PDF)<input type="file" id="fi" accept="image/*,application/pdf" multiple hidden></label>
        <p class="muted small" id="fs"></p><div id="pdfmsg"></div></div>
      <label>Titre<input name="title" value="${esc(r.title || "")}" required placeholder="Ex. Hôtel Fenghuang"></label>
      <div class="two">
        <label>Type<select name="type">${Object.entries(TYPES).map(([k, l]) => `<option value="${k}" ${r.type === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
        <label>Statut<select name="status">${Object.entries(STATUS).map(([k, l]) => `<option value="${k}" ${r.status === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
      </div>
      <div class="two">
        <label>Date<input type="date" name="date" value="${esc(r.date || "")}"></label>
        <label>Heure<input type="time" name="time" value="${esc(r.time || "")}"></label>
      </div>
      <div class="two">
        <label>N° de réservation<input name="ref" value="${esc(r.ref || "")}" autocapitalize="characters"></label>
        <label>Prix estimé<input name="price" value="${esc(r.price || "")}"></label>
      </div>
      <div class="two">
        <label>Annulable jusqu'au<input type="date" name="cancelBy" value="${esc(r.cancelBy || "")}"></label>
        <label>Paiement le<input type="date" name="payOn" value="${esc(r.payOn || "")}" ${r.payOnSite ? "disabled" : ""}></label>
      </div>
      <label class="onsite"><input type="checkbox" name="payOnSite" ${r.payOnSite ? "checked" : ""}><span>💵 Paiement sur place <small>(à l'arrivée, rappel la veille et le jour même)</small></span></label>
      <div class="two">
        <label>Montant pour 2 (€)<input name="paid" inputmode="decimal" value="${esc(r.paid ?? "")}" placeholder="Montant total"></label>
        <label>Payé ou à payer par<select name="paidBy"><option value="" ${!(r.paidBy ?? (r.paid ? me() : "")) ? "selected" : ""}>Pas encore choisi</option>${Object.entries(people()).map(([k, n]) => `<option value="${k}" ${(r.paidBy ?? (r.paid ? me() : "")) === k ? "selected" : ""}>${esc(n)}</option>`).join("")}</select></label>
      </div>
      <label>Adresse ou lieu<input name="place" value="${esc(r.place || "")}"></label>
      <label>Adresse en langue locale (à montrer au chauffeur)<textarea name="localAddr" rows="2" placeholder="Copiez ici l'adresse en chinois ou en vietnamien de la confirmation">${esc(r.localAddr || "")}</textarea></label>
      ${r.localAddr || r.place ? `<div class="btnrow">${r.localAddr ? `<button type="button" class="btn sm" id="showaddr">Afficher en grand</button>` : ""}<button type="button" class="btn sm" id="goaddr">📍 Y aller</button></div>` : ""}
      <label>Notes<textarea name="notes" rows="3">${esc(r.notes || "")}</textarea></label>
      <div class="actions">
        ${isNew ? "" : `<button type="button" class="btn danger" id="del">Supprimer</button>`}
        <button class="btn primary" type="submit">Enregistrer</button>
      </div>
    </form>`);
  const fl = $("#fl", sh), fs = $("#fs", sh);
  const drawFiles = () => {
    fl.innerHTML = files.map((id) => { const m = S.files.find((f) => f.id === id);
      return `<div class="file ticket"><button type="button" class="fopen" data-f="${esc(id)}"><span class="ticon">${m?.type?.startsWith("image/") ? "🖼️" : "🎫"}</span><span class="tname"><b>Ouvrir le billet</b><small>${esc(m?.name || "en cours de synchronisation")}</small></span><span class="tgo">›</span></button>
        <button type="button" class="fdel" data-fd="${esc(id)}" aria-label="Retirer le fichier">✕</button></div>`; }).join("");
    fl.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => viewFile(b.dataset.f)));
    fl.querySelectorAll("[data-fd]").forEach((b) => (b.onclick = () => confirmIn(b, async () => {
      const id = b.dataset.fd; files = files.filter((x) => x !== id); drawFiles();
      await store().put("resas", r.id, { files }); store().deleteFile(id, S.files.find((f) => f.id === id)).catch(() => {});
    })));
  };
  drawFiles();
  $("#fi", sh).onchange = async (e) => {
    const list = [...e.target.files]; e.target.value = "";
    for (const f of list) {
      fs.textContent = `Ajout de ${f.name}…`;
      try {
        const prepared = await prepareFile(f);
        const id = await store().saveFile(prepared);
        files.push(id); drawFiles();
        if (f.type === "application/pdf") await fillFromPdf(f);
        $("#rf", sh).elements.status.value = "reserve"; // un billet ajouté = c'est réservé, enregistré tout de suite
        if (!isNew || $("#rf", sh).elements.title.value) await store().put("resas", r.id, { ...(isNew ? collect() : {}), files, status: "reserve" });
      } catch (err) { fs.textContent = "Impossible d'ajouter ce fichier : " + err.message; continue; }
    }
    if (!fs.textContent.startsWith("Impossible")) fs.textContent = navigator.onLine ? "" : "Hors ligne : le fichier sera envoyé à l'autre téléphone au retour du réseau.";
  };
  async function fillFromPdf(file) {
    const box = $("#pdfmsg", sh);
    try {
      box.innerHTML = `<p class="muted small">Lecture du PDF…</p>`;
      const got = parseConfirmation(await pdfText(file), { start: "2027-06-20", end: "2027-08-25", rates: rates() });
      const f = $("#rf", sh).elements, done = [];
      const set = (name, val, label, always) => { if (val == null || val === "") return; if (!always && f[name].value && f[name].value !== String(val)) return; f[name].value = val; f[name].classList.add("filled"); done.push(label); };
      set("ref", got.ref, "n° " + got.ref);
      set("date", got.date, "date " + (got.date ? fmt(got.date) : ""), true);
      set("time", got.time, "heure " + got.time);
      // pas encore payé (sur place ou prélevé plus tard) : le montant va dans « Prix », pas dans « Montant payé »
      const later = got.payOnSite || (got.payOn && got.payOn > todayIso());
      const amt = got.paid ? money(got.paid) + (got.paidCur !== "EUR" ? ` (${money(got.paidRaw, got.paidCur)})` : "") : "";
      if (got.paid && later) set("price", amt, "prix " + amt, true);
      else if (got.paid) set("paid", got.paid, "payé " + amt);
      set("place", got.place, "adresse");
      set("cancelBy", got.cancelBy, "annulation gratuite jusqu'au " + (got.cancelBy ? fmt(got.cancelBy) : ""));
      if (got.payOnSite && !f.payOnSite.checked) { f.payOnSite.checked = true; f.payOn.value = ""; f.payOn.disabled = true; done.push("paiement sur place"); }
      else set("payOn", got.payOn, "paiement le " + (got.payOn ? fmt(got.payOn) : ""));
      set("localAddr", got.localAddr, "adresse locale");
      done.push("statut Réservé");
      const miss = [!got.paid && "prix", !got.cancelBy && "date d'annulation", !got.payOn && !got.payOnSite && "date de paiement"].filter(Boolean);
      box.innerHTML = done.length ? `<p class="okmsg">Rempli depuis le PDF : ${esc(done.join(" · "))}. Le statut Réservé est déjà enregistré ; vérifiez le reste puis touchez Enregistrer.</p>${miss.length ? `<p class="muted small">Pas trouvé : ${esc(miss.join(", "))}. À remplir à la main si besoin.</p>` : ""}`
        : `<p class="muted small">Je n'ai rien trouvé à remplir dans ce PDF. Envoyez-le à Claude dans la conversation si besoin.</p>`;
    } catch (err) { box.innerHTML = `<p class="muted small">Lecture du PDF impossible (${esc(err.message)}).</p>`; }
  }
  const collect = () => { const f = $("#rf", sh).elements; return { type: f.type.value, title: f.title.value.trim(), status: f.status.value, date: f.date.value, time: f.time.value, ref: f.ref.value.trim(), price: f.price.value.trim(), paid: parseFloat(String(f.paid.value).replace(",", ".").replace(/[^\d.]/g, "")) || null, paidBy: f.paidBy.value, place: f.place.value.trim(), localAddr: f.localAddr.value.trim(), notes: f.notes.value.trim(), cancelBy: f.cancelBy.value, payOnSite: f.payOnSite.checked, payOn: f.payOnSite.checked ? "" : f.payOn.value }; };
  $("#rf", sh).elements.payOnSite.onchange = (e) => { const f = $("#rf", sh).elements, p = f.payOn; p.disabled = e.target.checked; if (e.target.checked) { p.value = ""; } };
  const ga = $("#goaddr", sh); if (ga) ga.onclick = () => openGo(r.localAddr || r.place, r.title, (stageOn(r.date) || {}).id);
  const sa = $("#showaddr", sh); if (sa) sa.onclick = () => showBig($("#rf", sh).elements.localAddr.value, $("#rf", sh).elements.title.value);
  $("#rf", sh).onsubmit = async (e) => { e.preventDefault(); const c = collect(); store().put("resas", r.id, { ...c, files, by: S.user?.email || "" }); closeSheet();
    if (c.status === "reserve" && r.status !== "reserve") stampOverlay({ title: "RÉSERVÉ", sub: esc(c.title), color: "#C9462B" }); };
  const del = $("#del", sh);
  if (del) del.onclick = () => confirmIn(del, () => {
    store().remove("resas", r.id); files.forEach((id) => store().deleteFile(id, S.files.find((f) => f.id === id)).catch(() => {})); closeSheet();
  });
}

// Images : réduites et compressées pour rester légères ; PDF : tels quels (4 Mo max)
async function prepareFile(f, max = 2000, q = 0.85) {
  if (f.type === "application/pdf") { if (f.size > 4e6) throw new Error("PDF trop lourd (4 Mo max) : faites plutôt une capture d'écran du billet."); return f; }
  if (!f.type.startsWith("image/")) throw new Error("Format non pris en charge");
  const img = await createImageBitmap(f).catch(() => null);
  if (!img) return f;
  const k = Math.min(1, max / Math.max(img.width, img.height));
  const cv = Object.assign(document.createElement("canvas"), { width: Math.round(img.width * k), height: Math.round(img.height * k) });
  cv.getContext("2d").drawImage(img, 0, 0, cv.width, cv.height);
  const blob = await new Promise((res) => cv.toBlob(res, "image/jpeg", q));
  return new File([blob], f.name.replace(/\.\w+$/, "") + ".jpg", { type: "image/jpeg" });
}

async function viewFile(id) {
  const meta = S.files.find((f) => f.id === id);
  const ov = document.createElement("div"); ov.className = "viewer";
  ov.innerHTML = `<div class="vbar"><button class="btn sm" data-x>Fermer</button><button class="btn sm" data-zoom>🔍 Zoom</button><button class="btn sm" data-share>Partager</button></div><div class="vbody"><p class="muted">Ouverture…</p></div>`;
  ov.querySelector("[data-zoom]").onclick = (e) => { const z = ov.classList.toggle("zoomed"); e.target.textContent = z ? "🔍 Ajuster" : "🔍 Zoom"; };
  document.body.appendChild(ov);
  ov.querySelector("[data-x]").onclick = () => { ov.remove(); if (url) URL.revokeObjectURL(url); };
  let url = null, blob = null;
  try {
    blob = await store().loadFile(id, meta);
    url = URL.createObjectURL(blob);
    const body = ov.querySelector(".vbody");
    if (blob.type.startsWith("image/")) body.innerHTML = `<img src="${url}" alt="Billet">`;
    else {
      try { const pages = await pdfPages(blob, Math.min(body.clientWidth, 900)); body.innerHTML = ""; pages.forEach((c) => body.appendChild(c)); }
      catch { body.innerHTML = `<iframe src="${url}" title="Billet"></iframe>`; } // hors ligne sans lecteur : lecteur du téléphone
    }
  } catch {
    ov.querySelector(".vbody").innerHTML = `<p class="muted">Ce fichier n'est pas encore sur ce téléphone. Ouvrez l'app une fois avec du réseau pour le récupérer.</p>`;
  }
  ov.querySelector("[data-share]").onclick = async () => {
    if (!blob) return;
    const file = new File([blob], meta?.name || "billet", { type: blob.type });
    if (navigator.canShare?.({ files: [file] })) navigator.share({ files: [file] }).catch(() => {});
    else window.open(url, "_blank");
  };
}

/* ---------- À montrer au chauffeur ---------- */
function showList(st) {
  const items = [...(LOCAL_PLACES[st.id] || []).map(([fr, loc]) => ({ fr, loc })),
    ...hotelsFor(st).filter((r) => r.localAddr).map((r) => ({ fr: r.title, loc: r.localAddr }))];
  if (!items.length) return "";
  const lang = LANG_OF_COUNTRY[st.c] || "";
  return `<h3>À montrer au chauffeur</h3><div class="showlist">${items.map((i) =>
    `<div class="showrow"><button class="showitem" data-show-loc="${esc(i.loc)}" data-show-fr="${esc(i.fr)}" data-show-lang="${lang}"><span class="loc">${esc(i.loc)}</span><small>${esc(i.fr)}</small></button>${lang ? playBtn(i.loc, lang) : ""}${goBtn(i.loc, i.fr, st.id)}</div>`).join("")}</div>
    <p class="muted small">Touchez pour afficher en grand, 📍 pour l'itinéraire. L'adresse de l'hôtel s'ajoute dans sa réservation.</p>`;
}
function bindShow(el) {
  el.querySelectorAll("[data-show-loc]").forEach((b) => (b.onclick = () => showBig(b.dataset.showLoc, b.dataset.showFr, b.dataset.showLang)));
  el.querySelectorAll("[data-go-q]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); openGo(b.dataset.goQ, b.dataset.goL, b.dataset.goS, b.dataset.goM); }));
  el.querySelectorAll("[data-say]").forEach((b) => (b.onclick = (e) => { e.stopPropagation(); speak(b.dataset.say, b.dataset.lang, b); }));
}
function showBig(loc, fr, lang) {
  if (!loc) return;
  const ov = document.createElement("div"); ov.className = "bigshow";
  ov.innerHTML = `<p class="bigloc">${esc(loc)}</p><p class="bigfr">${esc(fr || "")}</p><div class="bigbtns">${lang ? `<button class="btn" data-bsay>Écouter</button>` : ""}<button class="btn" data-bx>Fermer</button></div>`;
  ov.onclick = (e) => { if (e.target.closest("[data-bsay]")) speak(loc, lang, e.target.closest("[data-bsay]")); else { speechSynthesis?.cancel(); ov.remove(); } };
  document.body.appendChild(ov);
}

/* ---------- Devises ---------- */
let ratesBusy = false;
const rates = () => { const r = S.settings.rates?.rates || {}; return Object.fromEntries(Object.entries(CURRENCIES).map(([k, c]) => [k, r[k] || c.rate])); };
const toEur = (amount, cur) => amount / (rates()[cur] || 1);
const money = (v, cur = "EUR") => { const c = CURRENCIES[cur] || CURRENCIES.EUR; return Number(v || 0).toLocaleString("fr-FR", { minimumFractionDigits: 0, maximumFractionDigits: c.dec }) + " " + c.sym; };
async function refreshRates() {
  const at = S.settings.rates?.at || 0;
  if (ratesBusy || !navigator.onLine || Date.now() - at < 12 * 3600e3) return;
  ratesBusy = true;
  try {
    const res = await fetch("https://open.er-api.com/v6/latest/EUR"); const j = await res.json();
    if (j?.rates) await store().put("settings", "rates", { rates: Object.fromEntries(Object.keys(CURRENCIES).map((k) => [k, j.rates[k]]).filter(([, v]) => v)), at: Date.now() });
  } catch {} finally { ratesBusy = false; }
}
const ratesNote = () => S.settings.rates?.at ? `Taux du ${new Date(S.settings.rates.at).toLocaleDateString("fr-FR")}, mis à jour automatiquement avec du réseau.` : "Taux approximatifs, mis à jour dès que l'app a du réseau.";

/* ---------- Personnes ---------- */
const people = () => ({ p1: S.settings.people?.p1 || "Personne 1", p2: S.settings.people?.p2 || "Personne 2" });
const me = () => { try { return localStorage.getItem("voyage-me") || "p1"; } catch { return "p1"; } };
const setMe = (v) => { try { localStorage.setItem("voyage-me", v); } catch {} };
const travelMode = () => { try { return localStorage.getItem("voyage-travel") === "1"; } catch { return false; } };

// Mode voyage : le jour en déroulé horaire, billets à un geste
function dayTimeline(iso, here) {
  const lines = PLAN[iso]; if (!lines) return "";
  const find = (ref) => ref && S.resas.find((r) => (r.title || "").toLowerCase().includes(ref.toLowerCase()));
  const hm = (t) => { const [h, m] = t.split(":").map(Number); return h + m / 60; };
  const now = iso === todayIso() ? hourIn(TZ[here?.c] || "Europe/Paris") : null;
  const rows = lines.map(([t, ic, what, sub, x = {}]) => { const r = find(x.r); return { t: r?.date === iso && r.time ? r.time : t, ic, what, sub, x, r }; });
  const nextI = now == null ? -1 : rows.findIndex((l) => hm(l.t) >= now);
  const { prog, rest } = progMatch(iso, rows);
  const tix = [...new Set([...resasOn(iso), ...rows.map((l) => l.r).filter(Boolean)])].filter((r) => r.files?.length);
  const fmtLeft = (h) => (h >= 1 ? `${Math.floor(h)} h ${String(Math.round((h % 1) * 60)).padStart(2, "0")}` : `${Math.round(h * 60)} min`);
  return `${now != null && nextI >= 0 ? `<div class="tlnext"><small>Prochain</small><b>${esc(rows[nextI].t)} · ${esc(rows[nextI].what)}</b><small>dans ${fmtLeft(hm(rows[nextI].t) - now)}</small></div>` : ""}
    <p class="tlnight">🛏 Nuit : ${esc(dayRow(iso)?.[4] || "")}</p>
    ${tix.length ? `<div class="tltix"><small>Billets du jour</small>${tix.map((r) => `<button class="chip" data-f="${esc(r.files[0])}">🎫 ${esc(r.title)}</button>`).join("")}</div>` : ""}
    ${dayMapHtml(iso)}
    <div class="card timeline">${rows.map((l, i) => `<div class="tl ${nextI >= 0 && i < nextI ? "past" : ""} ${i === nextI ? "next" : ""} ${prog[i].length ? "hasg" : ""}">
      <span class="tlt">${esc(l.t)}</span><span class="tli">${l.ic}</span>
      <span class="tlw"><b>${esc(l.what)}</b>${l.sub ? `<small>${esc(l.sub)}</small>` : ""}
        <span class="tlb">${l.r ? (l.r.files?.length ? `<button class="chip on" data-f="${esc(l.r.files[0])}">🎫 Billet</button>` : `<button class="chip ${l.r.status === "reserve" ? "" : "todo"}" data-resa="${esc(l.r.id)}">${l.r.status === "reserve" ? "✓ Réservé" : "À réserver"}</button>`) : ""}${(() => { const q = l.x.go?.[0] || l.x.loc?.[0] || (l.r?.type === "hotel" && !/^Check-out|^Late/.test(l.what) ? l.r.localAddr || l.r.place : ""); if (!q) return "";
          const m = { t: "r", b: "r", h: "w" }[l.x.go?.[1]] || l.x.go?.[1] || (/[🚇🚆🚄🚌]/u.test(l.ic) ? "r" : "d");
          return `<button class="chip go" data-go-q="${esc(q)}" data-go-l="${esc(l.what)}" data-go-s="${esc(here?.id || "")}" data-go-m="${m}">🧭 Y aller</button>`; })()}${l.x.loc ? `<button class="chip" data-show-loc="${esc(l.x.loc[0])}" data-show-fr="${esc(l.x.loc[1])}" data-show-lang="${esc(l.x.loc[2])}">Montrer au chauffeur</button>` : ""}</span>${prog[i].map(([sid, it]) => guideItem(stageById[sid], it, false)).join("")}</span></div>`).join("")}</div>
    ${rest.length ? `<h2 class="sect">Aussi au programme</h2><div class="card guide">${rest.map(([sid, it]) => guideItem(stageById[sid], it, false)).join("")}</div>` : ""}`;
}
// rattache chaque fiche du programme du jour à l'étape du déroulé qui en parle le plus
const WSTOP = new Set(["puis", "dans", "avec", "sous", "retour", "option", "matin", "soir", "petit", "vers", "les", "des", "une", "sur", "aux", "par", "est", "pour", "jour", "depuis"]);
const words = (t) => new Set(String(t || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").split(/[^a-z0-9]+/).filter((w) => w.length >= 3 && !WSTOP.has(w)));
function progMatch(iso, rows) {
  const prog = rows.map(() => []), rest = [];
  guideOnDay(iso).forEach((g) => {
    const [, [, name, loc]] = g, gw = words(name), locs = String(loc || "").split(" · ");
    let best = -1, bs = 0;
    rows.forEach((l, i) => { const q = l.x.go?.[0] || "";
      const sc = [...words(l.what + " " + l.sub)].filter((w) => gw.has(w)).length + (q && locs.some((x) => x && q.includes(x)) ? 1 : 0) + (l.what.includes(name) ? 3 : 0);
      if (sc > bs) { bs = sc; best = i; } });
    (best >= 0 ? prog[best] : rest).push(g);
  });
  return { prog, rest };
}
const countryOn = (iso) => (stageOn(iso) || stageById[dayRow(iso)?.[1]])?.c || "fr";
// étape où l'on se trouve, même un jour de trajet (train de nuit…) : la dernière commencée
const whereOn = (iso) => stageOn(iso) || stageById[dayRow(iso)?.[1]] || (iso >= TRIP.start && iso <= TRIP.end ? [...STAGES].reverse().find((s) => s.from <= iso) : null);

/* ---------- Dépenses ---------- */
// Réservations payées → comptées dans le budget (un hôtel est réparti sur ses nuits)
const RESA_CAT = { hotel: "logement", vol: "vol", train: "transport", bus: "transport", moto: "transport", activite: "activite", admin: "autre" };
// le payeur peut être choisi d'avance (carte enregistrée) : la date de prélèvement ou le « sur place » décident
const isPaid = (r) => Number(r.paid) > 0 && r.paidBy !== "" && !(r.payOnSite && (r.date || "9") >= todayIso()) && !(r.payOn && r.payOn > todayIso());
const dueAmt = (r) => (Number(r.paid) > 0 ? +r.paid : priceEur(r.price));
function resaSpend() {
  const out = [];
  S.resas.filter((r) => isPaid(r) && r.date).forEach((r) => {
    const n = r.type === "hotel" ? Number((r.title || "").match(/\((\d+) nuits?\)/)?.[1] || 1) : 1;
    for (let i = 0; i < n; i++) {
      const iso = isoOf(new Date(D(r.date).getTime() + i * 86400000));
      out.push({ date: iso, eur: r.paid / n, payer: r.paidBy || "", split: "both", pre: true, cat: RESA_CAT[r.type] || "autre", desc: r.title });
    }
  });
  return out;
}
const INTL_EST = 1760; // vols Nice ↔ Asie pour deux, prévus à part
// Poids de coût par pays (Hong Kong et Malaisie plus chers, Vietnam moins)
const COST_W = { hk: 1.6, cn: 1, vn: 0.8, kh: 0.9, my: 1.2, fr: 0 };
function budgetPlan(budget) {
  const days = DAYS.map(([iso]) => [iso, countryOn(iso)]);
  const sumW = days.reduce((t, [, c]) => t + (COST_W[c] || 0), 0) || 1;
  const perDay = (c) => (Math.max(0, budget - INTL_EST) * (COST_W[c] || 0)) / sumW;
  const nDays = {}; days.forEach(([, c]) => { if (COST_W[c]) nDays[c] = (nDays[c] || 0) + 1; });
  return { days, perDay, nDays };
}
// détail par catégorie (repas, hébergement, transport…) d'une liste de dépenses
function catBreak(list, color) {
  if (!list.length) return `<p class="muted small cbreak">Rien de payé pour l'instant.</p>`;
  const by = {}; list.forEach((e) => { const k = e.cat || "autre"; (by[k] ||= { v: 0, n: 0, items: {} }).v += e.eur || 0; by[k].n++; const d = e.desc || CATEGORIES[k]; by[k].items[d] = (by[k].items[d] || 0) + (e.eur || 0); });
  const tot = Object.values(by).reduce((s, x) => s + x.v, 0) || 1;
  return `<div class="cbreak">${Object.entries(by).sort((a, b) => b[1].v - a[1].v).map(([k, x]) => `<details class="catrow"><summary><span>${esc(CATEGORIES[k] || k)}</span><b>${money(Math.round(x.v))}</b><i style="--p:${x.v / tot};--c:${color}"></i></summary>
    ${Object.entries(x.items).sort((a, b) => b[1] - a[1]).map(([d, v]) => `<div class="catitem"><span>${esc(d)}</span><span>${money(Math.round(v))}</span></div>`).join("")}</details>`).join("")}</div>`;
}
function budgetDaily(ex, budget) {
  const t = todayIso(), plan = budgetPlan(budget), CI = costItems().items;
  const spentOn = (iso) => ex.filter((e) => e.date === iso).reduce((s, e) => s + (e.eur || 0), 0);
  const by = {}; ex.forEach((e) => { const c = e.country || countryOn(e.date); by[c] = (by[c] || 0) + (e.eur || 0); });
  let top = "";
  if (t >= TRIP.start && t <= TRIP.end) {
    const c = countryOn(t), p = plan.perDay(c), sp = spentOn(t);
    const past = plan.days.filter(([iso]) => iso <= t), plannedSoFar = past.reduce((s, [, cc]) => s + plan.perDay(cc), 0);
    const spentSoFar = ex.filter((e) => e.date >= TRIP.start && e.date <= t).reduce((s, e) => s + (e.eur || 0), 0);
    const left = plan.days.filter(([iso]) => iso > t && COST_W[countryOn(iso)]).length;
    const rest = budget - ex.reduce((s, e) => s + (e.eur || 0), 0);
    const diff = plannedSoFar - spentSoFar;
    top = `<section class="card today-budget">
      <div class="cbar ${sp > p ? "over" : ""}" style="--c:${COUNTRIES[c].color}"><span>Aujourd'hui</span><b>${money(Math.round(sp))} <small>/ ${money(Math.round(p))}</small></b><i style="--p:${Math.min(1, sp / (p || 1))}"></i></div>
      <p class="bud-msg ${diff >= 0 ? "ok" : "warn"}">${diff >= 0 ? `Vous avez <b>${money(Math.round(diff))}</b> d'avance sur le budget prévu` : `Vous avez dépassé le budget prévu de <b>${money(Math.round(-diff))}</b>`} depuis le départ.</p>
      ${left ? `<p class="muted small">Il reste ${money(Math.round(rest))}, soit environ ${money(Math.round(rest / left))} par jour pour les ${left} jours restants.</p>` : ""}
    </section>`;
  }
  const rows = Object.keys(plan.nDays).map((c) => {
    const planned = plan.perDay(c) * plan.nDays[c], sp = by[c] || 0, k = kindSum(CI.filter((i) => i.c === c)), tot = k.paid + k.planned + k.est;
    const elapsed = plan.days.filter(([iso, cc]) => cc === c && iso <= t).length;
    return `<details class="cdet"><summary><div class="cbar ${tot > planned ? "over" : ""}" style="--c:${COUNTRIES[c].color}"><span>${esc(COUNTRIES[c].name)} <small class="muted">· ${plan.nDays[c]} j</small></span>
      <b>${money(Math.round(tot))} <small>/ ${money(Math.round(planned))} prévus</small></b>${kindBar(k, planned)}
      <small class="muted cday">${kindTxt(k)}${elapsed && sp ? ` · dépensé ${money(Math.round(sp / elapsed))} par jour sur place` : ""}</small></div></summary>${stageBreak(c, CI)}</details>`;
  }).join("");
  const fr = by.fr || 0;
  const other = `<details class="cdet"><summary><div class="cbar ${fr > INTL_EST ? "over" : ""}" style="--c:${COUNTRIES.fr.color}"><span>Vols internationaux et divers</span><b>${fr ? money(Math.round(fr)) + " <small>/ " : "<small>"}${money(INTL_EST)}</small></b><i style="--p:${Math.min(1, fr / INTL_EST)}"></i></div></summary>${catBreak(ex.filter((e) => (e.country || countryOn(e.date)) === "fr"), COUNTRIES.fr.color)}</details>`;
  return `${top}<h2 class="sect">Par pays</h2><div class="card depmode-${S.depMode || "lieu"}" id="depcard"><p class="seg">${[["lieu", "Par lieu"], ["poste", "Par poste"]].map(([k, l]) => `<button class="chip ${(S.depMode || "lieu") === k ? "on" : ""}" data-depmode="${k}">${l}</button>`).join("")}</p>
      <p class="kleg"><span><i class="paid"></i>Déjà payé</span><span><i class="planned"></i>Réservé, reste à payer</span><span><i class="est"></i>Pas encore réservé (estimation)</span></p>${rows}${other}
    <p class="muted small">Chaque total additionne trois choses : ce qui est déjà payé, ce qui est réservé mais reste à payer, et une estimation pour ce qui n’est pas encore réservé. La longueur de la barre se compare au budget prévu. Touchez un pays, puis un lieu ou un poste, pour le détail ligne par ligne. Tout compte : dépenses sur place et réservations payées (un hôtel est réparti sur ses nuits). Le budget est réparti selon le coût de la vie, plus élevé à Hong Kong et en Malaisie, plus bas au Vietnam ; il se règle dans Outils › Réglages.</p></div>`;
}

function viewMoney() {
  const P = people(); const budget = Number(S.settings.budget?.total || 10000);
  const ex = [...S.expenses].sort((a, b) => (b.date || "").localeCompare(a.date || "") || (b.createdAt || 0) - (a.createdAt || 0));
  const pre = resaSpend(), all = [...ex, ...pre];
  const total = all.reduce((t, e) => t + (e.eur || 0), 0), preTotal = pre.reduce((t, e) => t + e.eur, 0);
  const net = { p1: 0, p2: 0 };
  all.forEach((e) => { if (!e.payer) return; const v = e.eur || 0, payer = e.payer, other = payer === "p1" ? "p2" : "p1";
    net[payer] += v; if (e.split === "payer") net[payer] -= v; else if (e.split === "other") net[other] -= v; else { net.p1 -= v / 2; net.p2 -= v / 2; } });
  const owe = net.p1 > 0.5 ? `${esc(P.p2)} doit ${money(Math.round(net.p1))} à ${esc(P.p1)}` : net.p2 > 0.5 ? `${esc(P.p1)} doit ${money(Math.round(net.p2))} à ${esc(P.p2)}` : "Vous êtes quittes";
  const byCountry = {}; ex.forEach((e) => { const c = e.country || countryOn(e.date); byCountry[c] = (byCountry[c] || 0) + (e.eur || 0); });
  const maxC = Math.max(1, ...Object.values(byCountry));
  let lastD = "";
  return `<section class="hero money coin">
      <p class="kicker">Dépensé à deux, tout compris</p><p class="big"><span data-count="${Math.round(total)}" data-ckey="tot" data-suffix=" €">${money(Math.round(total))}</span></p>
      ${preTotal ? `<p class="muted small">dont ${money(Math.round(preTotal))} de réservations payées · ${money(Math.round(total - preTotal))} de dépenses au quotidien</p>` : ""}
      <div class="bars"><div><span>Budget ${money(budget)}</span><b>${Math.round((total / budget) * 100)} %</b><i style="--p:${Math.min(1, total / budget)}"></i></div></div>
      <p class="owe">${owe}</p>
    </section>
    ${resaPayCard()}
    ${postesCard()}
    ${budgetDaily(all, budget)}
    ${ex.map((e) => { const h = e.date !== lastD ? `<h2 class="sect">${esc(fmtLong(e.date))}</h2>` : ""; lastD = e.date;
      return h + `<button class="card exp" data-exp="${esc(e.id)}"><span class="emain"><strong>${esc(e.desc || CATEGORIES[e.cat] || "Dépense")}</strong>
        <small>${esc(CATEGORIES[e.cat] || "")} · payé par ${esc(P[e.payer] || "")}${e.split === "payer" ? " (pour lui/elle)" : e.split === "other" ? " (pour l'autre)" : ""}</small></span>
        <span class="eside"><b>${money(e.eur)}</b>${e.cur !== "EUR" ? `<small>${money(e.amount, e.cur)}</small>` : ""}</span></button>`; }).join("")
      || `<p class="muted pad">Aucune dépense pour l'instant. Touchez + pour ajouter la première, dans n'importe quelle devise.</p>`}`;
}

// réservations : déjà payé / à payer bientôt / sur place
const priceEur = (p) => { const m = String(p || "").match(/^[≈~\s]*(\d[\d\s]*)(?:[.,]\d+)?(?:\s*-\s*(\d[\d\s]*))?\s*€(?!\s*\/)/); if (!m) return null;
  const a = +m[1].replace(/\s/g, ""), b = m[2] ? +m[2].replace(/\s/g, "") : a; return (a + b) / 2; };
// Logements : estimation par étape, remplacée par le vrai prix une fois réservé
const stayEst = (st) => { const p = STAY_PRICE[st.id] || "", r = [...p.matchAll(/(\d+)–(\d+)/g)].map((m) => (+m[1] + +m[2]) / 2);
  if (!r.length) return null; const per = r.reduce((a, b) => a + b, 0) / r.length;
  const n = daysBetween(st.from, st.to) + (st.extra || []).reduce((a, [f, t]) => a + daysBetween(f, t), 0);
  return per * (p.includes("personne") ? 2 : n); };
function lodgingData() {
  let est = 0, real = 0, nReal = 0; const items = [];
  const rows = STAGES.filter((st) => STAYS[st.id]).map((st) => {
    const e = stayEst(st), hs = hotelsFor(st).concat(st.id === "croisiere" ? S.resas.filter((r) => r.type !== "hotel" && /croisi/i.test(r.title || "")) : []);
    const amt = dueAmt;
    const done = hs.length && hs.every((r) => r.status === "reserve" && amt(r) != null);
    const names = hs.filter((r) => r.status === "reserve").map((r) => `<small class="lname">✓ ${esc(r.title)}${r.ref ? " · n° " + esc(r.ref) : ""}</small>`).join("");
    if (done) { const v = hs.reduce((t, r) => t + amt(r), 0); real += v; nReal++;
      hs.forEach((r) => items.push({ st: st.id, c: st.c, cat: "logement", eur: amt(r), kind: isPaid(r) ? "paid" : "planned", label: r.title, id: r.id }));
      return `<div class="lrow done"><span>${esc(st.name)}</span><b>✓ ${money(Math.round(v))}</b>${names}${e ? `<small>estimé ${money(Math.round(e))}${v < e ? ` · ${money(Math.round(e - v))} d'économie` : ""}</small>` : ""}</div>`; }
    if (e == null) return ""; est += e; items.push({ st: st.id, c: st.c, cat: "logement", eur: e, kind: "est", label: st.name });
    return `<div class="lrow"><span>${esc(st.name)}</span><b>≈ ${money(Math.round(e))}</b>${names}${hs.some((r) => r.status === "reserve") ? `<small>${hs.every((r) => r.status === "reserve") ? "réservé, prix à remplir dans la fiche" : "en partie réservé"}</small>` : `<small class="lnot">pas encore réservé</small>`}</div>`;
  }).join("");
  return { rows, items, est, real, nReal };
}
// Tout ce que coûte le voyage : payé, réservé à payer, ou estimé (une ligne par montant, avec son étape et son poste)
const CAT_COL = { logement: "#2E7D6B", vol: "#5B4FB5", transport: "#3B6EA8", activite: "#D08A2E", repas: "#C0533A", achat: "#8A5BB0", autre: "#8A9490" };
function costItems() {
  const L = lodgingData(), items = [...L.items];
  S.expenses.forEach((e) => items.push({ st: whereOn(e.date)?.id, c: e.country || countryOn(e.date), cat: e.cat || "autre", eur: e.eur || 0, kind: "paid", label: e.desc || CATEGORIES[e.cat] || "Dépense" }));
  S.resas.filter((r) => r.type !== "hotel" && !/croisi/i.test(r.title || "")).forEach((r) => {
    // prix estimés des fiches = par personne (le montant payé, lui, est pour 2)
    const v = Number(r.paid) > 0 ? +r.paid : priceEur(r.price) * 2; if (!(v >= 0)) return;
    items.push({ st: whereOn(r.date)?.id, c: whereOn(r.date)?.c || countryOn(r.date), cat: RESA_CAT[r.type] || "autre", eur: v, kind: isPaid(r) ? "paid" : r.status === "reserve" ? "planned" : "est", label: r.title, id: r.id });
  });
  // repas pour 2 par jour selon le pays (estimation : street food et petits restos, un verre de temps en temps)
  const MEAL = { hk: 60, cn: 30, vn: 22, kh: 25, my: 35 }, meals = {};
  DAYS.forEach(([iso]) => { const st = stageOn(iso), c = st?.c || countryOn(iso); if (MEAL[c]) { const k = st?.id || "_" + c; (meals[k] ||= { st: st?.id, c, v: 0, n: 0 }); meals[k].v += MEAL[c]; meals[k].n++; } });
  Object.values(meals).forEach((m) => items.push({ st: m.st, c: m.c, cat: "repas", eur: m.v, kind: "est", label: `Repas, ${m.n} j × ${MEAL[m.c]} €` }));
  Object.entries(ACT_EST).forEach(([sid, list]) => list.forEach(([label, pp]) => items.push({ st: sid, c: stageById[sid]?.c, cat: "activite", eur: pp * 2, kind: "est", label })));
  return { items, L };
}
const KIND = { paid: "✓ payé", planned: "réservé, à payer", est: "pas réservé" };
function postesCard() {
  const { items, L } = costItems(), tot = items.reduce((t, i) => t + i.eur, 0);
  const by = {}; items.forEach((i) => { const b = (by[i.cat] ||= { paid: 0, planned: 0, est: 0, list: [] }); b[i.kind] += i.eur; b.list.push(i); });
  const rows = Object.keys(CATEGORIES).filter((k) => by[k]).map((k) => { const b = by[k], v = b.paid + b.planned + b.est;
    const sub = [b.paid && `${money(Math.round(b.paid))} payé`, b.planned && `${money(Math.round(b.planned))} à payer`, b.est && `≈ ${money(Math.round(b.est))} estimé`].filter(Boolean).join(" · ");
    const detail = k === "logement" ? L.rows : b.list.sort((x, y) => y.eur - x.eur).map((i) => `<div class="lrow ${i.kind === "paid" ? "done" : ""}"><span>${esc(i.label)}</span><b>${i.kind === "est" ? "≈ " : ""}${money(Math.round(i.eur))}</b><small${i.kind === "est" ? ' class="lnot"' : ""}>${KIND[i.kind]}${i.st ? " · " + esc(stageById[i.st]?.name || "") : ""}</small></div>`).join("");
    return `<details class="poste"><summary><span class="pdot" style="--c:${CAT_COL[k]}"></span><span class="ptxt"><b>${esc(CATEGORIES[k])}</b><small>${sub}</small></span><b class="pv">${money(Math.round(v))}</b><i style="--p:${v / (tot || 1)};--c:${CAT_COL[k]}"></i></summary>${detail}</details>`; }).join("");
  return `<h2 class="sect">Par poste · ${money(Math.round(tot))} au total</h2><div class="card paycard">${rows}
    <p class="muted small">Payé, réservé à payer, ou estimé tant que ce n'est pas réservé. Hébergement : estimation par étape (double en été), remplacée par le vrai prix dès que la fiche est « Réservé » avec un prix. Activités et trajets : prix par personne × 2, d'après le guide. Repas : 22 € par jour pour 2 au Vietnam, 25 € au Cambodge, 30 € en Chine, 35 € en Malaisie, 60 € à Hong Kong.</p></div>`;
}
// payé / à payer / estimé
const kindSum = (l) => l.reduce((k, i) => ((k[i.kind] += i.eur), k), { paid: 0, planned: 0, est: 0 });
const kindTxt = (k) => [k.paid && `✓ ${money(Math.round(k.paid))} payé`, k.planned && `${money(Math.round(k.planned))} réservé à payer`, k.est && `${money(Math.round(k.est))} pas encore réservé`].filter(Boolean).join(" · ") || "rien de prévu";
const kindBar = (k, max) => { const m = Math.max(max || 0, k.paid + k.planned + k.est) || 1;
  return `<i class="kbar">${["paid", "planned", "est"].map((x) => k[x] ? `<em class="${x}" style="width:${(k[x] / m) * 100}%"></em>` : "").join("")}</i>`; };
// détail d'un pays : chaque lieu, ses postes et chaque montant
function stageBreak(c, items) {
  const groups = {};
  items.filter((i) => i.c === c).forEach((i) => (groups[i.st && stageById[i.st]?.c === c ? i.st : "_"] ||= []).push(i));
  const block = (name, list) => { const k = kindSum(list), tot = k.paid + k.planned + k.est;
    const cats = Object.keys(CATEGORIES).filter((cat) => list.some((i) => i.cat === cat)).map((cat) => { const li = list.filter((i) => i.cat === cat).sort((x, y) => y.eur - x.eur);
      return `<div class="scat"><p><i style="background:${CAT_COL[cat]}"></i><b>${esc(CATEGORIES[cat])}</b><span>${money(Math.round(li.reduce((t, i) => t + i.eur, 0)))}</span></p>
        ${li.map((i) => `<div class="sitem ${i.kind}"><span>${esc(i.label)}</span><small class="kpill ${i.kind}">${KIND[i.kind]}</small><b>${money(Math.round(i.eur))}</b></div>`).join("")}</div>`; }).join("");
    return `<details class="sdet"><summary><span>${esc(name)}</span><b>${money(Math.round(tot))}</b><small>${kindTxt(k)}</small></summary>${cats}</details>`; };
  const out = STAGES.filter((st) => st.c === c && groups[st.id]).map((st) => block(st.name, groups[st.id])).join("") + (groups._ ? block("Trajets entre étapes et divers", groups._) : "");
  // même chose rangée par poste, chaque ligne avec son lieu
  const order = (name) => { const k = STAGES.findIndex((st) => st.name === name); return k < 0 ? 999 : k; };
  const mine = items.filter((i) => i.c === c), where = (i) => (i.st && stageById[i.st]?.c === c ? stageById[i.st].name : "Entre étapes");
  const posts = Object.keys(CATEGORIES).filter((cat) => mine.some((i) => i.cat === cat)).map((cat) => { const li = mine.filter((i) => i.cat === cat), k = kindSum(li);
    return `<details class="sdet"><summary><span><i class="pdot" style="--c:${CAT_COL[cat]}"></i> ${esc(CATEGORIES[cat])}</span><b>${money(Math.round(k.paid + k.planned + k.est))}</b><small>${kindTxt(k)}</small></summary>
      ${[...new Set(li.map(where))].sort((x, y) => order(x) - order(y)).map((w) => { const lw = li.filter((i) => where(i) === w).sort((x, y) => y.eur - x.eur);
        return `<div class="scat"><p><b>${esc(w)}</b><span>${money(Math.round(lw.reduce((t, i) => t + i.eur, 0)))}</span></p>
          ${lw.map((i) => `<div class="sitem ${i.kind}"><span>${esc(i.label)}</span><small class="kpill ${i.kind}">${KIND[i.kind]}</small><b>${money(Math.round(i.eur))}</b></div>`).join("")}</div>`; }).join("")}</details>`; }).join("");
  const none = `<p class="muted small">Rien de prévu pour l'instant.</p>`;
  return `<div class="cbreak bylieu">${out || none}</div><div class="cbreak byposte">${posts || none}</div>`;
}
function resaPayCard() {
  const P = people(), t = todayIso();
  const paid = S.resas.filter(isPaid).sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  const soon = S.resas.filter((r) => !isPaid(r) && r.payOn && !r.payOnSite).sort((a, b) => a.payOn.localeCompare(b.payOn));
  const site = S.resas.filter((r) => !isPaid(r) && r.payOnSite).sort((a, b) => (a.date || "").localeCompare(b.date || ""));
  if (!paid.length && !soon.length && !site.length) return "";
  const sum = (l, f) => l.reduce((t, r) => t + (f(r) || 0), 0);
  const unknown = (l) => l.some((r) => dueAmt(r) == null);
  const row = (r, right, sub) => `<button class="payrow" data-resa="${esc(r.id)}"><span><b>${esc(r.title)}</b><small>${sub}</small></span><span class="pamt">${right}</span></button>`;
  const grp = (cls, icon, title, list, total, rows, open) => list.length ? `<details class="paygrp ${cls}" ${open ? "open" : ""}><summary><span>${icon} ${title} · ${list.length}</span><b>${total}</b></summary>${rows}</details>` : "";
  const amt = (r) => dueAmt(r) != null ? money(Math.round(dueAmt(r))) : esc(r.price || "?");
  const total = (l) => (unknown(l) ? "≥ " : "") + money(Math.round(sum(l, dueAmt)));
  return `<h2 class="sect">Réservations : où en est l'argent</h2><div class="card paycard">
    ${grp("paid", "✅", "Déjà payé", paid, money(Math.round(sum(paid, (r) => r.paid))), paid.map((r) => row(r, money(r.paid), `${esc(fmt(r.date))}${r.paidBy ? " · payé par " + esc(P[r.paidBy] || "") : ""}`)).join(""), false)}
    ${grp("soon", "💳", "À payer bientôt", soon, total(soon), soon.map((r) => row(r, amt(r), `${r.payOn < t ? "⚠️ " : ""}prélevé le ${esc(fmt(r.payOn))}`)).join(""), true)}
    ${grp("site", "💵", "À payer sur place", site, total(site), site.map((r) => row(r, amt(r), `à l'arrivée, ${esc(fmt(r.date))}`)).join(""), true)}
  </div>`;
}
function openExpense(e) {
  const isNew = !e; const P = people();
  const date = e?.date || (todayIso() < TRIP.start ? TRIP.start : todayIso());
  e = e || { id: "e" + Date.now().toString(36), date, cur: CURRENCY_OF[countryOn(date)] || "EUR", payer: me(), split: "both", cat: "repas" };
  const sh = openSheet(`<div class="sheet-head"><h2>${isNew ? "Nouvelle dépense" : "Dépense"}</h2><button class="x" data-close aria-label="Fermer">✕</button></div>
    <form id="ef" class="form">
      <div class="two"><label>Montant<input name="amount" inputmode="decimal" required value="${esc(e.amount ?? "")}" placeholder="0"></label>
        <label>Devise<select name="cur">${Object.entries(CURRENCIES).map(([k, c]) => `<option value="${k}" ${e.cur === k ? "selected" : ""}>${k} · ${c.sym}</option>`).join("")}</select></label></div>
      <p class="muted small" id="eurv"></p>
      <label>Description<input name="desc" value="${esc(e.desc || "")}" placeholder="Ex. dîner, taxi, entrée du parc"></label>
      <div class="two"><label>Catégorie<select name="cat">${Object.entries(CATEGORIES).map(([k, l]) => `<option value="${k}" ${e.cat === k ? "selected" : ""}>${l}</option>`).join("")}</select></label>
        <label>Date<input type="date" name="date" value="${esc(e.date)}"></label></div>
      <div class="two"><label>Payé par<select name="payer"><option value="p1" ${e.payer === "p1" ? "selected" : ""}>${esc(P.p1)}</option><option value="p2" ${e.payer === "p2" ? "selected" : ""}>${esc(P.p2)}</option></select></label>
        <label>Pour<select name="split"><option value="both" ${e.split === "both" ? "selected" : ""}>Les deux</option><option value="payer" ${e.split === "payer" ? "selected" : ""}>Celui qui paie</option><option value="other" ${e.split === "other" ? "selected" : ""}>L'autre</option></select></label></div>
      <div class="actions">${isNew ? "" : `<button type="button" class="btn danger" id="edel">Supprimer</button>`}<button class="btn primary" type="submit">Enregistrer</button></div>
    </form>`);
  const f = $("#ef", sh).elements;
  const num = () => parseFloat(String(f.amount.value).replace(/\s/g, "").replace(",", ".")) || 0;
  const upd = () => { $("#eurv", sh).textContent = f.cur.value === "EUR" ? "" : "≈ " + money(toEur(num(), f.cur.value)); };
  f.amount.oninput = upd; f.cur.onchange = upd; upd();
  $("#ef", sh).onsubmit = (ev) => { ev.preventDefault(); const a = num(); if (!a) return;
    setMe(f.payer.value);
    store().put("expenses", e.id, { amount: a, cur: f.cur.value, eur: Math.round(toEur(a, f.cur.value) * 100) / 100, desc: f.desc.value.trim(), cat: f.cat.value, date: f.date.value, payer: f.payer.value, split: f.split.value, country: countryOn(f.date.value), createdAt: e.createdAt || Date.now() });
    closeSheet(); };
  const d = $("#edel", sh); if (d) d.onclick = () => confirmIn(d, () => { store().remove("expenses", e.id); closeSheet(); });
}

// Confirmation dans le bouton (deuxième appui)
function confirmIn(btn, action) {
  if (btn.dataset.armed) return action();
  btn.dataset.armed = "1"; const old = btn.textContent; btn.textContent = "Confirmer ?";
  setTimeout(() => { if (btn.isConnected) { delete btn.dataset.armed; btn.textContent = old; } }, 3000);
}

/* ---------- Outils ---------- */
const TOOLS = [
  ["conv", "Convertisseur", "Devises hors ligne"],
  ["phrases", "Phrases de survie", "Chinois, vietnamien, khmer, malais"],
  ["food", "Spécialités à goûter", "À cocher étape par étape"],
  ["meteo", "Météo", "Le temps qui vous attend"],
  ["remind", "Rappels", "Dans le calendrier de l'iPhone"],
  ["tips", "Bons réflexes", "Pourboires, prix, pièges"],
  ["stats", "Stats du voyage", "Kilomètres, trains, plats"],
  ["vault", "Documents et urgences", "Passeports, assurance, numéros"],
  ["prep", "Préparatifs", "Checklist, logements, sac"],
  ["settings", "Réglages", "Prénoms, budget, compte"],
];
function viewMore() {
  if (!S.sub) return `<h2 class="sect">Outils</h2><div class="tools">${TOOLS.map(([k, t, d]) => `<button class="card tool tool-${k}" data-sub="${k}"><span class="tico"><svg viewBox="0 0 24 24">${TOOL_ICONS[k]}</svg></span><strong>${t}</strong><small>${d}</small></button>`).join("")}</div>`;
  const back = `<button class="back" data-sub="">‹ Outils</button>`;
  return back + ({ conv: viewConv, phrases: viewPhrases, food: viewFood, meteo: viewMeteo, journal: viewJournal, remind: viewRemind, tips: viewTips, stats: viewStats, vault: viewVault, prep: viewPrep, settings: viewSettings })[S.sub]();
}

function viewConv() {
  const amt = S.convAmt ?? 100, cur = S.convCur || CURRENCY_OF[countryOn(todayIso())] || "CNY";
  const eur = toEur(amt, cur);
  return `<h2 class="sect">Convertisseur</h2><div class="card conv">
    <div class="two"><input id="ca" inputmode="decimal" value="${esc(amt)}" aria-label="Montant"><select id="cc" aria-label="Devise">${Object.entries(CURRENCIES).map(([k, c]) => `<option value="${k}" ${k === cur ? "selected" : ""}>${k} · ${esc(c.name)}</option>`).join("")}</select></div>
    <div class="convlist">${Object.entries(CURRENCIES).filter(([k]) => k !== cur).map(([k]) => `<div><span>${k}</span><b>${money(eur * rates()[k], k)}</b></div>`).join("")}</div>
    <p class="muted small">${ratesNote()}</p></div>`;
}

function viewPhrases() {
  const cur = COUNTRIES[countryOn(todayIso())]?.name;
  const total = PHRASES.reduce((n, g) => n + g.rows.filter((r) => typeof r !== "string").length, 0);
  return `<h2 class="sect">Phrases de survie</h2>
    <input id="phq" type="search" placeholder="Chercher (ex. toilettes, pimenté, gare…)" aria-label="Chercher une phrase">
    ${PHRASES.map((g) => `<details class="card phr" data-lang="${esc(g.lang)}" ${g.where === cur || (!PHRASES.some((x) => x.where === cur) && g.lang === "Mandarin") ? "open" : ""}><summary><strong>${esc(g.lang)}</strong> <small>${esc(g.where)} · ${g.rows.filter((r) => typeof r !== "string").length} phrases</small></summary>
    ${g.rows.map((r) => typeof r === "string" ? `<h3 class="phsec">${esc(r.replace(/^#\s*/, ""))}</h3>`
      : `<div class="phrow" data-q="${esc((r[0] + " " + r[2]).toLowerCase())}"><button class="phrase" data-show-loc="${esc(r[1])}" data-show-fr="${esc(r[0] + " · " + r[2])}" data-show-lang="${LANG_OF_GROUP[g.lang]}"><span>${esc(r[0])}</span><span class="loc">${esc(r[1])}</span><small>${esc(r[2])}</small></button>${playBtn(r[1], LANG_OF_GROUP[g.lang])}</div>`).join("")}</details>`).join("")}
    <p class="muted small pad">${total} phrases. Le haut-parleur fait parler la voix de l'iPhone, même sans réseau. Touchez une phrase pour l'afficher en grand.</p>`;
}

function viewFood() {
  const done = new Set((S.food || []).filter((f) => f.done).map((f) => f.id));
  const all = FOODS.reduce((n, g) => n + g.items.length, 0);
  const here = foodsForStage((stageOn(todayIso()) || {}).id);
  return `<h2 class="sect">Spécialités à goûter</h2>
    <section class="card foodhead"><p class="big">${done.size}<small> / ${all}</small></p><p class="muted">goûtées à deux. Touchez le nom local pour le montrer au serveur.</p></section>
    ${FOODS.map((g) => { const n = g.items.filter((_, i) => done.has(foodId(g, i))).length;
      return `<details class="card food" style="--c:${COUNTRIES[g.c].color}" ${here ? (here.id === g.id ? "open" : "") : g.id === "hk" ? "open" : ""}>
      <summary><strong>${esc(g.region)}</strong><small>${n}/${g.items.length}</small></summary>
      ${g.items.map(([fr, loc, d], i) => { const id = foodId(g, i);
        return `<div class="fitem ${done.has(id) ? "done" : ""}"><label class="fchk"><input type="checkbox" data-food="${id}" ${done.has(id) ? "checked" : ""}><span></span></label>
        <div class="ftxt"><strong>${esc(fr)}</strong><small>${esc(d)}</small>
        ${loc !== fr ? `<button class="floc" data-show-loc="${esc(loc)}" data-show-fr="${esc(fr)}" data-show-lang="${g.lang}">${esc(loc)}</button>` : ""}</div>
        ${playBtn(loc, g.lang)}</div>`; }).join("")}</details>`; }).join("")}`;
}

function viewTips() {
  const cur = countryOn(todayIso());
  return `<h2 class="sect">Bons réflexes</h2>${TIPS.map((g) => `<details class="card food tipc" style="--c:${COUNTRIES[g.c].color}" ${g.c === cur || (cur === "fr" && g.c === "hk") ? "open" : ""}>
    <summary><strong>${esc(g.title)}</strong><span class="tipm">${MOTIFS[g.c] || ""}</span></summary>
    ${g.sections.map(([h, t]) => `<div class="tipsec"><h3>${esc(h)}</h3><p>${esc(t)}</p></div>`).join("")}</details>`).join("")}
    <h2 class="sect">Applis à installer</h2><div class="card list">${APPS.map(([n, d, u]) => `<a class="kv applink" href="${u}" target="_blank" rel="noopener"><span><b>${esc(n)}</b><small>${esc(d)}</small></span><span>↗</span></a>`).join("")}</div>
    <p class="muted small pad">Prix indicatifs pour vous donner un ordre d'idée : ils bougent, mais un écart de 3 ou 4 fois doit vous alerter.</p>`;
}

function viewStats() {
  const t = todayIso();
  const sum = (arr) => arr.reduce((a, b) => a + b, 0);
  const done = LEGS.filter((l) => l[3] < t || (l[3] === t && t > TRIP.start));
  const kmAll = sum(LEGS.map(legKm)), kmDone = sum(done.map(legKm));
  const cnt = (mode, arr = LEGS) => arr.filter((l) => l[2] === mode).length;
  const nightsTrain = LEGS.filter((l) => l[4] && l[2] === "train");
  const foodDone = (S.food || []).filter((f) => f.done).length, foodAll = FOODS.reduce((n, g) => n + g.items.length, 0);
  const daysDone = t < TRIP.start ? 0 : Math.min(DAYS.length, daysBetween(TRIP.start, t) + 1);
  const countries = new Set(DAYS.filter(([iso]) => iso <= t).map(([iso]) => countryOn(iso)).filter((c) => c !== "fr"));
  const stagesDone = MAP_STAGES.filter((st) => st.from <= t).length;
  const photos = sum((S.journal || []).map((j) => (j.photos || []).length));
  const spent = sum(S.expenses.map((e) => e.eur || 0)) + sum(resaSpend().map((e) => e.eur));
  const pre = t < TRIP.start;
  const tile = (big, small, label, p) => `<div class="stat"><b ${typeof big === "number" ? `data-count="${big}" data-ckey="t${label}"` : ""}>${big}</b>${small ? `<small>${small}</small>` : ""}<span>${label}</span>${p != null ? `<i style="--p:${p}"></i>` : ""}</div>`;
  const fmtN = (n) => n.toLocaleString("fr-FR");
  return `<h2 class="sect">Stats du voyage</h2>
    <section class="card stats-hero"><p class="kicker">${pre ? "Ce qui vous attend" : "Depuis le départ"}</p>
      <p class="big"><span data-count="${pre ? kmAll : kmDone}" data-ckey="km" data-suffix=" km">${fmtN(pre ? kmAll : kmDone)} km</span></p><p class="muted small">${pre ? "en tout, dont" : `sur ${fmtN(kmAll)} km prévus, dont`} ${fmtN(sum(LEGS.filter((l) => l[2] !== "vol").map(legKm)))} km sans avion</p>
      ${pre ? "" : `<i class="pbar" style="--p:${kmDone / kmAll}"></i>`}</section>
    <div class="stats">
      ${tile(pre ? DAYS.length : daysDone, pre ? "" : "/ " + DAYS.length, "jours", pre ? null : daysDone / DAYS.length)}
      ${tile(pre ? 5 : countries.size, pre ? "" : "/ 5", "pays", pre ? null : countries.size / 5)}
      ${tile(pre ? MAP_STAGES.length : stagesDone, pre ? "" : "/ " + MAP_STAGES.length, "étapes", pre ? null : stagesDone / MAP_STAGES.length)}
      ${tile(pre ? cnt("train") : cnt("train", done), pre ? "" : "/ " + cnt("train"), "trains 🚄")}
      ${tile(pre ? nightsTrain.length : nightsTrain.filter((l) => done.includes(l)).length, pre ? "" : "/ " + nightsTrain.length, "nuits en train 🛏️")}
      ${tile(pre ? cnt("vol") : cnt("vol", done), pre ? "" : "/ " + cnt("vol"), "vols ✈️")}
      ${tile(pre ? cnt("bateau") : cnt("bateau", done), pre ? "" : "/ " + cnt("bateau"), "bateaux ⛴️")}
      ${tile(pre ? cnt("moto") + 1 : cnt("moto", done) + (t > "2027-07-28" ? 1 : 0), pre ? "" : "/ " + (cnt("moto") + 1), "jours de moto 🏍️")}
      ${tile(foodDone, "/ " + foodAll, "plats goûtés 🍜", foodDone / foodAll)}
      ${tile(money(Math.round(spent)), "", "dépensés à deux")}
      ${tile(fmtN(Math.round(kmAll / 40075 * 100)) + " %", "", "du tour de la Terre 🌍")}
    </div>
    <p class="muted small pad">Distances approximatives : à vol d'oiseau pour l'avion, un peu plus par la route et le rail.</p>`;
}

function viewRemind() {
  const base = location.href.replace(/[?#].*$/, "").replace(/[^/]*$/, "");
  const https = base + "rappels.ics", webcal = https.replace(/^https?:/, "webcal:");
  return `<h2 class="sect">Rappels dans le calendrier</h2>
    <section class="card"><p>Ajoutez le calendrier <b>« Asie 2027 · rappels »</b> à votre iPhone : le jour où il faut réserver quelque chose, une alerte s'affiche à 9 h avec ce qu'il y a à faire et sur quels sites, même sans ouvrir l'appli.</p>
      <a class="btn primary wide" href="${esc(webcal)}">S'abonner au calendrier</a>
      <ol class="steps"><li>Touchez le bouton, puis <b>S'abonner</b>.</li><li>Sur l'écran suivant, <b>désactivez « Supprimer les alertes »</b>, sinon l'iPhone retire les rappels.</li><li>Touchez <b>Ajouter</b>. C'est tout : le calendrier se met à jour tout seul.</li></ol>
      <p class="muted small">À faire sur les deux téléphones. Si une réservation est déjà faite, ignorez simplement son rappel.</p><p class="muted small">Les dates « Annulable jusqu'au » et « Paiement le » des réservations s'y ajoutent aussi : alerte 3 jours avant, la veille et le jour même à 9 h (mise à jour toutes les heures).</p></section>
    <h2 class="sect">Prochains rappels</h2><div class="card list">${upcomingReminders().map(([d, txt]) => `<div class="kv"><span>${esc(txt)}</span><b>${esc(fmt(d))}</b></div>`).join("") || `<p class="muted">Plus rien à venir.</p>`}</div>`;
}
function upcomingReminders() {
  const t = todayIso();
  return S.resas.filter((r) => r.status !== "reserve").map((r) => [bookingFor(r)?.from, r.title]).filter(([d]) => d && d >= t).sort((a, b) => a[0].localeCompare(b[0])).slice(0, 8);
}

/* ---------- carnet de voyage ---------- */
const thumbCache = new Map();
async function hydrateThumbs(el) {
  for (const img of el.querySelectorAll("img[data-fid]")) {
    const id = img.dataset.fid;
    try {
      if (!thumbCache.has(id)) thumbCache.set(id, URL.createObjectURL(await store().loadFile(id, S.files.find((f) => f.id === id))));
      img.src = thumbCache.get(id); img.classList.add("ok");
    } catch { img.alt = "Photo pas encore synchronisée"; }
  }
  el.querySelectorAll("img[data-fid]").forEach((img) => (img.onclick = () => viewFile(img.dataset.fid)));
}
const journalOn = (iso) => (S.journal || []).filter((j) => j.date === iso && (j.text || (j.photos || []).length)).sort((a, b) => (a.who || "").localeCompare(b.who || ""));
function journalBlock(iso, withDate) {
  const P = people(), items = journalOn(iso);
  if (!items.length) return "";
  return items.map((j) => `<div class="jentry">${withDate ? "" : ""}<p class="jwho">${esc(P[j.who] || "")}</p>${j.text ? `<p class="jtxt">${esc(j.text)}</p>` : ""}
    ${(j.photos || []).length ? `<div class="jphotos">${j.photos.map((id) => `<img data-fid="${esc(id)}" alt="">`).join("")}</div>` : ""}</div>`).join("");
}
function viewJournal() {
  const t = todayIso();
  const days = [...new Set((S.journal || []).filter((j) => j.text || (j.photos || []).length).map((j) => j.date))].sort().reverse();
  const canWrite = t >= TRIP.start && t <= TRIP.end;
  return `<h2 class="sect">Carnet de voyage</h2>
    <section class="card"><p>Chaque jour, une photo ou deux et quelques lignes, chacun de son côté. Le carnet est partagé entre vos deux téléphones.</p>
      <button class="btn primary wide" data-journal="${canWrite ? t : TRIP.start}">${canWrite ? "Écrire la page d'aujourd'hui" : "Essayer (page du 25 juin)"}</button></section>
    ${days.map((iso) => `<section class="card jday"><button class="jhead" data-journal="${iso}"><strong>${esc(fmtLong(iso))}</strong><small>${esc((stageOn(iso) || stageById[dayRow(iso)?.[1]] || {}).name || "")}</small></button>${journalBlock(iso)}</section>`).join("")
      || `<p class="muted pad">Le carnet est encore vide. Il se remplira pendant le voyage ; chaque page est aussi accessible depuis le jour correspondant dans l'onglet Jours.</p>`}`;
}
function openJournal(iso) {
  const who = me(), id = iso + "_" + who, P = people();
  const j = (S.journal || []).find((x) => x.id === id) || { text: "", photos: [] };
  let photos = [...(j.photos || [])];
  const sh = openSheet(`<div class="sheet-head"><h2>${esc(fmtLong(iso))}</h2><button class="x" data-close aria-label="Fermer">✕</button></div>
    <form id="jf" class="form">
      <p class="muted small">Page de ${esc(P[who])} (le prénom se règle dans Outils › Réglages)</p>
      <label>Ce qu'on retient de la journée<textarea name="text" rows="5" placeholder="Le meilleur moment, ce qu'on a mangé, une rencontre…">${esc(j.text || "")}</textarea></label>
      <div class="jphotos edit" id="jp"></div>
      <label class="btn addfile">Ajouter des photos<input type="file" id="jfi" accept="image/*" multiple hidden></label>
      <p class="muted small" id="js"></p>
      <div class="actions"><button class="btn primary" type="submit">Enregistrer</button></div>
    </form>`);
  const draw = () => { $("#jp", sh).innerHTML = photos.map((pid) => `<span class="jph"><img data-fid="${esc(pid)}" alt=""><button type="button" class="x sm" data-rm="${esc(pid)}" aria-label="Retirer">✕</button></span>`).join("");
    hydrateThumbs($("#jp", sh)); $("#jp", sh).querySelectorAll("[data-rm]").forEach((b) => (b.onclick = () => { photos = photos.filter((x) => x !== b.dataset.rm); store().deleteFile(b.dataset.rm, S.files.find((f) => f.id === b.dataset.rm)).catch(() => {}); draw(); })); };
  draw();
  const save = () => store().put("journal", id, { date: iso, who, text: $("#jf", sh).elements.text.value.trim(), photos, by: S.user?.email || "" });
  $("#jfi", sh).onchange = async (ev) => { const list = [...ev.target.files]; ev.target.value = ""; const st = $("#js", sh);
    for (const f of list) { try { st.textContent = "Envoi de la photo…"; const pid = await store().saveFile(await prepareFile(f, 1600, 0.75)); photos.push(pid); draw(); await save(); st.textContent = ""; } catch (err) { st.textContent = err.message; } } };
  $("#jf", sh).onsubmit = (e) => { e.preventDefault(); save(); closeSheet(); };
}

function viewVault() {
  const items = [...S.vault].sort((a, b) => (a.title || "").localeCompare(b.title || ""));
  return `<h2 class="sect">Numéros d'urgence</h2><div class="card list">${EMERGENCY.map(([c, n]) => `<div class="kv"><span>${esc(c)}</span><b>${esc(n)}</b></div>`).join("")}</div>
    <h2 class="sect">Documents</h2>${items.map((v) => `<button class="card resa" data-vault="${esc(v.id)}"><span class="rico t-admin">${icon("admin")}</span>
      <span class="rmain"><strong>${esc(v.title)}</strong><small>${esc((v.text || "").split("\n")[0])}</small></span>
      <span class="rside">${(v.files || []).length ? `<span class="clip">${v.files.length} fichier${v.files.length > 1 ? "s" : ""}</span>` : ""}</span></button>`).join("")}
    <button class="btn wide" data-newvault>Ajouter un document</button>`;
}

function openVault(v) {
  const isNew = !v; v = v || { id: "v" + Date.now().toString(36), title: "", text: "", files: [] };
  let files = [...(v.files || [])];
  const sh = openSheet(`<div class="sheet-head"><h2>${isNew ? "Nouveau document" : "Document"}</h2><button class="x" data-close aria-label="Fermer">✕</button></div>
    <form id="vf" class="form"><label>Titre<input name="title" required value="${esc(v.title)}"></label>
      <label>Notes (numéros, contacts…)<textarea name="text" rows="5">${esc(v.text || "")}</textarea></label>
      <div class="files"><h3>Fichiers</h3><div id="vfl"></div>
        <label class="btn addfile">Ajouter une photo ou un PDF<input type="file" id="vfi" accept="image/*,application/pdf" multiple hidden></label></div>
      <div class="actions">${isNew ? "" : `<button type="button" class="btn danger" id="vdel">Supprimer</button>`}<button class="btn primary" type="submit">Enregistrer</button></div></form>`);
  const fl = $("#vfl", sh);
  const draw = () => { fl.innerHTML = files.map((id) => { const m = S.files.find((f) => f.id === id);
      return `<div class="file"><button type="button" class="fopen" data-f="${esc(id)}">${esc(m?.name || "Fichier (synchronisation…)")}</button><small>${m ? Math.round(m.size / 1024) + " Ko" : ""}</small><button type="button" class="fdel" data-fd="${esc(id)}" aria-label="Retirer">✕</button></div>`; }).join("") || `<p class="muted small">Aucun fichier.</p>`;
    fl.querySelectorAll("[data-f]").forEach((b) => (b.onclick = () => viewFile(b.dataset.f)));
    fl.querySelectorAll("[data-fd]").forEach((b) => (b.onclick = () => confirmIn(b, async () => { const id = b.dataset.fd; files = files.filter((x) => x !== id); draw(); await store().put("vault", v.id, { files }); store().deleteFile(id, S.files.find((f) => f.id === id)).catch(() => {}); }))); };
  draw();
  const collect = () => { const f = $("#vf", sh).elements; return { title: f.title.value.trim() || "Document", text: f.text.value }; };
  $("#vfi", sh).onchange = async (ev) => { const list = [...ev.target.files]; ev.target.value = "";
    for (const f of list) { try { const id = await store().saveFile(await prepareFile(f)); files.push(id); draw(); await store().put("vault", v.id, { ...collect(), files }); } catch (err) { fl.insertAdjacentHTML("beforeend", `<p class="err">${esc(err.message)}</p>`); } } };
  $("#vf", sh).onsubmit = (ev) => { ev.preventDefault(); store().put("vault", v.id, { ...collect(), files }); closeSheet(); };
  const d = $("#vdel", sh); if (d) d.onclick = () => confirmIn(d, () => { store().remove("vault", v.id); files.forEach((id) => store().deleteFile(id, S.files.find((f) => f.id === id)).catch(() => {})); closeSheet(); });
}

function viewSettings() {
  const P = people(); const budget = S.settings.budget?.total || 10000;
  return `<h2 class="sect">Réglages</h2><form class="card form" id="sf">
    <div class="two"><label>Prénom 1<input name="p1" value="${esc(S.settings.people?.p1 || "")}" placeholder="Personne 1"></label>
      <label>Prénom 2<input name="p2" value="${esc(S.settings.people?.p2 || "")}" placeholder="Personne 2"></label></div>
    <label>Sur ce téléphone, je suis<select name="me"><option value="p1" ${me() === "p1" ? "selected" : ""}>${esc(P.p1)}</option><option value="p2" ${me() === "p2" ? "selected" : ""}>${esc(P.p2)}</option></select></label>
    <label>Apparence (sur ce téléphone)<select name="theme"><option value="light" ${getTheme() === "light" ? "selected" : ""}>Clair</option><option value="dark" ${getTheme() === "dark" ? "selected" : ""}>Sombre</option><option value="auto" ${getTheme() === "auto" ? "selected" : ""}>Comme l'iPhone</option></select></label>
    <label>Budget total du voyage pour deux, vols et logements compris (€)<input name="budget" inputmode="numeric" value="${esc(budget)}"></label>
    <button class="btn primary">Enregistrer</button></form>
    <div class="card"><p class="muted small">Connecté : ${esc(S.user?.email || "")} · version ${typeof __BUILD__ !== "undefined" ? __BUILD__ : "dev"}</p>${isDemo() ? "" : `<button class="btn danger sm" id="logout">Se déconnecter</button>`}</div>`;
}

function bindExtras(v) {
  v.querySelectorAll("[data-sub]").forEach((b) => (b.onclick = () => { S.sub = b.dataset.sub || null; window.scrollTo(0, 0); render(); }));
  v.querySelectorAll("[data-depmode]").forEach((b) => (b.onclick = () => { S.depMode = b.dataset.depmode; const c = $("#depcard", v);
    c.className = "card depmode-" + S.depMode; c.querySelectorAll("[data-depmode]").forEach((x) => x.classList.toggle("on", x === b)); }));
  v.querySelectorAll("[data-exp]").forEach((b) => (b.onclick = () => openExpense(S.expenses.find((e) => e.id === b.dataset.exp))));
  v.querySelectorAll("[data-vault]").forEach((b) => (b.onclick = () => openVault(S.vault.find((x) => x.id === b.dataset.vault))));
  const nv = v.querySelector("[data-newvault]"); if (nv) nv.onclick = () => openVault(null);
  const ca = $("#ca", v), cc = $("#cc", v);
  if (ca) { const upd = () => { S.convAmt = parseFloat(ca.value.replace(",", ".")) || 0; S.convCur = cc.value;
      const eur = toEur(S.convAmt, S.convCur);
      v.querySelector(".convlist").innerHTML = Object.keys(CURRENCIES).filter((k) => k !== S.convCur).map((k) => `<div><span>${k}</span><b>${money(eur * rates()[k], k)}</b></div>`).join(""); };
    ca.oninput = upd; cc.onchange = upd; }
  const sf = $("#sf", v);
  if (sf) sf.onsubmit = (e) => { e.preventDefault(); const f = sf.elements;
    store().put("settings", "people", { p1: f.p1.value.trim(), p2: f.p2.value.trim() });
    store().put("settings", "budget", { total: Number(f.budget.value) || 10000 }); setMe(f.me.value);
    try { localStorage.setItem("voyage-theme", f.theme.value); } catch {} applyTheme(f.theme.value); render(); };
  const lo = $("#logout", v); if (lo) lo.onclick = () => confirmIn(lo, () => store().signOut());
}

boot();
if ("serviceWorker" in navigator && location.protocol === "https:") {
  const hadCtrl = !!navigator.serviceWorker.controller; let reloaded = false;
  navigator.serviceWorker.addEventListener("controllerchange", () => { if (hadCtrl && !reloaded) { reloaded = true; location.reload(); } });
  navigator.serviceWorker.register("./sw.js").then((reg) => {
    reg.update().catch(() => {});
    document.addEventListener("visibilitychange", () => { if (document.visibilityState === "visible") reg.update().catch(() => {}); });
  }).catch(() => {});
}
