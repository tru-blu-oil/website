# Tru Blu Oil website

Static SvelteKit + Tailwind site, deployed to GitHub Pages on every push to `main`.
A pnpm workspace: run everything from the repo root.

```bash
pnpm install
pnpm dev # everything: the website at http://localhost:3000, the CMS at http://localhost:3001, and sync
```

`pnpm cms` runs just the CMS, on the same port, so don't run it alongside `pnpm dev`.

| Folder              | What                                                              |
| ------------------- | ----------------------------------------------------------------- |
| `packages/cms/`     | The CMS: a local SvelteKit app that edits a SQLite database       |
| `content/`          | The database as files, in git (written by the CMS)                |
| `packages/sync/`    | Reads the database and writes the JSON and files the website uses |
| `packages/website/` | The SvelteKit site; reads that JSON                               |

Root scripts:

- `pnpm cms`: the CMS. `cms:export` writes `content/` by hand (the CMS does it after every save);
  `cms:restore` remakes the database from `content/` (`--force` replaces what's there).
- `pnpm sync`: writes the website's data from the database (making the database from `content/` first
  if there isn't one). `pnpm build`, `dev` and `check` run it first; `dev` reruns it whenever
  `content/` changes (after every CMS save).
- `pnpm build`, `preview`, `check` (type-checks), `lint` / `format` (Prettier, whole repo).

## How content reaches the site

```text
CMS ──saves──▶ packages/cms/data/cms.db ──every save──▶ content/   (in git)
                         │                                  │
                         └──── pnpm sync ◀── pnpm cms:restore ┘   (fresh clone, or GitHub)
                                   │
                                   ▼
                     packages/website/src/lib/cms/*.json, static/files/, sitemap.xml
```

- **Database:** `packages/cms/data/cms.db` holds everything, uploaded files included. It's not in git.
- **`content/`:** one JSON file per table in `content/data/` (`skus.json`, `categories.json`, `settings.json` …),
  rows in a fixed order with one field per line, so a change shows up as a small diff. Uploads are in
  `content/files/`, named by their id. The CMS rewrites only what changed after each save. **Commit
  `content/` to publish**: GitHub remakes the database from it and builds the site.
- **Pulling someone else's edits:** restart `pnpm dev`. It remakes the CMS database from `content/` every time it
  starts, so a fresh clone, a `git pull` or a branch switch is picked up. Nothing is lost: the CMS writes every save
  to `content/`. (`pnpm cms:restore --force` does the same without starting anything.)
- **Ids:** every row, uploaded files included, has a random GUID, so screens have addresses like
  `/pages/products/skus/062c4863-…`.

`pnpm sync` writes:

| File                                                | What                                                  |
| --------------------------------------------------- | ----------------------------------------------------- |
| `packages/website/src/lib/cms/categories.json`      | Categories in order, with sub categories and products |
| `packages/website/src/lib/cms/products.json`        | Every product's name, slug and image, for search      |
| `packages/website/src/lib/cms/products/<slug>.json` | One product page each: sections, downloads, places    |
| `packages/website/src/lib/cms/site.json`            | Phone, emails, address and site images                |
| `packages/website/src/lib/cms/about.json`           | The About pages, in menu order                        |
| `packages/website/src/lib/cms/*.json`               | Each other page's text, and `icons.json`              |
| `packages/website/static/files/…`                   | Every image and PDF those use                         |

The shapes are in `packages/sync/src/types.ts`. Sync stops with a list of problems, and writes
nothing, if a slug is duplicated, a product isn't listed anywhere, a link names a page the site
doesn't have, or an icon name isn't a Lucide icon.

## The CMS

- **Screens:** Site (business details and images), each page's text (Home, Products, Toll Blending,
  About, Contact), categories with their sub categories, products (SKUs), and About pages.
- **Rich text:** product sections and About content use TinyMCE, with a button to edit the HTML.
- **Files:** images, material safety data sheets, other downloads, banners, tiles, site images, home
  slides and the home cards' optional images are uploaded on the same screens. A new upload replaces the old file.
- **Fixed lists:** the home facts and cards, Toll Blending points and steps, Contact tiles and About
  facts can be edited and reordered but not added to or deleted.
- **About pages:** the About screen's Pages tab adds, reorders and deletes them. That order is used for the
  website's About menu, the footer and the About page's cards; each page has its own card title and
  text. A new page's slug (its web address) follows its title until you edit it, as for products.
- **Products:** listed under one or more sub categories; each place gets its own page at
  `/products/<category>/<sub-category>/<product>`, the first being its main one. In a sub category,
  flagship products come first, then by name.

## Search engines

Every page gets a title, a description, a canonical address, link-preview tags and breadcrumbs for
search engines; the home page also describes the business. `pnpm sync` writes `sitemap.xml` and
`robots.txt`, listing every page (a product only at its main address).

- **Descriptions** (the text under a page's link in Google) are made automatically: products from the
  start of their description, categories and sub categories from their names and products, other
  pages from their intro. Fill in a page's SEO description in the CMS to write one yourself. Keep it
  under about 160 characters.
- **The site's address:** canonical links, the sitemap and link previews start with the Site screen's
  URL. Change it when the site moves to its own domain.

## Images

- **Banners** (the Site screen's default banner and each category's banner) are 1920×640 JPEGs,
  ideally under 300 KB. They show 484 px tall and are anchored to the right: narrow screens show only
  the right two thirds. So put the subject right of centre, clear of the edges.
- **Home slides** are 1920×1080 JPEGs, ideally under 400 KB. The slideshow starts on a random one,
  then plays in order. `pnpm sync` makes 640 and 1280 px copies and a tiny blurred preview of each;
  the page loads only the slide on screen and the next one, at the size the screen needs.

## Icons

Icon fields (home cards, Toll Blending points, Contact tiles and tip) take any
[Lucide](https://lucide.dev/icons) icon name, such as `flask-conical`, `truck` or `map-pin`; the CMS's
picker searches all of them. `pnpm sync` writes the drawings of just the icons in use to `icons.json`,
so choosing from the whole set doesn't make the site bigger.

The initial data was imported from the old WordPress site.
