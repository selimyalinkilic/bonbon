import {
  Badge,
  Button,
  Footer,
  FooterGroup,
  Navbar,
  Switch,
  Tab,
  TabPanel,
  Tabs,
} from '@bonbon-ui/react';
import { Lightbox } from '@bonbon-ui/react/lightbox';
import type { BbSwitch } from 'bonbon-ui/switch';
import { useRef, useState } from 'react';

import { Reservation, type ReservationHandle } from '../../blocks/react/reservation';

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
const parts = { start: 'To start', main: 'Mains', sweet: 'Sweet', drinks: 'Drinks' };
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

export function Restaurant() {
  const [green, setGreen] = useState(false);
  const [now] = useState(() => new Date());
  const book = useRef<HTMLDivElement>(null);
  const booking = useRef<ReservationHandle>(null);
  const sign = signOf(now);
  const today = hours[now.getDay()];

  // The Thursday menu fills the form in: the next Thursday at seven.
  const thursday = () => {
    const day = new Date();
    day.setDate(day.getDate() + ((11 - day.getDay()) % 7 || 7));
    booking.current?.suggest(day.toLocaleDateString('sv'), '19:00', 'Four plates, no choice');
    book.current?.scrollIntoView();
  };

  return (
    <div className="resto">
      <header className="resto-top">
        <Navbar sticky label="Main">
          <a slot="brand" className="resto-brand" href="#hello">
            Lemon &amp; Salt
          </a>
          <a href="#menu">Menu</a>
          <a href="#pictures">Pictures</a>
          <a href="#find">Find us</a>
          <Button slot="end" size="sm" href="#book">
            Book a table
          </Button>
        </Navbar>
      </header>

      <main>
        <section className="resto-hello" id="hello">
          <div>
            <Badge dot variant={sign.open ? 'success' : 'neutral'}>
              {sign.text}
            </Badge>
            <h1>What the boats bring, cooked over fire.</h1>
            <p>A small kitchen at the harbour. Twelve tables, one oven and a short menu.</p>
            <div className="resto-actions">
              <Button size="lg" href="#book">
                Book a table
              </Button>
              <Button size="lg" variant="ghost" href="#menu">
                See the menu
              </Button>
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
          <div className="resto-head">
            <h2 id="resto-menu">Menu</h2>
            <Switch
              checked={green}
              onChange={(event) => setGreen((event.target as BbSwitch).checked)}
            >
              Only without meat and fish
            </Switch>
          </div>
          <Tabs value="start">
            {Object.entries(parts).map(([part, title]) => (
              <Tab key={part} slot="tab" value={part}>
                {title}
              </Tab>
            ))}
            {Object.entries(plates).map(([part, all]) => (
              <TabPanel key={part} value={part}>
                <ul>
                  {all
                    .filter((plate) => plate.green || !green)
                    .map(({ name, text, price, tag }) => (
                      <li key={name}>
                        <h3>{name}</h3>
                        <strong>${price}</strong>
                        <p>{text}</p>
                        {tag && <Badge size="sm">{tag}</Badge>}
                      </li>
                    ))}
                </ul>
              </TabPanel>
            ))}
          </Tabs>
          <p className="resto-note">Tell us about allergies. We change almost every plate.</p>
        </section>

        <section className="resto-set" aria-labelledby="resto-set">
          <img
            src="/demo/eat-room.svg"
            alt="A round table with wine under two lamps, the moon stands in the window"
            width="640"
            height="800"
            loading="lazy"
          />
          <div>
            <Badge variant="warning">Thursday only</Badge>
            <h2 id="resto-set">Four plates, no choice</h2>
            <p>
              On Thursdays Ada cooks what she likes and everybody eats the same. It starts at seven
              and takes as long as it takes.
            </p>
            <p className="resto-price">
              <strong>$48</strong> for each person, wine is extra
            </p>
            <Button onClick={thursday}>Book a Thursday</Button>
          </div>
        </section>

        <section id="pictures" aria-labelledby="resto-pictures">
          <h2 id="resto-pictures">Pictures</h2>
          <Lightbox className="resto-pictures" label="Pictures" loop thumbnails>
            {pictures.map(({ file, caption, alt }) => (
              <a key={file} href={`/demo/eat-${file}.svg`} data-caption={caption}>
                <img
                  src={`/demo/eat-${file}.svg`}
                  alt={alt}
                  width="800"
                  height="560"
                  loading="lazy"
                />
              </a>
            ))}
          </Lightbox>
        </section>

        <div id="book" ref={book}>
          <Reservation ref={booking} />
        </div>

        <section className="resto-find" id="find" aria-labelledby="resto-find">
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
              <caption>Opening hours</caption>
              <tbody>
                {/* The week begins on Monday. */}
                {[...hours.slice(1), hours[0]!].map((one) => (
                  <tr key={one.day} data-today={one === today ? '' : undefined}>
                    <th scope="row">{one === today ? `${one.day}, today` : one.day}</th>
                    <td>{one.from ? `${clock(one.from)} to ${clock(one.to)}` : 'Closed'}</td>
                  </tr>
                ))}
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

      <Footer>
        <div slot="brand">
          <strong className="resto-brand">Lemon &amp; Salt</strong>
          <p>Open since the crane stopped working.</p>
        </div>
        <FooterGroup label="Eat">
          <a href="#menu">Menu</a>
          <a href="#book">Book a table</a>
        </FooterGroup>
        <FooterGroup label="Visit">
          <a href="#find">Find us</a>
          <a href="#pictures">Pictures</a>
        </FooterGroup>
        <span slot="legal">2026 Lemon &amp; Salt</span>
      </Footer>
    </div>
  );
}
