/** What the tool needs from the world around it. Tests pass their own. */
export interface Io {
  cwd: string;
  env: Record<string, string | undefined>;
  stdout: (text: string) => void;
  stderr: (text: string) => void;
  /** Runs a package manager; returns the exit code. */
  exec: (command: string, args: string[], cwd: string) => number;
  /** Asks the person; missing when nobody can answer, as in a script. */
  ask?: Ask;
}

export interface Choice {
  value: string;
  label: string;
  hint?: string;
}

export interface Ask {
  text: (question: string, fallback: string) => Promise<string>;
  choose: (question: string, choices: Choice[]) => Promise<string>;
}

/** A failure to tell the person about, without a stack trace. */
export class CreateError extends Error {}
