<script lang="ts">
  import {
    Avatar,
    Badge,
    Button,
    Card,
    EmptyState,
    Icon,
    List,
    ListItem,
    Segment,
    Segmented,
  } from '@bonbon-ui/svelte';

  let items = $state([
    {
      id: 1,
      text: 'Maya wrote a review of Winter roast',
      when: '10 minutes ago',
      fresh: true,
      who: 'Maya Chen',
      picture: '/demo/person-1.svg',
    },
    {
      id: 2,
      text: 'Three orders are waiting to be packed',
      when: 'An hour ago',
      fresh: true,
      icon: 'inbox',
    },
    {
      id: 3,
      text: 'Leo changed the price of Lake cup',
      when: 'Yesterday',
      fresh: false,
      who: 'Leo Novak',
      picture: '/demo/person-3.svg',
    },
    {
      id: 4,
      text: 'Somebody signed in from a new place',
      when: 'Monday',
      fresh: false,
      icon: 'lock',
    },
  ]);
  let filter = $state('all');
  const fresh = $derived(items.filter((item) => item.fresh).length);
  const shown = $derived(filter === 'new' ? items.filter((item) => item.fresh) : items);

  const readAll = () => {
    for (const item of items) item.fresh = false;
  };
</script>

<section class="news" aria-labelledby="news-title">
  <Card>
    {#snippet children()}
      <div slot="heading" class="news-head">
        <h2 id="news-title">Notifications</h2>
        {#if fresh > 0}
          <Badge size="sm">{fresh} new</Badge>
        {/if}
      </div>
      <Segmented bind:value={filter} size="sm" aria-label="Show">
        <Segment value="all">All</Segment>
        <Segment value="new">New</Segment>
      </Segmented>
      {#if shown.length > 0}
        <List plain label="Notifications">
          {#each shown as item (item.id)}
            <bb-list-item interactive description={item.when} onclick={() => (item.fresh = false)}>
              {#if item.icon}
                <span slot="start" class="news-icon"><Icon name={item.icon} /></span>
              {:else}
                <Avatar slot="start" name={item.who} src={item.picture} />
              {/if}{item.text}
              {#if item.fresh}
                <span slot="end" class="news-dot" role="img" aria-label="New"></span>
              {/if}
            </bb-list-item>
          {/each}
        </List>
      {:else}
        <EmptyState size="sm">
          {#snippet children()}
            <h3 slot="heading">All read</h3>
            New ones appear here.
          {/snippet}
        </EmptyState>
      {/if}
      <Button slot="footer" size="sm" variant="ghost" disabled={fresh === 0} onclick={readAll}>
        Mark all as read
      </Button>
    {/snippet}
  </Card>
</section>
