import '@bonbon-ui/solid';
import '@bonbon-ui/solid/lightbox';
import '@bonbon-ui/lightbox';
import 'bonbon-ui/accordion';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import 'bonbon-ui/card';
import 'bonbon-ui/celebrate';
import 'bonbon-ui/empty-state';
import 'bonbon-ui/footer';
import 'bonbon-ui/icon';
import 'bonbon-ui/input';
import 'bonbon-ui/navbar';
import 'bonbon-ui/segmented';
import 'bonbon-ui/select';
import 'bonbon-ui/slider';
import 'bonbon-ui/stat';
import 'bonbon-ui/sticker';
import 'bonbon-ui/textarea';
import type { BbCelebrate } from 'bonbon-ui/celebrate';
import type { BbEmptyState } from 'bonbon-ui/empty-state';
import type { BbInput } from 'bonbon-ui/input';
import type { BbSegmented } from 'bonbon-ui/segmented';
import { For, createMemo, createSignal, flush } from 'solid-js';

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
  let form!: HTMLFormElement;
  let first!: BbInput;
  let thanks!: BbEmptyState;
  let party!: BbCelebrate;
  const [kind, setKind] = createSignal('all');
  const [sent, setSent] = createSignal('');
  const found = createMemo(() => works.filter((work) => kind() === 'all' || work.kind === kind()));

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    // Send the form to your server here.
    const { name, email } = Object.fromEntries(new FormData(form));
    setSent(`${name}, I will write to ${email}.`);
    // Drawn at once, so that the focus finds its place.
    flush();
    thanks.focus();
    party.celebrate();
  };
  const again = () => {
    form.reset();
    setSent('');
    flush();
    first.focus();
  };

  return (
    <div class="folio">
      <header class="folio-top">
        <bb-navbar sticky label="Main">
          <a slot="brand" class="folio-brand" href="#hello">
            Leo Novak
          </a>
          <a href="#work">Work</a>
          <a href="#way">How I work</a>
          <a href="#about">About</a>
          <bb-button slot="end" size="sm" href="#contact">
            Write to me
          </bb-button>
        </bb-navbar>
      </header>
      <main>
        <section id="hello" class="folio-hello">
          <div>
            <bb-badge variant="success" dot>
              Free from February
            </bb-badge>
            <h1>I draw cats, cities and the sea for books and walls.</h1>
            <p>Illustrator, with ink on my hands and a very patient printer.</p>
            <div class="folio-actions">
              <bb-button size="lg" href="#work">
                See the work
              </bb-button>
              <bb-button size="lg" variant="ghost" href="#contact">
                Start a project
              </bb-button>
            </div>
          </div>
          <div class="folio-pile" aria-hidden="true">
            <img src="/demo/work-sun.svg" alt="" width="640" height="800" />
            <img src="/demo/work-bird.svg" alt="" width="640" height="800" />
            <img src="/demo/work-cat.svg" alt="" width="640" height="640" />
            <bb-sticker shape="burst" size="lg">
              Hi!
            </bb-sticker>
          </div>
        </section>
        <section id="work" aria-labelledby="folio-work">
          <div class="folio-head">
            <h2 id="folio-work">Work</h2>
            <bb-segmented
              prop:value={kind()}
              onChange={(event) => setKind((event.target as BbSegmented).value)}
              aria-label="Kind of work"
            >
              <bb-segment value="all">All</bb-segment>
              <bb-segment value="posters">Posters</bb-segment>
              <bb-segment value="books">Books</bb-segment>
              <bb-segment value="walls">Walls</bb-segment>
            </bb-segmented>
          </div>
          <p class="folio-found" role="status">
            {found().length} pictures. Press one to see it large.
          </p>
          <bb-lightbox class="folio-work" label="Work" loop zoom thumbnails>
            <For each={found()}>
              {(work) => (
                <a href={`/demo/work-${work.id}.svg`} data-caption={`${work.title}, ${work.year}`}>
                  <img
                    src={`/demo/work-${work.id}.svg`}
                    alt={work.alt}
                    width={work.size[0]}
                    height={work.size[1]}
                  />
                  <span>
                    {work.title}
                    <small>{work.year}</small>
                  </span>
                </a>
              )}
            </For>
          </bb-lightbox>
        </section>
        <section id="way" aria-labelledby="folio-way">
          <h2 id="folio-way">How I work</h2>
          <ol class="folio-way">
            <li>
              <bb-card data-accent="butter">
                <bb-badge slot="eyebrow">Step 1</bb-badge>
                <h3 slot="heading">We talk</h3>
                <p>Half an hour, one question: what should people feel?</p>
              </bb-card>
            </li>
            <li>
              <bb-card data-accent="sky">
                <bb-badge slot="eyebrow">Step 2</bb-badge>
                <h3 slot="heading">I sketch</h3>
                <p>Three ideas in pencil after a week. You pick one, or none.</p>
              </bb-card>
            </li>
            <li>
              <bb-card data-accent="mint">
                <bb-badge slot="eyebrow">Step 3</bb-badge>
                <h3 slot="heading">It gets color</h3>
                <p>Two rounds of changes are part of the price.</p>
              </bb-card>
            </li>
          </ol>
        </section>
        <section id="about" class="folio-about" aria-labelledby="folio-about">
          <div>
            <h2 id="folio-about">About</h2>
            <p>
              I learned to print before I learned to draw, and you can still see it: few colors,
              clear shapes, no line too many. I work in a shared studio above a bakery.
            </p>
            <div class="folio-stats">
              <bb-stat label="Books" value="14" />
              <bb-stat label="Walls" value="6" />
              <bb-stat label="Years" value="9" />
            </div>
          </div>
          <bb-accordion>
            <bb-accordion-item heading-level={3} open>
              <span slot="summary">Clients</span>Lake Press, City Library, Bean &amp; Cup, Harbour
              Theatre
            </bb-accordion-item>
            <bb-accordion-item heading-level={3}>
              <span slot="summary">Awards</span>Picture book of the year 2025, Poster prize 2023
            </bb-accordion-item>
            <bb-accordion-item heading-level={3}>
              <span slot="summary">Tools</span>Pencil, ink, screen print and at the end a computer
            </bb-accordion-item>
          </bb-accordion>
        </section>
        <section id="contact" class="folio-contact" aria-labelledby="folio-contact">
          <h2 id="folio-contact">Tell me about it</h2>
          <p>I answer within two days, also when the answer is no.</p>
          <form ref={(el) => (form = el)} hidden={sent() !== ''} onSubmit={submit}>
            <bb-input
              ref={(el) => (first = el as BbInput)}
              name="name"
              label="Name"
              autocomplete="name"
              required
            />
            <bb-input name="email" type="email" label="Email" autocomplete="email" required />
            <bb-select name="kind" label="What is it for?" value="poster">
              <bb-option value="poster">A poster</bb-option>
              <bb-option value="book">A book</bb-option>
              <bb-option value="wall">A wall</bb-option>
              <bb-option value="other">Something else</bb-option>
            </bb-select>
            <bb-slider
              name="budget"
              label="Budget in dollars"
              min={500}
              max={10000}
              step={500}
              value={2500}
              show-value
            />
            <bb-textarea name="text" label="Your idea" rows={4} required />
            <bb-button type="submit">
              <bb-icon slot="start" name="send" size="sm" />
              Send it
            </bb-button>
          </form>
          <bb-empty-state
            ref={(el) => (thanks = el as BbEmptyState)}
            class="folio-sent"
            tabindex={-1}
            hidden={sent() === ''}
          >
            <bb-celebrate ref={(el) => (party = el as BbCelebrate)} slot="picture">
              <bb-sticker shape="burst" size="lg">
                Yes!
              </bb-sticker>
            </bb-celebrate>
            <h3 slot="heading">Thank you</h3>
            <span>{sent()}</span>
            <bb-button slot="actions" variant="ghost" onClick={again}>
              Write another one
            </bb-button>
          </bb-empty-state>
        </section>
      </main>
      <bb-footer>
        <div slot="brand">
          <strong class="folio-brand">Leo Novak</strong>
          <p>Drawn above a bakery.</p>
        </div>
        <bb-footer-group label="Site">
          <a href="#work">Work</a>
          <a href="#about">About</a>
        </bb-footer-group>
        <bb-footer-group label="Elsewhere">
          <a href="#shop">Print shop</a>
          <a href="mailto:leo@example.com">leo@example.com</a>
        </bb-footer-group>
        <span slot="legal">2026 Leo Novak</span>
      </bb-footer>
    </div>
  );
}
