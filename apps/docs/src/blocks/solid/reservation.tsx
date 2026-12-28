import '@bonbon-ui/solid';
import 'bonbon-ui/button';
import 'bonbon-ui/card';
import 'bonbon-ui/celebrate';
import 'bonbon-ui/date-picker';
import 'bonbon-ui/empty-state';
import 'bonbon-ui/input';
import 'bonbon-ui/number-field';
import 'bonbon-ui/phone-input';
import 'bonbon-ui/sticker';
import 'bonbon-ui/textarea';
import 'bonbon-ui/time-picker';
import type { BbCelebrate } from 'bonbon-ui/celebrate';
import type { BbDatePicker } from 'bonbon-ui/date-picker';
import type { BbEmptyState } from 'bonbon-ui/empty-state';
import type { BbInput } from 'bonbon-ui/input';
import type { BbTextarea } from 'bonbon-ui/textarea';
import type { BbTimePicker } from 'bonbon-ui/time-picker';
import { createSignal, flush, onSettled } from 'solid-js';

// Today as 2027-06-01; `sv` writes a day like this.
const today = new Date().toLocaleDateString('sv');
// Closed on Mondays. Leave out the days without a free table here too.
const isClosed = (date: string) => new Date(`${date}T12:00`).getDay() === 1;

/** What the page around it can do. */
export interface Booking {
  /** Fills the form in and goes to the name. */
  suggest: (day: string, time: string, text: string) => void;
}

export function Reservation(props: { ref?: (booking: Booking) => void }) {
  let first!: BbDatePicker;
  let hour!: BbTimePicker;
  let name!: BbInput;
  let wish!: BbTextarea;
  let done!: BbEmptyState;
  let party!: BbCelebrate;
  const [booked, setBooked] = createSignal('');

  onSettled(() => {
    props.ref?.({
      suggest: (day, time, text) => {
        first.value = day;
        hour.value = time;
        wish.value = text;
        name.focus({ preventScroll: true });
      },
    });
  });

  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    // Send the form to your server here.
    const { day, time, guests } = Object.fromEntries(new FormData(event.target as HTMLFormElement));
    const when = new Date(`${day}T${time}`);
    const date = when.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });

    setBooked(`${date} at ${time}, for ${guests}. See you then!`);
    // Drawn at once, so that the focus finds its place.
    flush();
    done.focus();
    party.celebrate();
  };
  const change = () => {
    setBooked('');
    flush();
    first.focus();
  };

  return (
    <section class="booking" aria-labelledby="booking-title">
      <bb-card>
        <h2 id="booking-title" slot="heading">
          Book a table
        </h2>
        <form hidden={booked() !== ''} onSubmit={submit}>
          <p>Tuesday to Sunday, from five in the evening.</p>
          <div class="booking-when">
            <bb-date-picker
              ref={(el) => (first = el as BbDatePicker)}
              name="day"
              label="Day"
              min={today}
              prop:isDisabled={isClosed}
              required
            />
            <bb-time-picker
              ref={(el) => (hour = el as BbTimePicker)}
              name="time"
              label="Time"
              placeholder="19:30"
              min="17:00"
              max="21:30"
              step={15}
              required
            />
            <bb-number-field name="guests" label="Guests" value={2} min={1} max={8} />
          </div>
          <bb-input
            ref={(el) => (name = el as BbInput)}
            name="name"
            label="Name"
            autocomplete="name"
            required
          />
          <bb-phone-input name="phone" label="Phone" country="GB" required />
          <bb-textarea
            ref={(el) => (wish = el as BbTextarea)}
            name="wish"
            label="Anything we should know?"
            description="An allergy, a birthday, a dog"
            rows={2}
          />
          <bb-button type="submit">Book the table</bb-button>
        </form>
        <bb-empty-state
          ref={(el) => (done = el as BbEmptyState)}
          tabindex={-1}
          hidden={booked() === ''}
        >
          <bb-celebrate ref={(el) => (party = el as BbCelebrate)} slot="picture">
            <bb-sticker shape="flower" size="lg">
              Yes!
            </bb-sticker>
          </bb-celebrate>
          <h3 slot="heading">Your table is booked</h3>
          <span>{booked()}</span>
          <bb-button slot="actions" variant="ghost" onClick={change}>
            Change it
          </bb-button>
        </bb-empty-state>
      </bb-card>
    </section>
  );
}
