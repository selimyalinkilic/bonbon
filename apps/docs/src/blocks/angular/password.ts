import {
  Component,
  ElementRef,
  Injector,
  afterNextRender,
  inject,
  signal,
  viewChild,
} from '@angular/core';
import { BbAlert, BbButton, BbCard, BbInput } from '@bonbon-ui/angular';

@Component({
  selector: 'app-password',
  imports: [BbAlert, BbButton, BbCard, BbInput],
  template: `
    <section class="reset">
      <bb-card>
        <h1 slot="heading">Forgot your password?</h1>
        <form [hidden]="email() !== ''" (submit)="submit($event)">
          <p>Tell us your email. We send you a link to choose a new one.</p>
          <bb-input
            #field
            name="email"
            type="email"
            label="Email"
            autocomplete="email"
            [required]="true"
          />
          <bb-button type="submit">Send the link</bb-button>
        </form>
        <div #sent class="reset-sent" tabindex="-1" [hidden]="email() === ''">
          <bb-alert variant="success" heading="Look into your inbox">
            The link for
            <strong>{{ email() }}</strong>
            works for one hour.
          </bb-alert>
          <bb-button variant="ghost" (click)="back()">Use another email</bb-button>
        </div>
        <p class="reset-back"><a href="#sign-in">Back to sign in</a></p>
      </bb-card>
    </section>
  `,
})
export class Password {
  readonly injector = inject(Injector);
  readonly email = signal('');
  readonly field = viewChild.required('field', { read: ElementRef });
  readonly sent = viewChild.required('sent', { read: ElementRef });

  submit(event: Event) {
    event.preventDefault();
    // Ask your server for the link here. Say the same for an unknown address.
    this.email.set(String(new FormData(event.target as HTMLFormElement).get('email')));
    // Once it is drawn, so that the focus finds its place.
    afterNextRender(() => this.sent().nativeElement.focus(), { injector: this.injector });
  }

  back() {
    this.email.set('');
    afterNextRender(() => this.field().nativeElement.focus(), { injector: this.injector });
  }
}
