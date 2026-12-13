# Tru Blu Oil website

Static SvelteKit + Tailwind site, deployed to GitHub Pages on every push to `main`.
A pnpm workspace: run everything from the repo root.

```bash
pnpm install
pnpm dev
```

| Folder              | What                                                         |
| ------------------- | ------------------------------------------------------------ |
| `cms/`              | Product categories and products: YAML files, images and PDFs |
| `packages/website/` | The SvelteKit site; `content/site/` holds the site images    |

Root scripts: `pnpm dev`, `build`, `preview`, `check` (type-checks), `pnpm lint` / `format`
(Prettier, whole repo).

## Editing products

There is no CMS: edit the files in `cms/` and commit. The site reads them when it builds.

```text
cms/
  product-categories/
    01-automotive/
      data.yaml         name, slug and its sub categories
      banner.jpg        banner, used by every page under the category
      tile.jpg          optional 4:3 crop (800×600) for the category's tile; else the banner
  products/
    303-spray-lube/
      data.yaml         name, slug, isFlagship and listedUnder
      description.md    text sections in Markdown, one file each (see below)
      applications.md
      packaging.md
      image.jpg         product image (png, jpg or webp)
      msds.pdf          safety data sheet
      flyer.pdf         any other PDF, shown as a download labelled by its file name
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

- **Slugs** are the web address. A product's folder name must match its `slug`. Category and
  product slugs must be unique; a sub category slug only needs to be unique within its category.
- **listedUnder** puts the product on `category/sub-category` pages. Every product page is at
  `/product/<slug>`; its breadcrumbs use the first place by category and sub category order.
- **Text sections** are Markdown files in the product's folder, shown in this order:
  `description.md`, `applications.md`, `benefits.md`, `specifications.md`, `packaging.md`,
  `more.md`. Leave out any the product doesn't have; an empty file is skipped too. Use
  `**bold**`, `_italic_`, `- ` for bullet points, `## ` for a heading and `| a | b |` rows for
  tables (the first row is the header). HTML also works inside a file for anything Markdown
  can't do. `pnpm format` tidies the files.

Listing order:

- Categories by their folder number (`01-`, `02-`…); sub categories in the order they appear in
  the category's file.
- Products: `isFlagship: true` first, then alphabetically by name.

The build stops with a message naming the file if a slug is duplicated, a folder name doesn't match
its slug, or `listedUnder` names a sub category that doesn't exist.

## Site images

| What        | Where (under `packages/website/`)                                            |
| ----------- | ---------------------------------------------------------------------------- |
| Home hero   | `content/site/slide-01.jpg`, `slide-02.jpg` … (crossfade, in name order)     |
| Site images | `content/site/logo.png`, `favicon.png`, `titlebar.jpg`, `card-certified.jpg` |

The initial data was imported from the old WordPress site.
