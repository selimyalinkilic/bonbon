import {
  Avatar,
  Button,
  Dialog,
  Input,
  Progress,
  Rating,
  Segment,
  Segmented,
  Textarea,
} from '@bonbon-ui/react';
import type { BbDialog } from 'bonbon-ui/dialog';
import type { BbSegmented } from 'bonbon-ui/segmented';
import { useRef, useState, type FormEvent } from 'react';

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
const shares = [
  { label: '5 stars', value: 62 },
  { label: '4 stars', value: 24 },
  { label: '3 stars', value: 8 },
  { label: '2 stars', value: 4 },
  { label: '1 star', value: 2 },
];

export function Reviews() {
  const [reviews, setReviews] = useState(start);
  const [order, setOrder] = useState('new');
  const dialog = useRef<BbDialog>(null);

  const sorted = [...reviews];
  if (order === 'best') sorted.sort((a, b) => b.stars - a.stars);
  if (order === 'worst') sorted.sort((a, b) => a.stars - b.stars);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Send the form to your server here. Most shops read a review before others can.
    const form = event.currentTarget;
    const data = new FormData(form);
    const review: Review = {
      name: String(data.get('name')),
      stars: Number(data.get('stars')),
      text: String(data.get('text')),
      when: 'Just now',
    };
    setReviews((all) => [review, ...all]);
    setOrder('new');
    form.reset();
    dialog.current?.close();
  };

  return (
    <section className="reviews" aria-labelledby="reviews-title">
      <div className="reviews-sum">
        <h2 id="reviews-title">Reviews</h2>
        <p className="reviews-average">
          <strong>4.4</strong> of 5, from <span>212</span> people
        </p>
        <Rating value={4.4} readonly />
        <div className="reviews-shares">
          {shares.map(({ label, value }) => (
            <Progress key={label} label={label} value={value} showValue />
          ))}
        </div>
        <Button onClick={() => dialog.current?.show()}>Write a review</Button>
      </div>
      <div className="reviews-list">
        <Segmented
          value={order}
          size="sm"
          aria-label="Order"
          onChange={(event) => setOrder((event.target as BbSegmented).value)}
        >
          <Segment value="new">Newest</Segment>
          <Segment value="best">Best</Segment>
          <Segment value="worst">Worst</Segment>
        </Segmented>
        <ul>
          {sorted.map(({ name, picture, when, stars, text }) => (
            <li key={name + text}>
              <div className="reviews-who">
                <Avatar name={name} src={picture} />
                <strong>{name}</strong>
                <small>{when}</small>
                <Rating value={stars} readonly size="sm" />
              </div>
              <p>{text}</p>
            </li>
          ))}
        </ul>
      </div>
      <Dialog ref={dialog} size="sm">
        <h3 slot="heading">Your review</h3>
        <form onSubmit={submit}>
          <Rating name="stars" label="How was it?" size="lg" required />
          <Input name="name" label="Name" autocomplete="name" required />
          <Textarea name="text" label="What should others know?" rows={3} required />
          <Button type="submit">Send it</Button>
        </form>
      </Dialog>
    </section>
  );
}
