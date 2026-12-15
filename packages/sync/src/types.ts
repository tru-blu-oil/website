// The JSON the website reads. File paths ("files/…") are in the website's static folder: pass them to asset().

/** Enough of a product for a card or a search result. */
/** Enough of a product for a card or a search result. place: the first category/sub-category it's listed in, whose page is its main one. */
export type ProductCard = { name: string; slug: string; image?: string; place: string };

/** description: for search engines (from data.yaml, or made from the name and products). */
export type SubCategory = { name: string; slug: string; description: string; products: ProductCard[] };

/** categories.json: every category in display order, with its sub categories and their products. */
export type Category = {
  /** The small line above the name on the category's own page. */
  label: string;
  name: string;
  slug: string;
  /** For search engines (from data.yaml, or made from the name and sub categories). */
  description: string;
  banner?: string;
  tile?: string;
  /** Distinct products listed anywhere in the category. */
  productCount: number;
  subCategories: SubCategory[];
};

/** A product page's place in the catalogue: products/<category>/<sub category>. */
export type Place = { category: { name: string; slug: string }; sub: { name: string; slug: string } };

/** products/<slug>.json: everything one product page shows. */
export type Product = ProductCard & {
  /** For search engines (from data.yaml, or the start of the description). */
  description: string;
  /** Titled sections in page order (description, applications, benefits, specifications, packaging), as HTML. */
  sections: { id: string; label: string; html: string }[];
  /** Untitled HTML shown after the sections. */
  more?: string;
  /** The material safety data sheet first, then any other PDFs. */
  documents: { label: string; url: string }[];
  /** Every place the product is listed, first one first. It has a page in each: /products/<category>/<sub-category>/<slug>. */
  places: Place[];
};

/** products.json: every product in the search box's order, for search and page lists. */
export type ProductIndex = ProductCard[];

/** site.json: business details and site images. */
export type Site = {
  /** The business name, as used in page titles. */
  name: string;
  /** The site's public address, no trailing slash: canonical links, the sitemap and link previews start with it. */
  url: string;
  phone: { local: string; international: string };
  /** tel: link made from phone.international. */
  phoneHref: string;
  email: { orders: string; sales: string };
  /** line: one line, e.g. for the footer; lines: for the contact page; mapSearch: what the Google Maps link searches for. */
  address: { line: string; lines: string[]; mapSearch: string; street: string; suburb: string; state: string; postcode: string; country: string };
  /** Google Maps search for address.mapSearch. */
  mapUrl: string;
  logo: string;
  favicon: string;
  /** Default page banner. */
  banner: string;
  /** Certification marks image. */
  certified: string;
};

/** about.json: the About page text, and every About sub page in menu order. */
export type About = {
  label: string;
  title: string;
  description: string;
  /** page: slug of the About page the intro button opens. */
  intro: { label: string; title: string; text: string; button: string; page: string };
  facts: { value: string; label: string }[];
  /** The link cards: button is the text on each card; items are one per About page, in order (each page's card title and text). */
  links: { label: string; title: string; button: string; items: { page: string; title: string; text: string }[] };
  pages: AboutPage[];
};

export type AboutPage = {
  /** The small line above the title. */
  label: string;
  title: string;
  slug: string;
  description: string;
  html: string;
  documents: { label: string; url: string }[];
};

/** Icons a page can name in cms/ (all exist in the website's Icon component). */
/** A Lucide icon name, such as flask-conical (lucide.dev/icons). */
export type CmsIcon = string;
/** icons.json: the drawing of every icon the pages use, as Lucide gives it ([tag, attributes] pairs), by name. */
export type IconDrawings = Record<string, [string, Record<string, string>][]>;

/** toll-blending.json: the Toll Blending page text. */
export type TollBlending = {
  /** The small label above the title. */
  label: string;
  title: string;
  description: string;
  intro: string;
  points: { icon: CmsIcon; title: string; text: string }[];
  steps: { label: string; title: string; items: { title: string; text: string }[] };
  contact: { title: string; text: string };
};

/** products-page.json: the Products page text and the label on category pages. */
export type ProductsPage = {
  /** The label above the title, with {count} already replaced by the number of products. */
  label: string;
  title: string;
  description: string;
  browse: { title: string };
};

/** contact.json: the Contact page text (the details themselves are in site.json). */
/** A Contact page tile; kind sets what it shows (the details come from site.json). */
export type ContactTile =
  | { kind: 'phone'; icon: CmsIcon; title: string; /** Before the international number. */ note: string }
  | { kind: 'email'; icon: CmsIcon; title: string; notes: { orders: string; sales: string } }
  | { kind: 'visit'; icon: CmsIcon; title: string; /** The map link's text. */ link: string };

export type Contact = {
  label: string;
  title: string;
  description: string;
  intro: string;
  /** The tiles, in order. */
  tiles: ContactTile[];
  /** The box under the tiles. */
  tip: { icon: CmsIcon; title: string; text: string };
};

export type Slide = { src: string; sizes: { src: string; width: number }[]; preview: string };

/** home.json: the home page text and slideshow. */
export type Home = {
  label: string;
  title: string;
  description: string;
  intro: string;
  buttons: { browse: string; toll: string };
  /** The facts strip; {count} in a value is already replaced by the number of products. */
  facts: { value: string; label: string }[];
  range: { label: string; title: string; link: string };
  /** A card's page is a site path, e.g. /toll-blending or /about/testimonials. */
  why: { label: string; title: string; cards: { icon: CmsIcon; title: string; text: string; image?: string; link: string; page: string }[] };
  quote: { text: string; by: string; link: string; page: string };
  contact: { title: string; text: string };
  /** Slideshow images, in order: the full photo, smaller copies for smaller screens, and a tiny blurred preview (a data: URL) to show while it loads. */
  slides: Slide[];
};
