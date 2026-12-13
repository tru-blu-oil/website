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

| What               | Where                                                                        |
| ------------------ | ---------------------------------------------------------------------------- |
| Product data       | `content/*.json` (one file per table, see Data model)                        |
| Product image      | Uploaded in Directus, synced to `content/products/<id>.png`                  |
| Safety data sheet  | Uploaded in Directus, synced to `content/products/<id>.pdf`                  |
| Other product PDFs | `content/products/<id>--<label>.pdf` (e.g. `--flyer`)                        |
| Category banner    | `content/categories/<slug>.jpg` (used by all pages under it)                 |
| Home hero          | `content/site/slide-01.jpg`, `slide-02.jpg` … (crossfade, in name order)     |
| Site images        | `content/site/logo.png`, `favicon.png`, `titlebar.jpg`, `card-certified.jpg` |

Product images and MSDSs are uploaded on the product in Directus. `pnpm cms:pull` saves them
into `content/products/` named by product id, and removes files that were replaced or
cleared. Don't add or rename those files by hand: the next pull will overwrite or delete them.
Extra documents (`<id>--<label>.pdf`) aren't in Directus yet, so add them to the folder by hand.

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

Four tables. Every table's key is an `id`, a UUID that Directus generates when an item is
created and hides in the editor. All long product text fields use Directus's WYSIWYG editor and
are stored as HTML.

- **categories**: top level on the Products page (Automotive, Marine...). `name`,
  `alternate_name`, `slug` (URL, unique), `sort_order`.
- **sub_categories**: the next level down (Petrol Engine Oil, Diesel Engine Oil...). Each belongs
  to one `category`, then `name`, `alternate_name`, `slug` (URL; only needs to be unique within
  its category), `sort_order`. A sub category shown in several industries, such as Diesel Engine
  Oil, has a copy under each, so each copy can be ordered and named separately.
  Products that fit no other sub category go in an "Other …" one (Other Grease, Other Garden
  Care…). These have `alternate_name` "Other", slug `other` and `sort_order` 100000, so the site
  shows them last, as "Other", at `/products/<category>/other`.

`alternate_name` is optional: when set, the site shows it instead of `name`, while Directus keeps
showing `name` so similar items can be told apart. The browser tab title keeps `name`.

- **products**: `id` (also names the product's files), `name`, `slug` (URL), `image` and `msds` (uploads), `is_flagship`,
  and the sections `description`,
  `applications`, `benefits`, `spec_details` (shown as "Specifications"), `packaging`, `more`.
  Series pages such as "SX MAX SN/CF Series" are products too.
- **product_matrix**: where products are listed. Each row has a `product` and a `sub_category`
  (which brings its category), picked from searchable dropdowns that show "Category › Sub
  category". A product listed in three industries has three rows.

Listing order:

- Categories and sub categories by their own `sort_order`, lowest first (blanks go last,
  alphabetically). Sub categories are numbered in hundreds (100, 200…) and keep the same relative
  order on every category page.
- Products with `is_flagship` ticked first, then alphabetically by name.

Pages follow the matrix: `/products/<category>/<sub-category>`, and each product is at
`/product/<slug>`. A product's breadcrumbs use its earliest category (by `sort_order`), then earliest sub category. In Directus, a product's
**Listed in** field shows and edits its matrix rows.

The initial data was imported from the old WordPress site.
