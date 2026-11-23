import { html } from 'lit';

import './index.js';

export default {
  title: 'Components/{{Name}}',
  component: '{{tag}}',
};

export const Default = {
  render: () => html`<{{tag}}>{{Name}}</{{tag}}>`,
};

export const Active = {
  render: () => html`<{{tag}} active>{{Name}}</{{tag}}>`,
};
