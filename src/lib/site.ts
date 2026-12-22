export const SITE_NAME = "Giordano's pics";

export const NAV = [
  { label: 'About me', path: 'about/' },
  { label: 'Pictures', path: 'pictures/' },
  { label: 'Places', path: 'places/' },
  { label: 'People', path: 'people/' },
];

/** Builds a link that works both locally and under the GitHub Pages folder. */
export const link = (path = '') => `${import.meta.env.BASE_URL.replace(/\/$/, '')}/${path}`;
