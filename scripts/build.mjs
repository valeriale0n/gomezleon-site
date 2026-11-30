#!/usr/bin/env node
/*
 * Gomez Leon static site builder — no dependencies, Node 18+.
 *
 *   node scripts/build.mjs --env=production   -> dist/  (public domain; indexable)
 *   node scripts/build.mjs --env=staging      -> dist/  (Hostinger preview; noindex)
 *   node scripts/build.mjs --env=preview      -> dist-preview/ (opens from disk; links end in index.html; drafts visible)
 *   add --drafts to include draft projects/insights in staging.
 *
 * Content lives in content/ (JSON + insight HTML) and src/pages/ (page HTML with a JSON header).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const args = Object.fromEntries(process.argv.slice(2).map((a) => { const [k, v] = a.replace(/^--/, "").split("="); return [k, v ?? true]; }));
const ENV = args.env || "production";
if (!["production", "staging", "preview"].includes(ENV)) throw new Error(`Unknown --env=${ENV}`);
const SHOW_DRAFTS = ENV === "preview" || args.drafts === true;
const OUT = path.join(ROOT, args.out || (ENV === "preview" ? "dist-preview" : "dist"));
const BUILD_ID = new Date().toISOString();

const read = (p) => fs.readFileSync(path.join(ROOT, p), "utf8");
const readJSON = (p) => JSON.parse(read(p));
const site = readJSON("content/site.json");
const images = readJSON("content/images.json").images;
const imageSizes = readJSON("content/image-sizes.json");
const allProjects = readJSON("content/projects.json").projects;
const projects = allProjects.filter((p) => p.status === "published" || (SHOW_DRAFTS && p.status === "draft"));

/* Pages with "status": "draft" in their header are only built in preview (or with --drafts). */
const pageVisible = Object.fromEntries(fs.readdirSync(path.join(ROOT, "src/pages")).filter((f) => f.endsWith(".html")).map((f) => {
  const m = read(`src/pages/${f}`).match(/^<!--\s*(\{[\s\S]*?\})\s*-->/);
  const meta = m ? JSON.parse(m[1]) : {};
  return [meta.path, meta.status !== "draft" || SHOW_DRAFTS];
}));
const STUDIO_PATH = "/studio-support/";

const esc = (s = "") => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/* ---------- front matter ---------- */
function parsePage(src, file) {
  const m = src.match(/^<!--\s*(\{[\s\S]*?\})\s*-->\s*/);
  if (!m) throw new Error(`Missing JSON header in ${file}`);
  return { meta: JSON.parse(m[1]), body: src.slice(m[0].length) };
}

/* ---------- insights ---------- */
const insights = fs.readdirSync(path.join(ROOT, "content/insights"))
  .filter((f) => f.endsWith(".html"))
  .map((f) => { const { meta, body } = parsePage(read(`content/insights/${f}`), f); return { ...meta, body, file: f }; })
  .filter((i) => i.status === "published" || (SHOW_DRAFTS && i.status === "draft"))
  .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

/* ---------- components ---------- */
function attrs(str = "") {
  const out = {}; const re = /([\w-]+)(?:="([^"]*)")?/g; let m;
  while ((m = re.exec(str))) out[m[1]] = m[2] ?? true;
  return out;
}

function img(slug, o = {}) {
  const spec = images[slug];
  if (!spec) throw new Error(`Unknown image "${slug}"`);
  const full = imageSizes[slug];
  const widths = spec.widths.map((w) => Math.min(w, full.w));
  const largest = Math.max(...widths);
  const h = Math.round((full.h * largest) / full.w);
  const srcset = widths.map((w) => `/assets/img/${slug}-${w}.webp ${w}w`).join(", ");
  const alt = o.alt !== undefined ? o.alt : spec.alt;
  const eager = o.eager === true || o.eager === "true";
  return `<img src="/assets/img/${slug}-${largest}.webp" srcset="${srcset}" sizes="${esc(o.sizes || "100vw")}" width="${largest}" height="${h}" alt="${esc(alt)}"${eager ? ' fetchpriority="high"' : ' loading="lazy" decoding="async"'}${o.class ? ` class="${o.class}"` : ""}>`;
}

const largestFile = (slug) => `${slug}-${Math.max(...images[slug].widths.map((w) => Math.min(w, imageSizes[slug].w)))}.webp`;
const sectorLabel = (s) => ({ hospitality: "Hospitality", residential: "Residential", commercial: "Commercial" }[s] || s);

function figure(slug, o = {}) {
  const credit = images[slug] && images[slug].credit;
  const cap = [o.caption, credit].filter(Boolean).map(esc).join(" · ");
  return `<figure class="${o.class || "ss-figure"}">${img(slug, o)}${cap ? `<figcaption>${cap}</figcaption>` : ""}</figure>`;
}

function projectCard(p, o = {}) {
  const draft = p.status === "draft" ? ' <span class="badge badge-draft">Draft</span>' : "";
  return `<article class="project-card reveal" data-sector="${p.sector}">
  <a href="/portfolio/${p.slug}/">
    <div class="media-frame"${p.coverPosition ? ` style="--pos:${p.coverPosition}"` : ""}>${img(p.cover, { sizes: o.sizes || "(min-width: 980px) 45vw, (min-width: 640px) 50vw, 100vw" })}</div>
    <p class="project-meta"><span>${sectorLabel(p.sector)} · ${esc(p.location)}</span>${draft}</p>
    <h3>${esc(p.title)}</h3>
    ${o.compact ? "" : `<p>${esc(p.summary)}</p>`}
    ${p.role ? `<p class="role">${esc(p.role)}</p>` : ""}
    ${p.attribution ? `<p class="role">${esc(p.attribution)}</p>` : ""}
  </a>
</article>`;
}

function projectsComponent(a) {
  let list = projects.slice();
  if (a.filter) list = list.filter((p) => p.sector === a.filter);
  if (a.exclude) list = list.filter((p) => p.slug !== a.exclude);
  if (a.limit) list = list.slice(0, Number(a.limit));
  const cols = a.cols ? ` cols-${a.cols}` : "";
  const sizes = a.cols === "4" ? "(min-width: 980px) 24vw, (min-width: 640px) 50vw, 100vw" : a.cols === "3" ? "(min-width: 980px) 31vw, (min-width: 640px) 50vw, 100vw" : undefined;
  let filters = "";
  if (a.filters) {
    const sectors = [...new Set(projects.map((p) => p.sector))];
    filters = `<div class="filters" role="group" aria-label="Filter projects">
  <button type="button" class="filter-btn" data-filter="all" aria-pressed="true">All work</button>
  ${sectors.map((s) => `<button type="button" class="filter-btn" data-filter="${s}" aria-pressed="false">${sectorLabel(s)}</button>`).join("\n  ")}
</div>`;
  }
  return `${filters}<div class="project-grid${cols}">\n${list.map((p) => projectCard(p, { compact: a.compact, sizes })).join("\n")}\n</div>`;
}

function insightsComponent(a) {
  const list = a.limit ? insights.slice(0, Number(a.limit)) : insights;
  return `<div class="insight-list">\n${list.map((i) => `<article class="insight-card reveal">
  <a href="/insights/${i.slug}/">
    <div class="media-frame">${img(i.image, { sizes: "(min-width: 760px) 45vw, 100vw" })}</div>
    <p class="article-meta"><span>${esc(i.category)}</span><span>${esc(i.dateLabel || "")}</span>${i.status === "draft" ? '<span class="badge badge-draft">Draft</span>' : ""}</p>
    <h3>${esc(i.title)}</h3>
    <p>${esc(i.excerpt)}</p>
  </a>
</article>`).join("\n")}\n</div>`;
}

function contactForm() {
  return `<form class="form" method="post" action="/contact.php" data-contact${ENV === "preview" ? ' data-preview="true"' : ""} novalidate>
  <h2 id="form">Tell us about your space</h2>
  <p class="muted">A few details help us prepare a useful first conversation.</p>
  <div class="field"><label for="f-name">Your name</label><input id="f-name" type="text" name="name" autocomplete="name" required maxlength="120"></div>
  <div class="field"><label for="f-email">Your email</label><input id="f-email" type="email" name="email" autocomplete="email" required maxlength="160"></div>
  <fieldset class="field">
    <legend>Project type</legend>
    <div class="choices">
      <label class="choice"><input type="radio" name="project_type" value="Hospitality Project" required checked><span>Hospitality</span></label>
      <label class="choice"><input type="radio" name="project_type" value="Residential Project"><span>Residential</span></label>
      <label class="choice"><input type="radio" name="project_type" value="Other / Not Sure"><span>Other / Not sure</span></label>
    </div>
  </fieldset>
  <div class="field"><label for="f-location">Property location <span class="hint">(optional)</span></label><input id="f-location" type="text" name="location" maxlength="160" placeholder="City, property name or address"></div>
  <div class="field"><label for="f-message">Message</label><textarea id="f-message" name="message" required maxlength="5000" placeholder="What is the space, what should it achieve, and when would you like to begin?"></textarea></div>
  <div class="hp-field" aria-hidden="true"><label for="f-website">Website</label><input id="f-website" type="text" name="website" tabindex="-1" autocomplete="off"></div>
  <input type="hidden" name="started" value="">
  <button class="btn" type="submit">Send message</button>
  <div class="form-status" role="status" aria-live="polite"></div>
  <p class="form-note">We reply within two business days. Your details are used only to respond to your inquiry.</p>
</form>`;
}

const STUDIO_SERVICES = [
  ["S01", "Technical Design & Drafting"],
  ["S02", "Kitchen, Cabinetry & Millwork"],
  ["S03", "3D Modeling & Visualization"],
  ["S04", "Interior Design & Design Development"],
  ["S05", "Procurement & Project Support"],
];
const STUDIO_COMPANY_TYPES = ["Architecture firm", "Interior design studio", "Kitchen & cabinetry", "Showroom", "Manufacturer", "Contractor", "Other"];

function studioForm() {
  return `<form class="form" method="post" action="/contact.php" data-contact data-success="Thank you. We will reply within one business day."${ENV === "preview" ? ' data-preview="true"' : ""} novalidate>
  <input type="hidden" name="form_type" value="studio-support">
  <h2 id="form">Tell us what your team needs.</h2>
  <div class="field-row">
    <div class="field"><label for="s-name">Name</label><input id="s-name" type="text" name="name" autocomplete="name" required maxlength="120"></div>
    <div class="field"><label for="s-company">Company</label><input id="s-company" type="text" name="company" autocomplete="organization" required maxlength="160"></div>
  </div>
  <div class="field-row">
    <div class="field"><label for="s-email">Email</label><input id="s-email" type="email" name="email" autocomplete="email" required maxlength="160"></div>
    <div class="field"><label for="s-phone">Phone <span class="hint">(optional)</span></label><input id="s-phone" type="tel" name="phone" autocomplete="tel" maxlength="40"></div>
  </div>
  <div class="field"><label for="s-type">Company type</label><select id="s-type" name="company_type" required>
    <option value="" selected disabled>Select one</option>
    ${STUDIO_COMPANY_TYPES.map((t) => `<option>${esc(t)}</option>`).join("\n    ")}
  </select></div>
  <fieldset class="field">
    <legend>Service needed <span class="hint">(select all that apply)</span></legend>
    <div class="choices choices-services">
      ${STUDIO_SERVICES.map(([c, t]) => `<label class="choice"><input type="checkbox" name="services[]" value="${c} ${esc(t)}"><span><strong>${c}</strong> ${esc(t)}</span></label>`).join("\n      ")}
    </div>
  </fieldset>
  <div class="field"><label for="s-timing">Estimated timing</label><input id="s-timing" type="text" name="timing" maxlength="160" placeholder="Start date, deadline or hours per week"></div>
  <div class="field"><label for="s-message">Project details</label><textarea id="s-message" name="message" required maxlength="5000" placeholder="The project, the scope you need covered and the standards or software you work with."></textarea></div>
  <div class="hp-field" aria-hidden="true"><label for="s-website">Website</label><input id="s-website" type="text" name="website" tabindex="-1" autocomplete="off"></div>
  <input type="hidden" name="started" value="">
  <button class="btn" type="submit">Send</button>
  <div class="form-status" role="status" aria-live="polite"></div>
  <p class="form-note">Your details are used only to respond to your inquiry.</p>
</form>`;
}

function studioBand() {
  return `<section class="section-tight">
  <div class="wrap">
    <div class="studio-band reveal">
      <div><p class="eyebrow">For studios &amp; industry partners</p><h2>Studio Support &amp; Design Partnerships</h2><p>Technical and creative support for architecture firms, interior design studios, manufacturers and industry partners, including white-label work under your standards.</p></div>
      <div class="actions"><a class="btn btn-ghost" href="${STUDIO_PATH}">Studio Support</a></div>
    </div>
  </div>
</section>`;
}

function renderTokens(html, ctx = {}) {
  return html.replace(/\{\{\s*([\w.-]+)([^}]*)\}\}/g, (all, name, rest) => {
    const a = attrs(rest.trim());
    if (name === "img") { const [slug] = rest.trim().split(/\s+/); return img(slug, a); }
    if (name === "projects") return projectsComponent(a);
    if (name === "insights") return insightsComponent(a);
    if (name === "contact-form") return contactForm();
    if (name === "studio-form") return studioForm();
    if (name === "studio-support-band") return pageVisible[STUDIO_PATH] ? studioBand() : "";
    if (name === "figure") { const [slug] = rest.trim().split(/\s+/); return figure(slug, a); }
    if (name.startsWith("site.")) return esc(site[name.slice(5)]);
    if (name.startsWith("ctx.")) return ctx[name.slice(4)] ?? "";
    throw new Error(`Unknown token {{${name}}}`);
  });
}

/* ---------- layout ---------- */
function header(active) {
  const items = site.nav.map((n) => `<li><a href="${n.path}"${active === n.path ? ' aria-current="page"' : ""}>${esc(n.label)}</a></li>`).join("");
  return `<header class="site-header">
  <div class="wrap header-inner">
    <a class="brand" href="/" aria-label="${esc(site.name)} — home"><img src="/assets/brand/logo-charcoal.png" width="900" height="189" alt="${esc(site.name)}"></a>
    <button class="nav-toggle" type="button" aria-expanded="false" aria-controls="site-nav"><span class="nav-toggle-bars" aria-hidden="true"></span><span class="visually-hidden">Open menu</span></button>
    <nav class="site-nav" id="site-nav" aria-label="Main">
      <ul class="nav-list">${items}<li class="nav-cta"><a href="${site.cta.path}"${active === site.cta.path ? ' aria-current="page"' : ""}>${esc(site.cta.label)}</a></li></ul>
      <div class="nav-meta"><a href="mailto:${site.email}">${site.email}</a><a href="tel:${site.phoneHref}">${site.phone}</a><span>${esc(site.location)}</span></div>
    </nav>
  </div>
</header>`;
}

function footer() {
  const year = new Date().getFullYear();
  return `<footer class="site-footer">
  <div class="wrap">
    <div class="footer-grid">
      <div class="footer-brand">
        <img src="/assets/brand/logo-ivory.png" width="900" height="189" alt="${esc(site.name)}" loading="lazy">
        <p>A Miami design-build studio for hospitality and select residential projects — interior design, construction documentation and delivery across South Florida and the Caribbean.</p>
      </div>
      <div><h2>Studio</h2><ul>
        <li><a href="/hospitality/">Hospitality</a></li><li><a href="/portfolio/">Portfolio</a></li><li><a href="/services/">Services</a></li><li><a href="/about/">About</a></li><li><a href="/insights/">Insights</a></li>${pageVisible[STUDIO_PATH] ? `<li><a href="${STUDIO_PATH}">Studio Support</a></li>` : ""}</ul></div>
      <div><h2>Contact</h2><ul>
        <li><a href="mailto:${site.email}">${site.email}</a></li><li><a href="tel:${site.phoneHref}">${site.phone}</a></li><li>${esc(site.location)}</li><li><a href="/contact/">Begin your project</a></li></ul></div>
      <div><h2>Follow</h2><ul>${site.social.map((s) => `<li><a href="${s.url}" rel="noopener" target="_blank">${s.label}</a></li>`).join("")}</ul></div>
    </div>
    <div class="footer-bottom"><span>© ${year} ${esc(site.name)}. All rights reserved.</span><span>Miami, Florida · English / Español</span></div>
  </div>
</footer>`;
}

function jsonLd(meta) {
  const org = {
    "@context": "https://schema.org",
    "@type": "ProfessionalService",
    "@id": `${site.url}/#studio`,
    name: site.name,
    url: `${site.url}/`,
    logo: `${site.url}/assets/brand/icon-512.png`,
    image: `${site.url}/assets/brand/og-default.jpg`,
    email: site.email,
    telephone: `+1-${site.phone}`,
    address: { "@type": "PostalAddress", addressLocality: "Miami", addressRegion: "FL", addressCountry: "US" },
    areaServed: ["Miami", "South Florida", "Caribbean"],
    founder: { "@type": "Person", name: site.founder, jobTitle: "Founder · Lead Designer" },
    knowsLanguage: ["en", "es"],
    sameAs: site.social.map((s) => s.url),
  };
  const blocks = [org];
  if (meta.schema) blocks.push(meta.schema);
  return blocks.map((b) => `<script type="application/ld+json">${JSON.stringify(b)}</script>`).join("\n");
}

function layout(meta, body) {
  const canonical = `${site.url}${meta.path}`;
  const ogImage = meta.ogImage ? `${site.url}/assets/img/${meta.ogImage}` : `${site.url}/assets/brand/og-default.jpg`;
  const robots = ENV === "production" && !meta.noindex ? "index, follow" : "noindex, nofollow";
  const banner = ENV !== "production"
    ? `<div class="env-banner">${ENV === "preview" ? "Preview" : "Staging"} — not the public site. Drafts are marked and stay unpublished until approved.</div>` : "";
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(meta.title)}</title>
<meta name="description" content="${esc(meta.description)}">
<meta name="robots" content="${robots}">
<link rel="canonical" href="${canonical}">
<meta property="og:type" content="${meta.ogType || "website"}">
<meta property="og:site_name" content="${esc(site.name)}">
<meta property="og:title" content="${esc(meta.ogTitle || meta.title)}">
<meta property="og:description" content="${esc(meta.description)}">
<meta property="og:url" content="${canonical}">
<meta property="og:image" content="${ogImage}">
<meta name="twitter:card" content="summary_large_image">
<meta name="theme-color" content="#f7f6f2">
<link rel="icon" href="/favicon.ico" sizes="32x32">
<link rel="icon" href="/assets/brand/icon-192.png" type="image/png" sizes="192x192">
<link rel="apple-touch-icon" href="/assets/brand/icon-180.png">
<link rel="preload" href="/assets/fonts/playfair-display-latin-400-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/assets/css/site.css?v=${BUILD_ID.slice(0, 10)}">
${jsonLd(meta)}
</head>
<body${meta.bodyClass ? ` class="${meta.bodyClass}"` : ""}>
<a class="skip-link" href="#main">Skip to content</a>
${banner}
${header(meta.nav || meta.path)}
<main id="main">
${meta.status === "draft" ? `<div class="wrap"><div class="draft-banner" style="margin-top:1.5rem"><strong>Draft — not published.</strong> ${esc(meta.draftNote || "Pending approval.")}</div></div>` : ""}
${body}
</main>
${footer()}
<script src="/assets/js/site.js?v=${BUILD_ID.slice(0, 10)}" defer></script>
</body>
</html>
`;
}

/* ---------- project & insight pages ---------- */
function projectPage(p, i, list) {
  const prev = list[(i - 1 + list.length) % list.length];
  const next = list[(i + 1) % list.length];
  const draft = p.status === "draft" ? `<div class="draft-banner"><strong>Draft — not published.</strong> ${esc(p.draftNote || "Pending approval.")}</div>` : "";
  const gallery = p.gallery.map((g) => `<figure class="reveal${g.span === 2 ? " span-2" : ""}">${img(g.image, { sizes: g.span === 2 ? "(min-width: 1240px) 1140px, 100vw" : "(min-width: 640px) 50vw, 100vw" })}<figcaption>${esc(g.caption)}</figcaption></figure>`).join("\n");
  const body = `
<section class="page-hero">
  <div class="wrap">
    ${draft}
    <p class="eyebrow">${sectorLabel(p.sector)} · ${esc(p.location)}</p>
    <div class="page-hero-split">
      <h1>${esc(p.title)}</h1>
      <p class="lead">${esc(p.summary)}</p>
    </div>
    <dl class="project-facts">
      ${p.attribution ? `<div><dt>Context</dt><dd>${esc(p.attribution)}</dd></div>` : ""}
      ${p.role ? `<div><dt>Role</dt><dd>${esc(p.role)}</dd></div>` : ""}
      <div><dt>${/^with /i.test(p.client) ? "Credit" : "Client"}</dt><dd>${esc(p.client)}</dd></div>
      <div><dt>Scope</dt><dd>${esc(p.scope)}</dd></div>
      <div><dt>Location</dt><dd>${esc(p.location)}</dd></div>
    </dl>
  </div>
</section>
<section class="section-tight">
  <div class="wrap grid-2 align-start">
    <div class="prose">${p.body.map((t) => `<p>${esc(t)}</p>`).join("")}</div>
    <div><h2 class="h4" style="font-size:var(--step-1)">Project highlights</h2><ul class="checklist">${p.highlights.map((h) => `<li>${esc(h)}</li>`).join("")}</ul></div>
  </div>
</section>
<section class="section-tight">
  <div class="wrap"><div class="gallery">${gallery}</div></div>
</section>
<section class="section-tight">
  <div class="wrap">
    <nav class="project-nav" aria-label="More projects">
      <a href="/portfolio/${prev.slug}/"><span>Previous project</span><strong>${esc(prev.title)}</strong></a>
      <a class="next" href="/portfolio/${next.slug}/"><span>Next project</span><strong>${esc(next.title)}</strong></a>
    </nav>
  </div>
</section>
${ctaBand(p.sector === "hospitality" ? "Planning a hospitality renovation or new build?" : "Planning a renovation with a clear vision?", p.sector === "hospitality" ? "Let’s talk about your property" : "Tell us about your space")}`;
  return layout({
    path: `/portfolio/${p.slug}/`, nav: "/portfolio/",
    title: `${p.title} | ${sectorLabel(p.sector)} Design-Build | Gomez Leon`,
    description: p.summary.length > 158 ? p.summary.slice(0, 155).replace(/\s+\S*$/, "") + "…" : p.summary,
    ogImage: largestFile(p.cover),
    noindex: p.status === "draft",
    schema: { "@context": "https://schema.org", "@type": "CreativeWork", name: p.title, about: p.type, locationCreated: p.location, creator: { "@id": `${site.url}/#studio` } },
  }, body);
}

function ctaBand(title, button) {
  return `<section class="cta-band bg-olive section">
  <div class="bg" aria-hidden="true">${img("texture-olive", { alt: "", sizes: "100vw" })}</div>
  <div class="wrap">
    <p class="eyebrow">Begin your project</p>
    <h2>${esc(title)}</h2>
    <div class="actions"><a class="btn" href="/contact/">${esc(button)}</a><a class="text-link" href="tel:${site.phoneHref}">Call ${site.phone}</a></div>
  </div>
</section>`;
}

function insightPage(i) {
  const draft = i.status === "draft" ? `<div class="draft-banner"><strong>Draft — not published.</strong> ${esc(i.draftNote || "Pending approval.")}</div>` : "";
  const body = `
<article>
  <header class="page-hero">
    <div class="wrap wrap-narrow">
      ${draft}
      <p class="article-meta"><span>${esc(i.category)}</span><span>${esc(i.dateLabel || "")}</span></p>
      <h1 style="max-width:22ch">${esc(i.title)}</h1>
      <p class="lead">${esc(i.excerpt)}</p>
    </div>
  </header>
  <div class="wrap wrap-narrow">
    <figure class="article-figure">${img(i.image, { sizes: "(min-width: 860px) 860px, 100vw", eager: true })}</figure>
    <div class="prose">${renderTokens(i.body)}</div>
    <p style="margin-top:3rem"><a class="text-link" href="/insights/">All insights</a></p>
  </div>
</article>
${ctaBand(i.ctaTitle || "Need more than a mood board?", i.ctaButton || "Start the conversation")}`;
  return layout({
    path: `/insights/${i.slug}/`, nav: "/insights/", title: i.seoTitle || `${i.title} | Gomez Leon`, description: i.description || i.excerpt,
    ogType: "article", ogImage: largestFile(i.image),
    noindex: i.status === "draft",
    schema: { "@context": "https://schema.org", "@type": "Article", headline: i.title, datePublished: i.date, author: { "@type": "Person", name: site.founder }, publisher: { "@id": `${site.url}/#studio` } },
  }, body);
}

/* ---------- link rewriting ---------- */
function relativize(html, pagePath) {
  const depth = pagePath.split("/").filter(Boolean).length;
  const up = depth ? "../".repeat(depth) : "./";
  return html.replace(/(href|src|action)="\/(?!\/)([^"]*)"/g, (m, attr, rest) => {
    let target = rest;
    if (ENV === "preview" && attr === "href" && (target === "" || target.endsWith("/") || /\/#/.test(target) || target.startsWith("#"))) {
      target = target.replace(/(^|\/)(#.*)?$/, (mm, slash, hash) => `${slash}index.html${hash || ""}`);
    }
    return `${attr}="${up}${target}"`;
  }).replace(/srcset="([^"]*)"/g, (m, set) => `srcset="${set.replace(/(^|,\s*)\/(?!\/)/g, `$1${up}`)}"`);
}

/* ---------- write ---------- */
function writePage(pagePath, html) {
  const file = path.join(OUT, pagePath, "index.html");
  fs.mkdirSync(path.dirname(file), { recursive: true });
  fs.writeFileSync(file, relativize(html, pagePath));
  built.push(pagePath);
}
function copyDir(src, dst) {
  fs.mkdirSync(dst, { recursive: true });
  for (const e of fs.readdirSync(src, { withFileTypes: true })) {
    const s = path.join(src, e.name), d = path.join(dst, e.name);
    e.isDirectory() ? copyDir(s, d) : fs.copyFileSync(s, d);
  }
}

fs.rmSync(OUT, { recursive: true, force: true });
const built = [];
const draftPages = [];
copyDir(path.join(ROOT, "src/assets"), path.join(OUT, "assets"));
fs.copyFileSync(path.join(ROOT, "src/assets/brand/favicon.ico"), path.join(OUT, "favicon.ico"));

for (const f of fs.readdirSync(path.join(ROOT, "src/pages")).filter((f) => f.endsWith(".html"))) {
  const { meta, body } = parsePage(read(`src/pages/${f}`), f);
  if (meta.status === "draft" && !SHOW_DRAFTS) continue;
  if (meta.status === "draft") {
    meta.noindex = true;
    draftPages.push(meta.path);
  }
  if (meta.path === "/404/") {
    fs.writeFileSync(path.join(OUT, "404.html"), layout({ ...meta, noindex: true }, renderTokens(body)).replace(/(href|src|action)="\/(?!\/)/g, '$1="/'));
    continue;
  }
  writePage(meta.path, layout(meta, renderTokens(body)));
}
const visibleProjects = projects;
visibleProjects.forEach((p, i, list) => writePage(`/portfolio/${p.slug}/`, projectPage(p, i, list)));
insights.forEach((i) => writePage(`/insights/${i.slug}/`, insightPage(i)));

/* Hostinger server files (not used by the disk preview) */
if (ENV !== "preview") {
  const publicDir = path.join(ROOT, "public");
  for (const f of fs.readdirSync(publicDir)) {
    if (f === "htaccess.template") continue;
    const s = path.join(publicDir, f);
    fs.statSync(s).isDirectory() ? copyDir(s, path.join(OUT, f)) : fs.copyFileSync(s, path.join(OUT, f));
  }
  const legacy = Object.entries(images).filter(([, v]) => v.legacy).map(([slug, v]) => {
    const w = Math.max(...v.widths.map((x) => Math.min(x, imageSizes[slug].w)));
    return `RewriteRule ^wp-content/uploads/${v.legacy.replace(/\./g, "\\.")}$ /assets/img/${slug}-${w}.webp [R=301,L]`;
  }).join("\n");
  let ht = read("public/htaccess.template")
    .replace("# {{LEGACY_IMAGE_REDIRECTS}}", legacy)
    .replace("# {{ENV_HEADERS}}", ENV === "production" ? "" : 'Header set X-Robots-Tag "noindex, nofollow"');
  fs.writeFileSync(path.join(OUT, ".htaccess"), ht);
  fs.writeFileSync(path.join(OUT, "robots.txt"), ENV === "production"
    ? `User-agent: *\nAllow: /\n\nSitemap: ${site.url}/sitemap.xml\n`
    : "User-agent: *\nDisallow: /\n");
  const indexable = built.filter((p) => {
    const pr = allProjects.find((x) => `/portfolio/${x.slug}/` === p); if (pr && pr.status !== "published") return false;
    const ins = insights.find((x) => `/insights/${x.slug}/` === p); if (ins && ins.status !== "published") return false;
    if (draftPages.includes(p)) return false;
    return true;
  });
  fs.writeFileSync(path.join(OUT, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${indexable.map((p) => `  <url><loc>${site.url}${p}</loc><lastmod>${BUILD_ID.slice(0, 10)}</lastmod></url>`).join("\n")}\n</urlset>\n`);
}
fs.writeFileSync(path.join(OUT, "build-info.json"), JSON.stringify({ env: ENV, drafts: SHOW_DRAFTS, built: BUILD_ID, commit: process.env.GITHUB_SHA || null, pages: built }, null, 2));
console.log(`Built ${built.length} pages → ${path.relative(ROOT, OUT)} (env=${ENV}, drafts=${SHOW_DRAFTS})`);
