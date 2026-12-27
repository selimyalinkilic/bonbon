import { readFileSync } from 'node:fs';

/** The frameworks code is written for; `html` is a page without one. */
export const frameworks = ['html', 'react', 'vue', 'svelte', 'angular', 'solid'] as const;
export type Framework = (typeof frameworks)[number];
export type Kit = Exclude<Framework, 'html'>;

export interface Item {
  title: string;
  what: string;
  html: string;
  css: string;
  js: string;
  /** The same as a component of each framework. */
  code: Partial<Record<Kit, string>>;
  /** What the HTML and the script use: `card` for `bonbon-ui/card`. */
  elements: string[];
  /** The files in `public/demo`. */
  images: string[];
  /** It names icons, which are loaded when they are needed. */
  icons: boolean;
}

export interface Template extends Item {
  /** `css` without that of the blocks. */
  ownCss: string;
  /** The blocks in it. */
  parts: string[];
}

export interface Registry {
  /** The range of every package a project can need. */
  versions: Record<string, string>;
  themeInit: string;
  blocks: Record<string, Item>;
  templates: Record<string, Template>;
  images: Record<string, string>;
}

let loaded: Registry | undefined;
/** Made by `scripts/build-registry.ts`; beside this file when it is built, in `dist` before. */
export function loadRegistry(): Registry {
  if (loaded) return loaded;
  const folder = import.meta.url.includes('/src/') ? '../dist/' : './';
  const file = new URL(`${folder}registry.json`, import.meta.url);
  loaded = JSON.parse(readFileSync(file, 'utf8')) as Registry;
  return loaded;
}
