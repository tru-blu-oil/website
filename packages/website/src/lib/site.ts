// Site images in content/site/: logo, favicon, titlebar, card-certified and the home page slides.
const files = import.meta.glob('/content/site/*', { query: '?url', import: 'default', eager: true }) as Record<string, string>;
const named = Object.entries(files).map(([path, url]) => ({ name: path.slice(path.lastIndexOf('/') + 1), url }));

/** e.g. siteImage('logo') for content/site/logo.png. */
export const siteImage = (name: string) => named.find((f) => f.name.replace(/\.[^.]+$/, '') === name)?.url;
/** Home page slider images: content/site/slide-01.jpg, slide-02.jpg … in name order. */
export const slides = () =>
  named
    .filter((f) => f.name.startsWith('slide-'))
    .sort((a, b) => a.name.localeCompare(b.name))
    .map((f) => f.url);
