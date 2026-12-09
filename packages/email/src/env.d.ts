/** Minimal typing for the Vite glob used by the Storybook preview (no vite dependency here). */
interface ImportMeta {
  glob<T = string>(
    pattern: string,
    options: { query?: string; import: string; eager: true },
  ): Record<string, T>;
}
