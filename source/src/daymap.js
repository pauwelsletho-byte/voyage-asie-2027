// Mode voyage : carte détaillée du jour (OpenStreetMap), lieux numérotés, trajets, hôtels
import L from "leaflet";
import GEO from "./geo.json";
import ROUTES from "./routes.json";
import { PLAN, HOTEL_ZONE, dayStops, legMode } from "./plan.js";

const MODE = { w: ["🚶", "#10876A", "6 7", "à pied"], d: ["🚕", "#2F6FD6", null, "taxi"], t: ["🚆", "#8A8F98", "2 8", ""], b: ["🚌", "#E08A1E", "2 8", "navette du parc"] };

// décodage des polylignes OSRM (précision 5)
function decode(s) {
  const pts = []; let i = 0, lat = 0, lng = 0;
  while (i < s.length) {
    for (const k of [0, 1]) { let b, sh = 0, r = 0; do { b = s.charCodeAt(i++) - 63; r |= (b & 31) << sh; sh += 5; } while (b >= 32);
      const d = r & 1 ? ~(r >> 1) : r >> 1; if (k === 0) lat += d; else lng += d; }
    pts.push([lat / 1e5, lng / 1e5]);
  }
  return pts;
}

// adresse d'hôtel → coordonnées, une fois avec du réseau, puis gardé sur le téléphone
const geoCache = () => { try { return JSON.parse(localStorage.getItem("voyage-geo") || "{}"); } catch { return {}; } };
async function geocode(q) {
  const c = geoCache(); if (q in c) return c[q];
  try {
    const j = await (await fetch(`https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(q)}`)).json();
    c[q] = j[0] ? [+j[0].lat, +j[0].lon] : null;
    try { localStorage.setItem("voyage-geo", JSON.stringify(c)); } catch {}
    return c[q];
  } catch { return undefined; }
}

export const dayMapHtml = (iso) => dayStops(iso).length > 1 ? `<div class="daymapwrap"><div class="daymap" id="daymap"></div>
  <div class="dmbar"><button class="chip" data-dm-me>📍 Où suis-je ?</button><button class="chip" data-dm-fit>Tout voir</button><button class="chip" data-dm-big>⤢ Plein écran</button></div></div>` : "";

const km = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos(a[0] * Math.PI / 180)) * 111;
// trajet routier/piéton : précalculé, sinon demandé une fois (adresse d'hôtel saisie) et gardé
async function route(a, b, m) {
  const key = `${a}|${b}|${m}`; if (key in ROUTES) return ROUTES[key];
  const c = geoCache(); if (key in c) return c[key];
  try {
    const j = await (await fetch(`https://routing.openstreetmap.de/routed-${m === "w" ? "foot" : "car"}/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=simplified&geometries=polyline`)).json();
    const r = j.routes?.[0]; c[key] = r ? [r.geometry, Math.round(r.duration / 60), Math.round(r.distance / 100) / 10] : null;
    try { localStorage.setItem("voyage-geo", JSON.stringify(c)); } catch {}
    return c[key];
  } catch { return null; }
}

// hotelOf(ref) → { title, q } : la réservation d'hôtel et son adresse saisie (q vide si pas encore)
export async function initDayMap(root, iso, hotelOf, goTo) {
  const el = root.querySelector("#daymap"); if (!el) return;
  const map = L.map(el, { zoomControl: false, attributionControl: true });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
  const group = L.featureGroup().addTo(map);
  const fit = () => { if (group.getLayers().length) map.fitBounds(group.getBounds(), { padding: [28, 28], maxZoom: 16 }); };
  map.setView([20, 105], 5);
  // arrêts du jour : hôtel du matin, lieux du déroulé, hôtel du soir (adresse saisie, sinon quartier visé)
  const pts = (await Promise.all(dayStops(iso).map(async (st) => {
    if (st.q) return GEO[st.q] && { ...st, p: GEO[st.q], k: st.q };
    const z = GEO[HOTEL_ZONE[st.ref]], h = hotelOf(st.ref), g = h?.q ? await geocode(h.q) : null;
    return (g || z) && { ...st, p: g || z, k: "hotel:" + st.ref, hotel: h?.title || st.ref, approx: !g, addr: h?.q };
  }))).filter(Boolean);
  // trajets entre arrêts successifs, avec le moyen et la durée écrits dessus
  for (let i = 1; i < pts.length; i++) {
    const A = pts[i - 1], B = pts[i], a = A.p, b = B.p, d = km(a, b);
    if (d < 0.05) continue;
    const m = legMode(B.m || "h", d, !!(A.hotel || B.hotel));
    let r = m === "t" || m === "b" ? null : await route(a, b, m);
    // pas de route (île, sentier inconnu) ou détour absurde (route hors du parc…) : trait droit, sans durée inventée
    if (r && (r[2] < d * 0.5 || (d > 1 && r[2] > d * 3.5))) r = null;
    const [ic, col, dash, word] = MODE[m] || MODE.d;
    const dur = r ? (r[1] >= 60 ? Math.floor(r[1] / 60) + " h " + String(r[1] % 60).padStart(2, "0") : r[1] + " min") : "";
    const to = B.end ? "retour à l'hôtel" : B.l ? B.l[2] : "";
    const line = L.polyline(r ? decode(r[0]) : [a, b], { color: col, weight: 4, opacity: .85, dashArray: r ? dash : MODE.t[2] })
      .bindPopup(`<b>${ic} ${word ? word[0].toUpperCase() + word.slice(1) : ""}${dur ? " · " + dur : ""}${r ? " · " + r[2] + " km" : ""}</b><br>→ ${to}`).addTo(group);
    if (dur || word) line.bindTooltip(`${ic} ${dur || word}`, { permanent: true, direction: "center", className: "dmleg" });
  }
  // lieux numérotés dans l'ordre de la journée (même lieu : un seul point)
  const seen = new Map(); let n = 0;
  const goLink = (q) => `<button class="chip dmgo" data-dmgo="${q.replace(/"/g, "&quot;")}">🧭 Y aller</button>`;
  pts.forEach(({ l, p, k, hotel, approx, addr, start, end }) => {
    const row = l ? `<div class="dmrow"><b>${l[0]}</b> ${l[1]} ${l[2]}</div>` : `<div class="dmrow">${start ? "Départ de la journée" : "Retour le soir"}</div>`;
    if (seen.has(k)) { const s = seen.get(k); s.rows.push(row); s.marker.setPopupContent(s.head + s.rows.join("") + s.go); return; }
    const head = hotel ? `<div class="dmrow"><b>🛏 ${hotel}</b>${approx ? "<br><small>Emplacement approximatif : ajoutez l'adresse dans la réservation</small>" : ""}</div>` : "";
    const go = hotel && approx ? "" : goLink(hotel ? addr : k);
    const marker = L.marker(p, { icon: L.divIcon({ className: "dmpin" + (hotel ? " hotel" + (approx ? " approx" : "") : ""), html: `<span>${hotel ? "🛏" : l[1]}</span>${hotel ? "" : `<i>${++n}</i>`}`, iconSize: [34, 34], iconAnchor: [17, 17] }) })
      .bindPopup(head + row + go).addTo(group);
    seen.set(k, { marker, rows: [row], head, go });
  });
  map.on("popupopen", (e) => e.popup.getElement()?.querySelectorAll("[data-dmgo]").forEach((b) => (b.onclick = () => goTo(b.dataset.dmgo))));
  fit();
  setTimeout(() => { map.invalidateSize(); fit(); }, 350);
  let me = null;
  root.querySelector("[data-dm-fit]").onclick = fit;
  // plein écran : la carte passe sous <body>, hors de la fiche (qui peut être animée et défiler)
  const wrap = el.parentElement, slot = document.createComment("carte");
  root.querySelector("[data-dm-big]").onclick = (e) => {
    const big = !wrap.classList.contains("big");
    if (big) { wrap.replaceWith(slot); document.body.appendChild(wrap); } else slot.replaceWith(wrap);
    wrap.classList.toggle("big", big); e.target.textContent = big ? "✕ Réduire" : "⤢ Plein écran";
    setTimeout(() => { map.invalidateSize(); fit(); }, 50);
  };
  root.querySelector("[data-dm-me]").onclick = (e) => {
    if (!navigator.geolocation) return;
    e.target.textContent = "📍 …";
    navigator.geolocation.getCurrentPosition((pos) => {
      const p = [pos.coords.latitude, pos.coords.longitude];
      if (me) me.setLatLng(p); else me = L.circleMarker(p, { radius: 8, color: "#fff", weight: 3, fillColor: "#2F6FD6", fillOpacity: 1 }).addTo(map);
      map.setView(p, Math.max(map.getZoom(), 15)); e.target.textContent = "📍 Où suis-je ?";
    }, () => { e.target.textContent = "📍 Position indisponible"; }, { enableHighAccuracy: true, timeout: 10000 });
  };
}
