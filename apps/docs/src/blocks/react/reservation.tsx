import {
  Button,
  Card,
  Celebrate,
  DatePicker,
  EmptyState,
  Input,
  NumberField,
  PhoneInput,
  Sticker,
  Textarea,
  TimePicker,
} from '@bonbon-ui/react';
import type { BbCelebrate } from 'bonbon-ui/celebrate';
import type { BbDatePicker } from 'bonbon-ui/date-picker';
import type { BbEmptyState } from 'bonbon-ui/empty-state';
import type { BbInput } from 'bonbon-ui/input';
import type { BbTextarea } from 'bonbon-ui/textarea';
import type { BbTimePicker } from 'bonbon-ui/time-picker';
import { useImperativeHandle, useRef, useState, type FormEvent, type Ref } from 'react';
import { flushSync } from 'react-dom';

// Today as 2027-06-01; `sv` writes a day like this.
const today = new Date().toLocaleDateString('sv');
// Closed on Mondays. Leave out the days without a free table here too.
const isClosed = (date: string) => new Date(`${date}T12:00`).getDay() === 1;

export interface ReservationHandle {
  /** Fills the form in and goes to the name. */
  suggest: (day: string, time: string, wish: string) => void;
}

export function Reservation({ ref }: { ref?: Ref<ReservationHandle> }) {
  const [booked, setBooked] = useState('');
  const day = useRef<BbDatePicker>(null);
  const time = useRef<BbTimePicker>(null);
  const wish = useRef<BbTextarea>(null);
  const name = useRef<BbInput>(null);
  const done = useRef<BbEmptyState>(null);
  const party = useRef<BbCelebrate>(null);

  useImperativeHandle(ref, () => ({
    suggest: (date, hour, text) => {
      if (day.current) day.current.value = date;
      if (time.current) time.current.value = hour;
      if (wish.current) wish.current.value = text;
      name.current?.focus({ preventScroll: true });
    },
  }));

  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Send the form to your server here.
    const { day, time, guests } = Object.fromEntries(new FormData(event.currentTarget));
    const when = new Date(`${day}T${time}`);
    const date = when.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });
    // Drawn at once, so that the focus finds its place.
    flushSync(() => setBooked(`${date} at ${time}, for ${guests}. See you then!`));
    done.current?.focus();
    party.current?.celebrate();
  };
  const change = () => {
    flushSync(() => setBooked(''));
    day.current?.focus();
  };

  return (
    <section className="booking" aria-labelledby="booking-title">
      <Card>
        <h2 slot="heading" id="booking-title">
          Book a table
        </h2>
        <form hidden={booked !== ''} onSubmit={submit}>
          <p>Tuesday to Sunday, from five in the evening.</p>
          <div className="booking-when">
            <DatePicker
              ref={day}
              name="day"
              label="Day"
              min={today}
              isDisabled={isClosed}
              required
            />
            <TimePicker
              ref={time}
              name="time"
              label="Time"
              placeholder="19:30"
              min="17:00"
              max="21:30"
              step={15}
              required
            />
            <NumberField name="guests" label="Guests" value={2} min={1} max={8} />
          </div>
          <Input ref={name} name="name" label="Name" autocomplete="name" required />
          <PhoneInput name="phone" label="Phone" country="GB" required />
          <Textarea
            ref={wish}
            name="wish"
            label="Anything we should know?"
            description="An allergy, a birthday, a dog"
            rows={2}
          />
          <Button type="submit">Book the table</Button>
        </form>
        <EmptyState ref={done} tabIndex={-1} hidden={booked === ''}>
          <Celebrate ref={party} slot="picture">
            <Sticker shape="flower" size="lg">
              Yes!
            </Sticker>
          </Celebrate>
          <h3 slot="heading">Your table is booked</h3>
          <span>{booked}</span>
          <Button slot="actions" variant="ghost" onClick={change}>
            Change it
          </Button>
        </EmptyState>
      </Card>
    </section>
  );
}
