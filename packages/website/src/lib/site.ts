// Business details, site images and page text, as converted from cms/ by `pnpm cms` (see packages/cms).
import type { About, Contact, Home, ProductsPage, Site, TollBlending } from 'sync/types';
import aboutJson from './cms/about.json';
import contactJson from './cms/contact.json';
import homeJson from './cms/home.json';
import productsPageJson from './cms/products-page.json';
import siteJson from './cms/site.json';
import tollJson from './cms/toll-blending.json';

export type { About, AboutPage, Contact, Home, ProductsPage, Site, TollBlending } from 'sync/types';

/** Phone, emails, address and site images (pass image paths to fileUrl). */
export const site = siteJson as Site;
/** The home page text and slideshow. */
export const home = homeJson as Home;
/** The About page text. */
export const about = aboutJson as About;
/** The About sub pages, in menu order. */
export const aboutPages = about.pages;
/** The Toll Blending page text. */
export const tollBlending = tollJson as TollBlending;
/** The Contact page text. */
export const contact = contactJson as Contact;
/** The Products page text. */
export const productsPage = productsPageJson as ProductsPage;
