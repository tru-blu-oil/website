# Tru Blu Oil website

Static SvelteKit + Tailwind site, deployed to GitHub Pages on every push to `main`.
A pnpm workspace: run everything from the repo root.

```bash
pnpm install
pnpm dev
```

| Folder              | What                                                                   |
| ------------------- | ---------------------------------------------------------------------- |
| `cms/`              | Product categories and products: YAML, Markdown, images and PDFs       |
| `packages/cms/`     | Converts `cms/` into JSON and files for the website (`pnpm cms`)       |
| `packages/website/` | The SvelteKit site; reads that JSON; `content/site/` holds site images |

Root scripts: `pnpm dev` (converts `cms/`, then reconverts whenever it changes while the site
runs), `build`, `preview`, `check` (type-checks), `pnpm cms` (convert only), `pnpm lint` /
`format` (Prettier, whole repo).

### How product data reaches the site

`pnpm cms` reads `cms/`, checks it, turns the Markdown into HTML, sorts everything and writes:

| Output (generated, not committed)                   | What                                                  |
| --------------------------------------------------- | ----------------------------------------------------- |
| `packages/website/src/lib/cms/categories.json`      | Categories in order, with sub categories and products |
| `packages/website/src/lib/cms/products.json`        | Every product's name, slug and image, for search      |
| `packages/website/src/lib/cms/products/<slug>.json` | One product page each: sections, downloads, places    |
| `packages/website/static/files/`                    | Images and PDFs, named after the product or category  |

The shapes are in `packages/cms/src/types.ts`. `pnpm build`, `dev` and `check` run it first.

## Editing products

There is no CMS app: edit the files in `cms/` and commit. They're converted when the site builds.

```text
cms/
  product-categories/
    01-automotive/
      01-data.yaml          name, slug and its sub categories
      02-banner.jpg         banner, used by every page under the category
      03-tile.jpg           optional 4:3 crop (800×600) for the category's tile; else the banner
  products/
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

## Site images

| What        | Where (under `packages/website/`)                                            |
| ----------- | ---------------------------------------------------------------------------- |
| Home hero   | `content/site/slide-01.jpg`, `slide-02.jpg` … (crossfade, in name order)     |
| Site images | `content/site/logo.png`, `favicon.png`, `titlebar.jpg`, `card-certified.jpg` |

The initial data was imported from the old WordPress site.
