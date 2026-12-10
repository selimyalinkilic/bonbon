import { RenderMode, type ServerRoute } from '@angular/ssr';

/** Render every request on the server: the theme comes from a cookie, so the page cannot be prerendered. */
export const serverRoutes: ServerRoute[] = [{ path: '**', renderMode: RenderMode.Server }];
