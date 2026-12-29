/** What search engines and link previews read: the page title, the preview picture, the site's data. */
import { templates } from './templates/index.ts';

const siteName = 'bonbonUI';
const frameworks = {
  react: 'React',
  vue: 'Vue',
  svelte: 'Svelte',
  angular: 'Angular',
  solid: 'Solid',
};

export interface ShareImage {
  /** File name in `public/share/`, made by `tools/scripts/share-images.ts`. */
  name: string;
  alt: string;
}

/** Every preview picture. A page takes the most exact one (`shareImage`). */
export const shareImages: ShareImage[] = [
  { name: 'home', alt: 'bonbonUI: switches, buttons, a calendar and a slider with hard shadows' },
  { name: 'docs', alt: 'bonbonUI documentation' },
  { name: 'components', alt: 'bonbonUI components: buttons, fields, a slider and a rating' },
  { name: 'blocks', alt: 'bonbonUI blocks: a price table built from components' },
  { name: 'templates', alt: 'bonbonUI templates: a store, an admin panel and a landing page' },
  { name: 'themes', alt: 'One card in the six bonbonUI accents' },
  { name: 'editor', alt: 'The bonbonUI rich text editor with its toolbar' },
  { name: 'charts', alt: 'A bar chart and other charts made with bonbonUI' },
  { name: 'lightbox', alt: 'A picture open in the bonbonUI lightbox with thumbnails' },
  { name: 'video', alt: 'The bonbonUI video player' },
  { name: 'cropper', alt: 'A picture in the bonbonUI cropper' },
  { name: 'annotate', alt: 'A picture marked up with arrows and text in bonbonUI' },
  { name: 'hotspots', alt: 'A picture with points, one of them open' },
  { name: 'form-builder', alt: 'A form put together in the bonbonUI form builder' },
  { name: 'icons', alt: 'Line icons of bonbonUI' },
  { name: 'email', alt: 'An email template of bonbonUI' },
  ...Object.entries(frameworks).map(([name, label]) => ({
    name,
    alt: `bonbonUI components for ${label}`,
  })),
  ...templates.map(({ slug, title }) => ({
    name: `template-${slug}`,
    alt: `${title} template built with bonbonUI`,
  })),
];

export function shareImage(id: string): ShareImage {
  const [section = '', page = ''] = id.split('/');
  const wanted =
    id === '' || id === 'index'
      ? ['home']
      : section === 'templates'
        ? [`template-${page}`, 'templates']
        : [section === 'getting-started' ? page : section];
  for (const name of [...wanted, 'docs']) {
    const image = shareImages.find((entry) => entry.name === name);
    if (image) return image;
  }
  throw new Error('share image "docs" is missing');
}

/** The words people search for; the page itself keeps its short heading. */
export function pageTitle(id: string, title: string): string {
  const [section = '', page = ''] = id.split('/');
  if (id === '' || id === 'index') return title;
  if (section === 'components' && page) return `${title} web component | ${siteName}`;
  if (section === 'blocks' && page) return `${title} block | ${siteName}`;
  if (section === 'templates' && page) return `${title} template | ${siteName}`;
  if (section === 'getting-started' && page in frameworks)
    return `${title} UI components | ${siteName}`;
  if (id === 'components') return `Web Components list | ${siteName}`;
  return `${title} | ${siteName}`;
}

/** Tells search engines the name of the site and what the project is (schema.org). */
export function structuredData(site: string, description: string): string {
  return JSON.stringify({
    '@context': 'https://schema.org',
    '@graph': [
      { '@type': 'WebSite', name: siteName, url: site, description, inLanguage: 'en' },
      {
        '@type': 'SoftwareSourceCode',
        name: siteName,
        url: site,
        description,
        programmingLanguage: 'TypeScript',
        license: 'https://opensource.org/license/mit',
      },
    ],
  });
}
