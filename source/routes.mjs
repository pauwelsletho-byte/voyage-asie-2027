// Trace les trajets entre les lieux successifs de chaque jour (OSRM de FOSSGIS), sortie : routes.json
import fs from "fs"; import { execFileSync } from "child_process";
const { PLAN, HOTEL_ZONE, hotelMode } = await import(process.argv[2] + "/plan.js");
const G = JSON.parse(fs.readFileSync("geo.json"));
const out = fs.existsSync("routes.json") ? JSON.parse(fs.readFileSync("routes.json")) : {};
const get = (u) => { try { return JSON.parse(execFileSync("curl", ["-s", "-m", "30", u]).toString()); } catch { return null; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const km = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos(a[0] * Math.PI / 180)) * 111;
for (const [iso, lines] of Object.entries(PLAN)) {
  const pts = lines.map((l) => l[4]?.go || (HOTEL_ZONE[l[4]?.r] && [HOTEL_ZONE[l[4].r], hotelMode(l[1])])).filter(Boolean).map(([q, m]) => ({ p: G[q], m }));
  const segs = [];
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1].p, b = pts[i].p, d = km(a, b); let m = pts[i].m;
    if (d < 0.05 || m === "t") { segs.push(null); continue; }
    if (m === "h") m = d < 2 ? "w" : "d";
    if (m === "w" && d > 15) m = "d";
    const key = `${a}|${b}|${m}`;
    if (!(key in out)) {
      const j = get(`https://routing.openstreetmap.de/routed-${m === "w" ? "foot" : "car"}/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=simplified&geometries=polyline`);
      const r = j?.routes?.[0]; out[key] = r ? [r.geometry, Math.round(r.duration / 60), Math.round(r.distance / 100) / 10] : null;
      await sleep(600); console.log(iso, m, d.toFixed(1), out[key] ? out[key].slice(1) : "—");
    }
    segs.push(out[key] ? key : null);
  }
  fs.writeFileSync("routes.json", JSON.stringify(out));
}
