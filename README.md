# Tru Blu Oil website

Static SvelteKit + Tailwind site, deployed to GitHub Pages on every push to `main`.
A pnpm workspace: run everything from the repo root.

```bash
pnpm install
pnpm dev
```

| Folder              | What                                                             |
| ------------------- | ---------------------------------------------------------------- |
| `cms/`              | Products, About pages, business details and site images          |
| `packages/cms/`     | Converts `cms/` into JSON and files for the website (`pnpm cms`) |
| `packages/website/` | The SvelteKit site; reads that JSON                              |

Root scripts: `pnpm dev` (converts `cms/`, then reconverts whenever it changes while the site
runs), `build`, `preview`, `check` (type-checks), `pnpm cms` (convert only), `pnpm lint` /
`format` (Prettier, whole repo).

### How `cms/` reaches the site

`pnpm cms` reads `cms/`, checks it, turns the Markdown into HTML, sorts everything and writes:

| Output (generated, not committed)                   | What                                                  |
| --------------------------------------------------- | ----------------------------------------------------- |
| `packages/website/src/lib/cms/categories.json`      | Categories in order, with sub categories and products |
| `packages/website/src/lib/cms/products.json`        | Every product's name, slug and image, for search      |
| `packages/website/src/lib/cms/products/<slug>.json` | One product page each: sections, downloads, places    |
| `packages/website/src/lib/cms/site.json`            | Phone, emails, address and site images                |
| `packages/website/src/lib/cms/about.json`           | The About pages, in menu order                        |
| `packages/website/src/lib/cms/toll-blending.json`   | The Toll Blending page text                           |
| `packages/website/static/files/`                    | Every image and PDF, with a readable name             |

The shapes are in `packages/cms/src/types.ts`. `pnpm build`, `dev` and `check` run it first.

## Editing products

There is no CMS app: edit the files in `cms/` and commit. They're converted when the site builds.

`cms/` is numbered in site order (the numbers are only for sorting; the converter ignores them):

```text
cms/
  00-site/                business details and site images (see below)
  01-home/                the home page text and slideshow (see below)
  02-products/
    01-data.yaml          the Products page text
    categories/           the categories and their sub categories
    skus/                 one folder per product
  03-toll-blending/       the Toll Blending page text (see below)
  04-about/
  05-contact/             the Contact page text (the details themselves are in 00-site)
```

```text
cms/02-products/
  categories/
    01-automotive/
      01-data.yaml          label (above the name on its page), name, slug and its sub categories
      02-banner.jpg         banner, used by every page under the category (see Banners below)
      03-tile.jpg           optional 4:3 crop (800×600) for the category's tile; else the banner
  skus/
    303-spray-lube/
      01-data.yaml          name, slug, isFlagship and listedUnder
      02-description.md     text sections in Markdown, in page order (see below)
      03-applications.md
      04-benefits.md
      05-specifications.md
      06-packaging.md
      07-more.md
      90-flyer.pdf          any other PDF, shown as a download labelled by its file name
      98-image.jpg          product image (png, jpg or webp)
      99-msds.pdf           material safety data sheet
```

A category's `data.yaml`:

```yaml
name: Automotive
slug: automotive
subCategories:
  - name: Petrol Engine Oil
    slug: petrol-engine-oil
  - name: Other
    slug: other
```

A product's `data.yaml`:

```yaml
name: 303 Spray Lube
slug: 303-spray-lube
isFlagship: false
listedUnder:
  - automotive/other
  - garden-care/other
```

- **File numbers** are the same in every product folder: `01-data.yaml`, then the text sections
  `02-description.md` to `07-more.md` in page order, then any extra PDFs from `90-`, then
  `98-image` and `99-msds.pdf`. Every product has all six text files; an empty one is a
  placeholder and the section isn't shown, so to add a section just fill in its file. A missing
  image or material safety data sheet just leaves `98-` or `99-` out. The site ignores the number when
  reading a file (`04-benefits.md` and `benefits.md` mean the same, and `data.yml` works as well
  as `data.yaml`). The build stops if two files in a folder end up with the same name.
- **Slugs** are the web address. A product's folder name must match its `slug`. Category and
  product slugs must be unique; a sub category slug only needs to be unique within its category.
  Addresses follow the breadcrumbs: `/products/<category>`, `/products/<category>/<sub-category>`.
- **listedUnder** puts the product on `category/sub-category` pages. A product has a page in each
  place it's listed, at `/products/<category>/<sub-category>/<slug>`, with breadcrumbs for that
  place; "Also listed under" shows the others. Search links to its first place (in menu order),
  which search engines are told is the main page; only that one is in the sitemap.
- **Text sections** are the Markdown files `02-description.md` to `07-more.md`. Leave a file
  empty for a section the product doesn't have. Use
  `**bold**`, `_italic_`, `- ` for bullet points, `## ` for a heading and `| a | b |` rows for
  tables (the first row is the header). HTML also works inside a file for anything Markdown
  can't do. `pnpm format` tidies the files.

Listing order:

- Categories by their folder number (`01-`, `02-`…); sub categories in the order they appear in
  the category's file.
- Products: `isFlagship: true` first, then alphabetically by name.

`pnpm cms` (and so the build) stops with a message naming the file if a slug is duplicated, a folder name doesn't match
its slug, or `listedUnder` names a sub category that doesn't exist.

## Business details and site images

`cms/00-site/` holds what appears across the whole site:

```text
cms/00-site/
  01-data.yaml       name (used in page titles), url (the site's public address),
                     phone (local, international), email (orders, sales) and address
                     (line, lines, mapSearch: what the Google Maps link searches for,
                     and street, suburb, state, postcode, country for search engines)
  02-logo.png
  03-favicon.png
  04-banner.jpg      default page banner (pages without their own)
  05-certified.jpg   ISO certification marks
```

A new phone number or email is a one-line change in `01-data.yaml`; every page picks it up.

## Search engines

Every page gets a title, a description, a canonical address, link-preview tags and breadcrumbs for
search engines; the home page also describes the business (from `cms/00-site/01-data.yaml`).
`pnpm cms` writes `sitemap.xml` and `robots.txt`, listing every page.

- **Descriptions** (the text under a page's link in Google) are made automatically: products from the
  start of their description, categories and sub categories from their names and products, other
  pages from their intro. To write one yourself, add `description:` to the page's `data.yaml` (or to
  a sub category's entry in its category's `data.yaml`). Keep it under about 160 characters.
- **The site's address:** canonical links, the sitemap and link previews start with `url` in
  `cms/00-site/01-data.yaml`. Change it when the site moves to its own domain.

## Banners

Every banner (`00-site/04-banner.jpg` and each category's `02-banner.jpg`) is a 1920×640 JPEG,
ideally under 300 KB. Banners show 484 px tall and are anchored to the right: narrow screens
show only the right two thirds, and the widest screens trim a little off the top and bottom.
So put the subject right of centre, clear of the edges.

## Home page

`cms/01-home/01-data.yaml` holds the home page text: the hero, the facts strip (`{count}` in a
value becomes the number of products), the "Our range" heading, the "Why Tru-Blu" cards, the
quote and the box at the bottom. Each card and the quote name a site `page` such as
`/toll-blending` or `/about/testimonials`; `pnpm cms` stops if the page doesn't exist.

```text
cms/01-home/
  01-data.yaml
  slides/            the slideshow (01-offshore-platform.jpg …); starts on a random one,
                     then plays in file name order; 1920×1080 JPEGs, ideally under 400 KB. `pnpm cms`
                     makes 640 and 1280 px copies and a tiny blurred preview of each; the page loads
                     only the slide on screen and the next one, at the size the screen needs
```

## Data file layout

Fields that belong together are grouped, with the group's name once and its fields indented
under it:

```yaml
range:
  label: Our range
  title: Find the right oil for the job
  link: All products
```

A group's list of entries is called `items` (or `cards`, `tiles`), e.g. `links.items` on the
About page and `steps.items` on Toll Blending.

## Toll Blending page

`cms/03-toll-blending/01-data.yaml` holds all of the page's text: the label above the title, the title and intro, the three
cards (each with an `icon`), the numbered steps (numbers come from the
order) and the box at the bottom. Add or remove cards and steps by adding or removing entries.

## Icons

`icon` fields (home page cards, Toll Blending points, Contact page tiles and tip) take any
[Lucide](https://lucide.dev/icons) icon name, such as `flask-conical`, `truck` or `map-pin`.
`pnpm cms` stops on a name Lucide doesn't have, and writes the drawings of just the icons in use to
`icons.json`, so choosing from the whole set doesn't make the site bigger. The admin app's icon
picker searches all of them.

## Contact page

`cms/05-contact/01-data.yaml` holds the page's text. The phone numbers, emails and address
themselves come from `cms/00-site/01-data.yaml`.

```yaml
tiles: # in order; reorder or remove freely
  - kind: phone # phone, email or visit: what the tile shows
    icon: phone
    title: Phone
    note: International # before the international number
  - kind: email
    icon: mail
    title: Email
    notes:
      orders: Orders
      sales: Sales and technical enquiries
  - kind: visit
    icon: pin
    title: Visit us
    link: Open in Google Maps
tip: # the box under the tiles
  icon: check
  title: Not sure which product you need?
  text: …
```

## About pages

`cms/04-about/01-data.yaml` holds the About page's own text: title, intro, facts, and the link cards (`links.items`: which page
each opens, with its title and text).
Each About sub page is a folder in `cms/04-about/`; the folder number sets the menu order.

```text
cms/04-about/02-quality-policy-certification/
  01-data.yaml       label, title, slug, documents
  02-content.md      the page text, in Markdown
  90-certificate.pdf
```

PDFs are listed in `data.yaml` with the label to show, and appear as download links after the
text:

```yaml
documents:
  - file: certificate.pdf
    label: Tru-Blu Oil QMS Certificate 2023-2026
```

`pnpm cms` stops if a listed file is missing or a PDF in the folder isn't listed.

The initial data was imported from the old WordPress site.

## Admin app (trial)

`packages/admin` is a local SvelteKit app for editing the catalogue in a SQLite database instead of
the files in `cms/`. It's a trial: the website is still built from `cms/`, and nothing the admin
saves reaches the site yet.

```bash
pnpm admin:import # copy cms/ into the database (once; --force replaces what's there)
pnpm admin        # http://localhost:5174
```

- **Database:** `packages/admin/data/cms.db` holds everything, uploaded files included. It's not in
  git, so back it up if you keep edits there.
- **Ids:** every row, uploaded files included, has a random GUID for its id, so screens have addresses
  like `/products/062c4863-…`. An older database with numbered ids is converted the first time the admin
  opens it.
- **Screens:** site data, page data (the text on each page), products,
  categories with their sub categories, and About pages.
- **Rich text:** product sections and About content use TinyMCE, the editor Directus uses, with a
  button to edit the HTML directly.
- **Files:** images, material safety data sheets, other downloads, banners, tiles, site images and home
  slides are uploaded on the same screens. A new upload replaces the old file.
- **Importing:** `cms/` is only read, never changed.
