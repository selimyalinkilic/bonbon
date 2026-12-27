import '@angular/compiler';
import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { test } from 'node:test';

import type { EnvironmentInjector } from '@angular/core';
import {
  ElementRef,
  Injector,
  runInInjectionContext,
  createEnvironmentInjector,
} from '@angular/core';

import { BbSwitchValueAccessor } from '../src/generated/switch.js';

const dir = join(import.meta.dirname, '..', 'src', 'generated');
const sources = readdirSync(dir)
  .filter((f) => f.endsWith('.ts') && f !== 'index.ts' && f !== 'states.ts')
  .map((f) => [f, readFileSync(join(dir, f), 'utf8')] as const);

test('an event of the element itself has no output: Angular would tell it twice', () => {
  for (const file of readdirSync(dir).filter((f) => f.endsWith('.ts')))
    assert.doesNotMatch(
      readFileSync(join(dir, file), 'utf8'),
      /readonly (?:change|input) = output</,
      file,
    );
});

test('every element gets a standalone component with its tag as selector', () => {
  assert.ok(sources.length >= 17);
  for (const [file, source] of sources) {
    const tag = `bb-${file.replace(/\.ts$/, '')}`;
    assert.ok(source.includes(`selector: '${tag}'`), file);
    assert.ok(source.includes("template: '<ng-content />'"), file);
  }
});

test('@model elements get a ControlValueAccessor directive for forms', () => {
  const source = readFileSync(join(dir, 'switch.ts'), 'utf8');
  assert.match(
    source,
    /selector: 'bb-switch\[formControlName\],bb-switch\[formControl\],bb-switch\[ngModel\]'/,
  );
  assert.match(source, /NG_VALUE_ACCESSOR/);
  assert.doesNotMatch(readFileSync(join(dir, 'button.ts'), 'utf8'), /ValueAccessor/);
});

test('the value accessor reads the model property on the model event and writes values back', () => {
  const host = Object.assign(new EventTarget(), { checked: false, disabled: false });
  const parent = Injector.create({
    providers: [{ provide: ElementRef, useValue: new ElementRef(host) }],
  });
  const env = createEnvironmentInjector(
    [{ provide: ElementRef, useValue: new ElementRef(host) }],
    parent as unknown as EnvironmentInjector,
  );
  const accessor = runInInjectionContext(env, () => new BbSwitchValueAccessor());

  const seen: unknown[] = [];
  accessor.registerOnChange((value) => seen.push(value));
  host.checked = true;
  host.dispatchEvent(new Event('input'));
  assert.deepEqual(seen, [true]);

  accessor.writeValue(false);
  assert.equal(host.checked, false);
  accessor.writeValue(null);
  assert.equal(host.checked, false);
  accessor.setDisabledState(true);
  assert.equal(host.disabled, true);
});
