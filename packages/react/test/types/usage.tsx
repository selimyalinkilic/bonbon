/** Type-level usage of the React wrappers; checked by tsc via test/types.test.ts. */
import { Button, Dialog, Input, Switch, Tabs } from '../../src/index.js';

export const ok = (
  <>
    <Button variant="ghost" loading>
      Gönder
    </Button>
    <Switch checked name="notify" onChange={(event: Event) => event.type} />
    <Input value="a" type="email" onInput={(event: Event) => event.type} />
    <Tabs value="a" onChange={(event) => event.detail.value} />
    <Dialog open onRequestClose={(event) => event.detail.reason} />
  </>
);

export const wrong = (
  <>
    {/* @ts-expect-error checked is a boolean */}
    <Switch checked="yes" />
    {/* @ts-expect-error variant is a closed union */}
    <Button variant="rainbow" />
    {/* @ts-expect-error input type is a closed union */}
    <Input type="color" />
    {/* @ts-expect-error unknown event handler */}
    <Switch onExplode={() => undefined} />
  </>
);
