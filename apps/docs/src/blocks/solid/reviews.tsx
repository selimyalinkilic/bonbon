import '@bonbon-ui/solid';
import 'bonbon-ui/avatar';
import 'bonbon-ui/button';
import 'bonbon-ui/dialog';
import 'bonbon-ui/input';
import 'bonbon-ui/progress';
import 'bonbon-ui/rating';
import 'bonbon-ui/segmented';
import 'bonbon-ui/textarea';
import type { BbDialog } from 'bonbon-ui/dialog';
import type { BbSegmented } from 'bonbon-ui/segmented';
import { For, createMemo, createSignal } from 'solid-js';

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
const shares = { '5 stars': 62, '4 stars': 24, '3 stars': 8, '2 stars': 4, '1 star': 2 };

export function Reviews() {
  let dialog!: BbDialog;
  const [reviews, setReviews] = createSignal(start);
  const [order, setOrder] = createSignal('new');
  const sorted = createMemo(() => {
    const all = [...reviews()];
    if (order() === 'best') all.sort((a, b) => b.stars - a.stars);
    if (order() === 'worst') all.sort((a, b) => a.stars - b.stars);
    return all;
  });

  const submit = (event: SubmitEvent) => {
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
    setReviews((all) => [review, ...all]);
    setOrder('new');
    form.reset();
    dialog.close();
  };

  return (
    <section class="reviews" aria-labelledby="reviews-title">
      <div class="reviews-sum">
        <h2 id="reviews-title">Reviews</h2>
        <p class="reviews-average">
          <strong>4.4</strong> of 5, from <span>212</span> people
        </p>
        <bb-rating value={4.4} readonly />
        <div class="reviews-shares">
          <For each={Object.entries(shares)}>
            {([label, value]) => <bb-progress label={label} value={value} show-value />}
          </For>
        </div>
        <bb-button onClick={() => dialog.show()}>Write a review</bb-button>
      </div>
      <div class="reviews-list">
        <bb-segmented
          prop:value={order()}
          onInput={(event) => setOrder((event.target as BbSegmented).value)}
          size="sm"
          aria-label="Order"
        >
          <bb-segment value="new">Newest</bb-segment>
          <bb-segment value="best">Best</bb-segment>
          <bb-segment value="worst">Worst</bb-segment>
        </bb-segmented>
        <ul>
          <For each={sorted()}>
            {(one) => (
              <li>
                <div class="reviews-who">
                  <bb-avatar name={one.name} src={one.picture} />
                  <strong>{one.name}</strong>
                  <small>{one.when}</small>
                  <bb-rating value={one.stars} readonly size="sm" />
                </div>
                <p>{one.text}</p>
              </li>
            )}
          </For>
        </ul>
      </div>
      <bb-dialog ref={(el) => (dialog = el as BbDialog)} size="sm">
        <h3 slot="heading">Your review</h3>
        <form onSubmit={submit}>
          <bb-rating name="stars" label="How was it?" size="lg" required />
          <bb-input name="name" label="Name" autocomplete="name" required />
          <bb-textarea name="text" label="What should others know?" rows={3} required />
          <bb-button type="submit">Send it</bb-button>
        </form>
      </bb-dialog>
    </section>
  );
}
