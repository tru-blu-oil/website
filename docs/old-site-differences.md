# Differences from the old site

A page-by-page comparison of the old site (every page reachable from
https://www.trubluoil.com.au/posts/product-search/, 81 listing pages and 256 product pages) against
the new site. Listings were compared for missing items, extra items and order; product pages for
sections, section text, downloads and image.

Every listing now matches the old site's order. What's below is what still differs, and why.

## Needs content from Tru Blu Oil

### Broken links on the old site

These tiles on the old site lead to "Page not found", so there was nothing to copy. Add them as
products if they're still sold.

| Listed on                                         | Product                          |
| ------------------------------------------------- | -------------------------------- |
| Automotive                                        | Adblue                           |
| Automotive › Petrol Engine Oil                    | SX MAX SM/CF 5W40 Synthetic      |
| Automotive › Petrol Engine Oil                    | SX MAX SN/CF 5W30 Semi-Synthetic |
| Marine › OB40                                     | OB40 80W Synthetic               |
| Refining and Power Generation › Diesel Generators | Heavy Haul 4009.1                |

### Broken downloads on the old site

These product pages link to Safety Data Sheets that return "Page not found" on the old site. Upload
the PDF on the product in Directus (the MSDS field).

| Product                           | Code              | Old file                               |
| --------------------------------- | ----------------- | -------------------------------------- |
| Extended Life Coolant Concentrate | `08-090`          | `08-090-SDS-Extended-Life-Coolant.pdf` |
| Duro 32 to 68                     | `DURO-32-TO-68`   | `MSDS-Duro-Hydraulic-Oil.pdf` (shared) |
| Duro 100 to 320                   | `DURO-100-TO-320` | `MSDS-Duro-Hydraulic-Oil.pdf` (shared) |
| Red Vacuum Pump Oil ISO 68        | `08-117`          | `08-117-Vacuum-Pump-Oil-V2.pdf`        |
| TS40 FD Semi-Synthetic 2 Stroke   | `08-157`          | `08-157-TS40-FD-2-STROKE-OIL-1.pdf`    |

Red Vacuum Pump Oil ISO 68 already has its newer (5 August 2022) Safety Data Sheet; only the older
V2 sheet is missing.

### Product codes to confirm

`RX Gear Oil GL5 85W140` exists twice on the old site with different text. The Transport sector
version is now its own product (code `08-075`, from its Safety Data Sheet). The Automotive version
keeps the made-up code `RX-GEAR-OIL-GL5-85W140`; check whether these are really two products or one
should be retired.

## Differences by design

### Section order on product pages

Product pages always show Description, Applications, Benefits, Specifications, Packaging, then any
extra sections. These pages order their sections differently on the old site; all the content is
there, only the order differs.

| Product                                | Old order                                                                                                            |
| -------------------------------------- | -------------------------------------------------------------------------------------------------------------------- |
| UNI-B CK-4 E11 SN 15W40                | Description → Benefits → Applications → Specifications → Packaging                                                   |
| UNI-B CF-2 SAE 40                      | Description → Applications → Specifications → Benefits → Packaging                                                   |
| UNI-B SAE 40 CF Engine Oil             | Description → Benefits → Applications → Specifications → Packaging                                                   |
| Extended Life Coolant Concentrate      | Description → Applications → Specifications → Usage → Maintenance → Packaging                                        |
| Engine Flush                           | Description → Applications → Treatment Methods → Packaging                                                           |
| Drive Axle FD-1                        | Description → Benefits → Applications                                                                                |
| Delta Sapphire PAO Industrial Gear Oil | Description → Benefits → Applications → Specifications                                                               |
| Rock Drill Oil ISO 100                 | Description → Applications → Benefits → Suitable for use → Packaging                                                 |
| Biodegradable Saw Blade Oil            | Operational problems in Sawmills → Description → Applications → Specifications → Advantages → Additional Information |
| Log End Sealer                         | Description → Application Rate → Benefits                                                                            |
| Biodegradable Log End Sealer           | Description → Benefits → Application Rate → Packaging                                                                |
| Heat Transfer Oil 22, 32 & 46          | Description → Applications → Recommendations → Benefits                                                              |
| XEP 222 Blue Multi-Purpose             | Description → Applications → Operating Temperature Range → Packaging                                                 |
| XPT2 Red Grease                        | Description → Applications → Benefits → Health, Safety & Environmental → Packaging                                   |
| Semi Fluid Grease                      | Description → Applications → Benefits → Health, Safety & Environmental → Packaging                                   |

### Groupings flattened into their sub category

The data model has two levels (category › sub category › product), so these old third-level
grouping pages, which had no text of their own, are gone. Their products are listed directly in the
sub category, in the grouping's position and order.

| Sub category                                        | Old grouping                 | Products                                                      |
| --------------------------------------------------- | ---------------------------- | ------------------------------------------------------------- |
| Manufacturing & Industrial Oil › Compressor Oil     | Turcom                       | Turcom Compressor Oil ISO 15, 32, 46, 68, 100, 150            |
| Manufacturing & Industrial Oil › Metal Working Lube | Neat Cutting Oil             | KwikKut III ISO 22, KwikKut 31W ISO 32, KwikKut 33 ISO 46     |
| Manufacturing & Industrial Oil › Metal Working Lube | Soluble Cutting Oil          | Koolkut EP II, Koolkut S                                      |
| Mining & Construction › Rock Drill Oil              | Biodegradable Rock Drill Oil | Tru-Blu Envirol Biodegradable Rock Drill Oil ISO 150, ISO 320 |

### Other

- **Manufacturing & Industrial Oil › Hydraulic Oil.** On the old site this tile links to the whole
  Hydraulic Oil category. The new site can't list a category inside another category, so the tile
  isn't there; Hydraulic Oil is still on the Products page.
- **Garden Care › Chain & Bar Oil.** The old tile says "Chain & Bar" (page title "Garden Care Chain &
  Bar Oil"). The new site uses "Chain & Bar Oil" because the sub category is shared with Timber.
  Same five products.
- **Therminol Range and Fyrquel GT** are content pages without product tiles on the old site; on the
  new site they're product pages with the same text.
- **Arctic Defence** has a third, unlabelled download link on the old site that points to the same
  flyer as "Arctic Defence Flyer".

### Look and feel

The pages were restyled to match the old site's fonts, colours, sizes and spacing, measured in Chrome at 1920px wide. These differences remain:

| Where               | Old site                                                                                                                                                                                | New site                                                                                 |
| ------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| About Us            | A list of links to six sub-pages (Company Profile, Quality Policy & Certification, OHS Policy & Certification, Environmental Policy & Certification, Testimonials, Goods Return Policy) | The Company Profile and Certification text on one page; the sub-pages weren't recreated  |
| Products search box | Site-wide keyword search                                                                                                                                                                | Filters product names and codes as you type                                              |
| Home slider         | Slider Revolution with its own transitions                                                                                                                                              | A one-second crossfade every 9 seconds, same pictures and order                          |
| Footer links        | About 3px wider gaps                                                                                                                                                                    | Spacing from the old site's padding, without its stray inline spaces                     |
| Phones and tablets  | WordPress theme's mobile layout                                                                                                                                                         | Same desktop styles, collapsing to one column with a menu button; not compared in detail |

## Fixed in the comparison

For reference, these were corrected to match the old site:

- Every listing's order, including products mixed in among sub categories on category pages (see
  "Data model" in the README for how `sort_order` works).
- The Transport sector's RX Gear Oil GL5 85W140 added as its own product with its text, image and
  Safety Data Sheet.
- SX MAX SM/CF Series: Packaging split out of Specifications, stray "Downloads" text removed.
- Marine's gear oils moved to a "Marine Gear Oil" sub category, as on the old site.
- Therminol Range listed under Speciality.
- Arctic Defence flyer added.
