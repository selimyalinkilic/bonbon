// typescript-eslint needs the classic TypeScript JS API, which TypeScript 7 (native) does not
// ship. tsc and every build stay on TypeScript 7 (catalog); the typescript-eslint chain gets a
// private TypeScript 6.0 instead. See docs/adr/0001-record-architecture.md.
const TS_FOR_ESLINT = 'npm:typescript@~6.0.3';

export const hooks = {
  readPackage(pkg) {
    if (pkg.name === 'typescript-eslint' || pkg.name?.startsWith('@typescript-eslint/')) {
      if (pkg.peerDependencies?.typescript) {
        delete pkg.peerDependencies.typescript;
        delete pkg.peerDependenciesMeta?.typescript;
        pkg.dependencies = { ...pkg.dependencies, typescript: TS_FOR_ESLINT };
      }
    }
    return pkg;
  },
};
