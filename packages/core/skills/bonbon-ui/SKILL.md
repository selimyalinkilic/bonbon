---
name: bonbon-ui
description: Use when building UI with the Bonbon component library (bonbon-ui, bb-* elements, @bonbon-ui/react|vue|svelte|angular), styling it with Bonbon tokens, writing tests against Bonbon components, or creating Bonbon emails.
---

# bonbonUI consumer skill

bonbonUI is a framework-agnostic Web Components library with a pastel, hard-shadow look. Elements are `bb-*`, the package is `bonbon-ui`. The generated `llms-full.txt` (published with the docs site and the package) holds the complete API; this file is the working summary.

## Install and load

```bash
npm install bonbon-ui @bonbon-ui/tokens
# optional typed wrappers: @bonbon-ui/react | vue | svelte | angular | solid
```

Load the stylesheets once at the app root, then import only the components you use (each import registers its tag):

```js
import '@bonbon-ui/tokens/tokens.css';
import '@bonbon-ui/tokens/themes.css';
import '@bonbon-ui/tokens/undefined.css'; // size placeholders, no layout shift before upgrade
import 'bonbon-ui/button';
```

Per framework:

- HTML or any bundler: the imports above, then use `<bb-button>`. Without a bundler, load the CDN build `bonbon-ui/cdn`.
- React, Solid: import components from `@bonbon-ui/react` or `@bonbon-ui/solid` (typed props, `onBbChange`-style handlers).
- Vue: `@bonbon-ui/vue`; tell the compiler `bb-` tags are custom elements, or use the typed wrappers.
- Svelte: `@bonbon-ui/svelte`, or the elements directly with the shipped types.
- Angular: `@bonbon-ui/angular` standalone wrappers (or `CUSTOM_ELEMENTS_SCHEMA`).
- SSR: Astro, Node and Next render Declarative Shadow DOM through `bonbon-ui/ssr`; load `bonbon-ui/ssr/hydrate-support` before any component. Nuxt, SvelteKit and Angular SSR render placeholders that upgrade on load (`undefined.css` prevents shift).

## Theming

- Every color is a `light-dark()` token named `--bb-<name>`. The page follows the OS with no JavaScript.
- Force a theme on any ancestor with `data-theme="light|dark|system"`. Components never read the theme in JS.
- Accents: `data-accent` on an ancestor, or the `accent` attribute on one element. Values and meaning: lilac (default), mint (positive), sky (info), butter (warning), pink (error), peach (warm).
- Motion character: `data-motion="soft|calm|reduced"` (none is mechanical). Reduced motion keeps meaning (short fades) and drops travel.
- Shape: `data-radius="square|soft|round"`, `data-depth="flat|low|base|deep"`.
- Tune a single component with its `--bb-<component>-*` custom properties or documented `::part()` names. Override tokens on any selector; never edit component CSS.
- No flash of the wrong theme: with no stored preference nothing flashes (pure CSS). With a stored preference, inline `themeInitScript` from `bonbon-ui/theme-init` in `<head>` before CSS (it reads `localStorage['bb-theme']` and sets `data-theme` on the root). Add `<meta name="color-scheme" content="light dark">`.
- Fonts are never fetched by the library: opt in with `@bonbon-ui/tokens/fonts.css` or your own `<link>`.

## Components

<!-- bonbon:generated:components -->

- `bb-accordion` (`bonbon-ui/accordion`): Group of accordion items, optionally exclusive.
- `bb-accordion-item` (`bonbon-ui/accordion`): Collapsible section with a heading, indicator and spring-open content.
- `bb-alert` (`bonbon-ui/alert`): Inline message with an icon, a heading, actions and an optional close button.
- `bb-audio` (`bonbon-ui/audio`): Gives a native audio element the same controls in every browser, with a waveform when wanted; without script the browser shows its own.
- `bb-avatar` (`bonbon-ui/avatar`): Round or square picture of a person with initials as the fallback and an optional status.
- `bb-avatar-group` (`bonbon-ui/avatar`): Row of overlapping avatars with a "+3" for the rest.
- `bb-badge` (`bonbon-ui/badge`): Static status pill with optional dot, pulse and live announcement.
- `bb-board` (`bonbon-ui/board`): Kanban board: cards are dragged between columns with mouse, touch or keyboard.
- `bb-board-column` (`bonbon-ui/board`): Column with a heading, the number of its cards and an optional limit.
- `bb-breadcrumbs` (`bonbon-ui/breadcrumbs`): Breadcrumb navigation around your own links, with a button for the pages between when the way is long.
- `bb-button` (`bonbon-ui/button`): Button, link-button or toggle with solid, ghost and danger looks.
- `bb-calendar` (`bonbon-ui/calendar`): Month grid for one day or a range, with quick month and year choice, limits and full keyboard use.
- `bb-card` (`bonbon-ui/card`): Article card with media, header, body and footer; optionally one block link.
- `bb-carousel` (`bonbon-ui/carousel`): Row of slides on native scrolling, with arrows and dots; it never moves by itself.
- `bb-celebrate` (`bonbon-ui/celebrate`): Confetti around your content, on a click, when an attribute is set, or from script.
- `bb-chat-bubble` (`bonbon-ui/chat-bubble`): Message with a tail, a name, a time and a picture; dots while somebody writes.
- `bb-checkbox` (`bonbon-ui/checkbox`): Form-associated checkbox with an indeterminate state and an optional description.
- `bb-chip` (`bonbon-ui/chip`): Pill with text, an optional icon and an optional remove button.
- `bb-code` (`bonbon-ui/code`): Box with code in color, a button to copy it, line numbers and marked lines; for HTML, CSS, JavaScript, TypeScript, JSON and shell.
- `bb-color-picker` (`bonbon-ui/color-picker`): Color input with a hex code, a color area, a hue slider, ready colors and the eyedropper of the browser.
- `bb-combobox` (`bonbon-ui/combobox`): Form-associated combobox (APG list autocomplete): type to filter, then pick an option.
- `bb-command` (`bonbon-ui/command`): Command palette (Ctrl+K) over your own buttons and links, with search, groups and shortcuts.
- `bb-compare` (`bonbon-ui/compare`): Before and after of a picture with a divider that is dragged or moved with the keys.
- `bb-context-menu` (`bonbon-ui/context-menu`): Menu that opens where an area is right-clicked, long-pressed or asked with the menu key.
- `bb-copy-button` (`bonbon-ui/copy-button`): Button that copies its value, or the text of another element, and answers with a check mark.
- `bb-countdown` (`bonbon-ui/countdown`): Days, hours, minutes and seconds until a date, or for a number of seconds, in the language of the page.
- `bb-country-select` (`bonbon-ui/country-select`): Form-associated country picker: a searchable list with flags, named in the language of the page.
- `bb-date-picker` (`bonbon-ui/date-picker`): Date or date range input with a calendar; typed in the local order, sent as ISO 8601.
- `bb-dialog` (`bonbon-ui/dialog`): Native dialog with a cancelable close request, spring entrance and a finished exit before after-close.
- `bb-divider` (`bonbon-ui/divider`): Horizontal or vertical separator with an optional label.
- `bb-download-button` (`bonbon-ui/download-button`): Download button with progress, a check mark at the end and another try after an error.
- `bb-drawer` (`bonbon-ui/drawer`): Side panel or bottom sheet with a focus trap, a cancelable close request and swipe to close on touch.
- `bb-empty-state` (`bonbon-ui/empty-state`): Picture, heading, text and actions for a place that has nothing to show yet.
- `bb-field-group` (`bonbon-ui/field-group`): Group of form fields with a label, a description, an error for all of them and columns.
- `bb-file-drop` (`bonbon-ui/file-drop`): Form-associated file field: drop or choose files, check type, size and count, remove them again.
- `bb-footer` (`bonbon-ui/footer`): Site footer with a logo, columns of links and a line of small print.
- `bb-footer-group` (`bonbon-ui/footer`): Links of a footer under a small heading.
- `bb-hover-card` (`bonbon-ui/hover-card`): Preview beside a link or button that opens on hover and focus; its content can be reached and used.
- `bb-icon` (`bonbon-ui/icon`): Line icon with optional draw, flip, shake, spin, pop and press animations.
- `bb-indicator` (`bonbon-ui/indicator`): Count, dot or small badge on the corner of a button, a picture or a card.
- `bb-input` (`bonbon-ui/input`): Form-associated text input whose validity mirrors the native constraints.
- `bb-kbd` (`bonbon-ui/kbd`): Keyboard shortcut as key caps; `Mod` is Command on a Mac and Control elsewhere.
- `bb-list` (`bonbon-ui/list`): Framed or plain list of rows that can be text, links or buttons.
- `bb-list-item` (`bonbon-ui/list`): Row with an icon or picture, a title, a description and room for a control at the end.
- `bb-loading-dots` (`bonbon-ui/loading-dots`): Loading indicator with a visually hidden status label.
- `bb-marquee` (`bonbon-ui/marquee`): Endless band of your own elements without copies; stops under the pointer, with a button and off screen.
- `bb-masked-input` (`bonbon-ui/masked-input`): Text input for card numbers, expiry dates, security codes, IBANs and custom masks, with a check of the number.
- `bb-menu` (`bonbon-ui/menu`): Menu button (APG): a trigger and a popover of actions with arrow keys, typeahead and focus return.
- `bb-menu-item` (`bonbon-ui/menu`): Action (role menuitem) of a bb-menu, or a setting that turns on and off with type checkbox.
- `bb-navbar` (`bonbon-ui/navbar`): Site header with a logo, links and actions; the links fold into a menu button when it is narrow.
- `bb-number-field` (`bonbon-ui/number-field`): Form-associated number input with step buttons, limits and rolling digits.
- `bb-option` (`bonbon-ui/select`): Option (role option) of a bb-select or bb-combobox list, with a check that draws on when selected.
- `bb-pagination` (`bonbon-ui/pagination`): Page navigation with previous and next, gaps for long lists, as buttons or real links.
- `bb-password-input` (`bonbon-ui/password-input`): Password input with show and hide, strength meter, rule checklist and a Caps Lock hint.
- `bb-phone-input` (`bonbon-ui/phone-input`): Phone number input with a searchable country picker; the value is international (E.164).
- `bb-pin-input` (`bonbon-ui/pin-input`): One-time code or PIN input drawn as boxes; pasting and codes from SMS fill all of them.
- `bb-popover` (`bonbon-ui/popover`): Non-modal panel anchored to its trigger, closed by Escape, a click elsewhere or tabbing out.
- `bb-progress` (`bonbon-ui/progress`): Determinate or indeterminate progress bar and ring with a completion pop.
- `bb-qr-code` (`bonbon-ui/qr-code`): QR code for a link or a text as a sharp drawing, with square or round modules and room for a logo.
- `bb-radio` (`bonbon-ui/radio`): Radio option with a dot that pops in when selected.
- `bb-radio-group` (`bonbon-ui/radio`): Form-associated radio group (role radiogroup) with roving tabindex.
- `bb-range-slider` (`bonbon-ui/range-slider`): Form-associated slider with two thumbs for a lowest and a highest number.
- `bb-rating` (`bonbon-ui/rating`): Star rating as a form control, or read-only with halves for an average.
- `bb-scrollspy` (`bonbon-ui/scrollspy`): Table of contents that follows the page: the link of the section on the screen is marked.
- `bb-segment` (`bonbon-ui/segmented`): Option of a segmented control; the label inverts when it is selected.
- `bb-segmented` (`bonbon-ui/segmented`): Form-associated radio group rendered as a segmented control with a sliding indicator.
- `bb-select` (`bonbon-ui/select`): Form-associated select (APG select-only combobox) whose list is a popover anchored to the trigger.
- `bb-sidebar` (`bonbon-ui/sidebar`): App navigation that folds to a rail of icons and becomes a drawer on small screens.
- `bb-sidebar-group` (`bonbon-ui/sidebar`): Heading with the entries that belong to it.
- `bb-sidebar-item` (`bonbon-ui/sidebar`): Link or button of a sidebar with an icon, a label and room for a badge.
- `bb-signature` (`bonbon-ui/signature`): Signature pad as a form control; its value is an SVG picture, and a typed name counts too.
- `bb-skeleton` (`bonbon-ui/skeleton`): Placeholder for loading content: lines of text, a circle or a block, with a slow shimmer.
- `bb-slider` (`bonbon-ui/slider`): Form-associated slider for a number in a range, with a springy thumb.
- `bb-sortable` (`bonbon-ui/sortable`): List with a drag handle on every entry; works with mouse, touch and keyboard.
- `bb-stat` (`bonbon-ui/stat`): Number with a label, the change since last time and room for an icon and a note.
- `bb-step` (`bonbon-ui/stepper`): Numbered step with a heading, a description and a line to the next one.
- `bb-stepper` (`bonbon-ui/stepper`): Progress through numbered steps, side by side or below each other; done ones can be opened again.
- `bb-sticker` (`bonbon-ui/sticker`): Decorative shape with a hard shadow, a tilt and room for a short text.
- `bb-switch` (`bonbon-ui/switch`): Form-associated on/off switch with a thumb that stretches while held.
- `bb-tab` (`bonbon-ui/tabs`): Tab button (role tab) that selects the panel with the same value.
- `bb-tab-panel` (`bonbon-ui/tabs`): Tab panel (role tabpanel) that fades and slides in when its tab is selected.
- `bb-table` (`bonbon-ui/table`): Data table with a sticky header, sortable columns and row selection.
- `bb-tabs` (`bonbon-ui/tabs`): WAI-ARIA tabs (tablist, tab, tabpanel) with a sliding indicator and auto or manual activation.
- `bb-tag-input` (`bonbon-ui/tag-input`): Text input that collects tags, email addresses or keywords as removable chips.
- `bb-textarea` (`bonbon-ui/textarea`): Form-associated multi-line text field with auto-grow, a character counter and inline errors.
- `bb-theme-toggle` (`bonbon-ui/theme-toggle`): Theme switch that sets data-theme on its target and persists to cookie and localStorage.
- `bb-time-picker` (`bonbon-ui/time-picker`): Time input with columns for hours and minutes; 12 or 24 hours after the language, sent as HH:MM.
- `bb-timeline` (`bonbon-ui/timeline`): List of events along a line, on one side or on both in turn.
- `bb-timeline-item` (`bonbon-ui/timeline`): Event with a time, a heading and a text beside a marker on the line.
- `bb-toast` (`bonbon-ui/toast`): Status message with variant icon, timer bar, swipe to dismiss and an optional action.
- `bb-toast-region` (`bonbon-ui/toast`): Top-layer region that stacks toasts, queues the extras and re-flows with FLIP.
- `bb-toggle-group` (`bonbon-ui/toolbar`): Group of toggle buttons with a value of its own; one at a time or several.
- `bb-toolbar` (`bonbon-ui/toolbar`): Toolbar around your own controls: Tab enters once, the arrows move inside.
- `bb-tooltip` (`bonbon-ui/tooltip`): Hover and focus tooltip (popover hint) placed with CSS anchor positioning, with a lazy Floating UI fallback.
- `bb-tour` (`bonbon-ui/tour`): Guided tour of a page that dims everything but the part a step is about.
- `bb-tour-step` (`bonbon-ui/tour`): Heading and text about one part of the page, which `target` points at.
- `bb-tree` (`bonbon-ui/tree`): Tree view with one chosen entry, full keyboard use and typing to find.
- `bb-tree-item` (`bonbon-ui/tree`): Entry of a tree with a label, an icon and nested entries that fold.
- `bb-editor` (`@bonbon-ui/editor`): Form-associated rich text editor whose value is JSON of a fixed schema, never HTML.
- `bb-rich-text` (`@bonbon-ui/editor/rich-text`): Viewer for the JSON of bb-editor that never writes foreign HTML.
- `bb-lightbox` (`@bonbon-ui/lightbox`): Opens the pictures and videos behind its links in a modal viewer, with slideshow, zoom, thumbnails and full screen; without script the links still work.
- `bb-video` (`@bonbon-ui/video`): Gives a native video the same controls in every browser: position, volume, captions, speed, full screen; without script the browser shows its own.
- `bb-cropper` (`@bonbon-ui/cropper`): Cuts out a part of the picture inside it, with a frame to drag, zoom, turning and flipping; `toBlob()` gives the result as a file.
- `bb-annotate` (`@bonbon-ui/annotate`): Marks up the picture inside it with arrows, boxes, circles, a pen, text and numbers, and hides parts of it; `toBlob()` gives the result as a file, `marks` keeps it editable.
- `bb-hotspot` (`@bonbon-ui/hotspots`): A point at `x` and `y` percent of the picture that opens a small box with its content.
- `bb-hotspots` (`@bonbon-ui/hotspots`): Puts points on the picture inside it; with `placing` a click gives the place of a new point in `bb-place` and points can be moved.
- `bb-form-builder` (`@bonbon-ui/form-builder`): Editor in which people build a form from fields by clicking or dragging; its value is JSON that `bb-form-view` shows.
- `bb-form-view` (`@bonbon-ui/form-builder/form-view`): Shows the form that `bb-form-builder` made; `bb-submit` brings the answers once they are valid.
- `bb-bar-chart` (`@bonbon-ui/charts/bar-chart`): Bar chart from a table or from data, standing or lying, grouped or stacked.
- `bb-donut-chart` (`@bonbon-ui/charts/donut-chart`): Donut or pie chart from a table or from data, with the parts and their shares beside it.
- `bb-line-chart` (`@bonbon-ui/charts/line-chart`): Line chart from a table or from data, straight or smooth, with or without an area.
- `bb-sparkline` (`@bonbon-ui/charts/sparkline`): Word-sized line or bars that show the way a number went.

<!-- /bonbon:generated:components -->

Forms: `bb-input`, `bb-number-field`, `bb-textarea`, `bb-checkbox`, `bb-radio-group`, `bb-segmented`, `bb-select`, `bb-combobox`, `bb-file-drop`, `bb-slider` and `bb-switch` are form-associated and use native `input` and `change` events. Other events are `bb-<verb>`. `bb-open`, `bb-close` and the other open and close events stay on their element, like the native `toggle`; the rest bubble and are composed. Slots carry rich content; most accept an icon in `start` or `end`.

## Test contract

- The host carries `data-testid="<id>"`; internals are `<id>__<part>` (a part is also a documented CSS part).
- Read state from `data-state`, never from CSS classes. Values per element:

<!-- bonbon:generated:states -->

| Element              | data-state values                           |
| -------------------- | ------------------------------------------- |
| `bb-accordion`       | `idle`                                      |
| `bb-accordion-item`  | `open`, `closed`                            |
| `bb-alert`           | `open`, `closed`                            |
| `bb-audio`           | `idle`, `active`, `complete`, `invalid`     |
| `bb-avatar`          | `idle`, `loading`, `ready`, `missing`       |
| `bb-avatar-group`    | `idle`                                      |
| `bb-badge`           | `idle`                                      |
| `bb-board`           | `idle`, `active`                            |
| `bb-board-column`    | `idle`, `invalid`                           |
| `bb-breadcrumbs`     | `idle`                                      |
| `bb-button`          | `idle`, `loading`                           |
| `bb-calendar`        | `idle`, `active`                            |
| `bb-card`            | `idle`                                      |
| `bb-carousel`        | `idle`                                      |
| `bb-celebrate`       | `idle`, `active`                            |
| `bb-chat-bubble`     | `idle`, `loading`                           |
| `bb-checkbox`        | `checked`, `unchecked`, `indeterminate`     |
| `bb-chip`            | `idle`                                      |
| `bb-code`            | `idle`                                      |
| `bb-color-picker`    | `valid`, `invalid`                          |
| `bb-combobox`        | `open`, `closed`                            |
| `bb-command`         | `open`, `closed`                            |
| `bb-compare`         | `idle`                                      |
| `bb-context-menu`    | `open`, `closed`                            |
| `bb-copy-button`     | `idle`, `complete`, `invalid`               |
| `bb-countdown`       | `idle`, `active`, `complete`                |
| `bb-country-select`  | `valid`, `invalid`                          |
| `bb-date-picker`     | `valid`, `invalid`                          |
| `bb-dialog`          | `open`, `closed`                            |
| `bb-divider`         | `idle`                                      |
| `bb-download-button` | `idle`, `loading`, `complete`, `invalid`    |
| `bb-drawer`          | `open`, `closed`                            |
| `bb-empty-state`     | `idle`                                      |
| `bb-field-group`     | `valid`, `invalid`                          |
| `bb-file-drop`       | `valid`, `invalid`                          |
| `bb-footer`          | `idle`                                      |
| `bb-footer-group`    | `idle`                                      |
| `bb-hover-card`      | `open`, `closed`                            |
| `bb-icon`            | `ready`, `missing`                          |
| `bb-indicator`       | `idle`                                      |
| `bb-input`           | `valid`, `invalid`                          |
| `bb-kbd`             | `idle`                                      |
| `bb-list`            | `idle`                                      |
| `bb-list-item`       | `idle`                                      |
| `bb-loading-dots`    | `loading`                                   |
| `bb-marquee`         | `on`, `off`                                 |
| `bb-masked-input`    | `valid`, `invalid`                          |
| `bb-menu`            | `open`, `closed`                            |
| `bb-menu-item`       | `idle`, `checked`, `unchecked`              |
| `bb-navbar`          | `open`, `closed`                            |
| `bb-number-field`    | `valid`, `invalid`                          |
| `bb-option`          | `selected`, `unselected`                    |
| `bb-pagination`      | `idle`                                      |
| `bb-password-input`  | `valid`, `invalid`                          |
| `bb-phone-input`     | `valid`, `invalid`                          |
| `bb-pin-input`       | `valid`, `invalid`                          |
| `bb-popover`         | `open`, `closed`                            |
| `bb-progress`        | `loading`, `complete`, `indeterminate`      |
| `bb-qr-code`         | `idle`, `invalid`                           |
| `bb-radio`           | `checked`, `unchecked`                      |
| `bb-radio-group`     | none                                        |
| `bb-range-slider`    | `idle`                                      |
| `bb-rating`          | `idle`, `invalid`                           |
| `bb-scrollspy`       | `idle`                                      |
| `bb-segment`         | `active`, `inactive`                        |
| `bb-segmented`       | none                                        |
| `bb-select`          | `open`, `closed`                            |
| `bb-sidebar`         | `open`, `closed`                            |
| `bb-sidebar-group`   | `idle`                                      |
| `bb-sidebar-item`    | `idle`                                      |
| `bb-signature`       | `idle`, `active`, `complete`, `invalid`     |
| `bb-skeleton`        | `loading`                                   |
| `bb-slider`          | `idle`                                      |
| `bb-sortable`        | `idle`, `active`                            |
| `bb-stat`            | `idle`                                      |
| `bb-step`            | `active`, `inactive`, `complete`, `invalid` |
| `bb-stepper`         | `idle`, `complete`                          |
| `bb-sticker`         | `idle`                                      |
| `bb-switch`          | `on`, `off`                                 |
| `bb-tab`             | `active`, `inactive`                        |
| `bb-tab-panel`       | `active`, `inactive`                        |
| `bb-table`           | `idle`                                      |
| `bb-tabs`            | none                                        |
| `bb-tag-input`       | `valid`, `invalid`                          |
| `bb-textarea`        | `valid`, `invalid`                          |
| `bb-theme-toggle`    | `light`, `dark`, `system`                   |
| `bb-time-picker`     | `valid`, `invalid`                          |
| `bb-timeline`        | `idle`                                      |
| `bb-timeline-item`   | `complete`, `active`, `inactive`            |
| `bb-toast`           | `open`, `closed`                            |
| `bb-toast-region`    | `open`                                      |
| `bb-toggle-group`    | `idle`                                      |
| `bb-toolbar`         | `idle`                                      |
| `bb-tooltip`         | `open`, `closed`                            |
| `bb-tour`            | `open`, `closed`                            |
| `bb-tour-step`       | `active`, `inactive`                        |
| `bb-tree`            | `idle`                                      |
| `bb-tree-item`       | `selected`, `unselected`                    |
| `bb-editor`          | `valid`, `invalid`                          |
| `bb-rich-text`       | `idle`, `invalid`                           |
| `bb-lightbox`        | `open`, `closed`                            |
| `bb-video`           | `idle`, `active`, `complete`, `invalid`     |
| `bb-cropper`         | `loading`, `idle`, `active`, `invalid`      |
| `bb-annotate`        | `loading`, `idle`, `active`, `invalid`      |
| `bb-hotspot`         | `open`, `closed`                            |
| `bb-hotspots`        | `idle`, `active`                            |
| `bb-form-builder`    | `idle`, `active`                            |
| `bb-form-view`       | `idle`, `loading`, `invalid`                |
| `bb-bar-chart`       | `idle`                                      |
| `bb-donut-chart`     | `idle`                                      |
| `bb-line-chart`      | `idle`                                      |
| `bb-sparkline`       | `idle`                                      |

<!-- /bonbon:generated:states -->

- Playwright: `@bonbon-ui/testing` gives `bb(page).by('id')`, per-component helpers, `waitForMotionIdle(locator)` (waits until nothing has `data-animating`), `setTheme`, `setMotion` and `setAccent`. Prefer `page.getByTestId`.
- Test in both themes; force `data-motion="reduced"` for stable screenshots.

## Icons

Use `bb-icon` with a `name`. Register the icons you need (`registerIcons({ iconCheck })`), or import `bonbon-ui/icon/lazy`, or set a sprite with `setIconSprite`. Color is `currentColor`. An icon is decorative (`aria-hidden`) unless you set `label`; an icon-only button needs a label. A missing icon sets `data-state="missing"` and emits `bb-icon-error`.

## Email

`@bonbon-ui/email` exports pure functions that return email-safe HTML: `renderEmail(template, props, { locale })` returns `{ html, text, warnings }`. Templates: welcome, verify-email, password-reset, receipt, weekly-digest, notification. Layout is table based, shadows become borders, dark mode uses `prefers-color-scheme` rules.

## Do and don't

- Do write button labels as verbs ("Save", "Cancel"); never "OK", "Yes" or "Tamam".
- Do not use emoji in UI text; use `bb-icon`.
- Do not communicate status by color alone.
- One primary (`solid`) button per view; secondary is `ghost`; destructive is `danger`.
- Sentence case. Keep the focus ring. Use tokens, not hex values.
- Do not use `!important` or undocumented `::part()` names.
- Give tested elements a stable `data-testid`; give icon-only controls an accessible name.

## Using this skill

Copy `skills/bonbon-ui` from the installed package into your project's `.claude/skills/` folder (or reference it from there). The two generated sections above are refreshed by the docs build from the Custom Elements Manifest.
