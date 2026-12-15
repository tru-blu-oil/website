# Site redesign

The site was rebuilt from a copy of the old trubluoil.com.au into a modern design. It keeps
the brand colours (navy `#262262` and the logo's red, with a pale blue on navy), fonts (Montserrat
and Open Sans), product data and content. The old-look version is kept in
`packages/website.bak/`. It isn't part of the pnpm workspace and isn't built or deployed.

## Navigation

The old site's navigation had several odd paths. This is what changed:

| Old                                                                                   | New                                                                                                                                          |
| ------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------- |
| Category pages showed grey buttons for each sub category, and only then the products. | A category page shows every sub category as a section with its products, so products are one click from the category.                        |
| No way to move between sibling sub categories or categories without going back.       | Category and sub category pages have a side menu of the sub categories and the other categories. About pages have a side menu of each other. |
| Product pages had a breadcrumb but no way to see other places the product is listed.  | Product pages list every category and sub category the product appears in, and show related products.                                        |
| The keyword search box was only on the Products page and showed results as buttons.   | Search is in the hero on the home page and Products page, and the header search icon jumps to it. Results appear as you type, with images.   |
| **Sales** and **Contact** were two menu items with nearly the same content.           | They're merged into **Contact**. `/sales` redirects there, so old links still work.                                                          |
| The About page was a bare list of six links.                                          | About is an overview with key facts and a card for each sub-page.                                                                            |
| The footer repeated the five menu links.                                              | The footer lists every category and company page, with phone, email and address.                                                             |
| The phone number was only on the Contact and Sales pages.                             | A "(03) 9720 4400" call button is in the header on every page, and in the mobile menu.                                                       |

Page addresses are unchanged, apart from `/sales` now redirecting to `/contact`.

The main menu is four plain links (Products, Toll Blending, About, Contact), each going straight
to its page, with no drop-downs. The categories and About pages are reached from those pages and
from the footer.

## Look and feel

- **Header:** see-through over the home page hero, turning frosted white when you scroll. It's
  frosted white on every other page.
- **Home page:**
  - **Hero:** a large hero over the old slider photos, with a short pitch, the search box and two
    buttons.
  - **Key facts:** a strip with 1979, 28 blenders, 230,000 L capacity and the product count.
  - **Categories:** cards with the category's photo and product count.
  - **"Why Tru-Blu":** three cards for products, certification and toll blending.
  - **Testimonial:** a short excerpt in the customer's own words.
  - **Call to action:** a closing call-to-action panel.
- **Page headers:** each page opens with its banner photo under a navy fade, then breadcrumbs, a
  label, the title and a red bar under it.
- **Product cards:** used everywhere products are listed. Each shows the product image on a light
  background and the name. Products without an image show a neutral flask icon
  instead of an empty space.
- **Product page:** two columns, with the image on the left and the details on the right. It has:
  - jump links to each section
  - a "Material safety data sheet" button and a call-to-order button
  - downloads shown as cards
  - "Also listed under" and "Related products"
- **Toll Blending:** the three selling points as cards, a four-step "how it works", and a
  call-to-action panel.
- **Contact:** cards for phone, email (orders and sales) and address, with a Google Maps link.
- **About sub-pages:** the old text in a readable card, with the repeated page heading removed.
- **Page not found:** a styled page with the search box.

## Colours

The site uses the brand's blue and red, with no pink and no yellow:

- **Navy** `#262262`: headers, page banners, the footer, and most headings and text.
- **Red** `#e51b43`: buttons, the current menu item's underline, the bar under page titles,
  bullet points and other highlights. It's matched to the logo red (`#e81c44`), just a shade
  darker, so white text on red buttons passes the contrast minimum (4.6:1). A darker red
  (`#c8173b`) is the button hover colour.
- **Pale blue** `#c3cdff`: icons and small labels on navy, such as "CONTACT AND SALES" in page
  banners and the footer icons (9:1 against the navy). The Contact page's tick uses it the other way round: a navy tick on a pale-blue tile.

Red is never used for small text on navy, because it's hard to read there. Small labels on
white are navy.

## Mobile and accessibility

- On phones the menu becomes a full-width panel listing the same four pages and a call button.
  Category and product cards show two per row.
- There's a "Skip to content" link, visible keyboard focus outlines, `aria-current` on the
  current page, and labelled icon buttons.
- The hero slideshow doesn't change pictures for visitors who've asked their device to reduce
  motion.

## Code

- **New components:** in `packages/website/src/lib/components/`: `PageHeader`, `ProductCard`,
  `CategoryCard`, `SearchBox`, `Footer` and `Icon` (a few inline line icons, so no icon
  library). `PageHero`, `Breadcrumbs` and `Tiles` were removed.
- **Data helpers:** `content.ts` has new helpers: `productPlaces`, `productsIn`, `productCount`
  and `relatedProducts`.
- **About pages:** each one in `about.ts` now has a one-line `summary` for its card on the About
  page.
- **Styles:** `layout.css` defines the theme colours and a few shared styles (`container-x`, `btn`,
  `card`, `eyebrow`), and restyles CMS text (`prose-tb`) with red bullet points.
- **Images no longer used:** the category tile GIFs, `statement.png`, `card-products.jpg` and
  `card-toll-blending.jpg` were removed. They're still in `packages/website.bak/`.

## Not checked or still to do

- I checked the pages in a browser at desktop and phone widths, but not at tablet widths or in
  Safari or Firefox.
- The home page figures (28 blenders, 230,000 L, since 1979) and the About facts come from the
  Company Profile text. The 50,000 sq ft and ISO standards are also from the old site. They're
  worth confirming they're still current.
- Products no longer have codes. Each has a generated id (a UUID) that links it to its image and
  PDFs, and search matches product names only. The product codes mentioned in
  [old-site-differences.md](old-site-differences.md) are the old ones.
- [old-site-differences.md](old-site-differences.md) describes the differences from the old
  look, which no longer applies. Its content gaps (missing SDSs, dead links) are still open.
