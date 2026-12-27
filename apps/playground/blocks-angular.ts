/** Compiles Angular components in memory, with the checks of their templates. */
import { dirname } from 'node:path';

import * as ng from '@angular/compiler-cli';
import ts from 'typescript';

export function compileAngular(files: Map<string, string>): Map<string, string> {
  const options: ng.CompilerOptions = {
    target: ts.ScriptTarget.ES2022,
    module: ts.ModuleKind.ESNext,
    moduleResolution: ts.ModuleResolutionKind.Bundler,
    lib: ['lib.es2023.d.ts', 'lib.dom.d.ts', 'lib.dom.iterable.d.ts'],
    types: [],
    strict: true,
    strictTemplates: true,
    noUncheckedIndexedAccess: true,
    skipLibCheck: true,
    // Where the emitted names begin.
    rootDir: dirname([...files.keys()][0]!),
    outDir: '/',
  };
  const host = ng.createCompilerHost({ options });
  const { fileExists, readFile, getSourceFile } = host;
  host.fileExists = (name) => files.has(name) || fileExists.call(host, name);
  host.readFile = (name) => files.get(name) ?? readFile.call(host, name);
  host.getSourceFile = (name, language, ...rest) => {
    const text = files.get(name);
    return text === undefined
      ? getSourceFile.call(host, name, language, ...rest)
      : ts.createSourceFile(name, text, language, true);
  };
  const out = new Map<string, string>();
  host.writeFile = (_, text, __, ___, sources) => {
    const [source] = sources ?? [];
    if (source) out.set(source.fileName, text);
  };
  const { diagnostics } = ng.performCompilation({ rootNames: [...files.keys()], options, host });
  if (diagnostics.length > 0) throw new Error(ng.formatDiagnostics(diagnostics));
  return out;
}
