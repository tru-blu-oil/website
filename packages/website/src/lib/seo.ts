// Search engine helpers: public addresses and structured data (JSON-LD).
import { resolve } from '$app/paths';
import { page } from '$app/state';
import { site } from './site.ts';

/** The public address of a page on this site. Links are relative while pages are prebuilt, so resolve them against the current page. */
export const absoluteUrl = (href: string) => {
  const root = new URL(resolve('/'), page.url.href).pathname;
  return `${site.url}/${new URL(href, page.url.href).pathname.slice(root.length)}`;
};

/** The public address of a cms file ("files/…"). */
export const fileAbsoluteUrl = (path: string) => `${site.url}/${path}`;

/** A <script> tag holding structured data, for {@html} in <svelte:head>. */
export const jsonLd = (data: object) => `<script type="application/ld+json">${JSON.stringify({ '@context': 'https://schema.org', ...data }).replace(/</g, '\\u003c')}</script>`;

/** Breadcrumbs as structured data; the last crumb is the current page. */
export const breadcrumbs = (trail: { href?: string; label: string }[]) => ({
  '@type': 'BreadcrumbList',
  itemListElement: trail.map((c, i) => ({
    '@type': 'ListItem',
    position: i + 1,
    name: c.label,
    item: absoluteUrl(i === trail.length - 1 || !c.href ? page.url.href : c.href),
  })),
});

/** The business, for the home page. */
export const business = () => ({
  '@type': 'LocalBusiness',
  name: site.name,
  url: `${site.url}/`,
  logo: fileAbsoluteUrl(site.logo),
  image: fileAbsoluteUrl(site.banner),
  telephone: site.phone.international,
  email: site.email.sales,
  address: {
    '@type': 'PostalAddress',
    streetAddress: site.address.street,
    addressLocality: site.address.suburb,
    addressRegion: site.address.state,
    postalCode: site.address.postcode,
    addressCountry: site.address.country,
  },
});
