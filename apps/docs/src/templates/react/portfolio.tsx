import {
  Accordion,
  AccordionItem,
  Badge,
  Button,
  Card,
  Celebrate,
  EmptyState,
  Footer,
  FooterGroup,
  Icon,
  Input,
  Navbar,
  Option,
  Segment,
  Segmented,
  Select,
  Slider,
  Stat,
  Sticker,
  Textarea,
} from '@bonbon-ui/react';
import { Lightbox } from '@bonbon-ui/react/lightbox';
import type { BbCelebrate } from 'bonbon-ui/celebrate';
import type { BbEmptyState } from 'bonbon-ui/empty-state';
import type { BbInput } from 'bonbon-ui/input';
import type { BbSegmented } from 'bonbon-ui/segmented';
import { useRef, useState, type FormEvent } from 'react';
import { flushSync } from 'react-dom';

// The pictures in their order; width and height keep their place while they load.
const works = [
  {
    id: 'sun',
    kind: 'posters',
    title: 'Swim before work',
    year: 2026,
    size: [640, 800],
    alt: 'A red sun over three rows of waves',
  },
  {
    id: 'cat',
    kind: 'books',
    title: 'The cat who stayed up',
    year: 2025,
    size: [640, 640],
    alt: 'A black cat with yellow eyes in front of the moon',
  },
  {
    id: 'city',
    kind: 'walls',
    title: 'Lights on, floor five',
    year: 2025,
    size: [800, 560],
    alt: 'Six colorful houses at night, many windows are lit',
  },
  {
    id: 'plant',
    kind: 'posters',
    title: 'Please water',
    year: 2024,
    size: [640, 800],
    alt: 'A plant with six leaves in a pink pot',
  },
  {
    id: 'fish',
    kind: 'walls',
    title: 'Harbour fish',
    year: 2024,
    size: [800, 560],
    alt: 'A large red fish above dark waves',
  },
  {
    id: 'moon',
    kind: 'books',
    title: 'Gone fishing, up there',
    year: 2023,
    size: [640, 640],
    alt: 'A person with a fishing rod in front of a full moon',
  },
  {
    id: 'bird',
    kind: 'books',
    title: 'A bird moves in',
    year: 2023,
    size: [640, 800],
    alt: 'A round blue bird on a branch',
  },
  {
    id: 'fruit',
    kind: 'posters',
    title: 'Market on Saturday',
    year: 2022,
    size: [800, 560],
    alt: 'An apple, a lemon and grapes on a table',
  },
];

export function Portfolio() {
  const [kind, setKind] = useState('all');
  const [sent, setSent] = useState('');
  const form = useRef<HTMLFormElement>(null);
  const name = useRef<BbInput>(null);
  const thanks = useRef<BbEmptyState>(null);
  const party = useRef<BbCelebrate>(null);
  const found = works.filter((work) => kind === 'all' || work.kind === kind);

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Send the form to your server here.
    const { name, email } = Object.fromEntries(new FormData(event.currentTarget)) as Record<
      string,
      string
    >;
    // Drawn at once, so that the focus finds its place.
    flushSync(() => setSent(`${name}, I will write to ${email}.`));
    thanks.current?.focus();
    party.current?.celebrate();
  };
  const again = () => {
    form.current?.reset();
    flushSync(() => setSent(''));
    name.current?.focus();
  };

  return (
    <div className="folio">
      <header className="folio-top">
        <Navbar sticky label="Main">
          <a slot="brand" className="folio-brand" href="#hello">
            Leo Novak
          </a>
          <a href="#work">Work</a>
          <a href="#way">How I work</a>
          <a href="#about">About</a>
          <Button slot="end" size="sm" href="#contact">
            Write to me
          </Button>
        </Navbar>
      </header>

      <main>
        <section className="folio-hello" id="hello">
          <div>
            <Badge variant="success" dot>
              Free from February
            </Badge>
            <h1>I draw cats, cities and the sea for books and walls.</h1>
            <p>Illustrator, with ink on my hands and a very patient printer.</p>
            <div className="folio-actions">
              <Button size="lg" href="#work">
                See the work
              </Button>
              <Button size="lg" variant="ghost" href="#contact">
                Start a project
              </Button>
            </div>
          </div>
          <div className="folio-pile" aria-hidden="true">
            <img src="/demo/work-sun.svg" alt="" width="640" height="800" />
            <img src="/demo/work-bird.svg" alt="" width="640" height="800" />
            <img src="/demo/work-cat.svg" alt="" width="640" height="640" />
            <Sticker shape="burst" size="lg">
              Hi!
            </Sticker>
          </div>
        </section>

        <section id="work" aria-labelledby="folio-work">
          <div className="folio-head">
            <h2 id="folio-work">Work</h2>
            <Segmented
              value={kind}
              aria-label="Kind of work"
              onChange={(event) => setKind((event.target as BbSegmented).value)}
            >
              <Segment value="all">All</Segment>
              <Segment value="posters">Posters</Segment>
              <Segment value="books">Books</Segment>
              <Segment value="walls">Walls</Segment>
            </Segmented>
          </div>
          <p className="folio-found" role="status">
            {found.length} pictures. Press one to see it large.
          </p>
          <Lightbox className="folio-work" label="Work" loop zoom thumbnails>
            {found.map(({ id, title, year, size, alt }) => (
              <a key={id} href={`/demo/work-${id}.svg`} data-caption={`${title}, ${year}`}>
                <img src={`/demo/work-${id}.svg`} alt={alt} width={size[0]} height={size[1]} />
                <span>
                  {title}
                  <small>{year}</small>
                </span>
              </a>
            ))}
          </Lightbox>
        </section>

        <section id="way" aria-labelledby="folio-way">
          <h2 id="folio-way">How I work</h2>
          <ol className="folio-way">
            <li>
              <Card data-accent="butter">
                <Badge slot="eyebrow">Step 1</Badge>
                <h3 slot="heading">We talk</h3>
                <p>Half an hour, one question: what should people feel?</p>
              </Card>
            </li>
            <li>
              <Card data-accent="sky">
                <Badge slot="eyebrow">Step 2</Badge>
                <h3 slot="heading">I sketch</h3>
                <p>Three ideas in pencil after a week. You pick one, or none.</p>
              </Card>
            </li>
            <li>
              <Card data-accent="mint">
                <Badge slot="eyebrow">Step 3</Badge>
                <h3 slot="heading">It gets color</h3>
                <p>Two rounds of changes are part of the price.</p>
              </Card>
            </li>
          </ol>
        </section>

        <section className="folio-about" id="about" aria-labelledby="folio-about">
          <div>
            <h2 id="folio-about">About</h2>
            <p>
              I learned to print before I learned to draw, and you can still see it: few colors,
              clear shapes, no line too many. I work in a shared studio above a bakery.
            </p>
            <div className="folio-stats">
              <Stat label="Books" value="14" />
              <Stat label="Walls" value="6" />
              <Stat label="Years" value="9" />
            </div>
          </div>
          <Accordion>
            <AccordionItem headingLevel={3} open>
              <span slot="summary">Clients</span>
              Lake Press, City Library, Bean &amp; Cup, Harbour Theatre
            </AccordionItem>
            <AccordionItem headingLevel={3}>
              <span slot="summary">Awards</span>
              Picture book of the year 2025, Poster prize 2023
            </AccordionItem>
            <AccordionItem headingLevel={3}>
              <span slot="summary">Tools</span>
              Pencil, ink, screen print and at the end a computer
            </AccordionItem>
          </Accordion>
        </section>

        <section className="folio-contact" id="contact" aria-labelledby="folio-contact">
          <h2 id="folio-contact">Tell me about it</h2>
          <p>I answer within two days, also when the answer is no.</p>
          <form ref={form} hidden={sent !== ''} onSubmit={submit}>
            <Input ref={name} name="name" label="Name" autocomplete="name" required />
            <Input name="email" type="email" label="Email" autocomplete="email" required />
            <Select name="kind" label="What is it for?" value="poster">
              <Option value="poster">A poster</Option>
              <Option value="book">A book</Option>
              <Option value="wall">A wall</Option>
              <Option value="other">Something else</Option>
            </Select>
            <Slider
              name="budget"
              label="Budget in dollars"
              min={500}
              max={10000}
              step={500}
              value={2500}
              showValue
            />
            <Textarea name="text" label="Your idea" rows={4} required />
            <Button type="submit">
              <Icon slot="start" name="send" size="sm" />
              Send it
            </Button>
          </form>
          <EmptyState ref={thanks} className="folio-sent" tabIndex={-1} hidden={sent === ''}>
            <Celebrate ref={party} slot="picture">
              <Sticker shape="burst" size="lg">
                Yes!
              </Sticker>
            </Celebrate>
            <h3 slot="heading">Thank you</h3>
            <span>{sent}</span>
            <Button slot="actions" variant="ghost" onClick={again}>
              Write another one
            </Button>
          </EmptyState>
        </section>
      </main>

      <Footer>
        <div slot="brand">
          <strong className="folio-brand">Leo Novak</strong>
          <p>Drawn above a bakery.</p>
        </div>
        <FooterGroup label="Site">
          <a href="#work">Work</a>
          <a href="#about">About</a>
        </FooterGroup>
        <FooterGroup label="Elsewhere">
          <a href="#shop">Print shop</a>
          <a href="mailto:leo@example.com">leo@example.com</a>
        </FooterGroup>
        <span slot="legal">2026 Leo Novak</span>
      </Footer>
    </div>
  );
}
