# @bonbon-ui/angular

Standalone Angular 22 wrappers for [Bonbon](https://www.npmjs.com/package/bonbon-ui), with forms support. Generated from the Custom Elements Manifest.

## Install

```sh
npm install bonbon-ui @bonbon-ui/tokens @bonbon-ui/angular
```

## Use

Add `tokens.css`, `themes.css` and `undefined.css` from `node_modules/@bonbon-ui/tokens/dist/` to `styles` in `angular.json`.

```ts
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BbButton, BbSwitch, BbSwitchValueAccessor } from '@bonbon-ui/angular';

@Component({
  selector: 'app-settings',
  imports: [FormsModule, BbButton, BbSwitch, BbSwitchValueAccessor],
  template: `
    <bb-switch [(ngModel)]="on">Notifications</bb-switch>
    <bb-button variant="danger">Delete</bb-button>
  `,
})
export class SettingsComponent {
  on = true;
}
```

## Links

- [Documentation](https://bonbon.sylab.dev/getting-started/angular/)
- [Source and issues](https://github.com/selimyalinkilic/bonbon)

MIT licensed. Bonbon is in `0.x`: a minor version may contain breaking changes.
