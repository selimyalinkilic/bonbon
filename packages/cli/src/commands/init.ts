import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { join, posix } from 'node:path';
import { parseArgs } from 'node:util';

import { CliError } from '../errors.js';
import type { Io } from '../io.js';
import {
  allDeps,
  detectFramework,
  detectPackageManager,
  detectSsr,
  findEntry,
  importSpecifiers,
  installCommand,
  readPackageJson,
  wrapperPackage,
} from '../project.js';
import { loadRegistry } from '../registry.js';
import { renderThemeCss } from '../theme-css.js';

import { defaultThemeFile } from './theme.js';

export const INIT_HELP = `Usage: bonbon init [options]

Sets up Bonbon in an existing project: installs the packages, imports the tokens and themes CSS,
adds the theme-init snippet and writes bonbon.theme.css.

Options:
  --skip-install  Do not run the package manager; only write files
  --no-wrapper    Do not install the framework wrapper (@bonbon-ui/react, vue, ...)
  --fonts         Also import the optional font CSS and install the font packages
  --force         Overwrite an existing bonbon.theme.css
`;

const FONT_PACKAGES = ['@fontsource/figtree', '@fontsource/gabarito', '@fontsource/jetbrains-mono'];

/** Adds import lines after a leading directive, or inside the script block of SFC-style files. */
export function insertImports(file: string, text: string, lines: string[]): string {
  const have = new Set(importSpecifiers(text).map((i) => i.spec));
  const fresh = lines.filter((line) => {
    const spec = /(['"])([^'"]+)\1/.exec(line)?.[2];
    return spec === undefined || !have.has(spec);
  });
  if (fresh.length === 0) return text;
  const block = `${fresh.join('\n')}\n`;
  if (/\.(?:vue|svelte)$/.test(file)) {
    const open = /<script\b[^>]*>\n?/.exec(text);
    if (open) {
      const at = (open.index ?? 0) + open[0].length;
      return `${text.slice(0, at)}${block}${text.slice(at)}`;
    }
    return `<script>\n${block}</script>\n${text}`;
  }
  if (file.endsWith('.astro')) {
    const fence = /^---\n/.exec(text);
    return fence ? `---\n${block}${text.slice(fence[0].length)}` : `---\n${block}---\n${text}`;
  }
  const directive = /^(?:#!.*\n)?(?:\s*(['"])use [a-z ]+\1;?\n)*/.exec(text)?.[0] ?? '';
  return `${directive}${block}${text.slice(directive.length)}`;
}

/** Inserts the theme-init script into the head of an HTML file unless it is already there. */
export function insertThemeInit(html: string, script: string): string | undefined {
  if (html.includes('bb-theme')) return html;
  const head = /<head\b[^>]*>/i.exec(html);
  if (!head) return undefined;
  const at = (head.index ?? 0) + head[0].length;
  return `${html.slice(0, at)}\n    <script>${script}</script>${html.slice(at)}`;
}

function relativeImport(fromFile: string, toFile: string): string {
  const rel = posix.relative(posix.dirname(fromFile), toFile);
  return rel.startsWith('.') ? rel : `./${rel}`;
}

export function runInit(args: string[], io: Io): number {
  const { values } = parseArgs({
    args,
    options: {
      'skip-install': { type: 'boolean', default: false },
      'no-wrapper': { type: 'boolean', default: false },
      fonts: { type: 'boolean', default: false },
      force: { type: 'boolean', default: false },
      help: { type: 'boolean', short: 'h', default: false },
    },
  });
  if (values.help) {
    io.stdout(INIT_HELP);
    return 0;
  }
  const reg = loadRegistry();
  const pkg = readPackageJson(io.cwd);
  const deps = allDeps(pkg);
  const framework = detectFramework(pkg);
  const ssr = detectSsr(pkg);
  const pm = detectPackageManager(io.cwd, pkg, io.env);

  io.stdout(
    `Detected: ${framework === 'vanilla' ? 'no framework' : framework}${ssr ? ` (SSR via ${ssr})` : ''}, package manager ${pm}\n`,
  );

  // 1. Packages
  const wanted = [reg.core, '@bonbon-ui/tokens'];
  const wrapper = values['no-wrapper'] ? undefined : wrapperPackage(framework);
  if (wrapper) wanted.push(wrapper);
  if (values.fonts) wanted.push(...FONT_PACKAGES);
  const toInstall = wanted.filter((name) => deps[name] === undefined);
  if (toInstall.length > 0) {
    const [cmd, cmdArgs] = installCommand(pm, toInstall);
    const line = [cmd, ...cmdArgs].join(' ');
    if (values['skip-install']) {
      io.stdout(`Skipped install. Run: ${line}\n`);
    } else {
      io.stdout(`Installing: ${line}\n`);
      const status = io.exec(cmd, cmdArgs, io.cwd);
      if (status !== 0) {
        throw new CliError(
          `"${line}" failed with exit code ${status}. Fix the error above and run bonbon init again.`,
        );
      }
    }
  } else {
    io.stdout('Packages: already in package.json\n');
  }

  // 2. bonbon.theme.css
  const themeRel = defaultThemeFile(io.cwd);
  const themeFile = join(io.cwd, themeRel);
  if (existsSync(themeFile) && !values.force) {
    io.stdout(`Kept existing ${themeRel} (use --force to overwrite)\n`);
  } else {
    writeFileSync(themeFile, renderThemeCss(reg, {}));
    io.stdout(`Wrote ${themeRel}\n`);
  }

  // 3. Entry imports and theme-init
  const entry = findEntry(io.cwd);
  const htmlPath = join(io.cwd, 'index.html');
  let html = existsSync(htmlPath) ? readFileSync(htmlPath, 'utf8') : undefined;
  const htmlHasHead = html !== undefined && /<head\b/i.test(html);

  const lines: string[] = [];
  if (ssr) lines.push(`import '${reg.core}/ssr/hydrate-support';`);
  lines.push(
    `import '@bonbon-ui/tokens/tokens.css';`,
    `import '@bonbon-ui/tokens/themes.css';`,
    `import '@bonbon-ui/tokens/undefined.css';`,
  );
  if (values.fonts) lines.push(`import '@bonbon-ui/tokens/fonts.css';`);
  lines.push(`import '${reg.core}/styles/motion.css';`);
  if (entry) lines.push(`import '${relativeImport(entry, themeRel)}';`);
  const themeInitInHtml = htmlHasHead && !ssr;
  if (!themeInitInHtml) lines.push(`import '${reg.core}/theme-init';`);

  if (entry) {
    const text = readFileSync(join(io.cwd, entry), 'utf8');
    const next = insertImports(entry, text, lines);
    if (next === text) {
      io.stdout(`Imports: ${entry} already has them\n`);
    } else {
      writeFileSync(join(io.cwd, entry), next);
      io.stdout(
        `Updated ${entry} (tokens, themes, theme overrides${themeInitInHtml ? '' : ', theme-init'})\n`,
      );
    }
  } else {
    io.stdout(
      `No entry file found. Add these lines to the first module your app loads:\n${lines.map((l) => `  ${l.replace(/'\.\/[^']*'/, `'./${posix.basename(themeRel)}'`)}`).join('\n')}\n`,
    );
  }

  if (themeInitInHtml && html !== undefined) {
    const next = insertThemeInit(html, reg.themeInit);
    if (next !== undefined && next !== html) {
      html = next;
      writeFileSync(htmlPath, html);
      io.stdout('Updated index.html (inline theme-init script in <head>)\n');
    } else if (next === html) {
      io.stdout('theme-init: index.html already has it\n');
    }
  }

  io.stdout(
    `\nDone. Next: bonbon add <component>   (for example: bonbon add switch)\nCheck the setup any time with: bonbon doctor\n`,
  );
  return 0;
}
