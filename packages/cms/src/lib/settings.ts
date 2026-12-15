/** The settings the admin keeps, by key, with their screen titles. */
/** Each page-text screen's address in the CMS, by key: it mirrors the sidebar. */
export const PAGE_PATHS: Record<string, string> = {
  site: '/site',
  home: '/pages/home',
  'products-page': '/pages/products',
  'toll-blending': '/pages/toll-blending',
  'about-page': '/pages/about',
  contact: '/pages/contact',
};
/** The page-text key a CMS address shows (see PAGE_PATHS). */
export const keyForPath = (path: string) => Object.keys(PAGE_PATHS).find((k) => PAGE_PATHS[k] === path.replace(/\/$/, ''));
export const PAGES: Record<string, string> = {
  site: 'Site Data',
  home: 'Home page',
  'products-page': 'Products page',
  'toll-blending': 'Toll Blending page',
  'about-page': 'About page',
  contact: 'Contact page',
};
/** Images kept beside a setting's text, by setting. */
export const IMAGES: Record<string, { key: string; label: string; hint?: string }[]> = {
  site: [
    { key: 'logo', label: 'Logo' },
    { key: 'favicon', label: 'Favicon', hint: 'square' },
    { key: 'banner', label: 'Default banner', hint: '1920×640' },
    { key: 'certified', label: 'Certification image' },
  ],
};

/** Choices for fields with a fixed set of values, by field name. */
export const CHOICES: Record<string, readonly string[]> = {
  kind: ['phone', 'email', 'visit'],
};
/** Clearer labels than the field name gives, by field name. */
export const LABELS: Record<string, string> = {
  url: 'Website address',
  line: 'Address on one line',
  lines: 'Address lines',
  mapSearch: 'Google Maps search',
  postcode: 'Postcode',
  country: 'Country code',
  page: 'Links to',
  by: 'Quote by',
  kind: 'Shows',
};
/** Fields where the website replaces {count} with the number of products, by page: field paths, list positions left out. */
export const COUNT_FIELDS: Record<string, string[]> = { home: ['facts.value'], 'products-page': ['label'] };
/** Lists with a set number of items, by page: they can be edited and reordered, but not added to or deleted from. */
export const FIXED_LISTS: Record<string, string[]> = {
  home: ['facts', 'why.cards'],
  'about-page': ['facts'],
  'toll-blending': ['points', 'steps.items'],
  contact: ['tiles'],
};
/** Lists whose items show one field per row, by page. */
export const WIDE_LISTS: Record<string, string[]> = { home: ['why.cards'] };
/** Fields that name an About page, by page: field paths. They're drop-downs of the About pages. */
export const ABOUT_PAGE_FIELDS: Record<string, string[]> = { 'about-page': ['intro.page'] };
/** Fields that link to a page on the website, by page: field paths, list positions left out. They're drop-downs of the site's pages. */
export const SITE_PAGE_FIELDS: Record<string, string[]> = { home: ['why.cards.page', 'quote.page'] };
/** Help under a field, by field name. */
export const HINTS: Record<string, string> = {
  label: 'the small line above a heading',
  link: 'link text',
  kind: 'what the tile shows; the details come from Site Data',
};

/** A field's label: its entry in LABELS, or its name in words ("seoDescription" → "Seo Description"). */
export const labelFor = (name: string) => LABELS[name] ?? (/^\d+$/.test(name) ? `Item ${Number(name) + 1}` : name.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase()));
