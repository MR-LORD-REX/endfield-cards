import { cpSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, posix, relative, resolve, sep } from "node:path";
import { fileURLToPath } from "node:url";

import { pages, sections, site } from "../docs/assets/js/navigation.js";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const require = createRequire(import.meta.url);
const { marked } = require("../docs/assets/vendor/marked.umd.js");
const escapeHTML = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;",
})[character]);
const directory = (page) => page.id === "overview" ? "" : `${page.id}/`;
const prefix = (page) => "../".repeat(directory(page).split("/").filter(Boolean).length);
const linkTo = (page, target, section = "") => `${posix.relative(directory(page), directory(target)) || "."}/${section ? `#${encodeURIComponent(section)}` : ""}`;
const headingID = (text) => text.toLowerCase().normalize("NFKC").trim()
  .replace(/[^\p{L}\p{N}\s_-]/gu, "").replace(/\s+/g, "-").replace(/^-+|-+$/g, "") || "section";

function textContent(html) {
  const entities = { amp: "&", lt: "<", gt: ">", quot: '"', apos: "'" };
  return html.replace(/<[^>]*>/g, "").replace(/&(#x[\da-f]+|#\d+|amp|lt|gt|quot|apos);/gi, (entity, name) => {
    if (!name.startsWith("#")) return entities[name.toLowerCase()] || entity;
    return String.fromCodePoint(name[1].toLowerCase() === "x" ? parseInt(name.slice(2), 16) : Number(name.slice(1)));
  });
}

function setContent(html, tag, id, content) {
  const pattern = new RegExp(`(<${tag}\\b[^>]*\\bid="${id}"[^>]*>)[\\s\\S]*?(<\\/${tag}>)`);
  if (!pattern.test(html)) throw new Error(`Missing template element: ${id}`);
  return html.replace(pattern, (_, opening, closing) => `${opening}${content}${closing}`);
}

function pngSize(path) {
  const bytes = readFileSync(path);
  if (bytes.subarray(0, 8).toString("hex") !== "89504e470d0a1a0a") throw new Error(`Not a PNG: ${path}`);
  return { width: bytes.readUInt32BE(16), height: bytes.readUInt32BE(20) };
}

function renderArticle(page, markdown, siteURL) {
  const sourceURL = new URL(page.path, siteURL);
  const bySource = new Map(pages.map((candidate) => [new URL(candidate.path, siteURL).href, candidate]));
  const headings = [];
  const used = new Map();
  const renderer = new marked.Renderer();
  function contentLink(href) {
    if (href.startsWith("#")) return href;
    const preview = href.match(/^(?:\.{1,2}\/)*examples\/output\/(.+)$/);
    if (preview) return `${prefix(page)}examples/output/${preview[1]}`;
    const target = new URL(href, sourceURL);
    if (!["http:", "https:", "mailto:", "tel:"].includes(target.protocol)) return "#";
    const section = target.hash.slice(1);
    target.hash = "";
    const internal = bySource.get(target.href);
    return internal ? linkTo(page, internal, decodeURIComponent(section)) : new URL(href, sourceURL).href;
  }
  renderer.heading = function ({ tokens, depth }) {
    const content = this.parser.parseInline(tokens);
    const title = textContent(content);
    const slug = headingID(title);
    const duplicate = used.get(slug) || 0;
    used.set(slug, duplicate + 1);
    const id = duplicate ? `${slug}-${duplicate}` : slug;
    if (depth === 2 || depth === 3) headings.push({ title, id, depth });
    return `<h${depth} id="${escapeHTML(id)}">${content}</h${depth}>\n`;
  };
  renderer.link = function ({ href, title, tokens }) {
    const target = contentLink(href);
    const external = /^https?:/.test(target) && new URL(target).origin !== new URL(siteURL).origin;
    return `<a href="${escapeHTML(target)}"${title ? ` title="${escapeHTML(title)}"` : ""}${external ? ' target="_blank" rel="noopener noreferrer"' : ""}>${this.parser.parseInline(tokens)}</a>`;
  };
  renderer.image = function ({ href, title, text }) {
    const preview = href.match(/^(?:\.{1,2}\/)*examples\/output\/(.+)$/);
    const dimensions = preview ? pngSize(resolve(root, "examples/output", preview[1])) : null;
    return `<img src="${escapeHTML(contentLink(href))}" alt="${escapeHTML(text)}"${title ? ` title="${escapeHTML(title)}"` : ""}${dimensions ? ` width="${dimensions.width}" height="${dimensions.height}"` : ""} loading="lazy" decoding="async">`;
  };
  const html = marked.parse(markdown, { gfm: true, renderer });
  const readingTime = Math.max(1, Math.ceil(textContent(html).split(/\s+/).length / 200));
  const toc = headings.map(({ title, id, depth }) => `<a class="toc-link${depth === 3 ? " subheading" : ""}" href="#${escapeHTML(id)}" data-heading="${escapeHTML(id)}">${escapeHTML(title)}</a>`).join("\n");
  return { html, toc, readingTime };
}

function navigation(page) {
  return sections.map((section) => `<div class="nav-section"><p class="nav-group-title">${escapeHTML(section.title)}</p>${section.pages.map((target) => `<a class="nav-page" href="${linkTo(page, target)}" data-page="${escapeHTML(target.id)}"${target.id === page.id ? ' aria-current="page"' : ""}>${escapeHTML(target.title)}</a>`).join("")}</div>`).join("\n");
}

function pagination(page) {
  const index = pages.findIndex((candidate) => candidate.id === page.id);
  return [[-1, "← Previous", "previous"], [1, "Next →", "next"]].flatMap(([offset, label, direction]) => {
    const target = pages[index + offset];
    return target ? [`<a class="pagination-link ${direction}" href="${linkTo(page, target)}"><small>${label}</small><span>${escapeHTML(target.title)}</span></a>`] : [];
  }).join("\n");
}

function metadata(page, siteURL) {
  const canonical = new URL(directory(page), siteURL).href;
  const image = `examples/output/${page.image || "character/1.png"}`;
  const imageURL = new URL(image, siteURL).href;
  const imageLabel = (page.image || "character/1.png").split("/")[0].replaceAll("_", " ");
  const imageAlt = `Arknights: Endfield ${imageLabel} card generated with endfield-cards`;
  const dimensions = pngSize(resolve(root, image));
  const websiteID = `${siteURL}#website`;
  const softwareID = `${siteURL}#software`;
  const structured = {
    "@context": "https://schema.org",
    "@graph": [
      { "@type": "WebSite", "@id": websiteID, url: siteURL, name: site.name, inLanguage: "en" },
      {
        "@type": "SoftwareSourceCode", "@id": softwareID, name: site.name, url: siteURL,
        description: pages[0].description, programmingLanguage: "Python", runtimePlatform: "Python 3.11+",
        codeRepository: site.repository, license: "https://spdx.org/licenses/GPL-3.0-only.html",
      },
      {
        "@type": page.id === "gallery" ? "CollectionPage" : "WebPage", "@id": `${canonical}#webpage`,
        url: canonical, name: page.seoTitle, description: page.description, inLanguage: "en",
        isPartOf: { "@id": websiteID }, about: { "@id": softwareID }, image: imageURL,
        ...(page.id === "overview" ? {} : { breadcrumb: { "@id": `${canonical}#breadcrumb` } }),
      },
      ...(page.id === "overview" ? [] : [{
        "@type": "BreadcrumbList", "@id": `${canonical}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Endfield Cards", item: siteURL },
          { "@type": "ListItem", position: 2, name: page.title, item: canonical },
        ],
      }]),
    ],
  };
  return [
    `<link rel="canonical" href="${escapeHTML(canonical)}" />`,
    `<link rel="sitemap" type="application/xml" href="${prefix(page)}sitemap.xml" />`,
    '<meta name="robots" content="index, follow, max-image-preview:large" />',
    '<meta property="og:type" content="website" />',
    '<meta property="og:locale" content="en_US" />',
    `<meta property="og:site_name" content="${escapeHTML(site.name)}" />`,
    `<meta property="og:title" content="${escapeHTML(page.seoTitle)}" />`,
    `<meta property="og:description" content="${escapeHTML(page.description)}" />`,
    `<meta property="og:url" content="${escapeHTML(canonical)}" />`,
    `<meta property="og:image" content="${escapeHTML(imageURL)}" />`,
    `<meta property="og:image:alt" content="${escapeHTML(imageAlt)}" />`,
    `<meta property="og:image:width" content="${dimensions.width}" />`,
    `<meta property="og:image:height" content="${dimensions.height}" />`,
    '<meta name="twitter:card" content="summary_large_image" />',
    `<meta name="twitter:title" content="${escapeHTML(page.seoTitle)}" />`,
    `<meta name="twitter:description" content="${escapeHTML(page.description)}" />`,
    `<meta name="twitter:image" content="${escapeHTML(imageURL)}" />`,
    `<meta name="twitter:image:alt" content="${escapeHTML(imageAlt)}" />`,
    '<script type="application/ld+json">' + JSON.stringify(structured).replace(/</g, "\\u003c") + "</script>",
  ].join("\n    ");
}

export function buildSite({ outputDirectory = resolve(root, "_site"), siteURL = site.url } = {}) {
  const baseURL = new URL(siteURL.endsWith("/") ? siteURL : `${siteURL}/`);
  if (!["http:", "https:"].includes(baseURL.protocol) || baseURL.search || baseURL.hash) {
    throw new Error("The documentation site URL must be an HTTP(S) URL without a query or fragment.");
  }
  siteURL = baseURL.href;
  const output = resolve(outputDirectory);
  const docs = resolve(root, "docs");
  if (output === root || root.startsWith(output + sep) || output === docs || output.startsWith(docs + sep)) {
    throw new Error("The documentation output must not overwrite the repository or documentation sources.");
  }
  const template = readFileSync(resolve(docs, "index.html"), "utf8");
  cpSync(docs, output, { recursive: true });
  cpSync(resolve(root, "examples/output"), resolve(output, "examples/output"), { recursive: true });
  for (const page of pages) {
    if (!page.seoTitle || !page.description) throw new Error(`Missing search metadata: ${page.id}`);
    const markdown = readFileSync(resolve(docs, page.path), "utf8");
    const article = renderArticle(page, markdown, siteURL);
    let html = template
      .replace('<html lang="en" data-theme="light">', `<html lang="en" data-theme="light" data-static-docs data-site-url="${escapeHTML(siteURL)}">`)
      .replace(/<meta name="description"[^>]*>/, () => `<meta name="description" content="${escapeHTML(page.description)}" />`)
      .replace(/<title>[\s\S]*?<\/title>/, () => `<title>${escapeHTML(page.seoTitle)}</title>\n    ${metadata(page, siteURL)}`)
      .replace(/\b(href|src)="assets\//g, `$1="${prefix(page)}assets/`)
      .replace('id="article" aria-busy="true"', `id="article" aria-busy="false" data-page="${page.id}" data-reading-time="${article.readingTime}"`)
      .replaceAll('href="#/overview"', `href="${linkTo(page, pages[0])}"`)
      .replaceAll('href="#/gallery"', `href="${linkTo(page, pages.find((candidate) => candidate.id === "gallery"))}"`)
      .replace('href="overview.md"', `href="${prefix(page)}${page.path}"`)
      .replace(/<noscript>[\s\S]*?<\/noscript>/, '<noscript><div class="noscript-message">You can read every page without JavaScript. Enable it to use documentation search and copy buttons.</div></noscript>');
    html = setContent(html, "article", "article", article.html);
    html = setContent(html, "nav", "navigation", navigation(page));
    html = setContent(html, "nav", "table-of-contents", article.toc);
    html = setContent(html, "nav", "page-pagination", pagination(page));
    html = setContent(html, "span", "breadcrumb", escapeHTML(`${page.section} / ${page.title}`));
    html = setContent(html, "span", "reading-time", `${article.readingTime} min read`);
    const destination = resolve(output, directory(page), "index.html");
    mkdirSync(dirname(destination), { recursive: true });
    writeFileSync(destination, html);
  }
  const urls = pages.map((page) => new URL(directory(page), siteURL).href);
  writeFileSync(resolve(output, "sitemap.xml"), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.map((url) => `  <url><loc>${escapeHTML(url)}</loc></url>`).join("\n")}\n</urlset>\n`);
  writeFileSync(resolve(output, "robots.txt"), `User-agent: *\nAllow: /\n\nSitemap: ${new URL("sitemap.xml", siteURL).href}\n`);
  writeFileSync(resolve(output, ".nojekyll"), "");
  return { output, pages: urls.length, siteURL };
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const built = buildSite({ outputDirectory: process.argv[2], siteURL: process.env.DOCS_SITE_URL || site.url });
  console.log(`Built ${built.pages} static documentation pages in ${relative(root, built.output)} for ${built.siteURL}`);
}
