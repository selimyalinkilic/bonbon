import '@bonbon-ui/solid';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import 'bonbon-ui/icon';
import 'bonbon-ui/qr-code';

interface Props {
  kind?: string;
  when?: string;
  owner?: string;
  /** The number of the ticket, from your server. */
  code?: string;
}

export function Ticket(props: Props) {
  const code = () => props.code ?? 'SM-4471-0932';

  return (
    <section class="ticket" aria-labelledby="ticket-title">
      <div class="ticket-paper">
        <div class="ticket-main">
          <bb-badge>{props.kind ?? 'One day'}</bb-badge>
          <h2 id="ticket-title">Slow Morning</h2>
          <p>The small festival of coffee, by the lake</p>
          <dl>
            <div>
              <dt>When</dt>
              <dd>{props.when ?? 'Saturday, 12 June'}</dd>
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
              <dd>{props.owner ?? 'Maya Chen'}</dd>
            </div>
          </dl>
        </div>
        <div class="ticket-code">
          <bb-qr-code
            value={`https://example.com/ticket/${code()}`}
            label="Code of the ticket"
            look="round"
          />
          <code>{code()}</code>
        </div>
      </div>
      <p class="ticket-note">Show the code at the door, on paper or on your phone.</p>
      <div class="ticket-actions">
        <bb-button size="sm" href="#calendar">
          <bb-icon slot="start" name="calendar" size="sm" />
          Add to calendar
        </bb-button>
        <bb-button size="sm" variant="ghost" href="#share">
          Give it to somebody
        </bb-button>
      </div>
    </section>
  );
}
