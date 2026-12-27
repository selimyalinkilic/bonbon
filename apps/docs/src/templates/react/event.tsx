import {
  Accordion,
  AccordionItem,
  Avatar,
  Badge,
  Button,
  Card,
  Celebrate,
  Countdown,
  Dialog,
  EmptyState,
  Footer,
  FooterGroup,
  Icon,
  Input,
  Navbar,
  Radio,
  RadioGroup,
  Segment,
  Segmented,
  Sticker,
} from '@bonbon-ui/react';
import type { BbCelebrate } from 'bonbon-ui/celebrate';
import type { BbDialog } from 'bonbon-ui/dialog';
import type { BbInput } from 'bonbon-ui/input';
import type { BbSegment, BbSegmented } from 'bonbon-ui/segmented';
import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';

import { Ticket } from '../../blocks/react/ticket';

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
const tickets = {
  day: { price: 24, text: 'The day', name: 'One day' },
  breakfast: { price: 36, text: 'The day and breakfast', name: 'With breakfast' },
  friend: { price: 48, text: 'The day, and I pay for somebody else too', name: 'For two' },
};
type Kind = keyof typeof tickets;
const date = doors.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });
const part = () => Math.random().toString(36).slice(2, 6).toUpperCase();

export function Event() {
  const [filter, setFilter] = useState('all');
  // The titles of the talks in my day.
  const [mine, setMine] = useState<string[]>([]);
  const [person, setPerson] = useState(people[0]!);
  const [kind, setKind] = useState<Kind>('day');
  const [bought, setBought] = useState<{ kind: string; owner: string; code: string }>();
  const myDay = useRef<BbSegment>(null);
  const dialog = useRef<BbDialog>(null);
  const place = useRef<HTMLElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const name = useRef<BbInput>(null);
  const done = useRef<HTMLDivElement>(null);
  const party = useRef<BbCelebrate>(null);

  const found = talks.filter(
    ({ where, title }) =>
      filter === 'all' || filter === where || (filter === 'mine' && mine.includes(title)),
  );
  const toggle = (title: string) => {
    // Drawn at once, so that the focus finds its place.
    flushSync(() =>
      setMine((all) =>
        all.includes(title) ? all.filter((one) => one !== title) : [...all, title],
      ),
    );
    // The row is gone: the focus goes to the choice above.
    if (filter === 'mine') myDay.current?.focus();
  };

  const buy = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Let your payment provider do its work here; the number of the ticket comes from your server.
    const owner = String(new FormData(event.currentTarget).get('name'));
    flushSync(() => setBought({ kind: tickets[kind].name, owner, code: `SM-${part()}-${part()}` }));
    done.current?.focus({ preventScroll: true });
    place.current?.scrollIntoView();
    party.current?.celebrate();
  };
  const again = () => {
    form.current?.reset();
    flushSync(() => {
      setKind('day');
      setBought(undefined);
    });
    name.current?.focus();
  };

  return (
    <div className="fest">
      <header className="fest-top">
        <Navbar sticky label="Main">
          <a slot="brand" className="fest-brand" href="#hello">
            Slow Morning
          </a>
          <a href="#programme">Programme</a>
          <a href="#people">Speakers</a>
          <a href="#place">Place</a>
          <Button slot="end" size="sm" href="#tickets">
            Tickets
          </Button>
        </Navbar>
      </header>

      <main>
        <section className="fest-hello" id="hello">
          <Badge>{date}, from nine to five</Badge>
          <h1>A whole day for one cup of coffee.</h1>
          <p>
            Talks, tasting and a swim in the lake. For three hundred people who are in no hurry.
          </p>
          <Countdown size="lg" label="Time until the doors open" until={doors.toISOString()}>
            <p className="fest-now">The doors are open!</p>
          </Countdown>
          <div className="fest-actions">
            <Button size="lg" href="#tickets">
              Get a ticket
            </Button>
            <Button size="lg" variant="ghost" href="#programme">
              See the programme
            </Button>
          </div>
          <Sticker shape="burst" size="lg" aria-hidden="true">
            300 cups
          </Sticker>
        </section>

        <section id="programme" aria-labelledby="fest-programme">
          <div className="fest-head">
            <h2 id="fest-programme">Programme</h2>
            <Segmented
              value={filter}
              aria-label="Show"
              onChange={(event) => setFilter((event.target as BbSegmented).value)}
            >
              <Segment value="all">All</Segment>
              <Segment value="Boat house">Boat house</Segment>
              <Segment value="Garden">Garden</Segment>
              <Segment ref={myDay} value="mine">
                My day
              </Segment>
            </Segmented>
          </div>
          <p className="fest-found" role="status">
            {found.length} of {talks.length} entries
          </p>
          <ol className="fest-programme">
            {found.map(({ at, title, who, where }) => (
              <li key={title} data-mine={mine.includes(title) ? '' : undefined}>
                <time dateTime={at}>{at}</time>
                <div>
                  <h3>{title}</h3>
                  <p>{who ?? 'Everybody'}</p>
                </div>
                <Badge size="sm" variant={where === 'Garden' ? 'success' : 'info'}>
                  {where}
                </Badge>
                <Button
                  variant="ghost"
                  size="sm"
                  pressed={mine.includes(title)}
                  aria-label={`Put ${title} into my day`}
                  onClick={() => toggle(title)}
                >
                  <Icon name="heart" size="sm" />
                </Button>
              </li>
            ))}
          </ol>
          {found.length === 0 && (
            <EmptyState>
              <h3 slot="heading">Your day is still empty</h3>
              Press the heart beside a talk and it appears here.
            </EmptyState>
          )}
        </section>

        <section id="people" aria-labelledby="fest-people">
          <h2 id="fest-people">Speakers</h2>
          <ul className="fest-people">
            {people.map((one) => (
              <li key={one.name}>
                <Card>
                  <img slot="media" src={one.picture} alt="" width="160" height="160" />
                  <h3 slot="heading">{one.name}</h3>
                  <p>{one.what}</p>
                  <Button
                    slot="footer"
                    size="sm"
                    variant="ghost"
                    aria-label={`More about ${one.name}`}
                    onClick={() => {
                      setPerson(one);
                      dialog.current?.show();
                    }}
                  >
                    More
                  </Button>
                </Card>
              </li>
            ))}
          </ul>
        </section>

        <section ref={place} className="fest-tickets" id="tickets" aria-labelledby="fest-tickets">
          <div className="fest-order" hidden={bought !== undefined}>
            <h2 id="fest-tickets">Tickets</h2>
            <p>Coffee is part of every ticket. Children under twelve come along for free.</p>
            <form ref={form} onSubmit={buy}>
              <RadioGroup
                name="kind"
                value="day"
                onChange={(event) =>
                  setKind((event.currentTarget as HTMLElement & { value: Kind }).value)
                }
              >
                <span slot="label">Which one?</span>
                {Object.entries(tickets).map(([value, { text, price }]) => (
                  <Radio key={value} value={value}>
                    {`${text}, $${price}`}
                  </Radio>
                ))}
              </RadioGroup>
              <Input
                ref={name}
                name="name"
                label="Name on the ticket"
                autocomplete="name"
                required
              />
              <Input name="email" type="email" label="Email" autocomplete="email" required />
              <Button type="submit" size="lg">
                {`Pay $${tickets[kind].price}`}
              </Button>
            </form>
          </div>
          <div ref={done} className="fest-done" tabIndex={-1} hidden={!bought}>
            <Celebrate ref={party}>
              <h2>Here is your ticket</h2>
            </Celebrate>
            <Ticket when={date} {...bought} />
            <Button variant="ghost" size="sm" onClick={again}>
              Get another one
            </Button>
          </div>
        </section>

        <section className="fest-place" id="place" aria-labelledby="fest-place">
          <img
            src="/demo/place-map.svg"
            alt="Map: the boat house is at the end of the road, by the water"
            width="800"
            height="560"
            loading="lazy"
          />
          <div>
            <h2 id="fest-place">Place</h2>
            <Accordion>
              <AccordionItem headingLevel={3} open>
                <span slot="summary">How do I get there?</span>
                Bus 9 to the last stop, then five minutes along the water. There is room for bikes
                and none for cars.
              </AccordionItem>
              <AccordionItem headingLevel={3}>
                <span slot="summary">And if it rains?</span>
                The garden moves into the boat house. It gets full and rather nice.
              </AccordionItem>
              <AccordionItem headingLevel={3}>
                <span slot="summary">Can I bring my dog?</span>
                Yes, if it likes people and does not drink coffee.
              </AccordionItem>
              <AccordionItem headingLevel={3}>
                <span slot="summary">I cannot come after all</span>
                Give the ticket to somebody, or get the money back until a week before.
              </AccordionItem>
            </Accordion>
          </div>
        </section>
      </main>

      <Dialog ref={dialog} className="fest-person" size="sm">
        <h2 slot="heading">{person.name}</h2>
        <Avatar size="lg" name={person.name} src={person.picture} />
        <p>{person.text}</p>
        <h3>On stage</h3>
        <ul>
          {talks
            .filter(({ who }) => who === person.name)
            .map(({ at, title, where }) => (
              <li key={title}>
                {at}, {title} ({where})
              </li>
            ))}
        </ul>
      </Dialog>

      <Footer>
        <div slot="brand">
          <strong className="fest-brand">Slow Morning</strong>
          <p>Made by six friends and a borrowed boat house.</p>
        </div>
        <FooterGroup label="The day">
          <a href="#programme">Programme</a>
          <a href="#people">Speakers</a>
          <a href="#tickets">Tickets</a>
        </FooterGroup>
        <FooterGroup label="Help">
          <a href="#place">Place</a>
          <a href="mailto:hello@example.com">Write to us</a>
        </FooterGroup>
        <span slot="legal">Slow Morning, once a year</span>
      </Footer>
    </div>
  );
}
