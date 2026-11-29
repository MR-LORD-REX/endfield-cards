# Documentation build

The documentation uses the existing Markdown files, navigation catalog, styles,
and vendored Markdown renderer. Node.js 22 or newer builds a complete HTML page
for every documented route, with canonical URLs, search metadata, social previews,
structured data, image dimensions, and an XML sitemap. No npm install is needed.

```console
node --test tests/test_docs.mjs
node tools/build_docs.mjs
python -m http.server 8000 --bind 127.0.0.1 --directory _site
```

Open `http://127.0.0.1:8000/`. The default output is the ignored `_site/` directory;
pass another destination as the first build argument. `DOCS_SITE_URL` overrides
the production base URL when deploying to a custom domain or different path.

The GitHub Pages workflow runs the documentation tests, builds the HTML pages,
copies card previews, and deploys `_site/`. Deploy the generated site rather than
the unbuilt `docs/` directory. Existing `#/cards/character` links continue to work
and redirect to their corresponding HTML page.

## After deployment

1. Verify the site in Google Search Console using a URL-prefix property for
   `https://mr-lord-rex.github.io/endfield-cards/`.
2. Submit `https://mr-lord-rex.github.io/endfield-cards/sitemap.xml` in Search Console.
3. Inspect the homepage, character cards, profile cards, and gallery URLs, then
   request indexing if needed. Monitor actual search queries and indexing reports.

The build includes `robots.txt` for root-domain hosting. On this GitHub Pages
project site, crawlers use `https://mr-lord-rex.github.io/robots.txt` at the domain
root; `/endfield-cards/robots.txt` does not control crawling. If you manage the
root site's robots file, allow this project and add its sitemap URL there.
Otherwise submit the sitemap directly through Search Console.

Search engines determine indexing and rankings. The documentation describes the
library's actual card-generation features; it does not promise build optimization,
pull-history cards, or wiki functionality that the library does not provide.
