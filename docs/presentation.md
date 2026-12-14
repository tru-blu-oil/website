# The new Tru-Blu Oil website

Why it's better than the old one

Preview: https://tru-blu-oil.github.io/website/

---

## The short version

- **Easier to find products:** fewer clicks, search on the home page, every product one click from
  its industry.
- **Faster:** pages load in about a third of the time; product pages download a tenth of the data
  and the home page a quarter.
- **Looks current, and works on phones:** a clean, modern design in the Tru-Blu navy and red.
- **Easier to keep up to date:** all the content is in plain files, checked automatically before
  anything goes live.
- **Cheaper and safer to run:** no WordPress, no plugins to patch, no database, and free hosting.

---

## Same content, nothing lost

- All **196 products**, **12 industries**, the About pages, Toll Blending and Contact were carried
  across.
- We compared the old and new sites page by page: every listing has the same products in the same
  order, and every product page has the same text, image and downloads.
- Along the way we found problems on the old site that visitors were hitting:
  - **5 product tiles** led to "Page not found".
  - **5 Safety Data Sheet links** were broken.
  - "Sales" and "Contact" were two menu items with nearly the same content.

---

## Finding products is easier

| Old site                                                                    | New site                                                                                   |
| --------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------ |
| An industry page showed grey buttons for its sub categories, then products. | An industry page shows every sub category with its products: one click to any product.     |
| No way to move to a sibling sub category or industry without going back.    | A side menu lists the other sub categories and industries.                                 |
| Search only on the Products page; results shown as buttons.                 | Search on the home page and Products page, from the header icon, with results as you type. |
| A product page didn't show where else the product is used.                  | Each product lists every industry it's used in, plus related products.                     |
| The phone number was only on the Contact and Sales pages.                   | A "(03) 9720 4400" call button is on every page, and on phones it dials straight away.     |

---

## It's faster

Measured in a desktop browser on the live sites (one visit each, so treat as indicative):

| Page              | Old site                   | New site                        |
| ----------------- | -------------------------- | ------------------------------- |
| 303 Spray Lube    | 1.5 s, 1.2 MB, 39 requests | **0.6 s, 0.13 MB, 25 requests** |
| Home page         | 2.4 s, 2.3 MB, 52 requests | **0.5 s, 0.5 MB, 25 requests**  |
| Scripts on a page | 16–18                      | **2–4**                         |

- Pages are built in advance as plain files, so there's no database or server work when someone
  visits.
- The home page slideshow shows a blurred preview instantly, then loads only the photo on screen
  and the next one, at the size the visitor's screen needs (phones get smaller copies).

---

## A modern look, true to the brand

- Same brand colours: Tru-Blu **navy**, and the **red** from the logo, plus a pale blue for icons on
  navy.
- Same fonts (Montserrat and Open Sans) and the same photos, now cropped and sized consistently.
- A full-width photo slideshow on the home page with the search box, key facts (since 1979,
  28 blenders, 230,000+ L capacity, 196+ products) and industry tiles.
- Every page opens with a banner photo, breadcrumbs and a clear title.
- Colour contrast meets accessibility guidelines, e.g. white text on red buttons.

---

## Works on phones

- Built for phones first: menus collapse into one panel, cards sit two to a row, buttons go full
  width, and photos are cropped to suit a small screen.
- Product names wrap rather than being cut off, since phones can't show hover tooltips.
- The call button is always one tap away.

---

## Accessible

- A "Skip to content" link and clear keyboard focus outlines.
- The current page is announced to screen readers; icon buttons are labelled.
- The slideshow stops moving for visitors who've asked their device to reduce motion.

---

## Easier to keep up to date

All content lives in one `cms/` folder, laid out the way the site is:

```text
cms/
  00-site/          phone, email, address, logo
  01-home/          home page text and slideshow
  02-products/      industries, and one folder per product
  03-toll-blending/
  04-about/
  05-contact/
```

- **Product text is in Markdown:** `**bold**` and `- bullet points`, not HTML.
- **Images and Safety Data Sheets are files in the product's folder:** to add one, drop it in.
- **Change the phone number once** and it updates the header, footer and every page.
- **Mistakes are caught before they go live:** a misspelt industry, a missing page, a duplicate
  product or a wrong icon stops the update with a message saying which file to fix.

---

## Cheaper and safer to run

| Old site                                                     | New site                                                           |
| ------------------------------------------------------------ | ------------------------------------------------------------------ |
| WordPress, with a theme and plugins (e.g. Slider Revolution) | A static site: plain pages, no plugins                             |
| A database and server that need hosting, backups and updates | Hosted free on GitHub Pages; nothing to patch                      |
| Changes made live in an admin screen, with no history        | Every change is recorded, can be reviewed first, and can be undone |
| A common target for hackers (WordPress logins, plugin flaws) | No login page or database to attack                                |

Every update is checked and published automatically within a few minutes.

---

## Still to do before launch

- **Content from Tru-Blu:** decide on the 5 products whose old links were broken, and supply the
  5 missing Safety Data Sheets (listed in `docs/old-site-differences.md`).
- **Domain:** point www.trubluoil.com.au at the new site.
- **Old links:** product addresses changed from `/products/<industry>/<product>/` to
  `/product/<product>`, so old links and Google results need redirecting.
- **Download names:** extra PDFs are labelled from their file name (e.g. "flyer"); give them proper
  titles.

---

## Questions?

Preview: https://tru-blu-oil.github.io/website/
