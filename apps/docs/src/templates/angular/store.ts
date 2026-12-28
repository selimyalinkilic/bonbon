import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  computed,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  BbButton,
  BbCard,
  BbDialog,
  BbDrawer,
  BbEmptyState,
  BbFooter,
  BbFooterGroup,
  BbIndicator,
  BbInput,
  BbList,
  BbListItem,
  BbNavbar,
  BbNumberField,
  BbOption,
  BbRangeSlider,
  BbSegment,
  BbSegmented,
  BbSelect,
  BbSticker,
} from '@bonbon-ui/angular';

import { Checkout } from '../../blocks/angular/checkout';

interface Item {
  id: string;
  kind: string;
  name: string;
  price: number;
  text: string;
}

// The goods of the shop: load them from your own server.
const goods: Item[] = [
  {
    id: 'winter',
    kind: 'coffee',
    name: 'Winter roast',
    price: 18,
    text: 'Dark, with cocoa and orange. 500 g of whole beans.',
  },
  {
    id: 'cup',
    kind: 'cups',
    name: 'Lake cup',
    price: 24,
    text: 'Stoneware with a wave around it. Holds 300 ml.',
  },
  {
    id: 'kettle',
    kind: 'tools',
    name: 'Swan kettle',
    price: 48,
    text: 'A thin neck for a slow pour. One liter.',
  },
  {
    id: 'morning',
    kind: 'coffee',
    name: 'Morning roast',
    price: 16,
    text: 'Light, with honey and lemon. 500 g of whole beans.',
  },
  {
    id: 'grinder',
    kind: 'tools',
    name: 'Hand grinder',
    price: 56,
    text: 'Steel burrs and a walnut box. Forty turns for one cup.',
  },
  {
    id: 'mug',
    kind: 'cups',
    name: 'Travel mug',
    price: 29,
    text: 'Warm for six hours, and it does not leak.',
  },
  {
    id: 'decaf',
    kind: 'coffee',
    name: 'Evening decaf',
    price: 17,
    text: 'All of the taste, and you still sleep. 500 g.',
  },
  {
    id: 'filters',
    kind: 'tools',
    name: 'Paper filters',
    price: 6,
    text: 'A hundred of them, not bleached.',
  },
];
const picture = ({ id }: Item) => `/demo/shop-${id}.svg`;
const everything = { words: '', sort: 'popular', price: '0/60', kind: 'all' };

type View = 'shop' | 'checkout' | 'done';

@Component({
  selector: 'app-store',
  imports: [
    BbButton,
    BbCard,
    BbDialog,
    BbDrawer,
    BbEmptyState,
    BbFooter,
    BbFooterGroup,
    BbIndicator,
    BbInput,
    BbList,
    BbListItem,
    BbNavbar,
    BbNumberField,
    BbOption,
    BbRangeSlider,
    BbSegment,
    BbSegmented,
    BbSelect,
    BbSticker,
    Checkout,
  ],
  template: `
    <div class="store">
      <header class="store-top">
        <bb-navbar [sticky]="true" label="Main">
          <a slot="brand" class="store-brand" href="#shop">Bean &amp; Cup</a>
          <a href="#shop" aria-current="page">Shop</a>
          <a href="#stories">Stories</a>
          <a href="#help">Help</a>
          <bb-indicator
            slot="end"
            class="store-count"
            [count]="count()"
            label="Things in the basket"
          >
            <bb-button size="sm" variant="ghost" (click)="this.drawer().nativeElement.show()">
              Basket
            </bb-button>
          </bb-indicator>
        </bb-navbar>
      </header>

      <main class="store-shop" data-view="shop" [hidden]="view() !== 'shop'">
        <h1 tabindex="-1">Everything for a good cup</h1>
        <form class="store-filters" role="search" (submit)="$event.preventDefault()">
          <bb-input
            [value]="filter().words"
            (input)="set({ words: $any($event.target).value })"
            name="search"
            type="search"
            label="Search"
            [clearable]="true"
            (bbClear)="set({ words: '' })"
          />
          <bb-select
            [value]="filter().sort"
            (change)="set({ sort: $any($event.target).value })"
            name="sort"
            label="Order by"
          >
            <bb-option value="popular">Most loved</bb-option>
            <bb-option value="low">Lowest price</bb-option>
            <bb-option value="high">Highest price</bb-option>
          </bb-select>
          <bb-range-slider
            [value]="filter().price"
            (input)="set({ price: $any($event.target).value })"
            name="price"
            label="Price in dollars"
            [min]="0"
            [max]="60"
            [step]="5"
            [showValue]="true"
          />
        </form>
        <div class="store-kinds">
          <bb-segmented
            [value]="filter().kind"
            (change)="set({ kind: $any($event.target).value })"
            aria-label="Kind"
          >
            <bb-segment value="all">All</bb-segment>
            <bb-segment value="coffee">Coffee</bb-segment>
            <bb-segment value="cups">Cups</bb-segment>
            <bb-segment value="tools">Tools</bb-segment>
          </bb-segmented>
          <span class="store-found" role="status">
            {{ found().length === 1 ? '1 thing' : found().length + ' things' }}
          </span>
        </div>
        <ul class="store-goods">
          @for (item of found(); track item.id) {
            <li>
              <bb-card>
                <img slot="media" [src]="picture(item)" alt="" width="640" height="440" />
                <h2 slot="heading">{{ item.name }}</h2>
                <p>
                  <strong>{{ '$' + item.price }}</strong>
                </p>
                <bb-button
                  slot="footer"
                  size="sm"
                  [attr.aria-label]="'Add ' + item.name"
                  (click)="add(item)"
                >
                  Add
                </bb-button>
                <bb-button
                  slot="footer"
                  size="sm"
                  variant="ghost"
                  [attr.aria-label]="'Details of ' + item.name"
                  (click)="look(item)"
                >
                  Details
                </bb-button>
              </bb-card>
            </li>
          }
        </ul>
        @if (found().length === 0) {
          <bb-empty-state class="store-none" [framed]="true">
            <h2 slot="heading">Nothing fits</h2>
            Try another word or a wider price.
            <bb-button slot="actions" variant="ghost" (click)="set(everything)">
              Show everything
            </bb-button>
          </bb-empty-state>
        }
      </main>

      <main data-view="checkout" [hidden]="view() !== 'checkout'">
        @for (order of [{ id: orders() }]; track order.id) {
          <app-checkout [total]="toPay()" (back)="goBack($event)" (done)="done()" />
        }
      </main>

      <main data-view="done" [hidden]="view() !== 'done'">
        <bb-empty-state class="store-done">
          <bb-sticker slot="picture" shape="burst" size="lg">Yes!</bb-sticker>
          <h1 slot="heading" tabindex="-1">Your order is on its way</h1>
          We roast on Tuesday and write to you when the parcel leaves.
          <bb-button slot="actions" (click)="again()">Back to the shop</bb-button>
        </bb-empty-state>
      </main>

      <bb-footer>
        <div slot="brand">
          <strong class="store-brand">Bean &amp; Cup</strong>
          <p>Free shipping from $40.</p>
        </div>
        <bb-footer-group label="Help">
          <a href="#shipping">Shipping</a>
          <a href="#returns">Returns</a>
        </bb-footer-group>
        <bb-footer-group label="About">
          <a href="#farms">Our farms</a>
          <a href="#stories">Stories</a>
        </bb-footer-group>
        <span slot="legal">2026 Bean &amp; Cup</span>
      </bb-footer>

      <bb-dialog #dialog class="store-detail">
        <h2 slot="heading">{{ detail().name }}</h2>
        <img [src]="picture(detail())" alt="" width="640" height="440" />
        <p>{{ detail().text }}</p>
        <bb-button slot="footer" (click)="addDetail()">
          Add for {{ '$' + detail().price }}
        </bb-button>
      </bb-dialog>

      <bb-drawer #drawer class="store-basket" (bbAfterClose)="closed()">
        <h2 slot="heading">Your basket</h2>
        @if (count() > 0) {
          <bb-list label="Basket">
            @for (line of lines(); track line.id) {
              <bb-list-item [description]="'$' + line.price">
                <span>{{ line.name }}</span>
                <bb-number-field
                  slot="end"
                  [min]="0"
                  [max]="9"
                  size="sm"
                  [attr.aria-label]="'How many: ' + line.name"
                  [value]="basket()[line.id]"
                  (change)="setAmount(line.id, $any($event.target).value)"
                />
              </bb-list-item>
            }
          </bb-list>
        } @else {
          <bb-empty-state size="sm">
            <h3 slot="heading">Still empty</h3>
            Pick a roast to begin.
          </bb-empty-state>
        }
        <div slot="footer" class="store-pay" [hidden]="count() === 0">
          <p>
            To pay
            <strong role="status">{{ '$' + toPay() }}</strong>
          </p>
          <bb-button (click)="pay()">Go to checkout</bb-button>
        </div>
      </bb-drawer>
    </div>
  `,
})
export class Store {
  readonly injector = inject(Injector);
  readonly host: HTMLElement = inject(ElementRef).nativeElement;
  readonly drawer = viewChild.required('drawer', { read: ElementRef });
  readonly dialog = viewChild.required('dialog', { read: ElementRef });

  readonly everything = everything;
  readonly picture = picture;
  readonly view = signal<View>('shop');
  readonly filter = signal(everything);
  // How many of each, by the id.
  readonly basket = signal<Record<string, number>>({});
  readonly detail = signal(goods[0]!);
  // Every order begins with an empty form.
  readonly orders = signal(0);
  private paying = false;

  readonly found = computed(() => {
    const { words, sort, price, kind } = this.filter();
    const [low = 0, high = 60] = price.split('/').map(Number);
    const some = goods.filter(
      (item) =>
        (kind === 'all' || kind === item.kind) &&
        item.price >= low &&
        item.price <= high &&
        item.name.toLowerCase().includes(words.trim().toLowerCase()),
    );
    if (sort === 'low') some.sort((a, b) => a.price - b.price);
    if (sort === 'high') some.sort((a, b) => b.price - a.price);
    return some;
  });
  readonly lines = computed(() => goods.filter(({ id }) => this.basket()[id]));
  readonly count = computed(() =>
    this.lines().reduce((sum, { id }) => sum + this.basket()[id]!, 0),
  );
  readonly toPay = computed(() => {
    const basket = this.basket();
    const total = this.lines().reduce((sum, { id, price }) => sum + price * basket[id]!, 0);
    // Free shipping from $40.
    return total >= 40 ? total : total + 5;
  });

  set(some: Partial<typeof everything>) {
    this.filter.update((filter) => ({ ...filter, ...some }));
  }

  // One part of the page is shown at a time.
  async show(name: View) {
    this.view.set(name);
    await this.drawn();
    scrollTo(0, 0);
    const title = this.host.querySelector<HTMLElement>(`[data-view="${name}"] h1`);
    if (!title) return;
    title.tabIndex = -1;
    title.focus();
  }

  add({ id }: Item) {
    this.setAmount(id, Math.min(9, (this.basket()[id] ?? 0) + 1));
    this.drawer().nativeElement.show();
  }

  look(item: Item) {
    this.detail.set(item);
    this.dialog().nativeElement.show();
  }

  addDetail() {
    this.dialog().nativeElement.close();
    this.add(this.detail());
  }

  setAmount(id: string, amount: number | null) {
    this.basket.update((basket) => ({ ...basket, [id]: amount ?? 0 }));
  }

  pay() {
    this.paying = true;
    this.drawer().nativeElement.close();
  }

  closed() {
    // The closing drawer gives the focus back to its button; the checkout takes it after that.
    if (this.paying) void this.show('checkout');
    this.paying = false;
  }

  async goBack(event: Event) {
    event.preventDefault();
    await this.show('shop');
    this.drawer().nativeElement.show();
  }

  done() {
    this.basket.set({});
    void this.show('done');
  }

  again() {
    this.orders.update((orders) => orders + 1);
    void this.show('shop');
  }

  /** Waits until the page is drawn again, so that the focus finds its place. */
  private drawn() {
    return new Promise<void>((done) => afterNextRender(done, { injector: this.injector }));
  }
}
