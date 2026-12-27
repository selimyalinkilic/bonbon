import '@bonbon-ui/solid';
import 'bonbon-ui/avatar';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import 'bonbon-ui/card';
import 'bonbon-ui/empty-state';
import 'bonbon-ui/icon';
import 'bonbon-ui/list';
import 'bonbon-ui/segmented';
import type { BbSegmented } from 'bonbon-ui/segmented';
import { For, Show, createMemo, createSignal } from 'solid-js';

const start = [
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
];

export function Notifications() {
  const [items, setItems] = createSignal(start);
  const [filter, setFilter] = createSignal('all');
  const fresh = () => items().filter((item) => item.fresh).length;
  const shown = createMemo(() =>
    filter() === 'new' ? items().filter((item) => item.fresh) : items(),
  );

  const read = (id: number) =>
    setItems((all) => all.map((item) => (item.id === id ? { ...item, fresh: false } : item)));
  const readAll = () => setItems((all) => all.map((item) => ({ ...item, fresh: false })));

  return (
    <section class="news" aria-labelledby="news-title">
      <bb-card>
        <div slot="heading" class="news-head">
          <h2 id="news-title">Notifications</h2>
          <Show when={fresh() > 0}>
            <bb-badge size="sm">{fresh()} new</bb-badge>
          </Show>
        </div>
        <bb-segmented
          prop:value={filter()}
          onInput={(event) => setFilter((event.target as BbSegmented).value)}
          size="sm"
          aria-label="Show"
        >
          <bb-segment value="all">All</bb-segment>
          <bb-segment value="new">New</bb-segment>
        </bb-segmented>
        <Show
          when={shown().length > 0}
          fallback={
            <bb-empty-state size="sm">
              <h3 slot="heading">All read</h3>New ones appear here.
            </bb-empty-state>
          }
        >
          <bb-list plain label="Notifications">
            <For each={shown()} keyed={(item) => item.id}>
              {(item) => (
                <bb-list-item interactive description={item().when} onClick={() => read(item().id)}>
                  <Show
                    when={item().icon}
                    fallback={<bb-avatar slot="start" name={item().who} src={item().picture} />}
                  >
                    <span slot="start" class="news-icon">
                      <bb-icon name={item().icon} />
                    </span>
                  </Show>
                  {item().text}
                  <Show when={item().fresh}>
                    <span slot="end" class="news-dot" role="img" aria-label="New" />
                  </Show>
                </bb-list-item>
              )}
            </For>
          </bb-list>
        </Show>
        <bb-button
          slot="footer"
          size="sm"
          variant="ghost"
          disabled={fresh() === 0}
          onClick={readAll}
        >
          Mark all as read
        </bb-button>
      </bb-card>
    </section>
  );
}
