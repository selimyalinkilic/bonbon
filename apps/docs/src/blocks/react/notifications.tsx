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
} from '@bonbon-ui/react';
import type { BbSegmented } from 'bonbon-ui/segmented';
import { useState } from 'react';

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
  const [items, setItems] = useState(start);
  const [filter, setFilter] = useState('all');
  const fresh = items.filter((item) => item.fresh).length;
  const shown = filter === 'new' ? items.filter((item) => item.fresh) : items;

  /** Marks one as read, or all of them. */
  const read = (id?: number) =>
    setItems((all) =>
      all.map((item) => (id === undefined || item.id === id ? { ...item, fresh: false } : item)),
    );

  return (
    <section className="news" aria-labelledby="news-title">
      <Card>
        <div slot="heading" className="news-head">
          <h2 id="news-title">Notifications</h2>
          {fresh > 0 && <Badge size="sm">{fresh} new</Badge>}
        </div>
        <Segmented
          value={filter}
          size="sm"
          aria-label="Show"
          onChange={(event) => setFilter((event.target as BbSegmented).value)}
        >
          <Segment value="all">All</Segment>
          <Segment value="new">New</Segment>
        </Segmented>
        {shown.length > 0 ? (
          <List plain label="Notifications">
            {shown.map((item) => (
              <ListItem
                key={item.id}
                interactive
                description={item.when}
                onClick={() => read(item.id)}
              >
                {item.icon ? (
                  <span slot="start" className="news-icon">
                    <Icon name={item.icon} />
                  </span>
                ) : (
                  <Avatar slot="start" name={item.who} src={item.picture} />
                )}
                {item.text}
                {item.fresh && <span slot="end" className="news-dot" role="img" aria-label="New" />}
              </ListItem>
            ))}
          </List>
        ) : (
          <EmptyState size="sm">
            <h3 slot="heading">All read</h3>
            New ones appear here.
          </EmptyState>
        )}
        <Button
          slot="footer"
          size="sm"
          variant="ghost"
          disabled={fresh === 0}
          onClick={() => read()}
        >
          Mark all as read
        </Button>
      </Card>
    </section>
  );
}
