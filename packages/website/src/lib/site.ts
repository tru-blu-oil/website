// Business details, site images and the About pages, as converted from cms/ by `pnpm cms` (see packages/cms).
import type { AboutPage, Site, TollBlending } from 'cms/types';
import aboutJson from './cms/about.json';
import siteJson from './cms/site.json';
import tollJson from './cms/toll-blending.json';

export type { AboutPage, Site, TollBlending } from 'cms/types';

/** Phone, emails, address and site images (pass image paths to fileUrl). */
export const site = siteJson as Site;
/** The About pages, in menu order. */
export const aboutPages = aboutJson as AboutPage[];
/** The Toll Blending page text. */
export const tollBlending = tollJson as TollBlending;
