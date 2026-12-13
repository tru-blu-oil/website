# Tru Blu Oil website

Static SvelteKit + Tailwind site, deployed to GitHub Pages on every push to `main`.
A pnpm workspace: run everything from the repo root.

```bash
pnpm install
pnpm dev
```

| Folder              | What                                                                                                  |
| ------------------- | ----------------------------------------------------------------------------------------------------- |
| `packages/website/` | The SvelteKit site, and the `content/` it builds from                                                 |
| `packages/cms/`     | Directus (Docker): schema snapshot, local database and uploads                                        |
| `packages/sync/`    | TypeScript script that syncs Directus with `packages/website/content/` (`pnpm cms:pull` / `cms:push`) |

Root scripts: `pnpm dev`, `build`, `preview`, `check` (type-checks every package),
`pnpm lint` / `format` (Prettier, whole repo), and the `pnpm cms:*` scripts below.

## Where things live

Paths are under `packages/website/`.

| What               | Where                                                                         |
| ------------------ | ----------------------------------------------------------------------------- |
| Product data       | `content/*.json` (one file per table, see Data model)                         |
| Product image      | Uploaded in Directus, synced to `content/products/<code>.png`                 |
| Safety data sheet  | Uploaded in Directus, synced to `content/products/<code>.pdf`                 |
| Other product PDFs | `content/products/<code>--<label>.pdf` (e.g. `--flyer`)                       |
| Category banner    | `content/categories/<slug>.jpg` (used by all pages under it)                  |
| Category tile      | `content/categories/<slug>-tile.gif` (on the Products page)                   |
| Home slider        | `content/site/slide-01.jpg`, `slide-02.jpg` … (in name order)                 |
| Site images        | `content/site/logo.png`, `statement.png`, `titlebar.jpg`, `card-products.jpg` |

Product images and MSDSs are uploaded on the product in Directus. `pnpm cms:pull` saves them
into `content/products/` named by product code, and removes files that were replaced or
cleared. Don't add or rename those files by hand: the next pull will overwrite or delete them.
Extra documents (`<code>--<label>.pdf`) aren't in Directus yet, so add them to the folder by hand.

## Editing products in Directus

Directus runs locally in Docker and stores its data in SQLite (`packages/cms/database/data.db`) and
uploads in `packages/cms/uploads/`; neither is committed. The files in `packages/website/content/` are the source of
truth that gets committed and built.

First time (or after a fresh clone), with Docker running:

```bash
pnpm install
pnpm cms:setup
```

`cms:setup` creates `packages/cms/.env` with a random admin password (printed once, so save it),
starts Directus, creates the tables from `packages/cms/snapshot.yaml`, and loads all the content,
images and MSDSs from git. It refuses to run if a Directus database already exists, so it can't
overwrite edits that haven't been pulled.

Day to day:

```bash
pnpm cms      # start Directus, edit at http://localhost:8055
pnpm cms:pull # write Directus data back to content/, then commit
pnpm cms:stop
```

`cms:push` replaces everything in Directus, including uploaded files, with what's in `packages/website/content/`.
Use it after pulling someone else's changes from git.

If you change fields in Directus, run `pnpm cms:snapshot` and commit `packages/cms/snapshot.yaml`.
Then add the new field to `packages/sync/src/utils/tables.ts` and `packages/website/src/lib/content.ts`.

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
  `sub_category`, a `product` and a `sort_order`. A product listed in three industries has three rows. Leave
  `sub_category` empty to list a product directly under the category.

Everything is listed by `sort_order`, lowest first (blanks go last, alphabetically):

- Categories and sub categories by their own `sort_order`. Sub categories are numbered in hundreds
  (100, 200…) and keep the same relative order on every category page.
- Products by the `sort_order` of their **product_matrix** row, so a product can sit at a different
  position in each list. Inside a sub category the numbers just run 10, 20, 30…
- On a category page, sub categories and products share one sequence: a product row with
  `sort_order` 150 sits between the sub categories numbered 100 and 200.

Pages follow the matrix: `/products/<category>/<sub-category>`, and each product is at
`/product/<slug>`. A product's breadcrumbs use its first matrix row. In Directus, a product's
**Listed in** field shows and edits its matrix rows.

The initial data was imported from the old WordPress site. Product codes were taken from the SDS
file names where possible. Otherwise they were made from the product name, and these should be
replaced with real codes.
