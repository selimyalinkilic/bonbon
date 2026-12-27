---
title: 'Angular'
description: 'Standalone Angular wrappers with forms support.'
---

```bash
npm install bonbon-ui @bonbon-ui/tokens @bonbon-ui/angular
```

Add the stylesheets to `angular.json` (or import them in `styles.css`):

```json
"styles": [
  "node_modules/@bonbon-ui/tokens/dist/tokens.css",
  "node_modules/@bonbon-ui/tokens/dist/themes.css",
  "node_modules/@bonbon-ui/tokens/dist/undefined.css"
]
```

```ts
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BbButton, BbSwitch, BbSwitchValueAccessor } from '@bonbon-ui/angular';

@Component({
  selector: 'app-settings',
  imports: [FormsModule, BbButton, BbSwitch, BbSwitchValueAccessor],
  template: `
    <bb-switch [(ngModel)]="on">Notifications</bb-switch>
    <bb-button variant="danger" (click)="remove()">Delete</bb-button>
  `,
})
export class SettingsComponent {
  on = true;
  remove() {}
}
```

`BONBON_ALL` lists every wrapper if you want to import them at once. Form controls work with `ngModel`, `formControl` and `formControlName`; each has a value accessor to import, such as `BbSwitchValueAccessor`.

## Without the wrappers

Add `CUSTOM_ELEMENTS_SCHEMA` to the component and import `bonbon-ui/button` for the elements you use.

## Editor

The rich text editor is behind a path of its own: `@bonbon-ui/angular/editor`. See [Editor](/editor/#frameworks).
