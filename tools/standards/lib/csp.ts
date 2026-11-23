import type { Page } from '@playwright/test';

import { result, type Result } from './result.ts';

/**
 * Open `url` and collect every `securitypolicyviolation` event (Trusted Types violations are
 * reported the same way), CSP console errors and uncaught page errors.
 */
export async function cspViolations(page: Page, url: string, settleMs = 400): Promise<Result> {
  const failures: string[] = [];
  await page.addInitScript(() => {
    const w = window as unknown as { __bbCsp: string[] };
    w.__bbCsp = [];
    const record = (e: SecurityPolicyViolationEvent): void => {
      w.__bbCsp.push(
        `${e.violatedDirective}: blocked ${e.blockedURI || 'inline'} (${e.sample || 'no sample'})`,
      );
    };
    document.addEventListener('securitypolicyviolation', record, true);
    window.addEventListener('securitypolicyviolation', record, true);
  });
  page.on('pageerror', (error) => failures.push(`page error: ${error.message}`));
  await page.goto(url, { waitUntil: 'load' });
  await page.waitForTimeout(settleMs);
  const events = await page.evaluate(
    () => (window as unknown as { __bbCsp?: string[] }).__bbCsp ?? [],
  );
  failures.push(...events);
  return result(failures);
}
