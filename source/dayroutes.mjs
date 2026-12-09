import fs from "fs";
const { PLAN } = await import(process.argv[2] + "/plan.js");
const G = JSON.parse(fs.readFileSync("geo.json")), R = JSON.parse(fs.readFileSync("routes.json"));
const km = (a, b) => Math.hypot(a[0] - b[0], (a[1] - b[1]) * Math.cos(a[0] * Math.PI / 180)) * 111;
const out = {};
for (const [iso, lines] of Object.entries(PLAN)) {
  const pts = lines.map((l) => l[4]?.go).filter(Boolean).map(([q, m]) => ({ p: G[q], m }));
  out[iso] = pts.slice(1).map((b, i) => { const a = pts[i].p; let m = b.m; if (km(a, b.p) < 0.05) return null;
    if (m === "t") return ["t"]; if (m === "w" && km(a, b.p) > 15) m = "d"; const r = R[`${a}|${b.p}|${m}`]; return r ? [m, ...r] : [m]; });
}
fs.writeFileSync(process.argv[2] + "/dayroutes.json", JSON.stringify(out));
console.log(fs.statSync(process.argv[2] + "/dayroutes.json").size);
