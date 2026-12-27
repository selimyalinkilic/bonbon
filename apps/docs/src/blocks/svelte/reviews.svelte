<script lang="ts">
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
  } from '@bonbon-ui/svelte';
  import type { BbDialog } from 'bonbon-ui/dialog';

  interface Review {
    name: string;
    picture?: string;
    when: string;
    stars: number;
    text: string;
  }
  // Load the reviews from your server, the newest first.
  let reviews = $state<Review[]>([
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
  ]);
  const shares = { '5 stars': 62, '4 stars': 24, '3 stars': 8, '2 stars': 4, '1 star': 2 };
  let order = $state('new');
  let dialog = $state<BbDialog | null>(null);
  const sorted = $derived.by(() => {
    const all = [...reviews];
    if (order === 'best') all.sort((a, b) => b.stars - a.stars);
    if (order === 'worst') all.sort((a, b) => a.stars - b.stars);
    return all;
  });

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    // Send the form to your server here. Most shops read a review before others can.
    const form = event.target as HTMLFormElement;
    const data = new FormData(form);
    reviews.unshift({
      name: String(data.get('name')),
      stars: Number(data.get('stars')),
      text: String(data.get('text')),
      when: 'Just now',
    });
    order = 'new';
    form.reset();
    dialog?.close();
  };
</script>

<section class="reviews" aria-labelledby="reviews-title">
  <div class="reviews-sum">
    <h2 id="reviews-title">Reviews</h2>
    <p class="reviews-average">
      <strong>4.4</strong>
      of 5, from
      <span>212</span>
      people
    </p>
    <Rating value={4.4} readonly />
    <div class="reviews-shares">
      {#each Object.entries(shares) as [label, value] (label)}
        <Progress {label} {value} showValue />
      {/each}
    </div>
    <Button onclick={() => dialog?.show()}>Write a review</Button>
  </div>
  <div class="reviews-list">
    <Segmented bind:value={order} size="sm" aria-label="Order">
      <Segment value="new">Newest</Segment>
      <Segment value="best">Best</Segment>
      <Segment value="worst">Worst</Segment>
    </Segmented>
    <ul>
      {#each sorted as one (one.name + one.text)}
        <li>
          <div class="reviews-who">
            <Avatar name={one.name} src={one.picture} />
            <strong>{one.name}</strong>
            <small>{one.when}</small>
            <Rating value={one.stars} readonly size="sm" />
          </div>
          <p>{one.text}</p>
        </li>
      {/each}
    </ul>
  </div>
  <Dialog bind:el={dialog} size="sm">
    {#snippet children()}
      <h3 slot="heading">Your review</h3>
      <form onsubmit={submit}>
        <Rating name="stars" label="How was it?" size="lg" required />
        <Input name="name" label="Name" autocomplete="name" required />
        <Textarea name="text" label="What should others know?" rows={3} required />
        <Button type="submit">Send it</Button>
      </form>
    {/snippet}
  </Dialog>
</section>
