// 뮤즈가 원고함으로 보낸 글(content/<사이트>/src/content/blog/en/*.md)을 각 사이트의 /guides/ 로 만든다.
// pubDate가 지난 글만 공개한다. 계산기 index.html은 건드리지 않는다.
// 실행: npm ci && node tools/build.mjs   (GitHub Actions가 09:00·18:00 KST와 글이 올라올 때 실행)
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Marked } from "marked";

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
export const SITES = {
  "yard-ledger": { name: "Yard Ledger", url: "https://yard-ledger.pages.dev", ink: "#103f38", pop: "#c5ee94", tint: "#ebf5e6", tool: "Landscape material calculator", about: "Plain-English guides to mulch, gravel and soil orders for US homeowners." },
  "plank-plan": { name: "Plank Plan", url: "https://plank-plan.pages.dev", ink: "", pop: "", tint: "", tool: "Flooring box calculator", about: "Plain-English guides to measuring rooms and ordering flooring." },
  "margin-bench": { name: "Margin Bench", url: "https://margin-bench-3qx.pages.dev", ink: "", pop: "", tint: "", tool: "Target price calculator", about: "Plain-English guides to pricing, fees and margins for US online sellers." },
};
const NOW = process.env.BUILD_NOW ? Date.parse(process.env.BUILD_NOW) : Date.now();
const esc = (s) => String(s ?? "").replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const safeUrl = (u) => (/^(https?:|mailto:|\/|#|\.)/i.test(String(u).trim()) ? String(u).trim() : "#");

export function parse(text) {
  const m = /^\uFEFF?---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
  if (!m) throw new Error("frontmatter(---) missing");
  const d = {}; let key = null;
  for (const line of m[1].split(/\r?\n/)) {
    const li = /^\s+-\s+(.*)$/.exec(line);
    if (li && key) { (Array.isArray(d[key]) ? d[key] : (d[key] = [])).push(unq(li[1])); continue; }
    const kv = /^([A-Za-z_][\w-]*):\s*(.*)$/.exec(line);
    if (kv) { key = kv[1]; d[key] = unq(kv[2]); }
  }
  return { data: d, body: m[2] };
}
const unq = (v) => { v = v.trim(); const q = /^(["'])([\s\S]*)\1$/.exec(v); return q ? q[2].replace(/\\"/g, '"') : v; };

const md = new Marked({ gfm: true });
md.use({ renderer: {
  html(t) { return esc(t.text); }, // 원고 속 HTML은 글자로만 보이게(스크립트 주입 방지)
  link(t) { const u = safeUrl(t.href); const ext = /^https?:/i.test(u); return `<a href="${esc(u)}"${ext ? ' rel="noopener"' : ""}>${this.parser.parseInline(t.tokens)}</a>`; },
  image(t) { return `<img src="${esc(safeUrl(t.href))}" alt="${esc(t.text)}" loading="lazy" decoding="async">`; },
  table(t) { const row = (cells, tag) => `<tr>${cells.map((c) => `<${tag}>${this.parser.parseInline(c.tokens)}</${tag}>`).join("")}</tr>`; return `<div class="tw"><table><thead>${row(t.header, "th")}</thead><tbody>${t.rows.map((r) => row(r, "td")).join("")}</tbody></table></div>`; },
} });

function colors(key) {
  const s = SITES[key]; if (s.ink) return s;
  const html = fs.readFileSync(path.join(ROOT, key, "index.html"), "utf8");
  const r = /:root\{--ink:([^;]+);--pop:([^;]+);--tint:([^}]+)\}/.exec(html) || [];
  return { ...s, ink: r[1] || "#1d3a36", pop: r[2] || "#c5ee94", tint: r[3] || "#eef5ea" };
}

function shell(s, { title, desc, canonical, body, ld, type = "website", image }) {
  return `<!doctype html><html lang="en-US"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>${esc(title)}</title><meta name="description" content="${esc(desc)}"><link rel="canonical" href="${esc(canonical)}"><meta property="og:type" content="${type}"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}"><meta property="og:url" content="${esc(canonical)}">${image ? `<meta property="og:image" content="${esc(image)}">` : ""}<link rel="alternate" type="application/rss+xml" title="${esc(s.name)}" href="/rss.xml">${ld ? `<script type="application/ld+json">${JSON.stringify(ld).replace(/</g, "\\u003c")}</script>` : ""}<style>:root{--ink:${s.ink};--pop:${s.pop};--tint:${s.tint}}*{box-sizing:border-box}body{margin:0;background:#f6f7f6;color:#1c292a;font:1.05rem/1.7 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,sans-serif}header{background:#fff;border-bottom:1px solid #dde3e0}header>div,main,footer{max-width:760px;margin:auto;padding:0 20px}header>div{height:66px;display:flex;align-items:center;justify-content:space-between}header a{color:var(--ink);text-decoration:none;font-weight:650}header nav{display:flex;gap:18px;font-size:.95rem}main{padding-top:34px;padding-bottom:30px}h1{font-size:clamp(1.8rem,4.6vw,2.6rem);line-height:1.15;letter-spacing:-.03em;margin:0 0 12px}h2{font-size:1.4rem;line-height:1.3;margin:38px 0 10px;color:var(--ink)}h3{font-size:1.12rem;margin:26px 0 6px}a{color:var(--ink)}img{max-width:100%;height:auto;border-radius:14px;margin:18px 0}.meta{color:#5a6a67;font-size:.92rem;margin-bottom:22px}.tw{overflow-x:auto;margin:18px 0}table{border-collapse:collapse;min-width:100%;font-size:.96rem;background:#fff}th,td{border:1px solid #dce2df;padding:9px 11px;text-align:left;vertical-align:top}th{background:var(--tint)}blockquote{margin:18px 0;padding:4px 16px;border-left:4px solid var(--ink);background:var(--tint)}.cta{display:block;margin:30px 0;padding:18px 20px;border-radius:14px;background:var(--ink);color:#fff;text-decoration:none;font-weight:600}.list{list-style:none;padding:0}.list li{padding:16px 0;border-bottom:1px solid #dde3e0}.list a{font-size:1.15rem;font-weight:650;text-decoration:none}.list p{margin:4px 0 0;color:#465653}footer{padding-top:18px;padding-bottom:40px;color:#586864;font-size:.88rem;border-top:1px solid #dde3e0}</style></head><body><header><div><a href="/">${esc(s.name)}</a><nav><a href="/">Calculator</a><a href="/guides/">Guides</a></nav></div></header><main>${body}</main><footer>${esc(s.name)} · Prices in guides are examples in USD. Check your own supplier before you order.</footer><script defer src="https://site-hub.jnarada.workers.dev/t.js" data-site="${s.key}"></script></body></html>`;
}

const rfc = (t) => new Date(t).toUTCString();
const write = (f, c) => { fs.mkdirSync(path.dirname(f), { recursive: true }); if (!fs.existsSync(f) || fs.readFileSync(f, "utf8") !== c) fs.writeFileSync(f, c); };

export function buildSite(key) {
  const s = { ...colors(key), key }, out = path.join(ROOT, key), src = path.join(ROOT, "content", key);
  const dir = path.join(src, "src/content/blog/en"), problems = [], posts = [];
  for (const f of fs.existsSync(dir) ? fs.readdirSync(dir).filter((x) => x.endsWith(".md")).sort() : []) {
    try {
      const { data, body } = parse(fs.readFileSync(path.join(dir, f), "utf8"));
      const slug = f.replace(/\.md$/, "").replace(/^\d{4}-\d{2}-\d{2}-/, "");
      if (!/^[a-z0-9][a-z0-9-]*$/.test(slug)) throw new Error("bad slug");
      const at = Date.parse(data.pubDate || data.date || "");
      if (!data.title || !data.description) throw new Error("title/description missing");
      if (isNaN(at)) throw new Error("pubDate missing");
      posts.push({ slug, at, title: data.title, desc: data.description, body, hero: data.heroImage || data.image || "", alt: data.heroAlt || data.imageAlt || "", updated: Date.parse(data.updatedDate || "") || at });
    } catch (e) { problems.push(`${key}/${f}: ${e.message}`); }
  }
  const live = posts.filter((p) => p.at <= NOW).sort((a, b) => b.at - a.at);
  const gdir = path.join(out, "guides");
  const keep = new Set(live.map((p) => p.slug));
  if (fs.existsSync(gdir)) for (const d of fs.readdirSync(gdir)) if (d !== "index.html" && !keep.has(d)) fs.rmSync(path.join(gdir, d), { recursive: true });
  const imgs = new Set();
  for (const p of live) {
    const url = `${s.url}/guides/${p.slug}/`;
    let html = md.parse(p.body.replace(/^\s*#\s+.+\r?\n/, "")); // 본문 맨 앞 H1은 제목과 겹쳐서 뺀다
    for (const m of (html + ` src="${p.hero}"`).matchAll(/src="\/images\/([^"?#]+)"/g)) imgs.add(m[1]);
    const day = new Date(p.at + 9 * 3600e3).toISOString().slice(0, 10);
    const hero = p.hero ? `<img src="${esc(safeUrl(p.hero))}" alt="${esc(p.alt || p.title)}">` : "";
    const abs = p.hero.startsWith("/") ? s.url + p.hero : p.hero;
    write(path.join(gdir, p.slug, "index.html"), shell(s, { title: `${p.title} | ${s.name}`, desc: p.desc, canonical: url, type: "article", image: abs || undefined,
      ld: { "@context": "https://schema.org", "@type": "Article", headline: p.title, description: p.desc, datePublished: new Date(p.at).toISOString(), dateModified: new Date(p.updated).toISOString(), mainEntityOfPage: url, author: { "@type": "Organization", name: s.name }, publisher: { "@type": "Organization", name: s.name }, ...(abs ? { image: abs } : {}) },
      body: `<article><h1>${esc(p.title)}</h1><p class="meta">Published ${day}</p>${hero}${html}</article><a class="cta" href="/">Open the ${esc(s.tool.toLowerCase())}</a>` }));
  }
  write(path.join(gdir, "index.html"), shell(s, { title: `Guides | ${s.name}`, desc: s.about, canonical: `${s.url}/guides/`,
    body: `<h1>Guides</h1><p class="meta">${esc(s.about)}</p>${live.length ? `<ul class="list">${live.map((p) => `<li><a href="/guides/${p.slug}/">${esc(p.title)}</a><p>${esc(p.desc)}</p></li>`).join("")}</ul>` : `<p>New guides are on the way. Meanwhile, try the <a href="/">calculator</a>.</p>`}` }));
  for (const i of imgs) { const from = path.join(src, "public/images", i); if (i.includes("..")) continue; if (fs.existsSync(from)) { const to = path.join(out, "images", i); fs.mkdirSync(path.dirname(to), { recursive: true }); fs.copyFileSync(from, to); } else problems.push(`${key}: image missing /images/${i}`); }
  const urls = [[`${s.url}/`, null], ...(live.length ? [[`${s.url}/guides/`, live[0].at]] : []), ...live.map((p) => [`${s.url}/guides/${p.slug}/`, p.updated])];
  write(path.join(out, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map(([u, t]) => `<url><loc>${esc(u)}</loc>${t ? `<lastmod>${new Date(t).toISOString().slice(0, 10)}</lastmod>` : ""}</url>`).join("\n")}\n</urlset>\n`);
  write(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${s.url}/sitemap.xml\n`);
  write(path.join(out, "rss.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>${esc(s.name)}</title><link>${s.url}/</link><description>${esc(s.about)}</description>${live.slice(0, 300).map((p) => `<item><title>${esc(p.title)}</title><link>${s.url}/guides/${p.slug}/</link><guid>${s.url}/guides/${p.slug}/</guid><pubDate>${rfc(p.at)}</pubDate><description>${esc(p.desc)}</description></item>`).join("")}</channel></rss>\n`);
  write(path.join(out, "404.html"), shell(s, { title: `Page not found | ${s.name}`, desc: "Page not found.", canonical: `${s.url}/`, body: `<h1>Page not found</h1><p>Try the <a href="/">calculator</a> or browse the <a href="/guides/">guides</a>.</p>` }));
  return { key, total: posts.length, live: live.length, problems };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const res = Object.keys(SITES).map(buildSite);
  for (const r of res) { console.log(`${r.key}: ${r.live} live / ${r.total} total`); r.problems.forEach((p) => console.log("  ! " + p)); }
}
