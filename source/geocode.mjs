// Géocode les lieux du déroulé (Nominatim, borné autour des étapes du jour), sortie : geo.json
import fs from "fs";
import { execFileSync } from "child_process";
const get = (u) => JSON.parse(execFileSync("curl", ["-s", "-m", "20", "-A", "voyage-asie-2027 (perso)", u]).toString());
const src = process.argv[2];
const { PLAN, HOTEL_ZONE } = await import(src + "/plan.js");
const { DAYS } = await import(src + "/data.js");
const { LL } = await import(src + "/mapdata.js");
LL.nice = [43.66, 7.21];
const out = fs.existsSync("geo.json") ? JSON.parse(fs.readFileSync("geo.json")) : {};
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const dist = (a, b) => { const R = 6371, r = Math.PI / 180, dl = (b[0] - a[0]) * r, dn = (b[1] - a[1]) * r;
  const h = Math.sin(dl / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(dn / 2) ** 2; return 2 * R * Math.asin(Math.sqrt(h)); };
async function nomi(q, c, d) {
  const vb = [c[1] - d, c[0] + d, c[1] + d, c[0] - d].join(",");
  const u = `https://nominatim.openstreetmap.org/search?format=json&limit=1&bounded=1&viewbox=${vb}&q=${encodeURIComponent(q)}`;
  const j = get(u); await sleep(1100);
  return j[0] ? [+(+j[0].lat).toFixed(5), +(+j[0].lon).toFixed(5)] : null;
}
async function photon(q, c) {
  const j = get(`https://photon.komoot.io/api/?limit=1&lat=${c[0]}&lon=${c[1]}&q=${encodeURIComponent(q)}`); await sleep(500);
  const f = j.features?.[0]; if (!f) return null; const p = [+f.geometry.coordinates[1].toFixed(5), +f.geometry.coordinates[0].toFixed(5)];
  return dist(p, c) < 120 ? p : null;
}
const days = DAYS.map((d) => d[0]);
// quartiers d'hôtels : rattachés au premier jour où l'hôtel apparaît
for (const [iso, lines] of Object.entries(PLAN)) lines.forEach((l) => { const z = HOTEL_ZONE[l[4]?.r]; if (z && !l[4].go) (l[4].go = [z, "w"]); });
for (const [iso, lines] of Object.entries(PLAN)) {
  const k = days.indexOf(iso);
  const cands = [...new Set([DAYS[k]?.[1], DAYS[k - 1]?.[1], DAYS[k + 1]?.[1], iso === "2027-06-25" ? "nice" : null, iso === "2027-06-25" ? "hongkong" : null].filter(Boolean))].map((s) => LL[s]);
  for (const l of lines) {
    const q = l[4]?.go?.[0]; if (!q || out[q]) continue;
    let p = null;
    for (const c of cands) { p = await nomi(q, c, 0.8); if (p) break; }
    if (!p) for (const c of cands) { p = await photon(q, c); if (p) break; }
    out[q] = p || "?"; console.log(iso, q, p || "INTROUVABLE");
    fs.writeFileSync("geo.json", JSON.stringify(out, null, 0));
  }
}
