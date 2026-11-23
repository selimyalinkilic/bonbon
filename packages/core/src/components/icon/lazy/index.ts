import { loaders } from '@bonbon-ui/icons/loaders.js';

import { registerIcons } from '../../../internal/icon.js';
import { setIconResolver } from '../resolver.js';

/**
 * Lazy mode: unknown icon names are loaded on demand from `@bonbon-ui/icons`. Bundlers emit one
 * small chunk per icon. Import once, for the side effect: `import 'bonbon-ui/icon/lazy'`.
 */
setIconResolver(async (name) => {
  const load = Object.hasOwn(loaders, name) ? loaders[name] : undefined;
  if (!load) return undefined;
  try {
    const module = await load();
    registerIcons({ [name]: module.default });
    return module.default;
  } catch {
    return undefined;
  }
});
