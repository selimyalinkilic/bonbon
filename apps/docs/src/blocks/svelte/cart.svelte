<script lang="ts">
  import { Button, Card, List, ListItem, NumberField } from '@bonbon-ui/svelte';

  let lines = $state<
    {
      name: string;
      what: string;
      picture: string;
      ask: string;
      price: number;
      count: number | null;
    }[]
  >([
    {
      name: 'Winter roast',
      what: 'Whole beans, 500 g',
      picture: '/demo/coffee.svg',
      ask: 'Bags of Winter roast',
      price: 18,
      count: 2,
    },
    {
      name: 'Lake cup',
      what: 'Stoneware, blue',
      picture: '/demo/lake.svg',
      ask: 'Lake cups',
      price: 24,
      count: 1,
    },
  ]);
  const goods = $derived(lines.reduce((sum, { price, count }) => sum + price * (count ?? 0), 0));
  const shipping = $derived(goods === 0 || goods >= 40 ? 0 : 5);
</script>

<section class="cart">
  <h1>Your basket</h1>
  <div class="cart-columns">
    <List label="Basket">
      {#each lines as line (line.name)}
        <ListItem description={line.what}>
          {#snippet children()}
            <img slot="start" src={line.picture} alt="" width="64" height="64" />
            {line.name}
            <NumberField
              slot="end"
              bind:value={line.count}
              aria-label={line.ask}
              min={0}
              max={9}
              size="sm"
            />
          {/snippet}
        </ListItem>
      {/each}
    </List>
    <Card>
      {#snippet children()}
        <h2 slot="heading">Total</h2>
        <dl>
          <div>
            <dt>Goods</dt>
            <dd>${goods}</dd>
          </div>
          <div>
            <dt>Shipping</dt>
            <dd>{shipping === 0 ? 'Free' : `$${shipping}`}</dd>
          </div>
          <div class="cart-total">
            <dt>To pay</dt>
            <dd aria-live="polite">${goods + shipping}</dd>
          </div>
        </dl>
        <p>Shipping is free from $40.</p>
        <Button slot="footer" href="#checkout">Go to checkout</Button>
      {/snippet}
    </Card>
  </div>
</section>
