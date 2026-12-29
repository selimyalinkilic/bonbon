# @bonbonui/angular

[![npm version](https://img.shields.io/npm/v/@bonbonui/angular?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/angular) [![MIT license](https://img.shields.io/npm/l/@bonbonui/angular?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

79 accessible UI components for Angular 22: standalone, typed and ready for forms. Pastel fills, dark borders and hard shadows that press down. Dark mode, six accents, spring motion, right-to-left and server rendering are built in.

<a href="https://bonbonui.dev">
  <picture>
    <source media="(prefers-color-scheme: dark)" srcset="https://raw.githubusercontent.com/selimyalinkilic/bonbonui/main/assets/bonbon-dark.png" />
    <img src="https://raw.githubusercontent.com/selimyalinkilic/bonbonui/main/assets/bonbon-light.png" alt="bonbonUI components: switches, a calendar, a slider, buttons, an alert and chat bubbles" width="920" />
  </picture>
</a>

## Install

```sh
npm install bonbonui @bonbonui/tokens @bonbonui/angular
```

## Use

Add `tokens.css`, `themes.css` and `undefined.css` from `node_modules/@bonbonui/tokens/dist/` to `styles` in `angular.json`.

```ts
import { Component } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { BbButton, BbSwitch, BbSwitchValueAccessor } from '@bonbonui/angular';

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

## What is in it

- [All components](https://bonbonui.dev/components/): forms, pickers, navigation, overlays, feedback and content
- [35 blocks](https://bonbonui.dev/blocks/) and [nine pages](https://bonbonui.dev/templates/) with code for this framework, to copy
- [Themes](https://bonbonui.dev/theming/): set `data-theme`, `data-accent` and `data-motion` on any element

A new project with a template: `npm create @bonbonui`.

The larger elements are packages of their own. Install the ones you need and import them from here, for example `@bonbonui/angular/editor`: [`@bonbonui/editor`](https://www.npmjs.com/package/@bonbonui/editor), [`@bonbonui/charts`](https://www.npmjs.com/package/@bonbonui/charts), [`@bonbonui/lightbox`](https://www.npmjs.com/package/@bonbonui/lightbox), [`@bonbonui/video`](https://www.npmjs.com/package/@bonbonui/video), [`@bonbonui/cropper`](https://www.npmjs.com/package/@bonbonui/cropper), [`@bonbonui/annotate`](https://www.npmjs.com/package/@bonbonui/annotate), [`@bonbonui/hotspots`](https://www.npmjs.com/package/@bonbonui/hotspots), [`@bonbonui/form-builder`](https://www.npmjs.com/package/@bonbonui/form-builder).

## Links

- [Documentation](https://bonbonui.dev/getting-started/angular/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/tokens`](https://www.npmjs.com/package/@bonbonui/tokens), [`@bonbonui/icons`](https://www.npmjs.com/package/@bonbonui/icons), [`@bonbonui/create`](https://www.npmjs.com/package/@bonbonui/create)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/angular/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.
