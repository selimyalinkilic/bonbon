import { Badge, Button, Icon, QrCode } from '@bonbon-ui/react';

interface Props {
  kind?: string;
  when?: string;
  owner?: string;
  /** The number of the ticket, from your server. */
  code?: string;
}

export function Ticket({
  kind = 'One day',
  when = 'Saturday, 12 June',
  owner = 'Maya Chen',
  code = 'SM-4471-0932',
}: Props) {
  return (
    <section className="ticket" aria-labelledby="ticket-title">
      <div className="ticket-paper">
        <div className="ticket-main">
          <Badge>{kind}</Badge>
          <h2 id="ticket-title">Slow Morning</h2>
          <p>The small festival of coffee, by the lake</p>
          <dl>
            <div>
              <dt>When</dt>
              <dd>{when}</dd>
            </div>
            <div>
              <dt>Doors</dt>
              <dd>9:00</dd>
            </div>
            <div>
              <dt>Where</dt>
              <dd>Old boat house</dd>
            </div>
            <div>
              <dt>For</dt>
              <dd>{owner}</dd>
            </div>
          </dl>
        </div>
        <div className="ticket-code">
          <QrCode
            value={`https://example.com/ticket/${code}`}
            label="Code of the ticket"
            look="round"
          />
          <code>{code}</code>
        </div>
      </div>
      <p className="ticket-note">Show the code at the door, on paper or on your phone.</p>
      <div className="ticket-actions">
        <Button size="sm" href="#calendar">
          <Icon slot="start" name="calendar" size="sm" />
          Add to calendar
        </Button>
        <Button size="sm" variant="ghost" href="#share">
          Give it to somebody
        </Button>
      </div>
    </section>
  );
}
