/** A product's text sections, in page order, as on the website. */
export const SECTIONS = [
  ['description', 'Description'],
  ['applications', 'Applications'],
  ['benefits', 'Benefits'],
  ['specifications', 'Specifications'],
  ['packaging', 'Packaging'],
  ['more', 'More (shown untitled after the others)'],
] as const;
export type SectionId = (typeof SECTIONS)[number][0];
