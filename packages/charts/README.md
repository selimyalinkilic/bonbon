# @bonbonui/charts

[![npm version](https://img.shields.io/npm/v/@bonbonui/charts?color=cbb5ff&labelColor=2b2640)](https://www.npmjs.com/package/@bonbonui/charts) [![MIT license](https://img.shields.io/npm/l/@bonbonui/charts?color=aeebcf&labelColor=2b2640)](https://github.com/selimyalinkilic/bonbonui/blob/main/LICENSE)

Bar, line, donut and sparkline charts. They read a table that you write, or data that you set, and patterns keep them readable without color.

[![A bar chart, a line chart and a donut chart](https://bonbonui.dev/share/charts.png)](https://bonbonui.dev/charts/)

## Install

```sh
npm install @bonbonui/charts bonbonui @bonbonui/tokens
```

## Use

```js
import '@bonbonui/tokens/tokens.css';
import '@bonbonui/tokens/themes.css';
import '@bonbonui/charts'; // all four
import '@bonbonui/charts/sparkline'; // one of them
```

```html
<bb-bar-chart label="Cups sold">
  <table>
    <thead>
      <tr>
        <th>Day</th>
        <th>Cups</th>
      </tr>
    </thead>
    <tbody>
      <tr>
        <td>Monday</td>
        <td>120</td>
      </tr>
      <tr>
        <td>Tuesday</td>
        <td>148</td>
      </tr>
    </tbody>
  </table>
</bb-bar-chart>
```

Without script the table stays.

It is a Web Component, so it works in plain HTML and in every framework. React, Vue, Svelte, Angular and Solid have typed versions, for example `@bonbonui/react/charts` in [`@bonbonui/react`](https://www.npmjs.com/package/@bonbonui/react).

## Links

- [Documentation](https://bonbonui.dev/charts/)
- Related packages: [`bonbonui`](https://www.npmjs.com/package/bonbonui), [`@bonbonui/editor`](https://www.npmjs.com/package/@bonbonui/editor)
- [Changelog](https://github.com/selimyalinkilic/bonbonui/blob/main/packages/charts/CHANGELOG.md)
- [Source and issues](https://github.com/selimyalinkilic/bonbonui)

MIT licensed. bonbonUI is in `0.x`: a minor version may contain breaking changes.
