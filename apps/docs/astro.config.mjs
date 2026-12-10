import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

// The public address is not decided yet: it comes from the environment, never from code.
const site = process.env.DOCS_SITE_URL || 'http://localhost:4321';
// Storybook is a separate app; link it only when its address is configured.
const storybook = process.env.DOCS_STORYBOOK_URL;

export default defineConfig({
  site,
  integrations: [
    starlight({
      title: 'bonbonUI',
      description:
        'Pastel Web Components with hard shadows, springy motion and first-class dark mode.',
      components: {
        SiteTitle: './src/components/SiteTitle.astro',
        Header: './src/components/Header.astro',
        Footer: './src/components/Footer.astro',
      },
      customCss: [
        '@bonbon-ui/tokens/fonts.css',
        '@bonbon-ui/tokens/tokens.css',
        '@bonbon-ui/tokens/themes.css',
        '@bonbon-ui/tokens/undefined.css',
        './src/styles/custom.css',
      ],
      sidebar: [
        {
          label: 'Getting started',
          items: [
            { slug: 'getting-started' },
            { slug: 'getting-started/vanilla' },
            { slug: 'getting-started/react' },
            { slug: 'getting-started/vue' },
            { slug: 'getting-started/svelte' },
            { slug: 'getting-started/angular' },
            { slug: 'getting-started/solid' },
            { slug: 'getting-started/ssr' },
          ],
        },
        {
          label: 'Theming',
          items: [
            { slug: 'theming' },
            { slug: 'theming/dark-mode' },
            { slug: 'theming/accents' },
            { slug: 'theming/motion-modes' },
            { slug: 'theming/shape' },
          ],
        },
        { label: 'Motion', items: [{ slug: 'motion' }] },
        {
          label: 'Testing',
          items: [{ slug: 'testing' }, { slug: 'testing/test-contract' }],
        },
        { label: 'Icons', items: [{ slug: 'icons' }] },
        { label: 'Email', items: [{ slug: 'email' }] },
        { label: 'CLI', items: [{ slug: 'cli' }] },
        { label: 'AI tooling', items: [{ slug: 'ai' }] },
        {
          label: 'Components',
          collapsed: false,
          items: [{ autogenerate: { directory: 'components' } }],
        },
        ...(storybook
          ? [{ label: 'Storybook', link: storybook, attrs: { target: '_blank' } }]
          : []),
      ],
    }),
  ],
});
