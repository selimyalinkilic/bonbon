<script lang="ts">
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
  } from '@bonbon-ui/svelte';
  import type { BbCelebrate } from 'bonbon-ui/celebrate';
  import type { BbDialog } from 'bonbon-ui/dialog';
  import type { BbInput } from 'bonbon-ui/input';
  import type { BbSegment } from 'bonbon-ui/segmented';
  import { tick } from 'svelte';

  import Ticket from '../../blocks/svelte/ticket.svelte';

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

  let filter = $state('all');
  // The titles of the talks in my day.
  let mine = $state<string[]>([]);
  let person = $state(people[0]!);
  let kind = $state<Kind>('day');
  let bought = $state<{ kind: string; owner: string; code: string }>();
  let myDay = $state<BbSegment | null>(null);
  let dialog = $state<BbDialog | null>(null);
  let place = $state<HTMLElement>();
  let form = $state<HTMLFormElement>();
  let first = $state<BbInput | null>(null);
  let done = $state<HTMLElement>();
  let party = $state<BbCelebrate | null>(null);

  const found = $derived(
    talks.filter(
      ({ where, title }) =>
        filter === 'all' || filter === where || (filter === 'mine' && mine.includes(title)),
    ),
  );
  const toggle = async (title: string) => {
    if (mine.includes(title)) mine = mine.filter((one) => one !== title);
    else mine.push(title);
    if (filter !== 'mine') return;
    await tick();
    // The row is gone: the focus goes to the choice above.
    myDay?.focus();
  };
  const meet = (name: string) => {
    person = people.find((one) => one.name === name)!;
    dialog?.show();
  };

  const buy = async (event: SubmitEvent) => {
    event.preventDefault();
    // Let your payment provider do its work here; the number of the ticket comes from your server.
    const owner = String(new FormData(event.target as HTMLFormElement).get('name'));
    bought = { kind: tickets[kind].name, owner, code: `SM-${part()}-${part()}` };
    await tick();
    done?.focus({ preventScroll: true });
    place?.scrollIntoView();
    party?.celebrate();
  };
  const again = async () => {
    form?.reset();
    kind = 'day';
    bought = undefined;
    await tick();
    first?.focus();
  };
</script>

<div class="fest">
  <header class="fest-top">
    <Navbar sticky label="Main">
      {#snippet children()}
        <a slot="brand" class="fest-brand" href="#hello">Slow Morning</a>
        <a href="#programme">Programme</a>
        <a href="#people">Speakers</a>
        <a href="#place">Place</a>
        <Button slot="end" size="sm" href="#tickets">Tickets</Button>
      {/snippet}
    </Navbar>
  </header>

  <main>
    <section id="hello" class="fest-hello">
      <Badge>{date}, from nine to five</Badge>
      <h1>A whole day for one cup of coffee.</h1>
      <p>Talks, tasting and a swim in the lake. For three hundred people who are in no hurry.</p>
      <Countdown size="lg" label="Time until the doors open" until={doors.toISOString()}>
        <p class="fest-now">The doors are open!</p>
      </Countdown>
      <div class="fest-actions">
        <Button size="lg" href="#tickets">Get a ticket</Button>
        <Button size="lg" variant="ghost" href="#programme">See the programme</Button>
      </div>
      <Sticker shape="burst" size="lg" aria-hidden="true">300 cups</Sticker>
    </section>

    <section id="programme" aria-labelledby="fest-programme">
      <div class="fest-head">
        <h2 id="fest-programme">Programme</h2>
        <Segmented bind:value={filter} aria-label="Show">
          <Segment value="all">All</Segment>
          <Segment value="Boat house">Boat house</Segment>
          <Segment value="Garden">Garden</Segment>
          <Segment bind:el={myDay} value="mine">My day</Segment>
        </Segmented>
      </div>
      <p class="fest-found" role="status">{found.length} of {talks.length} entries</p>
      <ol class="fest-programme">
        {#each found as { at, title, who, where } (title)}
          <li data-mine={mine.includes(title) ? '' : undefined}>
            <time datetime={at}>{at}</time>
            <div>
              <h3>{title}</h3>
              <p>{who ?? 'Everybody'}</p>
            </div>
            <Badge size="sm" variant={where === 'Garden' ? 'success' : 'info'}>{where}</Badge>
            <Button
              variant="ghost"
              size="sm"
              pressed={mine.includes(title)}
              aria-label={`Put ${title} into my day`}
              onclick={() => toggle(title)}
            >
              <Icon name="heart" size="sm" />
            </Button>
          </li>
        {/each}
      </ol>
      {#if found.length === 0}
        <EmptyState>
          {#snippet children()}
            <h3 slot="heading">Your day is still empty</h3>
            Press the heart beside a talk and it appears here.
          {/snippet}
        </EmptyState>
      {/if}
    </section>

    <section id="people" aria-labelledby="fest-people">
      <h2 id="fest-people">Speakers</h2>
      <ul class="fest-people">
        {#each people as { name, picture, what } (name)}
          <li>
            <Card>
              {#snippet children()}
                <img slot="media" src={picture} alt="" width="160" height="160" />
                <h3 slot="heading">{name}</h3>
                <p>{what}</p>
                <Button
                  slot="footer"
                  size="sm"
                  variant="ghost"
                  aria-label={`More about ${name}`}
                  onclick={() => meet(name)}
                >
                  More
                </Button>
              {/snippet}
            </Card>
          </li>
        {/each}
      </ul>
    </section>

    <section id="tickets" bind:this={place} class="fest-tickets" aria-labelledby="fest-tickets">
      <div class="fest-order" hidden={bought !== undefined}>
        <h2 id="fest-tickets">Tickets</h2>
        <p>Coffee is part of every ticket. Children under twelve come along for free.</p>
        <form bind:this={form} onsubmit={buy}>
          <RadioGroup bind:value={kind} name="kind">
            {#snippet children()}
              <span slot="label">Which one?</span>
              {#each Object.entries(tickets) as [value, { text, price }] (value)}
                <Radio {value}>{text}, ${price}</Radio>
              {/each}
            {/snippet}
          </RadioGroup>
          <Input
            bind:el={first}
            name="name"
            label="Name on the ticket"
            autocomplete="name"
            required
          />
          <Input name="email" type="email" label="Email" autocomplete="email" required />
          <Button type="submit" size="lg">Pay ${tickets[kind].price}</Button>
        </form>
      </div>
      <div bind:this={done} class="fest-done" tabindex="-1" hidden={!bought}>
        <Celebrate bind:el={party}><h2>Here is your ticket</h2></Celebrate>
        <Ticket when={date} {...bought} />
        <Button variant="ghost" size="sm" onclick={again}>Get another one</Button>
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
        <Accordion>
          <AccordionItem headingLevel={3} open>
            {#snippet children()}
              <span slot="summary">How do I get there?</span>Bus 9 to the last stop, then five
              minutes along the water. There is room for bikes and none for cars.
            {/snippet}
          </AccordionItem>
          <AccordionItem headingLevel={3}>
            {#snippet children()}
              <span slot="summary">And if it rains?</span>The garden moves into the boat house. It
              gets full and rather nice.
            {/snippet}
          </AccordionItem>
          <AccordionItem headingLevel={3}>
            {#snippet children()}
              <span slot="summary">Can I bring my dog?</span>Yes, if it likes people and does not
              drink coffee.
            {/snippet}
          </AccordionItem>
          <AccordionItem headingLevel={3}>
            {#snippet children()}
              <span slot="summary">I cannot come after all</span>Give the ticket to somebody, or get
              the money back until a week before.
            {/snippet}
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  </main>

  <Dialog bind:el={dialog} class="fest-person" size="sm">
    {#snippet children()}
      <h2 slot="heading">{person.name}</h2>
      <Avatar size="lg" name={person.name} src={person.picture} />
      <p>{person.text}</p>
      <h3>On stage</h3>
      <ul>
        {#each talks.filter(({ who }) => who === person.name) as { at, title, where } (title)}
          <li>{at}, {title} ({where})</li>
        {/each}
      </ul>
    {/snippet}
  </Dialog>

  <Footer>
    {#snippet children()}
      <div slot="brand">
        <strong class="fest-brand">Slow Morning</strong>
        <p>Made by six friends and a borrowed boat house.</p>
      </div>
      <FooterGroup label="The day">
        <a href="#programme">Programme</a><a href="#people">Speakers</a><a href="#tickets">
          Tickets
        </a>
      </FooterGroup>
      <FooterGroup label="Help">
        <a href="#place">Place</a><a href="mailto:hello@example.com">Write to us</a>
      </FooterGroup>
      <span slot="legal">Slow Morning, once a year</span>
    {/snippet}
  </Footer>
</div>
