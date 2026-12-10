import { DOCUMENT } from '@angular/common';
import {
  type ApplicationConfig,
  inject,
  mergeApplicationConfig,
  provideAppInitializer,
  REQUEST,
} from '@angular/core';
import { provideServerRendering, withRoutes } from '@angular/ssr';

import { appConfig } from './app.config';
import { serverRoutes } from './app.routes.server';

const THEMES = ['light', 'dark', 'system'];

/** The theme in the `bb-theme` cookie that `bb-theme-toggle` writes; anything else is `system`. */
export function themeFromCookie(header: string | null | undefined): string {
  const value = header
    ?.split(';')
    .map((part) => part.trim().split('='))
    .find(([name]) => name === 'bb-theme')?.[1];
  return value && THEMES.includes(value) ? value : 'system';
}

/** Put the cookie theme on <html> while rendering, so the first paint is right with no script. */
const applyTheme = provideAppInitializer(() => {
  const request = inject(REQUEST, { optional: true });
  inject(DOCUMENT).documentElement.setAttribute(
    'data-theme',
    themeFromCookie(request?.headers.get('cookie')),
  );
});

export const serverConfig: ApplicationConfig = mergeApplicationConfig(appConfig, {
  providers: [provideServerRendering(withRoutes(serverRoutes)), applyTheme],
});
