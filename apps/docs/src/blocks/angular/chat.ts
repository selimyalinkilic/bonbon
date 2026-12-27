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
  BbAvatar,
  BbBadge,
  BbButton,
  BbChatBubble,
  BbIcon,
  BbList,
  BbListItem,
  BbTextarea,
} from '@bonbon-ui/angular';

interface Message {
  text: string;
  time: string;
  own?: boolean;
  status?: string;
}
const start: Message[] = [
  { text: 'Good morning! Your order left yesterday.', time: '09:38', own: true, status: 'Read' },
  { text: 'The parcel is here already!', time: '09:41' },
  { text: 'Shall I open it?', time: '09:41' },
];

@Component({
  selector: 'app-chat',
  imports: [BbAvatar, BbBadge, BbButton, BbChatBubble, BbIcon, BbList, BbListItem, BbTextarea],
  template: `
    <section class="chat" aria-label="Messages">
      <div class="chat-box">
        <nav aria-label="People">
          <h2>Messages</h2>
          <bb-list [plain]="true" label="People">
            <bb-list-item [interactive]="true" [current]="true" description="Shall I open it?">
              <bb-avatar slot="start" name="Maya Chen" src="/demo/person-1.svg" status="online" />
              Maya Chen
            </bb-list-item>
            <bb-list-item [interactive]="true" description="The grinder works again">
              <bb-avatar slot="start" name="Leo Novak" src="/demo/person-3.svg" status="away" />
              Leo Novak
              <bb-badge slot="end" size="sm">2</bb-badge>
            </bb-list-item>
            <bb-list-item [interactive]="true" description="Thank you!">
              <bb-avatar slot="start" name="Ada Park" src="/demo/person-2.svg" />
              Ada Park
            </bb-list-item>
          </bb-list>
        </nav>
        <div class="chat-room">
          <header>
            <bb-avatar name="Maya Chen" src="/demo/person-1.svg" size="sm" />
            <h2>Maya Chen</h2>
            <span>Online</span>
          </header>
          <div #log class="chat-log" role="log" aria-label="Chat with Maya Chen" tabindex="0">
            @for (message of messages(); track $index) {
              <bb-chat-bubble
                [side]="message.own ? 'end' : 'start'"
                [time]="message.time"
                [status]="message.status"
              >
                {{ message.text }}
              </bb-chat-bubble>
            }
          </div>
          <form (submit)="send($event)">
            <bb-textarea
              #field
              name="text"
              aria-label="Message to Maya Chen"
              placeholder="Write a message"
              [rows]="1"
              [maxRows]="4"
              resize="auto"
              (keydown)="onKeydown($event)"
            />
            <bb-button type="submit">
              <bb-icon slot="start" name="send" size="sm" />
              Send
            </bb-button>
          </form>
        </div>
      </div>
    </section>
  `,
})
export class Chat {
  readonly injector = inject(Injector);
  readonly messages = signal(start);
  readonly field = viewChild.required('field', { read: ElementRef });
  readonly log = viewChild.required('log', { read: ElementRef });

  send(event: Event) {
    event.preventDefault();
    const field = this.field().nativeElement;
    const text = field.value.trim();
    if (!text) return;
    // Send the text to your server here; answers come from there too.
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    this.messages.update((all) => [...all, { text, time, own: true, status: 'Sent' }]);
    field.value = '';
    field.focus();
    // The newest message stays in sight, once it is drawn.
    const log = this.log().nativeElement;
    afterNextRender(() => log.scrollTo(0, log.scrollHeight), { injector: this.injector });
  }

  // Enter sends, Shift and Enter begin a new line.
  onKeydown(event: KeyboardEvent) {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    this.send(event);
  }
}
