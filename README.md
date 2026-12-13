# Tru Blu Oil website

Static SvelteKit + Tailwind site, deployed to GitHub Pages on every push to `main`.

```bash
npm install
npm run dev
```

## Where things live

| What               | Where                                                        |
| ------------------ | ------------------------------------------------------------ |
| Product data       | `content/*.json` (one file per table, see Data model)        |
| Product image      | `content/products/<code>.png` (or `.jpg`, `.webp`)           |
| Safety data sheet  | `content/products/<code>.pdf`                                |
| Other product PDFs | `content/products/<code>--<label>.pdf` (e.g. `--flyer`)      |
| Category banner    | `content/categories/<slug>.jpg` (used by all pages under it) |
| Site images        | `content/site/logo.png`, `hero.jpg`, `card-products.jpg`     |

Files are picked up automatically by name: add `ABC-123.pdf` and product `ABC-123` gets a
download link on its next build. No CMS change is needed.

## Editing products in Directus

Directus runs locally in Docker and stores its data in SQLite (`cms/database/data.db`, not
committed). The JSON files in `content/` are the source of truth that gets committed and built.

First time:

```bash
cp cms/.env.example cms/.env   # then set SECRET and an admin password
npm run cms                    # start Directus on http://localhost:8055
npm run cms:schema             # create the collections from cms/snapshot.yaml
npm run cms:push               # load content/*.json into Directus
```

Day to day:

```bash
npm run cms        # start Directus, edit at http://localhost:8055
npm run cms:pull   # write Directus data back to content/*.json, then commit
npm run cms:stop
```

`cms:push` replaces everything in Directus with the JSON files. Use it after pulling someone
else's changes from git.

If you change fields in Directus, run `npm run cms:snapshot` and commit `cms/snapshot.yaml`.
Then add the new field to `scripts/cms.js` and `src/lib/content.ts`.

### Data model

Five tables. All long text fields use Directus's WYSIWYG editor and are stored as HTML.

- **categories**: top level on the Products page (Automotive, Marine...). `slug` (key, URL), `name`,
  `sort`, `intro`.
- **sub_categories**: the next level down (Petrol Engine Oil, Diesel Engine Oil...). `slug`, `name`,
  `sort`, `intro`.
- **specifications**: a product series or range (SX MAX SN/CF Series...). `slug`, `name`, `sort`,
  `description`. No image or SDS.
- **products**: `code` (key, file names), `name`, `slug` (URL), and the sections `description`,
  `applications`, `benefits`, `spec_details` (shown as "Specifications"), `packaging`, `more`.
- **product_matrix**: where things are listed. Each row has a `category` and optionally a
  `sub_category`, `specification` and `product`. A product listed in three industries has three
  rows. A row without a product just makes a sub category or specification appear (e.g. one with
  no products yet). Products and specifications can also sit directly under a category.

Pages follow the matrix: `/products/<category>/<sub-category>/<specification>`, and each
product is at `/product/<slug>`. A product's breadcrumbs use its first matrix row.

In Directus, a product's **Listed in** field shows and edits its matrix rows.

The initial data was imported from the old WordPress site. Product codes were taken from the SDS
file names where possible. Otherwise they were made from the product name, and these should be
replaced with real codes. `content/legacy-assets.json` maps each code to its old image and PDF
URLs, and `node scripts/fetch-legacy-assets.js` downloads them into `content/products/`.
