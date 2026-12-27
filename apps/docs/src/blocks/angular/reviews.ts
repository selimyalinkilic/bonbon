import { Component, computed, signal } from '@angular/core';
import {
  BbAvatar,
  BbButton,
  BbDialog,
  BbInput,
  BbProgress,
  BbRating,
  BbSegment,
  BbSegmented,
  BbTextarea,
} from '@bonbon-ui/angular';

interface Review {
  name: string;
  picture?: string;
  when: string;
  stars: number;
  text: string;
}
// Load the reviews from your server, the newest first.
const start: Review[] = [
  {
    name: 'Maya Chen',
    picture: '/demo/person-1.svg',
    when: 'Yesterday',
    stars: 5,
    text: 'Tastes like the first day of the holidays. The second bag is on its way.',
  },
  {
    name: 'Omar Haddad',
    picture: '/demo/person-4.svg',
    when: 'Last week',
    stars: 3,
    text: 'Good with milk, a little dark for my filter. The post was fast.',
  },
  {
    name: 'Ada Park',
    picture: '/demo/person-2.svg',
    when: 'In November',
    stars: 4,
    text: 'Our office drinks a kilo a week. Nobody has complained, and somebody always does.',
  },
];

@Component({
  selector: 'app-reviews',
  imports: [
    BbAvatar,
    BbButton,
    BbDialog,
    BbInput,
    BbProgress,
    BbRating,
    BbSegment,
    BbSegmented,
    BbTextarea,
  ],
  template: `
    <section class="reviews" aria-labelledby="reviews-title">
      <div class="reviews-sum">
        <h2 id="reviews-title">Reviews</h2>
        <p class="reviews-average">
          <strong>4.4</strong>
          of 5, from
          <span>212</span>
          people
        </p>
        <bb-rating [value]="4.4" [readonly]="true" />
        <div class="reviews-shares">
          @for (one of shares; track one.label) {
            <bb-progress [label]="one.label" [value]="one.value" [showValue]="true" />
          }
        </div>
        <bb-button (click)="writing.set(true)">Write a review</bb-button>
      </div>
      <div class="reviews-list">
        <bb-segmented
          [value]="order()"
          (input)="order.set($any($event.target).value)"
          size="sm"
          aria-label="Order"
        >
          <bb-segment value="new">Newest</bb-segment>
          <bb-segment value="best">Best</bb-segment>
          <bb-segment value="worst">Worst</bb-segment>
        </bb-segmented>
        <ul>
          @for (one of sorted(); track one.name + one.text) {
            <li>
              <div class="reviews-who">
                <bb-avatar [name]="one.name" [src]="one.picture" />
                <strong>{{ one.name }}</strong>
                <small>{{ one.when }}</small>
                <bb-rating [value]="one.stars" [readonly]="true" size="sm" />
              </div>
              <p>{{ one.text }}</p>
            </li>
          }
        </ul>
      </div>
      <bb-dialog [open]="writing()" (bbClose)="writing.set(false)" size="sm">
        <h3 slot="heading">Your review</h3>
        <form (submit)="submit($event)">
          <bb-rating name="stars" label="How was it?" size="lg" [required]="true" />
          <bb-input name="name" label="Name" autocomplete="name" [required]="true" />
          <bb-textarea name="text" label="What should others know?" [rows]="3" [required]="true" />
          <bb-button type="submit">Send it</bb-button>
        </form>
      </bb-dialog>
    </section>
  `,
})
export class Reviews {
  readonly shares = [
    { label: '5 stars', value: 62 },
    { label: '4 stars', value: 24 },
    { label: '3 stars', value: 8 },
    { label: '2 stars', value: 4 },
    { label: '1 star', value: 2 },
  ];
  readonly reviews = signal(start);
  readonly order = signal('new');
  readonly writing = signal(false);
  readonly sorted = computed(() => {
    const all = [...this.reviews()];
    if (this.order() === 'best') all.sort((a, b) => b.stars - a.stars);
    if (this.order() === 'worst') all.sort((a, b) => a.stars - b.stars);
    return all;
  });

  submit(event: Event) {
    event.preventDefault();
    // Send the form to your server here. Most shops read a review before others can.
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    const review = {
      name: String(data.get('name')),
      stars: Number(data.get('stars')),
      text: String(data.get('text')),
      when: 'Just now',
    };
    this.reviews.update((all) => [review, ...all]);
    this.order.set('new');
    form.reset();
    this.writing.set(false);
  }
}
