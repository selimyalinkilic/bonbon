import adapter from '@sveltejs/adapter-node';
import { sveltekit } from '@sveltejs/kit/vite';
import { defineConfig } from 'vite';

// SvelteKit 3 reads its configuration from the plugin; `svelte.config.js` is no longer supported.
export default defineConfig({ plugins: [sveltekit({ adapter: adapter() })] });
