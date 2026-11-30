#!/usr/bin/env node
// Post-deploy check: node scripts/smoke.mjs https://staging.gomezleon.com
// Confirms every public route answers 200 and contains the expected page title.
const base = (process.argv[2] || "").replace(/\/$/, "");
if (!base) { console.error("Usage: node scripts/smoke.mjs <base-url>"); process.exit(2); }
const routes = { "/": "Gomez Leon", "/hospitality/": "Hospitality", "/portfolio/": "Portfolio", "/services/": "Services", "/about/": "About", "/contact/": "Contact", "/insights/": "Insights", "/studio-support/": "Studio Support" };
let failed = 0;
for (const [route, expect] of Object.entries(routes)) {
  let ok = false, status = 0;
  for (let attempt = 0; attempt < 3 && !ok; attempt++) {
    try {
      const res = await fetch(base + route, { redirect: "follow", headers: { "Cache-Control": "no-cache" } });
      status = res.status;
      const html = await res.text();
      ok = res.ok && html.includes(expect);
    } catch (e) { status = String(e.message); }
    if (!ok) await new Promise((r) => setTimeout(r, 4000));
  }
  console.log(`${ok ? "✓" : "✗"} ${route} (${status})`);
  if (!ok) failed++;
}
if (failed) { console.error(`${failed} route(s) failed at ${base}`); process.exit(1); }
console.log(`All routes online at ${base}`);
