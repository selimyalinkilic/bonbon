declare module 'virtual:bb-pages' {
  export const pages: ReadonlyArray<{ name: string; href: string }>;
}

declare module 'virtual:bb-blocks' {
  type Blocks = Record<string, () => Promise<Record<string, unknown>>>;
  /** The blocks of the docs, by slug; see `blocks-plugin.ts`. */
  export const react: Blocks;
  export const vue: Blocks;
  export const svelte: Blocks;
  export const angular: Blocks;
  export const solid: Blocks;
}
