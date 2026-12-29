import type { ElementRef } from '@angular/core';
import { Component, signal, viewChild } from '@angular/core';
import {
  BbBadge,
  BbButton,
  BbFooter,
  BbFooterGroup,
  BbNavbar,
  BbSwitch,
  BbTab,
  BbTabPanel,
  BbTabs,
} from '@bonbonui/angular';
import { BbLightbox } from '@bonbonui/angular/lightbox';

import { Reservation } from '../../blocks/angular/reservation';

interface Plate {
  name: string;
  text: string;
  price: number;
  green?: boolean;
  tag?: string;
}

// The menu. `green` is without meat and fish.
const plates: Record<string, Plate[]> = {
  start: [
    { name: 'Bread from the oven', text: 'Salted butter, burnt lemon', price: 5, green: true },
    { name: 'Garden leaves', text: 'Radish, young cheese, honey', price: 9, green: true },
    { name: 'Smoked mussels', text: 'Cream, dill, a lot of bread', price: 12 },
    { name: 'Tomatoes, three ways', text: 'Raw, dried and as cold soup', price: 10, green: true },
  ],
  main: [
    { name: 'Sea bream', text: 'Whole, with lemon and thyme', price: 26, tag: 'From the fire' },
    { name: 'Pasta of the day', text: 'Tomato, basil, old cheese', price: 17, green: true },
    { name: 'Chicken under a brick', text: 'Potatoes, green sauce', price: 21 },
    { name: 'Cabbage, black outside', text: 'Hazelnut, miso, apple', price: 18, green: true },
  ],
  sweet: [
    { name: 'Lemon tart', text: 'The reason for our name', price: 8, green: true, tag: 'Always' },
    { name: 'Rice pudding', text: 'Cherries, salt, toasted almond', price: 7, green: true },
    { name: 'Two cheeses', text: 'With fig and dark bread', price: 11, green: true },
  ],
  drinks: [
    { name: 'White from next door', text: 'Dry, a glass', price: 7, green: true },
    { name: 'Red for the fish', text: 'Light and cold, a glass', price: 8, green: true },
    { name: 'Lemonade', text: 'With salt, like at the beach', price: 4, green: true },
    { name: 'Filter coffee', text: 'Roasted by Bean & Cup', price: 4, green: true },
  ],
};
// From Sunday to Saturday, the hours in which the kitchen cooks.
const hours: { day: string; from?: number; to?: number }[] = [
  { day: 'Sunday', from: 17, to: 21 },
  { day: 'Monday' },
  { day: 'Tuesday', from: 17, to: 22 },
  { day: 'Wednesday', from: 17, to: 22 },
  { day: 'Thursday', from: 17, to: 22 },
  { day: 'Friday', from: 17, to: 23 },
  { day: 'Saturday', from: 17, to: 23 },
];
const parts = [
  { value: 'start', title: 'To start' },
  { value: 'main', title: 'Mains' },
  { value: 'sweet', title: 'Sweet' },
  { value: 'drinks', title: 'Drinks' },
];
const pictures = [
  {
    file: 'fish',
    caption: 'Sea bream, lemon, thyme',
    alt: 'A whole fish on a plate with lemon',
  },
  {
    file: 'pasta',
    caption: 'The pasta is made at noon',
    alt: 'Pasta with tomatoes and basil',
  },
  {
    file: 'salad',
    caption: 'Leaves from the garden of Leo',
    alt: 'A green salad with radish and cheese',
  },
  {
    file: 'tart',
    caption: 'Lemon tart, the reason for our name',
    alt: 'A slice of lemon tart with berries',
  },
];
const clock = (hour?: number) => `${hour}:00`;

/** What the sign says at this moment. */
const signOf = (now: Date) => {
  const { from, to } = hours[now.getDay()]!;
  if (from && to && now.getHours() < to)
    return {
      open: true,
      text: now.getHours() < from ? `Opens today at ${clock(from)}` : `Open until ${clock(to)}`,
    };
  // Nobody is there on Mondays.
  const tomorrow = hours[(now.getDay() + 1) % 7]!;
  return {
    open: false,
    text: tomorrow.from ? 'Closed now, see you tomorrow' : 'Closed now, see you on Tuesday',
  };
};

@Component({
  selector: 'app-restaurant',
  imports: [
    BbBadge,
    BbButton,
    BbFooter,
    BbFooterGroup,
    BbLightbox,
    BbNavbar,
    BbSwitch,
    BbTab,
    BbTabPanel,
    BbTabs,
    Reservation,
  ],
  template: `
    <div class="resto">
      <header class="resto-top">
        <bb-navbar [sticky]="true" label="Main">
          <a slot="brand" class="resto-brand" href="#hello">Lemon &amp; Salt</a>
          <a href="#menu">Menu</a>
          <a href="#pictures">Pictures</a>
          <a href="#find">Find us</a>
          <bb-button slot="end" size="sm" href="#book">Book a table</bb-button>
        </bb-navbar>
      </header>

      <main>
        <section id="hello" class="resto-hello">
          <div>
            <bb-badge [dot]="true" [variant]="sign.open ? 'success' : 'neutral'">
              {{ sign.text }}
            </bb-badge>
            <h1>What the boats bring, cooked over fire.</h1>
            <p>A small kitchen at the harbour. Twelve tables, one oven and a short menu.</p>
            <div class="resto-actions">
              <bb-button size="lg" href="#book">Book a table</bb-button>
              <bb-button size="lg" variant="ghost" href="#menu">See the menu</bb-button>
            </div>
          </div>
          <img
            src="/demo/eat-terrace.svg"
            alt="A table under a pink parasol, a boat sails past in the evening sun"
            width="640"
            height="800"
          />
        </section>

        <section id="menu" aria-labelledby="resto-menu">
          <div class="resto-head">
            <h2 id="resto-menu">Menu</h2>
            <bb-switch [checked]="green()" (change)="green.set($any($event.target).checked)">
              Only without meat and fish
            </bb-switch>
          </div>
          <bb-tabs value="start">
            @for (part of parts; track part.value) {
              <bb-tab slot="tab" [value]="part.value">{{ part.title }}</bb-tab>
            }
            @for (part of parts; track part.value) {
              <bb-tab-panel [value]="part.value">
                <ul>
                  @for (plate of platesOf(part.value); track plate.name) {
                    <li>
                      <h3>{{ plate.name }}</h3>
                      <strong>{{ '$' + plate.price }}</strong>
                      <p>{{ plate.text }}</p>
                      @if (plate.tag) {
                        <bb-badge size="sm">{{ plate.tag }}</bb-badge>
                      }
                    </li>
                  }
                </ul>
              </bb-tab-panel>
            }
          </bb-tabs>
          <p class="resto-note">Tell us about allergies. We change almost every plate.</p>
        </section>

        <section class="resto-set" aria-labelledby="resto-set">
          <img
            src="/demo/eat-room.svg"
            alt="A round table with wine under two lamps, the moon stands in the window"
            width="640"
            height="800"
            loading="lazy"
          />
          <div>
            <bb-badge variant="warning">Thursday only</bb-badge>
            <h2 id="resto-set">Four plates, no choice</h2>
            <p>
              On Thursdays Ada cooks what she likes and everybody eats the same. It starts at seven
              and takes as long as it takes.
            </p>
            <p class="resto-price">
              <strong>$48</strong>
              for each person, wine is extra
            </p>
            <bb-button (click)="thursday()">Book a Thursday</bb-button>
          </div>
        </section>

        <section id="pictures" aria-labelledby="resto-pictures">
          <h2 id="resto-pictures">Pictures</h2>
          <bb-lightbox class="resto-pictures" label="Pictures" [loop]="true" [thumbnails]="true">
            @for (one of pictures; track one.file) {
              <a [href]="'/demo/eat-' + one.file + '.svg'" [attr.data-caption]="one.caption">
                <img
                  [src]="'/demo/eat-' + one.file + '.svg'"
                  [alt]="one.alt"
                  width="800"
                  height="560"
                  loading="lazy"
                />
              </a>
            }
          </bb-lightbox>
        </section>

        <div id="book" #book><app-reservation /></div>

        <section id="find" class="resto-find" aria-labelledby="resto-find">
          <div>
            <h2 id="resto-find">Find us</h2>
            <address>
              Harbour Road 9, beside the old crane
              <br />
              <a href="tel:+12025550143">+1 202 555 0143</a>
              <br />
              <a href="mailto:table@example.com">table@example.com</a>
            </address>
            <table>
              <caption>
                Opening hours
              </caption>
              <tbody>
                @for (one of week; track one.day) {
                  <tr [attr.data-today]="one === today ? '' : undefined">
                    <th scope="row">{{ one === today ? one.day + ', today' : one.day }}</th>
                    <td>{{ one.from ? clock(one.from) + ' to ' + clock(one.to) : 'Closed' }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <img
            src="/demo/place-map.svg"
            alt="Map: the restaurant is at the end of Harbour Road, by the water"
            width="800"
            height="560"
            loading="lazy"
          />
        </section>
      </main>

      <bb-footer>
        <div slot="brand">
          <strong class="resto-brand">Lemon &amp; Salt</strong>
          <p>Open since the crane stopped working.</p>
        </div>
        <bb-footer-group label="Eat">
          <a href="#menu">Menu</a>
          <a href="#book">Book a table</a>
        </bb-footer-group>
        <bb-footer-group label="Visit">
          <a href="#find">Find us</a>
          <a href="#pictures">Pictures</a>
        </bb-footer-group>
        <span slot="legal">2026 Lemon &amp; Salt</span>
      </bb-footer>
    </div>
  `,
})
export class Restaurant {
  readonly parts = parts;
  readonly pictures = pictures;
  readonly clock = clock;
  readonly green = signal(false);
  readonly sign = signOf(new Date());
  readonly today = hours[new Date().getDay()];
  // The week begins on Monday.
  readonly week = [...hours.slice(1), hours[0]!];
  readonly book = viewChild.required<ElementRef<HTMLElement>>('book');
  readonly booking = viewChild.required(Reservation);

  platesOf(part: string) {
    return plates[part]!.filter((one) => one.green || !this.green());
  }

  // The Thursday menu fills the form in: the next Thursday at seven.
  thursday() {
    const day = new Date();
    day.setDate(day.getDate() + ((11 - day.getDay()) % 7 || 7));
    this.booking().suggest(day.toLocaleDateString('sv'), '19:00', 'Four plates, no choice');
    this.book().nativeElement.scrollIntoView();
  }
}
