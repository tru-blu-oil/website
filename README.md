# Tru Blu Oil website

Static SvelteKit + Tailwind site, deployed to GitHub Pages on every push to `main`.

```bash
npm install
npm run dev
```

## Where things live

| What               | Where                                                         |
| ------------------ | ------------------------------------------------------------- |
| Product data       | `content/*.json` (one file per table, see Data model)         |
| Product image      | Uploaded in Directus, synced to `content/products/<code>.png` |
| Safety data sheet  | Uploaded in Directus, synced to `content/products/<code>.pdf` |
| Other product PDFs | `content/products/<code>--<label>.pdf` (e.g. `--flyer`)       |
| Category banner    | `content/categories/<slug>.jpg` (used by all pages under it)  |
| Site images        | `content/site/logo.png`, `hero.jpg`, `card-products.jpg`      |

Product images and MSDSs are uploaded on the product in Directus. `npm run cms:pull` saves them
into `content/products/` named by product code, and removes files that were replaced or
cleared. Don't add or rename those files by hand: the next pull will overwrite or delete them.
Extra documents (`<code>--<label>.pdf`) aren't in Directus yet, so add them to the folder by hand.

## Editing products in Directus

Directus runs locally in Docker and stores its data in SQLite (`cms/database/data.db`) and
uploads in `cms/uploads/`; neither is committed. The files in `content/` are the source of
truth that gets committed and built.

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

`cms:push` replaces everything in Directus, including uploaded files, with what's in `content/`.
Use it after pulling someone else's changes from git.

If you change fields in Directus, run `npm run cms:snapshot` and commit `cms/snapshot.yaml`.
Then add the new field to `scripts/cms.js` and `src/lib/content.ts`.

### Data model

Four tables. All long text fields use Directus's WYSIWYG editor and are stored as HTML.

- **categories**: top level on the Products page (Automotive, Marine...). `slug` (key, URL), `name`,
  `sort_order`, `intro`.
- **sub_categories**: the next level down (Petrol Engine Oil, Diesel Engine Oil...). `slug`, `name`,
  `sort_order`, `intro`.
- **products**: `code` (key, file names), `name`, `slug` (URL), `image` and `msds` (uploads),
  and the sections `description`,
  `applications`, `benefits`, `spec_details` (shown as "Specifications"), `packaging`, `more`.
  Series pages such as "SX MAX SN/CF Series" are products too.
- **product_matrix**: where products are listed. Each row has a `category`, an optional
  `sub_category` and a `product`. A product listed in three industries has three rows. Leave
  `sub_category` empty to list a product directly under the category.

Categories and sub categories are listed by `sort_order` (lowest first; blanks go last,
alphabetically). Products are listed alphabetically.

Pages follow the matrix: `/products/<category>/<sub-category>`, and each product is at
`/product/<slug>`. A product's breadcrumbs use its first matrix row. In Directus, a product's
**Listed in** field shows and edits its matrix rows.

The initial data was imported from the old WordPress site. Product codes were taken from the SDS
file names where possible. Otherwise they were made from the product name, and these should be
replaced with real codes. `content/legacy-assets.json` maps each code to its old image and PDF
URLs, and `node scripts/fetch-legacy-assets.js` downloads them into `content/products/`.
