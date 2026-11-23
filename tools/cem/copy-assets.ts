/** Copies non-TS assets (CSS) next to the compiled output. Run from packages/core. */
import { cpSync, existsSync, mkdirSync } from 'node:fs';

mkdirSync('dist/styles', { recursive: true });
if (existsSync('src/styles/motion.css')) cpSync('src/styles/motion.css', 'dist/styles/motion.css');
