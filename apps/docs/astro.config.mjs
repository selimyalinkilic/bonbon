import starlight from '@astrojs/starlight';
import { defineConfig } from 'astro/config';

import { blockSidebar } from './src/blocks/index.ts';
import { sidebarGroups } from './src/component-groups.ts';
import { templateSidebar } from './src/templates/index.ts';

// The public address is not decided yet: it comes from the environment, never from code.
const site = process.env.DOCS_SITE_URL || 'http://localhost:4321';
// The top navigation shows these on wide screens, so the sidebar has them only in the mobile menu.
const mobileOnly = { attrs: { class: 'bb-mobile-only' } };

export default defineConfig({
  site,
  // Pages that moved; old links still arrive.
  redirects: {
    '/examples': '/blocks/',
    '/playground': '/themes/',
    '/components/lightbox': '/lightbox/',
  },
  integrations: [
    starlight({
      title: 'bonbonUI',
      description:
        'Web Components with hard shadows, springy motion and dark mode, for HTML, React, Vue, Svelte, Angular and Solid.',
      components: {
        SiteTitle: './src/components/SiteTitle.astro',
        Header: './src/components/Header.astro',
        Footer: './src/components/Footer.astro',
        PageTitle: './src/components/PageTitle.astro',
        ThemeSelect: './src/components/ThemeSelect.astro',
      },
      customCss: [
        '@bonbonui/tokens/fonts.css',
        '@bonbonui/tokens/tokens.css',
        '@bonbonui/tokens/themes.css',
        '@bonbonui/tokens/undefined.css',
        './src/styles/custom.css',
      ],
      routeMiddleware: './src/route-data.ts',
      sidebar: [
        { label: 'Docs', link: '/getting-started/', ...mobileOnly },
        { label: 'Components', link: '/components/', ...mobileOnly },
        { label: 'Blocks', link: '/blocks/', ...mobileOnly },
        { label: 'Templates', link: '/templates/', ...mobileOnly },
        { label: 'Themes', link: '/themes/', ...mobileOnly },
        {
          label: 'Getting started',
          items: [
            { slug: 'getting-started', label: 'Overview' },
            { slug: 'create' },
            { slug: 'getting-started/vanilla' },
            { slug: 'getting-started/react' },
            { slug: 'getting-started/vue' },
            { slug: 'getting-started/svelte' },
            { slug: 'getting-started/angular' },
            { slug: 'getting-started/solid' },
            { slug: 'getting-started/ssr' },
            { slug: 'getting-started/languages' },
          ],
        },
        {
          label: 'Theming',
          items: [
            { slug: 'theming', label: 'Overview' },
            { slug: 'theming/presets' },
            { slug: 'theming/dark-mode' },
            { slug: 'theming/accents' },
            { slug: 'theming/shape' },
            { slug: 'motion' },
            { slug: 'theming/motion-modes' },
          ],
        },
        {
          label: 'Resources',
          items: [
            { slug: 'lightbox' },
            { slug: 'video' },
            { slug: 'cropper' },
            { slug: 'annotate' },
            { slug: 'hotspots' },
            { slug: 'form-builder' },
            { slug: 'charts' },
            { slug: 'editor' },
            { slug: 'icons' },
            { slug: 'email' },
            { slug: 'cli' },
            { slug: 'ai' },
          ],
        },
        {
          label: 'Testing',
          items: [{ slug: 'testing', label: 'Overview' }, { slug: 'testing/test-contract' }],
        },
        {
          label: 'Accessibility',
          items: [
            { slug: 'accessibility', label: 'Overview' },
            { slug: 'accessibility/conformance' },
          ],
        },
        {
          label: 'Components',
          collapsed: false,
          items: [{ slug: 'components', label: 'Overview' }, ...sidebarGroups],
        },
        {
          label: 'Blocks',
          collapsed: false,
          items: [{ slug: 'blocks', label: 'Overview' }, ...blockSidebar],
        },
        {
          label: 'Templates',
          collapsed: false,
          items: [
            { slug: 'templates', label: 'Overview' },
            { label: 'Pages', items: templateSidebar },
          ],
        },
      ],
    }),
  ],
});
