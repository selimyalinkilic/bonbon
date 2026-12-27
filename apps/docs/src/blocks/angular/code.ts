import { Component, DestroyRef, ElementRef, inject, signal, viewChild } from '@angular/core';
import { BbButton, BbCard, BbPinInput } from '@bonbon-ui/angular';

@Component({
  selector: 'app-code',
  imports: [BbButton, BbCard, BbPinInput],
  template: `
    <section class="verify">
      <bb-card>
        <h1 slot="heading">Enter the code</h1>
        <form (submit)="check($event)">
          <p>We sent six numbers to the phone that ends with 43.</p>
          <bb-pin-input
            #pin
            [value]="value()"
            name="code"
            label="Code"
            [length]="6"
            [required]="true"
            [error]="error()"
            (input)="typed()"
            (bbComplete)="check()"
          />
          <bb-button type="submit">Go on</bb-button>
        </form>
        <p class="verify-again" role="status">
          {{
            inside()
              ? 'Thank you, you are in.'
              : waiting()
                ? 'You can ask for a new code in 30 seconds.'
                : 'Nothing arrived?'
          }}
        </p>
        <bb-button class="verify-new" variant="ghost" [disabled]="waiting()" (click)="again()">
          Send a new code
        </bb-button>
      </bb-card>
    </section>
  `,
})
export class Code {
  readonly pin = viewChild.required('pin', { read: ElementRef });
  readonly value = signal('');
  readonly error = signal('');
  readonly inside = signal(false);
  readonly waiting = signal(true);
  timer?: ReturnType<typeof setTimeout>;

  constructor() {
    this.wait();
    inject(DestroyRef).onDestroy(() => clearTimeout(this.timer));
  }

  wait() {
    this.waiting.set(true);
    this.timer = setTimeout(() => this.waiting.set(false), 30_000);
  }

  typed() {
    this.value.set(this.pin().nativeElement.value);
    if (this.value().length < 6) this.error.set('');
  }

  check(event?: Event) {
    event?.preventDefault();
    // Ask your server here. This sample takes 123456.
    this.inside.set(this.value() === '123456');
    this.error.set(this.inside() ? '' : 'This code is not right');
  }

  again() {
    // Send the code once more here.
    this.value.set('');
    this.pin().nativeElement.focus();
    this.wait();
  }
}
