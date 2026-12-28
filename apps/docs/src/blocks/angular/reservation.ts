import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import {
  BbButton,
  BbCard,
  BbCelebrate,
  BbDatePicker,
  BbEmptyState,
  BbInput,
  BbNumberField,
  BbPhoneInput,
  BbSticker,
  BbTextarea,
  BbTimePicker,
} from '@bonbon-ui/angular';

// Today as 2027-06-01; `sv` writes a day like this.
const today = new Date().toLocaleDateString('sv');
// Closed on Mondays. Leave out the days without a free table here too.
const isClosed = (date: string) => new Date(`${date}T12:00`).getDay() === 1;

@Component({
  selector: 'app-reservation',
  imports: [
    BbButton,
    BbCard,
    BbCelebrate,
    BbDatePicker,
    BbEmptyState,
    BbInput,
    BbNumberField,
    BbPhoneInput,
    BbSticker,
    BbTextarea,
    BbTimePicker,
  ],
  template: `
    <section class="booking" aria-labelledby="booking-title">
      <bb-card>
        <h2 id="booking-title" slot="heading">Book a table</h2>
        <form [hidden]="booked() !== ''" (submit)="submit($event)">
          <p>Tuesday to Sunday, from five in the evening.</p>
          <div class="booking-when">
            <bb-date-picker
              #first
              name="day"
              label="Day"
              [min]="today"
              [isDisabled]="isClosed"
              [required]="true"
            />
            <bb-time-picker
              #hour
              name="time"
              label="Time"
              placeholder="19:30"
              min="17:00"
              max="21:30"
              [step]="15"
              [required]="true"
            />
            <bb-number-field name="guests" label="Guests" [value]="2" [min]="1" [max]="8" />
          </div>
          <bb-input #name name="name" label="Name" autocomplete="name" [required]="true" />
          <bb-phone-input name="phone" label="Phone" country="GB" [required]="true" />
          <bb-textarea
            #wish
            name="wish"
            label="Anything we should know?"
            description="An allergy, a birthday, a dog"
            [rows]="2"
          />
          <bb-button type="submit">Book the table</bb-button>
        </form>
        <bb-empty-state #done tabindex="-1" [hidden]="booked() === ''">
          <bb-celebrate #party slot="picture">
            <bb-sticker shape="flower" size="lg">Yes!</bb-sticker>
          </bb-celebrate>
          <h3 slot="heading">Your table is booked</h3>
          <span>{{ booked() }}</span>
          <bb-button slot="actions" variant="ghost" (click)="change()">Change it</bb-button>
        </bb-empty-state>
      </bb-card>
    </section>
  `,
})
export class Reservation {
  readonly injector = inject(Injector);
  readonly today = today;
  readonly isClosed = isClosed;
  readonly booked = signal('');
  readonly first = viewChild.required('first', { read: ElementRef });
  readonly hour = viewChild.required('hour', { read: ElementRef });
  readonly name = viewChild.required('name', { read: ElementRef });
  readonly wish = viewChild.required('wish', { read: ElementRef });
  readonly done = viewChild.required('done', { read: ElementRef });
  readonly party = viewChild.required('party', { read: ElementRef });

  /** Fills the form in and goes to the name. */
  suggest(day: string, time: string, text: string) {
    this.first().nativeElement.value = day;
    this.hour().nativeElement.value = time;
    this.wish().nativeElement.value = text;
    this.name().nativeElement.focus({ preventScroll: true });
  }

  submit(event: Event) {
    event.preventDefault();
    // Send the form to your server here.
    const { day, time, guests } = Object.fromEntries(new FormData(event.target as HTMLFormElement));
    const when = new Date(`${day}T${time}`);
    const date = when.toLocaleDateString('en', { weekday: 'long', day: 'numeric', month: 'long' });

    this.booked.set(`${date} at ${time}, for ${guests}. See you then!`);
    // Once it is drawn, so that the focus finds its place.
    const show = () => {
      this.done().nativeElement.focus();
      this.party().nativeElement.celebrate();
    };
    afterNextRender(show, { injector: this.injector });
  }

  change() {
    this.booked.set('');
    afterNextRender(() => this.first().nativeElement.focus(), { injector: this.injector });
  }
}
