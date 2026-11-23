#!/usr/bin/env node
// Quality gate for a built site: node scripts/check.mjs [dist]
// Fails (exit 1) on broken internal links/images, missing alt/title/description,
// pages without exactly one <h1>, drafts or noindex in a production build, and missing required routes.
import fs from "node:fs";
import path from "node:path";

const dir = path.resolve(process.argv[2] || "dist");
const info = JSON.parse(fs.readFileSync(path.join(dir, "build-info.json"), "utf8"));
const errors = [];
const REQUIRED = ["/", "/about/", "/services/", "/hospitality/", "/portfolio/", "/contact/", "/insights/"];

function walk(d) { return fs.readdirSync(d, { withFileTypes: true }).flatMap((e) => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]); }
const htmlFiles = walk(dir).filter((f) => f.endsWith(".html"));

for (const r of REQUIRED) if (!fs.existsSync(path.join(dir, r, "index.html"))) errors.push(`Missing required route ${r}`);

for (const file of htmlFiles) {
  const rel = path.relative(dir, file);
  const html = fs.readFileSync(file, "utf8");
  const h1 = (html.match(/<h1[\s>]/g) || []).length;
  if (h1 !== 1) errors.push(`${rel}: ${h1} <h1> elements`);
  if (!/<title>[^<]{10,}<\/title>/.test(html)) errors.push(`${rel}: missing <title>`);
  if (!/<meta name="description" content="[^"]{50,}"/.test(html)) errors.push(`${rel}: missing/short meta description`);
  for (const m of html.matchAll(/<img\b[^>]*>/g)) if (!/\balt="/.test(m[0])) errors.push(`${rel}: <img> without alt`);
  if (info.env === "production" && rel !== "404.html") {
    if (/badge-draft|draft-banner/.test(html)) errors.push(`${rel}: draft content in production build`);
    if (/noindex/.test(html)) errors.push(`${rel}: noindex in production build`);
  }
  if (rel === "404.html") continue;
  const refs = [...html.matchAll(/(?:href|src)="([^"]+)"/g)].map((m) => m[1])
    .concat([...html.matchAll(/srcset="([^"]+)"/g)].flatMap((m) => m[1].split(",").map((s) => s.trim().split(/\s+/)[0])));
  for (const ref of refs) {
    if (/^(https?:|mailto:|tel:|#|data:)/.test(ref)) continue;
    const clean = ref.split("#")[0].split("?")[0];
    if (!clean) continue;
    if (clean.endsWith(".php")) continue;
    let target = path.resolve(path.dirname(file), clean);
    if (clean.endsWith("/") || (fs.existsSync(target) && fs.statSync(target).isDirectory())) target = path.join(target, "index.html");
    if (!fs.existsSync(target)) errors.push(`${rel}: broken link ${ref}`);
  }
}

if (errors.length) { console.error(`✗ ${errors.length} problem(s):\n` + errors.map((e) => "  - " + e).join("\n")); process.exit(1); }
console.log(`✓ ${htmlFiles.length} pages checked in ${path.relative(process.cwd(), dir) || "."} (env=${info.env})`);
