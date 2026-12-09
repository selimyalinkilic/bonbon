/** Type-level usage checks: compiled by `tsc` (no emit) as part of `pnpm wrappers`. */
import { Button, Dialog, Switch, Tabs, type StateOf } from '../src/index.js';

const click = (): void => undefined;

export const ok = (
  <>
    <Button onClick={click} variant="ghost" data-testid="go">
      Gönder
    </Button>
    <Switch checked onChange={(event: Event) => event.type} />
    <Dialog open onRequestClose={(event) => event.detail.reason} />
    <Tabs value="a" onChange={(event) => event.detail.value} />
  </>
);

export const wrong = (
  <>
    {/* @ts-expect-error variant is a closed union */}
    <Button variant="rainbow" />
    {/* @ts-expect-error checked is a boolean */}
    <Switch checked="yes" />
    {/* @ts-expect-error unknown event handler */}
    <Switch onExplode={click} />
  </>
);

export const state: StateOf<'bb-switch'> = 'on';
// @ts-expect-error not part of the switch vocabulary
export const bad: StateOf<'bb-switch'> = 'open';
