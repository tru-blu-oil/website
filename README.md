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
  01-products/
    categories/           the industries and their sub categories
    skus/                 one folder per product
  02-toll-blending/       the Toll Blending page text (see below)
  03-about/
  04-contact/             empty for now (the page uses 00-site's details)
```

```text
cms/01-products/
  categories/
    01-automotive/
      01-data.yaml          name, slug and its sub categories
      02-banner.jpg         banner, used by every page under the category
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
      99-msds.pdf           safety data sheet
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
  image or safety data sheet just leaves `98-` or `99-` out. The site ignores the number when
  reading a file (`04-benefits.md` and `benefits.md` mean the same, and `data.yml` works as well
  as `data.yaml`). The build stops if two files in a folder end up with the same name.
- **Slugs** are the web address. A product's folder name must match its `slug`. Category and
  product slugs must be unique; a sub category slug only needs to be unique within its category.
- **listedUnder** puts the product on `category/sub-category` pages. Every product page is at
  `/product/<slug>`; its breadcrumbs use the first place by category and sub category order.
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
  01-data.yaml       phone, international phone, orders and sales emails, address
  02-logo.png
  03-favicon.png
  04-banner.jpg      default page banner (pages without their own)
  05-certified.jpg   ISO certification marks
  slides/            home page slideshow (01-offshore-platform.jpg …); starts on a random one,
                     then plays in file name order;
                     1920×1080 JPEGs, ideally under 400 KB
```

A new phone number or email is a one-line change in `01-data.yaml`; every page picks it up.

## Toll Blending page

`cms/02-toll-blending/01-data.yaml` holds all of the page's text: the title and intro, the three
cards (each with an icon from the list in the file), the numbered steps (numbers come from the
order) and the box at the bottom. Add or remove cards and steps by adding or removing entries.

## About pages

Each About page is a folder in `cms/03-about/`; the folder number sets the menu order.

```text
cms/03-about/02-quality-policy-certification/
  01-data.yaml       title, slug, summary (shown on the About page), documents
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
