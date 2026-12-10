import { CliError } from './errors.js';
import type { Registry } from './registry.js';

export interface ThemeChoice {
  accent?: string;
  motion?: string;
  radius?: string;
  depth?: string;
}

const KEYS = ['accent', 'motion', 'radius', 'depth'] as const;
const MARKER = /\/\* bonbon:theme ([^*]*)\*\//;

export function validChoices(reg: Registry): Record<(typeof KEYS)[number], string[]> {
  return {
    accent: reg.theme.accents,
    motion: reg.theme.motions,
    radius: Object.keys(reg.theme.radii),
    depth: Object.keys(reg.theme.depths),
  };
}

/** Throws with the list of valid values when a flag value is not one of them. */
export function validateChoice(reg: Registry, choice: ThemeChoice): void {
  const valid = validChoices(reg);
  for (const key of KEYS) {
    const value = choice[key];
    if (value !== undefined && !valid[key].includes(value)) {
      throw new CliError(
        `Invalid --${key} value "${value}". Expected one of: ${valid[key].join(', ')}.`,
      );
    }
  }
}

/** Reads the choices recorded by an earlier run from the marker comment. */
export function parseThemeFile(text: string): ThemeChoice {
  const found: ThemeChoice = {};
  const body = MARKER.exec(text)?.[1];
  if (!body) return found;
  for (const pair of body.trim().split(/\s+/)) {
    const [k, v] = pair.split('=');
    if (k && v && (KEYS as readonly string[]).includes(k)) found[k as keyof ThemeChoice] = v;
  }
  return found;
}

function motionLines(motion: string): string[] {
  if (motion === 'reduced') {
    return [
      '--bb-dur: 0.01ms;',
      '--bb-distance: 0px;',
      '--bb-stagger: 0ms;',
      '--bb-dur-fade: var(--bb-dur-fade-reduced);',
    ];
  }
  const suffix = motion === 'mechanical' ? 'base' : motion;
  const lines = [
    `--bb-dur: var(--bb-dur-${suffix});`,
    `--bb-ease: var(--bb-ease-${motion === 'mechanical' ? 'mechanical' : motion});`,
    `--bb-stagger: var(--bb-stagger-${suffix});`,
    `--bb-distance: var(--bb-distance-${motion === 'calm' ? 'calm' : 'base'});`,
  ];
  return lines;
}

function block(reg: Registry, key: (typeof KEYS)[number], value: string | undefined): string[] {
  const label = { accent: 'Accent', motion: 'Motion', radius: 'Radius', depth: 'Depth' }[key];
  const options = validChoices(reg)[key].join(' | ');
  const example =
    value ??
    (key === 'accent' ? 'mint' : key === 'motion' ? 'calm' : key === 'radius' ? 'round' : 'deep');
  const lines = (v: string): string[] => {
    if (key === 'accent')
      return [`--bb-accent: var(--bb-${v});`, '--bb-on-accent: var(--bb-on-pastel);'];
    if (key === 'motion') return motionLines(v);
    if (key === 'radius') return [`--bb-radius-scale: ${reg.theme.radii[v] ?? '1'};`];
    return [`--bb-depth: ${reg.theme.depths[v] ?? '4px'};`];
  };
  const out = [`  /* ${label}: ${options} */`];
  for (const line of lines(example))
    out.push(value === undefined ? `  /* ${line} */` : `  ${line}`);
  return out;
}

/** Renders the whole override file: set values are active, the others stay as commented examples. */
export function renderThemeCss(reg: Registry, choice: ThemeChoice): string {
  const recorded = KEYS.filter((k) => choice[k] !== undefined)
    .map((k) => `${k}=${choice[k]}`)
    .join(' ');
  const header = [
    '/* Bonbon theme overrides. Plain CSS: edit freely, or re-run "bonbon theme".',
    '   Import this file after the Bonbon themes.css import. Values outside any layer win over the defaults. */',
  ];
  if (recorded) header.push(`/* bonbon:theme ${recorded} */`);
  const body = KEYS.flatMap((k) => block(reg, k, choice[k]));
  return `${header.join('\n')}\n:root {\n${body.join('\n')}\n}\n`;
}
