// Trace les trajets entre les arrêts successifs de chaque jour (OSRM de FOSSGIS), sortie : routes.json
import fs from "fs"; import { execFileSync } from "child_process";
const { PLAN, HOTEL_ZONE, dayStops, legMode } = await import(process.argv[2] + "/plan.js");
const G = JSON.parse(fs.readFileSync("geo.json"));
const out = fs.existsSync("routes.json") ? JSON.parse(fs.readFileSync("routes.json")) : {};
const get = (u) => { try { return JSON.parse(execFileSync("curl", ["-s", "-m", "30", u]).toString()); } catch { return null; } };
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const km = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos(a[0] * Math.PI / 180)) * 111;
for (const iso of Object.keys(PLAN)) {
  const pts = dayStops(iso).map((s) => ({ ...s, p: G[s.q || HOTEL_ZONE[s.ref]] }));
  for (let i = 1; i < pts.length; i++) {
    const a = pts[i - 1].p, b = pts[i].p, d = km(a, b);
    const m = legMode(pts[i].m || "h", d, !!(pts[i - 1].ref || pts[i].ref));
    if (d < 0.05 || m === "t") continue;
    const key = `${a}|${b}|${m}`;
    if (key in out) continue;
    const j = get(`https://routing.openstreetmap.de/routed-${m === "w" ? "foot" : "car"}/route/v1/driving/${a[1]},${a[0]};${b[1]},${b[0]}?overview=simplified&geometries=polyline`);
    const r = j?.routes?.[0]; out[key] = r ? [r.geometry, Math.round(r.duration / 60), Math.round(r.distance / 100) / 10] : null;
    await sleep(600); console.log(iso, m, d.toFixed(1), out[key] ? out[key].slice(1) : "—");
  }
  fs.writeFileSync("routes.json", JSON.stringify(out));
}
