import assert from "node:assert/strict";
import { existsSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, dirname, join, resolve } from "node:path";
import { after, before, test } from "node:test";
import { fileURLToPath } from "node:url";

import { pages, site } from "../docs/assets/js/navigation.js";
import { buildSite } from "../tools/build_docs.mjs";

const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const temporary = mkdtempSync(join(tmpdir(), "endfield-docs-"));
const output = join(temporary, "site");
const directory = (page) => page.id === "overview" ? "" : `${page.id}/`;
const readPage = (page) => readFileSync(join(output, directory(page), "index.html"), "utf8");
const decodeHTML = (value) => value.replaceAll("&amp;", "&").replaceAll("&quot;", '"').replaceAll("&#39;", "'");
const attribute = (tag, name) => {
  const match = tag.match(new RegExp(`(?:^|\\s)${name}="([^"]*)"`));
  return match ? decodeHTML(match[1]) : null;
};

before(() => buildSite({ outputDirectory: output }));
after(() => {
  assert.equal(dirname(temporary), resolve(tmpdir()));
  assert.match(basename(temporary), /^endfield-docs-/);
  rmSync(temporary, { recursive: true, force: true });
});

for (const page of pages) {
  test(`${page.id}: serves complete content, unique metadata and crawlable links`, () => {
    const html = readPage(page);
    const canonical = new URL(directory(page), site.url).href;
    assert.match(html, /data-static-docs/);
    assert.equal((html.match(/<h1\b/g) || []).length, 1);
    assert.doesNotMatch(html, /Loading documentation/);
    assert.doesNotMatch(html, /href="#\//);
    const title = html.match(/<title>([\s\S]*?)<\/title>/)[1];
    assert.equal(decodeHTML(title), page.seoTitle);
    assert.ok(page.description.length >= 80 && page.description.length <= 160, page.description);
    const canonicalTag = html.match(/<link rel="canonical"[^>]*>/g);
    assert.equal(canonicalTag.length, 1);
    assert.equal(attribute(canonicalTag[0], "href"), canonical);
    const metas = [...html.matchAll(/<meta\b[^>]*>/g)].map(([tag]) => tag);
    const meta = (name) => attribute(metas.find((tag) => attribute(tag, "name") === name || attribute(tag, "property") === name), "content");
    assert.equal(meta("description"), page.description);
    assert.equal(meta("og:title"), page.seoTitle);
    assert.equal(meta("og:description"), page.description);
    assert.equal(meta("og:url"), canonical);
    assert.equal(meta("twitter:title"), page.seoTitle);
    assert.equal(meta("twitter:card"), "summary_large_image");
    assert.match(meta("robots"), /^index, follow/);
    const graph = JSON.parse(html.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/)[1]);
    assert.equal(graph["@context"], "https://schema.org");
    const webpage = graph["@graph"].find((entity) => ["WebPage", "CollectionPage"].includes(entity["@type"]));
    assert.equal(webpage.url, canonical);
    assert.equal(webpage.description, page.description);
    assert.ok(graph["@graph"].some((entity) => entity["@type"] === "SoftwareSourceCode"));
    const navigation = html.match(/<nav id="navigation"[^>]*>([\s\S]*?)<\/nav>/)[1];
    assert.equal((navigation.match(/class="nav-page"/g) || []).length, pages.length);
    assert.equal((navigation.match(/aria-current="page"/g) || []).length, 1);
    for (const [tag] of html.matchAll(/<(?:a|link|script|img)\b[^>]*>/g)) {
      const href = attribute(tag, "href") || attribute(tag, "src");
      if (!href) continue;
      const target = new URL(href, canonical);
      const base = new URL(site.url);
      if (target.origin !== base.origin || !target.pathname.startsWith(base.pathname)) continue;
      const local = decodeURIComponent(target.pathname.slice(base.pathname.length));
      const filename = join(output, local, target.pathname.endsWith("/") ? "index.html" : "");
      assert.ok(existsSync(filename), `${page.id}: missing ${href}`);
      if (target.hash && filename.endsWith(".html")) {
        const ids = [...readFileSync(filename, "utf8").matchAll(/\sid="([^"]+)"/g)].map((match) => decodeHTML(match[1]));
        assert.ok(ids.includes(decodeURIComponent(target.hash.slice(1))), `${page.id}: missing section ${href}`);
      }
    }
    for (const [tag] of html.matchAll(/<img\b[^>]*>/g)) {
      assert.ok(attribute(tag, "alt"));
      assert.ok(Number(attribute(tag, "width")) > 0);
      assert.ok(Number(attribute(tag, "height")) > 0);
    }
  });
}

test("metadata is distinct across all documentation pages", () => {
  assert.equal(new Set(pages.map((page) => page.seoTitle)).size, pages.length);
  assert.equal(new Set(pages.map((page) => page.description)).size, pages.length);
});

test("sitemap lists every canonical HTML page exactly once", () => {
  const xml = readFileSync(join(output, "sitemap.xml"), "utf8");
  const urls = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((match) => decodeHTML(match[1]));
  assert.deepEqual(new Set(urls), new Set(pages.map((page) => new URL(directory(page), site.url).href)));
  assert.equal(urls.length, pages.length);
  assert.ok(urls.every((url) => !url.includes("#") && !url.endsWith(".md")));
  assert.ok(existsSync(join(output, ".nojekyll")));
  assert.equal(readFileSync(join(output, "robots.txt"), "utf8"), `User-agent: *\nAllow: /\n\nSitemap: ${site.url}sitemap.xml\n`);
});

test("builds canonical metadata for a custom deployment URL", () => {
  const custom = join(temporary, "custom-site");
  buildSite({ outputDirectory: custom, siteURL: "https://docs.example.test/library" });
  const html = readFileSync(join(custom, "cards/character/index.html"), "utf8");
  assert.match(html, /rel="canonical" href="https:\/\/docs\.example\.test\/library\/cards\/character\/"/);
  assert.match(html, /src="\.\.\/\.\.\/assets\/js\/site\.js"/);
  assert.match(readFileSync(join(custom, "sitemap.xml"), "utf8"), /https:\/\/docs\.example\.test\/library\/cards\/character\//);
});

test("rejects output paths that would overwrite documentation sources", () => {
  assert.throws(() => buildSite({ outputDirectory: root }), /must not overwrite/);
  assert.throws(() => buildSite({ outputDirectory: join(root, "docs") }), /must not overwrite/);
  assert.throws(() => buildSite({ outputDirectory: join(root, "docs/generated") }), /must not overwrite/);
});

test("rejects fragment, query and non-HTTP canonical site URLs", () => {
  for (const siteURL of ["https://example.test/#/docs", "https://example.test/?preview=true", "file:///docs/"]) {
    assert.throws(() => buildSite({ outputDirectory: output, siteURL }), /HTTP\(S\) URL/);
  }
});
