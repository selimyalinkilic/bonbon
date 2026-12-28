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
  BbAccordion,
  BbAccordionItem,
  BbAvatar,
  BbBadge,
  BbButton,
  BbCard,
  BbCelebrate,
  BbCountdown,
  BbDialog,
  BbEmptyState,
  BbFooter,
  BbFooterGroup,
  BbIcon,
  BbInput,
  BbNavbar,
  BbRadio,
  BbRadioGroup,
  BbSegment,
  BbSegmented,
  BbSticker,
} from '@bonbon-ui/angular';

import { Ticket } from '../../blocks/angular/ticket';

interface Talk {
  at: string;
  title: string;
  who?: string;
  where: string;
}

// Your own day here, with its time zone: new Date('2027-06-12T09:00:00+02:00').
// The sample is always on a Saturday about a month ahead.
const doors = new Date();
doors.setDate(doors.getDate() + 34 - doors.getDay());
doors.setHours(9, 0, 0, 0);

const people = [
  {
    name: 'Ada Park',
    picture: '/demo/person-2.svg',
    what: 'Roaster',
    text: 'Ada roasts for twelve offices and one lighthouse. She throws away more than she sells.',
  },
  {
    name: 'Leo Novak',
    picture: '/demo/person-3.svg',
    what: 'Illustrator',
    text: 'Leo draws the labels of half the bags in your cupboard and drinks only tea.',
  },
  {
    name: 'Maya Chen',
    picture: '/demo/person-1.svg',
    what: 'Barista',
    text: 'Maya has made the same cup every morning for nine years. It gets better.',
  },
  {
    name: 'Omar Haddad',
    picture: '/demo/person-4.svg',
    what: 'Farmer',
    text: 'Omar grows coffee on a slope where no tractor goes, and talks to the trees.',
  },
];
const talks: Talk[] = [
  { at: '09:30', title: 'The first cup, together', who: 'Maya Chen', where: 'Garden' },
  { at: '10:15', title: 'Why we roast less', who: 'Ada Park', where: 'Boat house' },
  { at: '11:00', title: 'Tasting for beginners', who: 'Maya Chen', where: 'Garden' },
  { at: '12:00', title: 'A year on the slope', who: 'Omar Haddad', where: 'Boat house' },
  { at: '13:00', title: 'Lunch and a swim', where: 'Garden' },
  { at: '14:30', title: 'Draw your own label', who: 'Leo Novak', where: 'Garden' },
  { at: '15:30', title: 'Bad coffee, a love story', who: 'Leo Novak', where: 'Boat house' },
  { at: '16:30', title: 'Questions, answers, cake', who: 'Ada Park', where: 'Boat house' },
];
const tickets = [
  { value: 'day', price: 24, text: 'The day', name: 'One day' },
  { value: 'breakfast', price: 36, text: 'The day and breakfast', name: 'With breakfast' },
  { value: 'friend', price: 48, text: 'The day, and I pay for somebody else too', name: 'For two' },
];
const date = doors.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });
const part = () => Math.random().toString(36).slice(2, 6).toUpperCase();

@Component({
  selector: 'app-event',
  imports: [
    BbAccordion,
    BbAccordionItem,
    BbAvatar,
    BbBadge,
    BbButton,
    BbCard,
    BbCelebrate,
    BbCountdown,
    BbDialog,
    BbEmptyState,
    BbFooter,
    BbFooterGroup,
    BbIcon,
    BbInput,
    BbNavbar,
    BbRadio,
    BbRadioGroup,
    BbSegment,
    BbSegmented,
    BbSticker,
    Ticket,
  ],
  template: `
    <div class="fest">
      <header class="fest-top">
        <bb-navbar [sticky]="true" label="Main">
          <a slot="brand" class="fest-brand" href="#hello">Slow Morning</a>
          <a href="#programme">Programme</a>
          <a href="#people">Speakers</a>
          <a href="#place">Place</a>
          <bb-button slot="end" size="sm" href="#tickets">Tickets</bb-button>
        </bb-navbar>
      </header>

      <main>
        <section id="hello" class="fest-hello">
          <bb-badge>{{ date }}, from nine to five</bb-badge>
          <h1>A whole day for one cup of coffee.</h1>
          <p>
            Talks, tasting and a swim in the lake. For three hundred people who are in no hurry.
          </p>
          <bb-countdown size="lg" label="Time until the doors open" [until]="doors.toISOString()">
            <p class="fest-now">The doors are open!</p>
          </bb-countdown>
          <div class="fest-actions">
            <bb-button size="lg" href="#tickets">Get a ticket</bb-button>
            <bb-button size="lg" variant="ghost" href="#programme">See the programme</bb-button>
          </div>
          <bb-sticker shape="burst" size="lg" aria-hidden="true">300 cups</bb-sticker>
        </section>

        <section id="programme" aria-labelledby="fest-programme">
          <div class="fest-head">
            <h2 id="fest-programme">Programme</h2>
            <bb-segmented
              [value]="filter()"
              (change)="filter.set($any($event.target).value)"
              aria-label="Show"
            >
              <bb-segment value="all">All</bb-segment>
              <bb-segment value="Boat house">Boat house</bb-segment>
              <bb-segment value="Garden">Garden</bb-segment>
              <bb-segment #myDay value="mine">My day</bb-segment>
            </bb-segmented>
          </div>
          <p class="fest-found" role="status">{{ found().length }} of {{ talks.length }} entries</p>
          <ol class="fest-programme">
            @for (talk of found(); track talk.title) {
              <li [attr.data-mine]="mine().includes(talk.title) ? '' : undefined">
                <time [attr.datetime]="talk.at">{{ talk.at }}</time>
                <div>
                  <h3>{{ talk.title }}</h3>
                  <p>{{ talk.who ?? 'Everybody' }}</p>
                </div>
                <bb-badge size="sm" [variant]="talk.where === 'Garden' ? 'success' : 'info'">
                  {{ talk.where }}
                </bb-badge>
                <bb-button
                  variant="ghost"
                  size="sm"
                  [pressed]="mine().includes(talk.title)"
                  [attr.aria-label]="'Put ' + talk.title + ' into my day'"
                  (click)="toggle(talk.title)"
                >
                  <bb-icon name="heart" size="sm" />
                </bb-button>
              </li>
            }
          </ol>
          @if (found().length === 0) {
            <bb-empty-state>
              <h3 slot="heading">Your day is still empty</h3>
              Press the heart beside a talk and it appears here.
            </bb-empty-state>
          }
        </section>

        <section id="people" aria-labelledby="fest-people">
          <h2 id="fest-people">Speakers</h2>
          <ul class="fest-people">
            @for (one of people; track one.name) {
              <li>
                <bb-card>
                  <img slot="media" [src]="one.picture" alt="" width="160" height="160" />
                  <h3 slot="heading">{{ one.name }}</h3>
                  <p>{{ one.what }}</p>
                  <bb-button
                    slot="footer"
                    size="sm"
                    variant="ghost"
                    [attr.aria-label]="'More about ' + one.name"
                    (click)="meet(one.name)"
                  >
                    More
                  </bb-button>
                </bb-card>
              </li>
            }
          </ul>
        </section>

        <section id="tickets" #place class="fest-tickets" aria-labelledby="fest-tickets">
          <div class="fest-order" [hidden]="!!bought()">
            <h2 id="fest-tickets">Tickets</h2>
            <p>Coffee is part of every ticket. Children under twelve come along for free.</p>
            <form #form (submit)="buy($event)">
              <bb-radio-group
                [value]="kind()"
                (change)="kind.set($any($event.target).value)"
                name="kind"
              >
                <span slot="label">Which one?</span>
                @for (ticket of tickets; track ticket.value) {
                  <bb-radio [value]="ticket.value">
                    {{ ticket.text }}, {{ '$' + ticket.price }}
                  </bb-radio>
                }
              </bb-radio-group>
              <bb-input
                #first
                name="name"
                label="Name on the ticket"
                autocomplete="name"
                [required]="true"
              />
              <bb-input
                name="email"
                type="email"
                label="Email"
                autocomplete="email"
                [required]="true"
              />
              <bb-button type="submit" size="lg">Pay {{ '$' + choice().price }}</bb-button>
            </form>
          </div>
          <div #done class="fest-done" tabindex="-1" [hidden]="!bought()">
            <bb-celebrate #party><h2>Here is your ticket</h2></bb-celebrate>
            @if (bought(); as one) {
              <app-ticket
                [kind]="one.kind"
                [when]="date"
                [owner]="one.owner"
                [code]="one.code"
              />
            }
            <bb-button variant="ghost" size="sm" (click)="again()">Get another one</bb-button>
          </div>
        </section>

        <section id="place" class="fest-place" aria-labelledby="fest-place">
          <img
            src="/demo/place-map.svg"
            alt="Map: the boat house is at the end of the road, by the water"
            width="800"
            height="560"
            loading="lazy"
          />
          <div>
            <h2 id="fest-place">Place</h2>
            <bb-accordion>
              <bb-accordion-item [headingLevel]="3" [open]="true">
                <span slot="summary">How do I get there?</span>
                Bus 9 to the last stop, then five minutes along the water. There is room for bikes
                and none for cars.
              </bb-accordion-item>
              <bb-accordion-item [headingLevel]="3">
                <span slot="summary">And if it rains?</span>
                The garden moves into the boat house. It gets full and rather nice.
              </bb-accordion-item>
              <bb-accordion-item [headingLevel]="3">
                <span slot="summary">Can I bring my dog?</span>
                Yes, if it likes people and does not drink coffee.
              </bb-accordion-item>
              <bb-accordion-item [headingLevel]="3">
                <span slot="summary">I cannot come after all</span>
                Give the ticket to somebody, or get the money back until a week before.
              </bb-accordion-item>
            </bb-accordion>
          </div>
        </section>
      </main>

      <bb-dialog #dialog class="fest-person" size="sm">
        <h2 slot="heading">{{ person().name }}</h2>
        <bb-avatar size="lg" [name]="person().name" [src]="person().picture" />
        <p>{{ person().text }}</p>
        <h3>On stage</h3>
        <ul>
          @for (talk of stage(); track talk.title) {
            <li>{{ talk.at }}, {{ talk.title }} ({{ talk.where }})</li>
          }
        </ul>
      </bb-dialog>

      <bb-footer>
        <div slot="brand">
          <strong class="fest-brand">Slow Morning</strong>
          <p>Made by six friends and a borrowed boat house.</p>
        </div>
        <bb-footer-group label="The day">
          <a href="#programme">Programme</a>
          <a href="#people">Speakers</a>
          <a href="#tickets">Tickets</a>
        </bb-footer-group>
        <bb-footer-group label="Help">
          <a href="#place">Place</a>
          <a href="mailto:hello@example.com">Write to us</a>
        </bb-footer-group>
        <span slot="legal">Slow Morning, once a year</span>
      </bb-footer>
    </div>
  `,
})
export class Event {
  readonly injector = inject(Injector);
  readonly doors = doors;
  readonly date = date;
  readonly people = people;
  readonly talks = talks;
  readonly tickets = tickets;

  readonly filter = signal('all');
  // The titles of the talks in my day.
  readonly mine = signal<string[]>([]);
  readonly person = signal(people[0]!);
  readonly kind = signal('day');
  readonly bought = signal<{ kind: string; owner: string; code: string } | undefined>(undefined);
  readonly myDay = viewChild.required('myDay', { read: ElementRef });
  readonly dialog = viewChild.required('dialog', { read: ElementRef });
  readonly place = viewChild.required<ElementRef<HTMLElement>>('place');
  readonly form = viewChild.required<ElementRef<HTMLFormElement>>('form');
  readonly first = viewChild.required('first', { read: ElementRef });
  readonly done = viewChild.required<ElementRef<HTMLElement>>('done');
  readonly party = viewChild.required('party', { read: ElementRef });

  readonly found = computed(() => {
    const filter = this.filter();
    return talks.filter(
      ({ where, title }) =>
        filter === 'all' || filter === where || (filter === 'mine' && this.mine().includes(title)),
    );
  });
  /** What the person in the window does on stage. */
  readonly stage = computed(() => talks.filter(({ who }) => who === this.person().name));
  readonly choice = computed(() => tickets.find(({ value }) => value === this.kind())!);

  async toggle(title: string) {
    this.mine.update((all) =>
      all.includes(title) ? all.filter((one) => one !== title) : [...all, title],
    );
    if (this.filter() !== 'mine') return;
    await this.drawn();
    // The row is gone: the focus goes to the choice above.
    this.myDay().nativeElement.focus();
  }

  meet(name: string) {
    this.person.set(people.find((one) => one.name === name)!);
    this.dialog().nativeElement.show();
  }

  async buy(event: globalThis.Event) {
    event.preventDefault();
    // Let your payment provider do its work here; the number of the ticket comes from your server.
    const owner = String(new FormData(event.target as HTMLFormElement).get('name'));
    this.bought.set({ kind: this.choice().name, owner, code: `SM-${part()}-${part()}` });
    await this.drawn();
    this.done().nativeElement.focus({ preventScroll: true });
    this.place().nativeElement.scrollIntoView();
    this.party().nativeElement.celebrate();
  }

  async again() {
    this.form().nativeElement.reset();
    this.kind.set('day');
    this.bought.set(undefined);
    await this.drawn();
    this.first().nativeElement.focus();
  }

  /** Waits until the page is drawn again, so that the focus finds its place. */
  private drawn() {
    return new Promise<void>((done) => afterNextRender(done, { injector: this.injector }));
  }
}
