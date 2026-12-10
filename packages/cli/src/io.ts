/** Where a command reads and writes. Tests pass buffers; the binary passes the process streams. */
export interface Io {
  cwd: string;
  stdout: (text: string) => void;
  stderr: (text: string) => void;
  /** Runs a package manager command; returns the exit status. Replaced in tests. */
  exec: (command: string, args: string[], cwd: string) => number;
  env: Record<string, string | undefined>;
}
