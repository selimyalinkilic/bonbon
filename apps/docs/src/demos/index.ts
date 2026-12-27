/** Live demo markup per element. Real bb elements, upgraded in the browser by the Demo component. */
export interface DemoSample {
  html: string;
  stack?: boolean;
}

/** One idea per sample: `more` holds the others, each in a frame of its own under its title. */
export interface DemoDef extends DemoSample {
  more?: (DemoSample & { title: string })[];
}

const accordion: DemoDef = {
  stack: true,
  html: `<bb-accordion style="inline-size:min(100%,28rem)">
  <bb-accordion-item open>
    <span slot="summary">How long does shipping take?</span>
    Orders leave the warehouse within 1-3 business days.
  </bb-accordion-item>
  <bb-accordion-item>
    <span slot="summary">Can I return an order?</span>
    Yes, within 30 days. Returns are free.
  </bb-accordion-item>
</bb-accordion>`,
};

const radio: DemoDef = {
  html: `<bb-radio-group name="plan" value="pro">
  <bb-radio value="free">Free</bb-radio>
  <bb-radio value="pro">Pro</bb-radio>
  <bb-radio value="team">Team</bb-radio>
</bb-radio-group>`,
};

const segmented: DemoDef = {
  html: `<bb-segmented name="motion" value="soft" aria-label="Motion character">
  <bb-segment value="mechanical">Mechanical</bb-segment>
  <bb-segment value="soft">Soft</bb-segment>
  <bb-segment value="calm">Calm</bb-segment>
</bb-segmented>`,
};

const menu: DemoDef = {
  html: `<bb-menu>
  <bb-button slot="trigger">File actions</bb-button>
  <bb-menu-item value="rename">Rename</bb-menu-item>
  <bb-menu-item value="copy">Make a copy</bb-menu-item>
  <hr>
  <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item>
</bb-menu>`,
  more: [
    {
      title: 'Items that are on or off',
      html: `<bb-menu>
  <bb-button slot="trigger" variant="ghost">View</bb-button>
  <bb-menu-item type="checkbox" value="grid" checked>Show the grid</bb-menu-item>
  <bb-menu-item type="checkbox" value="rulers">Show the rulers</bb-menu-item>
</bb-menu>`,
    },
  ],
};
const select: DemoDef = {
  html: `<bb-select name="fruit" label="Fruit" placeholder="Pick one">
  <bb-option value="apple">Apple</bb-option>
  <bb-option value="pear">Pear</bb-option>
  <bb-option value="fig">Fig</bb-option>
</bb-select>`,
  more: [
    {
      title: 'Several choices',
      html: `<bb-select label="Toppings" placeholder="Pick some" value="nuts,honey" multiple>
  <bb-option value="nuts">Nuts</bb-option>
  <bb-option value="honey">Honey</bb-option>
  <bb-option value="mint">Mint</bb-option>
  <bb-option value="berries">Berries</bb-option>
</bb-select>`,
    },
    {
      title: 'With pictures',
      html: `<bb-select label="Drink" value="coffee">
  <bb-option value="coffee"><span slot="start" aria-hidden="true">☕️</span>Coffee</bb-option>
  <bb-option value="tea"><span slot="start" aria-hidden="true">🍵</span>Tea</bb-option>
  <bb-option value="juice"><span slot="start" aria-hidden="true">🧃</span>Juice</bb-option>
</bb-select>`,
    },
  ],
};

const tabs: DemoDef = {
  stack: true,
  html: `<bb-tabs value="profile" style="inline-size:min(100%,28rem)">
  <bb-tab slot="tab" value="profile">Profile</bb-tab>
  <bb-tab slot="tab" value="billing">Billing</bb-tab>
  <bb-tab-panel value="profile"><p>Edit your profile here.</p></bb-tab-panel>
  <bb-tab-panel value="billing"><p>See your invoices here.</p></bb-tab-panel>
</bb-tabs>`,
};

const toastDemo: DemoDef = {
  html: `<bb-button data-demo-toast="success|Changes saved.">Show success</bb-button>
<bb-button variant="ghost" data-demo-toast="info|Heads up, a new version is ready.">Show info</bb-button>
<bb-button variant="ghost" data-demo-toast="error|Could not save. Try again.">Show error</bb-button>`,
};

export const demos: Record<string, DemoDef> = {
  'bb-accordion': accordion,
  'bb-badge': {
    html: `<bb-badge>New</bb-badge>
<bb-badge variant="success">Paid</bb-badge>
<bb-badge variant="warning">Pending</bb-badge>
<bb-badge variant="error">Failed</bb-badge>
<bb-badge variant="info" dot>Live</bb-badge>`,
  },
  'bb-button': {
    html: `<bb-button>Save</bb-button>
<bb-button variant="ghost">Cancel</bb-button>
<bb-button variant="danger">Delete</bb-button>
<bb-button loading>Saving</bb-button>`,
  },
  'bb-card': {
    html: `<bb-card style="inline-size:min(100%,22rem)">
  <img slot="media" src="/demo/coffee.svg" alt="A cup of coffee" width="960" height="540" style="block-size:auto">
  <span slot="eyebrow">Recipe</span>
  <h3 slot="heading">Coffee with cardamom</h3>
  Ready in five minutes, enough for two.
  <bb-button slot="footer">Read the recipe</bb-button>
</bb-card>`,
    more: [
      {
        title: 'Text only',
        html: `<bb-card style="inline-size:min(100%,22rem)">
  <span slot="eyebrow">Plan</span>
  <h3 slot="heading">Starter</h3>
  Everything a small team needs.
  <bb-button slot="footer" variant="ghost">Manage</bb-button>
</bb-card>`,
      },
      {
        title: 'With a colored header',
        html: `<bb-card accent="mint" style="inline-size:min(100%,22rem)">
  <span slot="eyebrow">This week</span>
  <h3 slot="heading">12 orders</h3>
  Three more than last week.
</bb-card>`,
      },
      {
        title: 'The whole card is a link',
        html: `<bb-card href="#lake" style="inline-size:min(100%,22rem)">
  <img slot="media" src="/demo/lake.svg" alt="" width="960" height="480" style="block-size:auto">
  <h3 slot="heading">A weekend by the lake</h3>
  Two days, one tent and a boat.
</bb-card>`,
      },
    ],
  },
  'bb-checkbox': {
    stack: true,
    html: `<bb-checkbox>I accept the terms</bb-checkbox>
<bb-checkbox checked>Send me the newsletter</bb-checkbox>
<bb-checkbox indeterminate>Select all</bb-checkbox>`,
  },
  'bb-dialog': {
    html: `<bb-button data-demo-open="#demo-dialog">Open dialog</bb-button>
<bb-dialog id="demo-dialog">
  <h2 slot="heading">Cancel the order?</h2>
  <p>This cannot be undone.</p>
  <bb-button slot="footer" variant="ghost" data-demo-close="#demo-dialog">Keep order</bb-button>
  <bb-button slot="footer" variant="danger" data-demo-close="#demo-dialog">Cancel order</bb-button>
</bb-dialog>`,
  },
  'bb-drawer': {
    html: `<bb-button data-demo-open="#demo-drawer">Open the filters</bb-button>
<bb-drawer id="demo-drawer">
  <h2 slot="heading">Filters</h2>
  <div style="display:grid;gap:var(--bb-space-5)">
    <bb-field-group label="Show only">
      <bb-checkbox checked>In stock</bb-checkbox>
      <bb-checkbox>On sale</bb-checkbox>
      <bb-checkbox>New this month</bb-checkbox>
    </bb-field-group>
    <bb-slider label="Highest price" value="40" show-value></bb-slider>
  </div>
  <bb-button slot="footer" data-demo-close="#demo-drawer">Show results</bb-button>
</bb-drawer>`,
    more: [
      {
        title: 'From the bottom',
        html: `<bb-button variant="ghost" data-demo-open="#demo-sheet">Share the list</bb-button>
<bb-drawer id="demo-sheet" placement="bottom" size="sm">
  <h2 slot="heading">Share the list</h2>
  <p>On a phone you can swipe this sheet down.</p>
  <bb-button slot="footer" data-demo-close="#demo-sheet">Copy the link</bb-button>
</bb-drawer>`,
      },
    ],
  },
  'bb-icon': {
    html: `<bb-icon name="sparkle" size="lg" animation="pop" trigger="always"></bb-icon>
<bb-icon name="bell" size="lg" animation="shake" trigger="hover" label="Notifications"></bb-icon>
<bb-icon name="loader" size="lg" animation="spin" trigger="always"></bb-icon>
<bb-icon name="check" size="lg"></bb-icon>`,
  },
  'bb-input': {
    html: `<bb-input label="Name" description="As shown on your invoice." style="inline-size:min(100%,20rem)"></bb-input>`,
    more: [
      {
        title: 'Search',
        html: `<bb-input label="Search" type="search" placeholder="Coffee, tea …" style="inline-size:min(100%,20rem)"></bb-input>`,
      },
      {
        title: 'With an error',
        html: `<bb-input label="Email" type="email" value="ada@" error="Write the whole address." style="inline-size:min(100%,20rem)"></bb-input>`,
      },
    ],
  },
  'bb-loading-dots': {
    html: `<bb-loading-dots size="sm"></bb-loading-dots>
<bb-loading-dots></bb-loading-dots>
<bb-loading-dots size="lg" data-accent="mint"></bb-loading-dots>`,
  },
  'bb-menu': menu,
  'bb-popover': {
    html: `<bb-popover id="demo-popover">
  <bb-button slot="trigger">Calendar view</bb-button>
  <div style="display:grid;gap:var(--bb-space-4);justify-items:start">
    <bb-switch checked>Show the weekends</bb-switch>
    <bb-switch>Start on Monday</bb-switch>
    <bb-button size="sm" data-demo-close="#demo-popover">Save the view</bb-button>
  </div>
</bb-popover>`,
    more: [
      {
        title: 'Above the button',
        html: `<bb-popover placement="top">
  <bb-button slot="trigger" variant="ghost">About this price</bb-button>
  <p>The price includes tax. Shipping is added at the next step.</p>
</bb-popover>`,
      },
    ],
  },
  'bb-progress': {
    stack: true,
    html: `<bb-progress label="Upload" value="40" show-value style="inline-size:min(100%,22rem)"></bb-progress>`,
    more: [
      {
        title: 'As a ring',
        html: `<bb-progress variant="ring" label="Storage" value="65" show-value></bb-progress>`,
      },
      {
        title: 'Without a known end',
        html: `<bb-progress variant="ring" label="Working" indeterminate></bb-progress>`,
      },
    ],
  },
  'bb-radio-group': radio,
  'bb-segmented': segmented,
  'bb-select': select,
  'bb-combobox': {
    html: `<bb-combobox label="Country" placeholder="Type to search" clearable>
  <bb-option value="br">Brazil</bb-option>
  <bb-option value="ca">Canada</bb-option>
  <bb-option value="fr">France</bb-option>
  <bb-option value="jp">Japan</bb-option>
  <bb-option value="mx">México</bb-option>
  <bb-option value="pt">Portugal</bb-option>
</bb-combobox>`,
    more: [
      {
        title: 'Several choices',
        html: `<bb-combobox label="Teams" placeholder="Add a team" value="design,sales" multiple clearable>
  <bb-option value="design">Design</bb-option>
  <bb-option value="sales">Sales</bb-option>
  <bb-option value="support">Support</bb-option>
  <bb-option value="finance">Finance</bb-option>
</bb-combobox>`,
      },
    ],
  },
  'bb-alert': {
    stack: true,
    html: `<bb-alert heading="New version" closable>Reload the page to get it.</bb-alert>`,
    more: [
      {
        title: 'With an action',
        stack: true,
        html: `<bb-alert variant="error" heading="Payment failed">Your card was declined.<bb-button slot="action" size="sm">Try again</bb-button></bb-alert>`,
      },
    ],
  },
  'bb-avatar': {
    html: `<bb-avatar name="Mia Lindqvist" src="/demo/person-1.svg" size="lg"></bb-avatar>
<bb-avatar name="Kofi Mensah" src="/demo/person-2.svg" size="lg"></bb-avatar>
<bb-avatar name="Nora Byrne" src="/demo/person-3.svg" size="lg"></bb-avatar>
<bb-avatar name="Luis Romero" src="/demo/person-4.svg" size="lg"></bb-avatar>`,
    more: [
      {
        title: 'Initials, when there is no picture',
        html: `<bb-avatar name="Ada Lovelace"></bb-avatar>
<bb-avatar name="Grace Hopper"></bb-avatar>
<bb-avatar name="Alan Turing"></bb-avatar>
<bb-avatar></bb-avatar>`,
      },
      {
        title: 'With a status',
        html: `<bb-avatar name="Mia Lindqvist" src="/demo/person-1.svg" status="online"></bb-avatar>
<bb-avatar name="Kofi Mensah" src="/demo/person-2.svg" status="away"></bb-avatar>
<bb-avatar name="Alan Turing" status="busy"></bb-avatar>`,
      },
      {
        title: 'Square',
        html: `<bb-avatar shape="square" name="Nora Byrne" src="/demo/person-3.svg"></bb-avatar>
<bb-avatar shape="square" name="Lemon Studio"></bb-avatar>`,
      },
      {
        title: 'Sizes',
        html: `<bb-avatar size="sm" name="Luis Romero" src="/demo/person-4.svg"></bb-avatar>
<bb-avatar name="Luis Romero" src="/demo/person-4.svg"></bb-avatar>
<bb-avatar size="lg" name="Luis Romero" src="/demo/person-4.svg"></bb-avatar>
<bb-avatar name="Luis Romero" src="/demo/person-4.svg" style="--bb-avatar-size:96px"></bb-avatar>`,
      },
    ],
  },
  'bb-avatar-group': {
    html: `<bb-avatar-group label="Team" max="3">
  <bb-avatar name="Mia Lindqvist" src="/demo/person-1.svg"></bb-avatar>
  <bb-avatar name="Kofi Mensah" src="/demo/person-2.svg"></bb-avatar>
  <bb-avatar name="Nora Byrne" src="/demo/person-3.svg"></bb-avatar>
  <bb-avatar name="Luis Romero" src="/demo/person-4.svg"></bb-avatar>
  <bb-avatar name="Ada Lovelace"></bb-avatar>
</bb-avatar-group>`,
  },
  'bb-chip': {
    html: `<bb-chip removable>Coffee</bb-chip>
<bb-chip removable variant="neutral">Tea</bb-chip>
<bb-chip>Water</bb-chip>`,
  },
  'bb-divider': {
    stack: true,
    html: `<div style="inline-size:min(100%,20rem)">
  <bb-button>Continue with email</bb-button>
  <bb-divider label="or"></bb-divider>
  <bb-button variant="ghost">Continue with a passkey</bb-button>
</div>`,
    more: [
      {
        title: 'Between words',
        stack: true,
        html: `<div>
  <span>Terms</span>
  <bb-divider orientation="vertical"></bb-divider>
  <span>Privacy</span>
  <bb-divider orientation="vertical"></bb-divider>
  <span>Help</span>
</div>`,
      },
      {
        title: 'Dashed, for a softer break',
        stack: true,
        html: `<div style="inline-size:min(100%,20rem)">
  <span>Two coffees</span>
  <bb-divider variant="dashed"></bb-divider>
  <span>Total: 9.00</span>
</div>`,
      },
    ],
  },
  'bb-kbd': {
    html: `<span>Search with <bb-kbd keys="Mod+K"></bb-kbd></span>
<span>New line with <bb-kbd keys="Shift+Enter"></bb-kbd></span>`,
  },
  'bb-skeleton': {
    stack: true,
    html: `<div aria-busy="true" style="display:grid;gap:16px;inline-size:min(100%,24rem)">
  <bb-skeleton shape="block"></bb-skeleton>
  <div style="display:grid;grid-template-columns:auto 1fr;gap:16px;align-items:center">
    <bb-skeleton shape="circle"></bb-skeleton>
    <bb-skeleton lines="3"></bb-skeleton>
  </div>
</div>`,
  },
  'bb-masked-input': {
    stack: true,
    html: `<bb-masked-input label="Card number" value="4242424242424242"></bb-masked-input>`,
    more: [
      {
        title: 'Expiry date and security code',
        html: `<bb-masked-input format="expiry" label="Valid until" placeholder="MM / YY"></bb-masked-input>
<bb-masked-input format="cvc" label="Security code"></bb-masked-input>`,
      },
      {
        title: 'Bank account',
        stack: true,
        html: `<bb-masked-input format="iban" label="IBAN"></bb-masked-input>`,
      },
    ],
  },
  'bb-password-input': {
    stack: true,
    html: `<bb-password-input label="New password" meter rules="8 upper number symbol" value="Plum7"></bb-password-input>`,
  },
  'bb-pin-input': {
    stack: true,
    html: `<bb-pin-input label="Code from the SMS" value="482"></bb-pin-input>`,
    more: [
      {
        title: 'Hidden',
        stack: true,
        html: `<bb-pin-input label="PIN" length="4" masked value="12"></bb-pin-input>`,
      },
    ],
  },
  'bb-phone-input': {
    stack: true,
    html: `<bb-phone-input label="Phone" value="+12025550143"></bb-phone-input>`,
    more: [
      {
        title: 'Only a few countries',
        stack: true,
        html: `<bb-phone-input label="Phone" countries="NL DE BE"></bb-phone-input>`,
      },
    ],
  },
  'bb-country-select': {
    stack: true,
    html: `<bb-country-select label="Country" value="JP"></bb-country-select>`,
  },
  'bb-tag-input': {
    stack: true,
    html: `<bb-tag-input label="Keywords" value="tea,coffee,cocoa" placeholder="Add one"></bb-tag-input>`,
  },
  'bb-pagination': {
    stack: true,
    html: `<bb-pagination page="5" total="20"></bb-pagination>`,
    more: [
      {
        title: 'Compact',
        stack: true,
        html: `<bb-pagination page="3" total="20" compact size="sm" label="Compact"></bb-pagination>`,
      },
    ],
  },
  'bb-breadcrumbs': {
    stack: true,
    html: `<bb-breadcrumbs>
  <a href="#home">Home</a>
  <a href="#shop">Shop</a>
  <span>Coffee</span>
</bb-breadcrumbs>`,
    more: [
      {
        title: 'A long path, folded',
        stack: true,
        html: `<bb-breadcrumbs max="2" label="Folded">
  <a href="#home">Home</a>
  <a href="#shop">Shop</a>
  <a href="#drinks">Drinks</a>
  <span>Coffee</span>
</bb-breadcrumbs>`,
      },
    ],
  },
  'bb-stepper': {
    stack: true,
    html: `<bb-stepper step="2" navigable="done" style="inline-size:100%">
  <bb-step>Cart</bb-step>
  <bb-step description="Where to">Address</bb-step>
  <bb-step>Payment</bb-step>
</bb-stepper>`,
    more: [
      {
        title: 'Vertical, with a problem',
        stack: true,
        html: `<bb-stepper step="3" orientation="vertical">
  <bb-step>Cart</bb-step>
  <bb-step invalid description="The code is missing">Address</bb-step>
  <bb-step>Payment</bb-step>
</bb-stepper>`,
      },
    ],
  },
  'bb-celebrate': {
    html: `<bb-celebrate on="click"><bb-button>All pastels</bb-button></bb-celebrate>`,
    more: [
      {
        title: 'Your colors',
        html: `<bb-celebrate on="click" colors="#e63946 #ffb703 #2a9d8f"><bb-button>My colors</bb-button></bb-celebrate>`,
      },
      {
        title: 'Size and speed',
        html: `<bb-celebrate on="click" size="lg" spread="160"><bb-button>Big</bb-button></bb-celebrate>
<bb-celebrate on="click" speed="0.4"><bb-button variant="ghost">Slow</bb-button></bb-celebrate>
<bb-celebrate on="click" speed="2.5"><bb-button variant="ghost">Fast</bb-button></bb-celebrate>`,
      },
    ],
  },
  'bb-calendar': {
    html: `<bb-calendar value="2026-12-17"></bb-calendar>`,
    more: [
      {
        title: 'From one day to another',
        html: `<bb-calendar range value="2026-12-09/2026-12-18" label="Trip"></bb-calendar>`,
      },
      {
        title: 'In another language',
        html: `<bb-calendar lang="fr" value="2026-12-17" label="Calendrier"></bb-calendar>`,
      },
    ],
  },
  'bb-date-picker': {
    html: `<bb-date-picker label="Delivery day" value="2026-12-17"></bb-date-picker>`,
    more: [
      {
        title: 'From one day to another',
        html: `<bb-date-picker range label="Trip" value="2026-12-09/2026-12-18"></bb-date-picker>`,
      },
      {
        title: 'In another language',
        html: `<bb-date-picker lang="fr" label="Jour de livraison" value="2026-12-17"></bb-date-picker>`,
      },
    ],
  },
  'bb-color-picker': {
    html: `<bb-color-picker label="Color" value="#cdb4ff"></bb-color-picker>`,
  },
  'bb-rating': {
    stack: true,
    html: `<bb-rating label="How was it?" value="4"></bb-rating>`,
    more: [
      {
        title: 'To show an average',
        stack: true,
        html: `<bb-rating label="Average" readonly value="3.5" size="sm"></bb-rating>`,
      },
    ],
  },
  'bb-sticker': {
    html: `<bb-sticker shape="burst">New</bb-sticker>
<bb-sticker shape="flower" data-accent="pink">Hi!</bb-sticker>
<bb-sticker shape="heart" data-accent="peach" style="--bb-sticker-tilt:10deg"></bb-sticker>
<bb-sticker shape="seal" data-accent="mint" spin>Fresh</bb-sticker>
<bb-sticker shape="sparkle" data-accent="butter"></bb-sticker>
<bb-sticker shape="bolt" data-accent="sky"></bb-sticker>`,
  },
  'bb-marquee': {
    stack: true,
    html: `<bb-marquee style="inline-size:100%">
  <span>Coffee</span>
  <bb-sticker size="sm" shape="flower"></bb-sticker>
  <span>Cocoa</span>
  <bb-sticker size="sm" shape="star" data-accent="butter"></bb-sticker>
  <span>Lemonade</span>
  <bb-sticker size="sm" shape="heart" data-accent="pink"></bb-sticker>
</bb-marquee>`,
  },
  'bb-toolbar': {
    stack: true,
    html: `<bb-toolbar label="Text">
  <bb-toggle-group label="Style" multiple value="bold">
    <bb-button variant="ghost" value="bold">Bold</bb-button>
    <bb-button variant="ghost" value="italic">Italic</bb-button>
  </bb-toggle-group>
  <bb-divider orientation="vertical"></bb-divider>
  <bb-button>Save</bb-button>
</bb-toolbar>`,
  },
  'bb-toggle-group': {
    stack: true,
    html: `<bb-toggle-group label="View" value="list">
  <bb-button variant="ghost" value="list">List</bb-button>
  <bb-button variant="ghost" value="board">Board</bb-button>
  <bb-button variant="ghost" value="calendar">Calendar</bb-button>
</bb-toggle-group>`,
  },
  'bb-carousel': {
    stack: true,
    html: `<bb-carousel per-view="1.2" label="Drinks" style="inline-size:100%">
  <bb-card><h3>Coffee</h3><p>Strong and warm.</p></bb-card>
  <bb-card data-accent="mint"><h3>Tea</h3><p>Green, with mint.</p></bb-card>
  <bb-card data-accent="peach"><h3>Cocoa</h3><p>For cold days.</p></bb-card>
  <bb-card data-accent="sky"><h3>Lemonade</h3><p>For warm ones.</p></bb-card>
</bb-carousel>`,
  },
  'bb-command': {
    html: `<bb-command id="palette">
  <button value="new" data-group="File" data-shortcut="Mod+N">New file</button>
  <button value="open" data-group="File">Open file</button>
  <button value="theme" data-group="View" data-keywords="dark night">Change the theme</button>
  <a href="#api" data-group="Help">All attributes</a>
</bb-command>
<bb-button onclick="document.getElementById('palette').show()">Open the commands</bb-button>
<bb-kbd keys="Mod+K"></bb-kbd>`,
  },
  'bb-tree': {
    stack: true,
    html: `<bb-tree label="Files" value="card.ts" style="inline-size:min(100%,18rem)">
  <bb-tree-item label="src" expanded>
    <bb-tree-item label="components" expanded>
      <bb-tree-item label="button.ts"></bb-tree-item>
      <bb-tree-item label="card.ts"></bb-tree-item>
    </bb-tree-item>
    <bb-tree-item label="main.ts"></bb-tree-item>
  </bb-tree-item>
  <bb-tree-item label="README.md"></bb-tree-item>
</bb-tree>`,
  },
  'bb-sortable': {
    stack: true,
    html: `<bb-sortable label="Tasks" style="inline-size:min(100%,22rem)">
  <div>Water the plants</div>
  <div>Buy milk</div>
  <div>Call home</div>
  <div>Write a letter</div>
</bb-sortable>`,
  },
  'bb-table': {
    stack: true,
    html: `<bb-table label="Drinks" selectable selected='["b"]' sort-key="name" style="inline-size:100%"
  columns='[{"key":"name","label":"Name","sortable":true},{"key":"kind","label":"Kind"},{"key":"price","label":"Price","sortable":true}]'
  rows='[{"id":"a","name":"Coffee","kind":"Warm","price":4.5},{"id":"b","name":"Lemonade","kind":"Cold","price":3},{"id":"c","name":"Cocoa","kind":"Warm","price":12}]'></bb-table>`,
  },
  'bb-copy-button': {
    html: `<bb-copy-button value="npm i bonbon-ui">Copy the command</bb-copy-button>`,
    more: [
      {
        title: 'Next to a text',
        html: `<code id="invite">https://example.com/invite/4242</code>
<bb-copy-button from="invite" icon-only variant="ghost" size="sm">Copy the link</bb-copy-button>`,
      },
    ],
  },
  'bb-download-button': {
    html: `<bb-download-button href="/llms.txt" filename="bonbon.txt"></bb-download-button>`,
    more: [
      {
        title: 'Other looks',
        html: `<bb-download-button href="/llms-full.txt" variant="ghost">Get the full guide</bb-download-button>
<bb-download-button href="/llms.txt" icon-only variant="ghost" size="sm"></bb-download-button>`,
      },
      {
        title: 'When it fails',
        html: `<bb-download-button href="/missing.pdf" variant="ghost">This one fails</bb-download-button>`,
      },
    ],
  },
  'bb-context-menu': {
    stack: true,
    html: `<bb-context-menu label="File">
  <bb-card slot="area" tabindex="0">
    <h3 slot="heading">holiday-plan.pdf</h3>
    <p>Right-click this card. On a phone, rest your finger on it.</p>
  </bb-card>
  <bb-menu-item value="open">Open</bb-menu-item>
  <bb-menu-item value="rename">Rename<bb-kbd slot="end" keys="F2"></bb-kbd></bb-menu-item>
  <bb-menu-item value="star" type="checkbox" checked>Favorite</bb-menu-item>
  <hr>
  <bb-menu-item value="delete" variant="danger">Delete</bb-menu-item>
</bb-context-menu>`,
  },
  'bb-empty-state': {
    stack: true,
    html: `<bb-empty-state framed style="width: 100%" heading="No recipes yet">
  Save the ones you like and find them here.
  <bb-button slot="actions">Add a recipe</bb-button>
  <bb-button slot="actions" variant="ghost">Look around</bb-button>
</bb-empty-state>`,
    more: [
      {
        title: 'Small, with your picture',
        stack: true,
        html: `<bb-empty-state size="sm" heading="Nothing found" data-accent="peach" style="width: 100%">
  <bb-sticker slot="picture" shape="burst">0</bb-sticker>
  Try fewer words.
</bb-empty-state>`,
      },
    ],
  },
  'bb-field-group': {
    stack: true,
    html: `<bb-field-group framed columns="2" style="width: 100%" label="Delivery address" description="Where the parcel goes.">
  <bb-input label="First name"></bb-input>
  <bb-input label="Last name"></bb-input>
  <bb-input label="City"></bb-input>
  <bb-input label="Postcode"></bb-input>
</bb-field-group>`,
    more: [
      {
        title: 'With an error for the group',
        stack: true,
        html: `<bb-field-group label="How may we reach you?" error="Choose at least one way.">
  <bb-checkbox>Email</bb-checkbox>
  <bb-checkbox>Phone</bb-checkbox>
</bb-field-group>`,
      },
    ],
  },
  'bb-sidebar': {
    stack: true,
    html: `<bb-button size="sm" variant="ghost" data-demo-open="#demo-sidebar">On a phone, open it here</bb-button>
<div style="display: flex; width: 100%; height: 26rem; border: 2px solid var(--bb-line); border-radius: var(--bb-radius-lg); overflow: clip; background: var(--bb-bg)">
  <bb-sidebar id="demo-sidebar" label="Shop" collapsible>
    <bb-sidebar-group label="Shop">
      <bb-sidebar-item href="#demo-sidebar" current>
        <bb-icon slot="icon" name="inbox"></bb-icon>Orders<bb-badge slot="end">3</bb-badge>
      </bb-sidebar-item>
      <bb-sidebar-item href="#demo-sidebar">
        <bb-icon slot="icon" name="user"></bb-icon>Customers
      </bb-sidebar-item>
    </bb-sidebar-group>
    <bb-sidebar-group label="Account">
      <bb-sidebar-item href="#demo-sidebar">
        <bb-icon slot="icon" name="settings"></bb-icon>Settings
      </bb-sidebar-item>
    </bb-sidebar-group>
  </bb-sidebar>
  <p style="padding: var(--bb-space-5)">Your page</p>
</div>`,
  },
  'bb-time-picker': {
    html: `<bb-time-picker label="Start" value="09:30" hours="24" min="08:00" max="18:00" step="15"></bb-time-picker>`,
    more: [
      {
        title: '12 hours with AM and PM',
        html: `<bb-time-picker label="Alarm" value="21:45" hours="12"></bb-time-picker>`,
      },
      {
        title: 'As the language writes it',
        html: `<bb-time-picker lang="en-GB" label="British" value="21:45"></bb-time-picker>
<bb-time-picker lang="en-US" label="American" value="21:45"></bb-time-picker>
<bb-time-picker lang="ko" label="Korean" value="21:45"></bb-time-picker>`,
      },
    ],
  },
  'bb-file-drop': {
    html: `<bb-file-drop label="Photos" description="Images, up to 5 MB each" accept="image/*" max-size="5000000" multiple></bb-file-drop>`,
  },
  'bb-number-field': {
    html: `<bb-number-field label="Cups" value="2" min="0" max="12"></bb-number-field>`,
    more: [
      {
        title: 'With a unit and half steps',
        html: `<bb-number-field label="Weight" value="1.5" min="0" step="0.5" description="Hold a button to go on."><span slot="end">kg</span></bb-number-field>`,
      },
    ],
  },
  'bb-tour': {
    stack: true,
    html: `<div style="display:flex;flex-wrap:wrap;gap:var(--bb-space-4);align-items:end">
  <bb-input id="demo-tour-search" label="Search orders"></bb-input>
  <bb-button id="demo-tour-new" variant="ghost">New order</bb-button>
</div>
<bb-button data-demo-open="#demo-tour">Show me around</bb-button>
<bb-tour id="demo-tour">
  <bb-tour-step heading="Welcome">Two things to know, then you are on your own.</bb-tour-step>
  <bb-tour-step target="#demo-tour-search" heading="Find an order">A name or a number is enough.</bb-tour-step>
  <bb-tour-step target="#demo-tour-new" heading="Start one" placement="right">It is saved while you type.</bb-tour-step>
</bb-tour>`,
  },
  'bb-board': {
    stack: true,
    html: `<bb-board label="Roastery">
  <bb-board-column heading="To do" value="todo">
    <div>Order beans from Huila</div>
    <div>Fix the grinder<br><bb-badge size="sm" variant="error">Urgent</bb-badge></div>
    <div>Call the baker</div>
  </bb-board-column>
  <bb-board-column heading="Doing" value="doing" limit="2" data-accent="mint">
    <div>Roast batch 12</div>
    <div>Print the labels</div>
  </bb-board-column>
  <bb-board-column heading="Done" value="done" data-accent="sky"></bb-board-column>
</bb-board>`,
  },
  'bb-audio': {
    stack: true,
    html: `<bb-audio heading="Music box" description="Twelve seconds, made for this page" waveform skip="5" speed download>
  <img slot="cover" src="/demo/work-moon.svg" alt="">
  <audio controls preload="metadata" src="/demo/tune.flac"></audio>
</bb-audio>`,
    more: [
      {
        title: 'A voice note',
        stack: true,
        html: `<bb-audio label="Voice note from Maya" no-volume peaks="0.1,0.3,0.6,0.9,0.7,0.4,0.2,0.5,0.8,1,0.8,0.5,0.6,0.3,0.1,0.2,0.6,0.9,0.7,0.5,0.8,0.6,0.3,0.4,0.7,0.5,0.2,0.1" style="inline-size:min(100%,24rem)">
  <audio controls preload="metadata" src="/demo/tune.flac"></audio>
</bb-audio>`,
      },
      {
        title: 'With a plain line',
        stack: true,
        html: `<bb-audio heading="Episode 12: Water" description="The Coffee Hour">
  <audio controls preload="metadata" src="/demo/tune.flac"></audio>
</bb-audio>`,
      },
    ],
  },
  'bb-hover-card': {
    html: `<div>Roasted by
  <bb-hover-card>
    <a slot="trigger" href="#live-demo">Maya Lin</a>
    <div style="display:flex;gap:12px;align-items:center">
      <bb-avatar name="Maya Lin"></bb-avatar>
      <div><strong>Maya Lin</strong><br>Head roaster since 2019</div>
    </div>
    <p style="margin:12px 0">Likes light roasts and answers questions about grinders.</p>
    <bb-button size="sm">Follow</bb-button>
  </bb-hover-card> in small batches.</div>`,
  },
  'bb-countdown': {
    html: `<bb-countdown label="Sale ends in" seconds="273906"></bb-countdown>`,
    more: [
      {
        title: 'Something at the end',
        html: `<bb-countdown seconds="10" units="minutes seconds" size="lg" data-accent="peach">
  <strong>The shop is open!</strong>
</bb-countdown>`,
      },
    ],
  },
  'bb-signature': {
    stack: true,
    html: `<bb-signature label="Your signature" name="signature" required></bb-signature>`,
  },
  'bb-code': {
    stack: true,
    html: `<bb-code syntax="js" label="hello.js" lines mark="4">
  <pre>
    import { greet } from './greet.js';

    // Say hello to everybody.
    for (const name of ['Ada', 'Lin']) {
      greet(name, { times: 2 });
    }
  </pre>
</bb-code>`,
    more: [
      {
        title: 'A command to copy',
        stack: true,
        html: `<bb-code syntax="sh" value="npm install bonbon-ui"></bb-code>`,
      },
    ],
  },
  'bb-qr-code': {
    html: `<bb-qr-code value="https://example.com/menu" label="QR code: the menu" framed></bb-qr-code>
<bb-qr-code value="https://example.com/menu" label="QR code: the menu" look="round" framed></bb-qr-code>
<bb-qr-code value="https://example.com/menu" label="QR code: the menu" look="round" framed>
  <img src="/demo/work-moon.svg" alt="">
</bb-qr-code>`,
  },
  'bb-timeline': {
    stack: true,
    html: `<bb-timeline label="Order" style="inline-size:min(100%,28rem)">
  <bb-timeline-item time="Monday, 09:12" heading="Order placed">Two cups and a bag of beans.</bb-timeline-item>
  <bb-timeline-item time="Tuesday, 16:40" heading="On its way" status="current">The courier has your parcel.</bb-timeline-item>
  <bb-timeline-item time="Thursday" heading="Delivered" status="upcoming"></bb-timeline-item>
</bb-timeline>`,
    more: [
      {
        title: 'On both sides, with icons',
        stack: true,
        html: `<bb-timeline align="alternate" label="Our story">
  <bb-timeline-item time="2019" heading="A cart at the harbor"><bb-icon slot="icon" name="sparkle" size="sm"></bb-icon>One grinder, one kettle.</bb-timeline-item>
  <bb-timeline-item time="2022" heading="The first shop"><bb-icon slot="icon" name="heart" size="sm"></bb-icon>Twelve seats and a cat.</bb-timeline-item>
  <bb-timeline-item time="2026" heading="Our own roastery"><bb-icon slot="icon" name="star" size="sm"></bb-icon>Beans leave on Tuesdays.</bb-timeline-item>
</bb-timeline>`,
      },
    ],
  },
  'bb-stat': {
    stack: true,
    html: `<div style="display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,12rem),1fr));gap:1rem">
  <bb-stat framed label="Orders" value="1,284" change="12%">Compared with last week</bb-stat>
  <bb-stat framed label="Returns" value="18" change="4%" trend="down" tone="good">Fewer is better</bb-stat>
  <bb-stat framed label="Rating" value="4.8" change="0" trend="flat">From 320 reviews</bb-stat>
</div>`,
    more: [
      {
        title: 'Without a frame, large',
        html: `<bb-stat size="lg" label="Cups served" value="52k" change="8%">Since January</bb-stat>`,
      },
    ],
  },
  'bb-chat-bubble': {
    stack: true,
    html: `<div role="log" aria-label="Chat with Maya" style="display:grid;gap:0.75rem;inline-size:min(100%,30rem)">
  <bb-chat-bubble name="Maya" time="09:41"><bb-avatar slot="avatar" name="Maya Chen" src="/demo/person-1.svg" size="sm"></bb-avatar>The parcel is here! Shall I open it?</bb-chat-bubble>
  <bb-chat-bubble side="end" name="You" time="09:43" status="Read">Wait for me, I'll be there at ten.</bb-chat-bubble>
</div>`,
    more: [
      {
        title: 'Somebody is writing',
        stack: true,
        html: `<bb-chat-bubble name="Maya" typing><bb-avatar slot="avatar" name="Maya Chen" src="/demo/person-1.svg" size="sm"></bb-avatar></bb-chat-bubble>`,
      },
      {
        title: 'Several messages in a row',
        stack: true,
        html: `<div style="display:grid;gap:0.25rem;inline-size:min(100%,30rem)">
  <bb-chat-bubble side="end" name="You" joined>One more thing.</bb-chat-bubble>
  <bb-chat-bubble side="end" time="09:44">Is the blue cup in it?</bb-chat-bubble>
</div>`,
      },
    ],
  },
  'bb-compare': {
    stack: true,
    html: `<bb-compare label="The lake in color and in black and white" before-label="Before" after-label="After" style="inline-size:min(100%,32rem)">
  <img slot="before" src="/demo/lake.svg" alt="The lake in black and white" style="filter:grayscale(1)" />
  <img slot="after" src="/demo/lake.svg" alt="The lake in color" />
</bb-compare>`,
  },
  'bb-indicator': {
    html: `<bb-indicator count="3" label="3 unread messages"><bb-button variant="ghost">Inbox</bb-button></bb-indicator>
<bb-indicator count="128" label="128 orders"><bb-button variant="ghost">Orders</bb-button></bb-indicator>`,
    more: [
      {
        title: 'A dot on a picture',
        html: `<bb-indicator dot round placement="bottom-end" label="New story"><bb-avatar name="Ada Park" src="/demo/person-2.svg" size="lg"></bb-avatar></bb-indicator>`,
      },
      {
        title: 'Your own badge',
        html: `<bb-indicator placement="top-start"><bb-badge slot="badge" variant="success" size="sm">New</bb-badge><bb-card style="inline-size:14rem">Oat biscuits</bb-card></bb-indicator>`,
      },
    ],
  },
  'bb-list': {
    stack: true,
    html: `<bb-list label="Settings" style="inline-size:min(100%,28rem)">
  <bb-list-item href="#profile" description="Name, picture and address"><bb-icon slot="start" name="user"></bb-icon>Profile</bb-list-item>
  <bb-list-item href="#messages" description="How we reach you"><bb-icon slot="start" name="bell"></bb-icon>Notifications<bb-badge slot="end" size="sm">New</bb-badge></bb-list-item>
  <bb-list-item description="Follows the sun"><bb-icon slot="start" name="moon"></bb-icon>Dark theme<bb-switch slot="end" aria-label="Dark theme" checked></bb-switch></bb-list-item>
</bb-list>`,
    more: [
      {
        title: 'People, inside a card',
        stack: true,
        html: `<bb-card style="inline-size:min(100%,28rem)">
  <h3 slot="heading">Team</h3>
  <bb-list plain label="Team">
    <bb-list-item description="Roasts"><bb-avatar slot="start" name="Ada Park" src="/demo/person-2.svg"></bb-avatar>Ada Park<bb-button slot="end" size="sm" variant="ghost">Write</bb-button></bb-list-item>
    <bb-list-item description="Packs"><bb-avatar slot="start" name="Leo Novak" src="/demo/person-3.svg"></bb-avatar>Leo Novak<bb-button slot="end" size="sm" variant="ghost">Write</bb-button></bb-list-item>
  </bb-list>
</bb-card>`,
      },
    ],
  },
  'bb-navbar': {
    stack: true,
    html: `<bb-navbar label="Shop">
  <a slot="brand" href="#home">Bean &amp; Cup</a>
  <a href="#coffee" aria-current="page">Coffee</a>
  <a href="#cups">Cups</a>
  <a href="#stories">Stories</a>
  <bb-button slot="end" size="sm">Basket</bb-button>
</bb-navbar>`,
    more: [
      {
        title: 'When there is no room',
        stack: true,
        html: `<bb-navbar floating label="Shop on a phone" style="inline-size:min(100%,22rem)">
  <a slot="brand" href="#home">Bean &amp; Cup</a>
  <a href="#coffee" aria-current="page">Coffee</a>
  <a href="#cups">Cups</a>
  <a href="#stories">Stories</a>
  <bb-button slot="end" size="sm">Basket</bb-button>
</bb-navbar>`,
      },
    ],
  },
  'bb-footer': {
    stack: true,
    html: `<bb-footer>
  <span slot="brand"><strong>Bean &amp; Cup</strong><br />Coffee, roasted on Tuesdays.</span>
  <bb-footer-group label="Shop"><a href="#coffee">Coffee</a><a href="#cups">Cups</a><a href="#gifts">Gifts</a></bb-footer-group>
  <bb-footer-group label="Help"><a href="#shipping">Shipping</a><a href="#returns">Returns</a></bb-footer-group>
  <span slot="legal">© 2026 Bean &amp; Cup</span>
  <a slot="end" href="#privacy">Privacy</a>
  <a slot="end" href="#terms">Terms</a>
</bb-footer>`,
  },
  'bb-scrollspy': {
    stack: true,
    html: `<div style="display:grid;grid-template-columns:9rem minmax(0,1fr);gap:1.5rem">
  <bb-scrollspy label="Brewing guide" offset="40">
    <a href="#demo-beans">Beans</a>
    <a href="#demo-water">Water</a>
    <a href="#demo-time" data-level="2">Time</a>
  </bb-scrollspy>
  <div tabindex="0" role="group" aria-label="Guide" style="block-size:14rem;overflow:auto">
    <h3 id="demo-beans">Beans</h3>
    <p style="min-block-size:12rem">Grind them just before you brew, as coarse as sea salt.</p>
    <h3 id="demo-water">Water</h3>
    <p style="min-block-size:12rem">Just off the boil. Wet the coffee first and wait a moment.</p>
    <h3 id="demo-time">Time</h3>
    <p>Four minutes, then press slowly.</p>
  </div>
</div>`,
  },
  'bb-range-slider': {
    html: `<bb-range-slider label="Price" value="20/80" show-value></bb-range-slider>`,
    more: [
      {
        title: 'With a unit',
        html: `<bb-range-slider label="Distance" min="1" max="10" value="2/6" show-value unit="kilometer" description="Counted from the shop."></bb-range-slider>`,
      },
    ],
  },
  'bb-slider': {
    html: `<bb-slider label="Volume" value="40" show-value unit="percent"></bb-slider>`,
    more: [
      {
        title: 'With a unit',
        html: `<bb-slider label="Delivery distance" min="1" max="10" value="4" show-value unit="kilometer" description="Counted from the shop."></bb-slider>`,
      },
    ],
  },
  'bb-switch': {
    stack: true,
    html: `<bb-switch checked>Notifications</bb-switch>
<bb-switch>Dark sidebar</bb-switch>`,
  },
  'bb-tabs': tabs,
  'bb-textarea': {
    html: `<bb-textarea label="Note for the courier" description="It grows as you write." style="inline-size:min(100%,20rem)"></bb-textarea>`,
    more: [
      {
        title: 'With a counter',
        html: `<bb-textarea label="Review" counter maxlength="200" value="The cups arrived safely." style="inline-size:min(100%,20rem)"></bb-textarea>`,
      },
    ],
  },
  'bb-theme-toggle': {
    html: `<div id="demo-theme" style="display:flex;gap:1rem;align-items:center;padding:1rem;background:var(--bb-bg);color:var(--bb-ink)">
  <bb-theme-toggle target="#demo-theme" storage-key="bb-demo-theme"></bb-theme-toggle>
  <span>This box only</span>
</div>`,
  },
  'bb-toast': toastDemo,
  'bb-tooltip': {
    html: `<bb-tooltip content="Save your changes">
  <bb-button variant="ghost">Hover or focus me</bb-button>
</bb-tooltip>`,
  },
};
