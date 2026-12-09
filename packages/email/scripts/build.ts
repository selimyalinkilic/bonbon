import { resolve } from 'node:path';
import { build, failures } from '../src/build.ts';

const out = resolve(import.meta.dirname, '../dist');
const entries = await build({ out });
console.log(
  `@bonbon-ui/email: wrote ${entries.length} html + ${entries.length} txt to dist/templates`,
);
const problems = failures(entries);
if (problems.length > 0) {
  console.error(problems.join('\n'));
  process.exit(1);
}
