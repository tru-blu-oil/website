// The JSON the website reads. File paths ("files/…") are in the website's static folder: pass them to asset().

/** Enough of a product for a card or a search result. */
export type ProductCard = { name: string; slug: string; image?: string };

export type SubCategory = { name: string; slug: string; products: ProductCard[] };

/** categories.json: every category in display order, with its sub categories and their products. */
export type Category = {
  name: string;
  slug: string;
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
  /** Titled sections in page order (description, applications, benefits, specifications, packaging), as HTML. */
  sections: { id: string; label: string; html: string }[];
  /** Untitled HTML shown after the sections. */
  more?: string;
  /** The safety data sheet first, then any other PDFs. */
  documents: { label: string; url: string }[];
  /** Every place the product is listed, first one first (used for breadcrumbs). */
  places: Place[];
  /** Up to four other products from its first place. */
  related: ProductCard[];
};

/** products.json: every product in the search box's order, for search and page lists. */
export type ProductIndex = ProductCard[];

/** site.json: business details and site images. */
export type Site = {
  phone: string;
  phoneInternational: string;
  /** tel: link made from phoneInternational. */
  phoneHref: string;
  ordersEmail: string;
  salesEmail: string;
  /** One line, e.g. for the footer. */
  address: string;
  /** The address over several lines, for the contact page. */
  addressLines: string[];
  /** Google Maps search for the address. */
  mapUrl: string;
  logo: string;
  favicon: string;
  /** Default page banner. */
  banner: string;
  /** Certification marks image. */
  certified: string;
  /** Home page slideshow, in order. */
  slides: string[];
};

/** about.json: the About pages, in menu order. */
export type AboutPage = { title: string; slug: string; summary: string; html: string; documents: { label: string; url: string }[] };

/** Icons a Toll Blending card can use (all exist in the website's Icon component). */
export const TOLL_ICONS = ['flask', 'factory', 'shield', 'check', 'quote', 'phone', 'mail', 'pin'] as const;

/** toll-blending.json: the Toll Blending page text. */
export type TollBlending = {
  title: string;
  intro: string;
  points: { icon: (typeof TOLL_ICONS)[number]; title: string; text: string }[];
  stepsLabel: string;
  stepsTitle: string;
  steps: { title: string; text: string }[];
  contact: { title: string; text: string };
};
