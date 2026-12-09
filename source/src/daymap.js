// Mode voyage : carte détaillée du jour (OpenStreetMap), lieux numérotés, trajets, hôtels
import L from "leaflet";
import GEO from "./geo.json";
import ROUTES from "./dayroutes.json";
import { PLAN } from "./plan.js";

const MODE = { w: ["🚶", "#10876A", "6 7"], d: ["🚗", "#2F6FD6", null], t: ["🚆", "#8A8F98", "2 8"] };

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

export const dayMapHtml = (iso) => PLAN[iso]?.some((l) => l[4]?.go) ? `<div class="daymapwrap"><div class="daymap" id="daymap"></div>
  <div class="dmbar"><button class="chip" data-dm-me>📍 Où suis-je ?</button><button class="chip" data-dm-fit>Tout voir</button><button class="chip" data-dm-big>⤢ Plein écran</button></div></div>` : "";

// hotels : [{ title, q, night }] — q = adresse à placer
export function initDayMap(root, iso, hotels, goTo) {
  const el = root.querySelector("#daymap"); if (!el) return;
  const map = L.map(el, { zoomControl: false, attributionControl: true });
  L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(map);
  const group = L.featureGroup().addTo(map);
  const lines = PLAN[iso].filter((l) => l[4]?.go && GEO[l[4].go[0]]);
  const segs = ROUTES[iso] || [];
  // trajets entre lieux successifs
  lines.slice(1).forEach((b, i) => {
    const s = segs[i]; if (!s) return;
    const a = GEO[lines[i][4].go[0]], p = GEO[b[4].go[0]], [ic, col, dash] = MODE[s[0]] || MODE.d;
    const pts = s[1] ? decode(s[1]) : [a, p];
    const info = s[2] != null ? `${ic} ${s[2] >= 60 ? Math.floor(s[2] / 60) + " h " + String(s[2] % 60).padStart(2, "0") : s[2] + " min"} · ${s[3]} km` : `${ic} ${b[2]}`;
    L.polyline(pts, { color: col, weight: 4, opacity: .85, dashArray: dash }).bindPopup(`<b>${info}</b><br>→ ${b[2]}`).addTo(group);
  });
  // lieux numérotés dans l'ordre de la journée (même lieu : un seul point)
  const seen = new Map();
  lines.forEach((l, i) => {
    const k = l[4].go[0], p = GEO[k];
    const row = `<div class="dmrow"><b>${l[0]}</b> ${l[1]} ${l[2]}</div>`;
    if (seen.has(k)) { const m = seen.get(k); m.rows.push(row); m.marker.setPopupContent(m.rows.join("") + goLink(k)); return; }
    const marker = L.marker(p, { icon: L.divIcon({ className: "dmpin", html: `<span>${l[1]}</span><i>${i + 1}</i>`, iconSize: [34, 34], iconAnchor: [17, 17] }) })
      .bindPopup(row + goLink(k)).addTo(group);
    seen.set(k, { marker, rows: [row] });
  });
  function goLink(q) { return `<button class="chip dmgo" data-dmgo="${q.replace(/"/g, "&quot;")}">🧭 Y aller</button>`; }
  map.on("popupopen", (e) => e.popup.getElement()?.querySelectorAll("[data-dmgo]").forEach((b) => (b.onclick = () => goTo(b.dataset.dmgo))));
  // hôtels (adresse saisie dans la réservation)
  hotels.forEach(async (h) => {
    const p = await geocode(h.q); if (!p) return;
    L.marker(p, { icon: L.divIcon({ className: "dmpin hotel", html: `<span>🛏</span>`, iconSize: [34, 34], iconAnchor: [17, 17] }) })
      .bindPopup(`<div class="dmrow"><b>${h.night ? "Nuit" : "Nuit précédente"}</b> ${h.title}</div>`).addTo(group);
    fit();
  });
  const fit = () => { if (group.getLayers().length) map.fitBounds(group.getBounds(), { padding: [28, 28], maxZoom: 16 }); };
  if (lines.length) fit(); else map.setView([20, 105], 5);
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
