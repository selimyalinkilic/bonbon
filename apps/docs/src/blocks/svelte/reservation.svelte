<script lang="ts">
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
  } from '@bonbon-ui/svelte';
  import type { BbCelebrate } from 'bonbon-ui/celebrate';
  import type { BbDatePicker } from 'bonbon-ui/date-picker';
  import type { BbEmptyState } from 'bonbon-ui/empty-state';
  import type { BbInput } from 'bonbon-ui/input';
  import type { BbTextarea } from 'bonbon-ui/textarea';
  import type { BbTimePicker } from 'bonbon-ui/time-picker';
  import { tick } from 'svelte';

  // Today as 2027-06-01; `sv` writes a day like this.
  const today = new Date().toLocaleDateString('sv');
  // Closed on Mondays. Leave out the days without a free table here too.
  const isClosed = (date: string) => new Date(`${date}T12:00`).getDay() === 1;

  let booked = $state('');
  let first = $state<BbDatePicker | null>(null);
  let hour = $state<BbTimePicker | null>(null);
  let name = $state<BbInput | null>(null);
  let wish = $state<BbTextarea | null>(null);
  let done = $state<BbEmptyState | null>(null);
  let party = $state<BbCelebrate | null>(null);

  /** Fills the form in and goes to the name. */
  export const suggest = (day: string, time: string, text: string) => {
    if (first) first.value = day;
    if (hour) hour.value = time;
    if (wish) wish.value = text;
    name?.focus({ preventScroll: true });
  };

  const submit = async (event: SubmitEvent) => {
    event.preventDefault();
    // Send the form to your server here.
    const { day, time, guests } = Object.fromEntries(new FormData(event.target as HTMLFormElement));
    const when = new Date(`${day}T${time}`);
    const date = when.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });

    booked = `${date} at ${time}, for ${guests}. See you then!`;
    await tick();
    done?.focus();
    party?.celebrate();
  };
  const change = async () => {
    booked = '';
    await tick();
    first?.focus();
  };
</script>

<section class="booking" aria-labelledby="booking-title">
  <Card>
    {#snippet children()}
      <h2 id="booking-title" slot="heading">Book a table</h2>
      <form hidden={booked !== ''} onsubmit={submit}>
        <p>Tuesday to Sunday, from five in the evening.</p>
        <div class="booking-when">
          <DatePicker
            bind:el={first}
            name="day"
            label="Day"
            min={today}
            isDisabled={isClosed}
            required
          />
          <TimePicker
            bind:el={hour}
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
        <Input bind:el={name} name="name" label="Name" autocomplete="name" required />
        <PhoneInput name="phone" label="Phone" country="GB" required />
        <Textarea
          bind:el={wish}
          name="wish"
          label="Anything we should know?"
          description="An allergy, a birthday, a dog"
          rows={2}
        />
        <Button type="submit">Book the table</Button>
      </form>
      <EmptyState bind:el={done} tabindex={-1} hidden={booked === ''}>
        {#snippet children()}
          <Celebrate bind:el={party} slot="picture">
            <Sticker shape="flower" size="lg">Yes!</Sticker>
          </Celebrate>
          <h3 slot="heading">Your table is booked</h3>
          <span>{booked}</span>
          <Button slot="actions" variant="ghost" onclick={change}>Change it</Button>
        {/snippet}
      </EmptyState>
    {/snippet}
  </Card>
</section>
