import { registerIcons } from '../../../internal/icon.js';
import { setIconResolver } from '../resolver.js';

/**
 * Lazy mode: unknown icon names are loaded on demand from `@bonbon-ui/icons`. Bundlers emit one
 * small chunk per icon. Import once, for the side effect: `import 'bonbon-ui/icon/lazy'`.
 */
setIconResolver(async (name) => {
  try {
    const module = (await import(`@bonbon-ui/icons/icons/${name}.js`)) as {
      default: { name: string; body: string };
    };
    registerIcons({ [name]: module.default });
    return module.default;
  } catch {
    return undefined;
  }
});
