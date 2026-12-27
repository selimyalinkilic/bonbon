import '@bonbon-ui/solid';
import 'bonbon-ui/avatar';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import 'bonbon-ui/chat-bubble';
import 'bonbon-ui/icon';
import 'bonbon-ui/list';
import 'bonbon-ui/textarea';
import type { BbTextarea } from 'bonbon-ui/textarea';
import { For, createSignal, flush } from 'solid-js';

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

export function Chat() {
  let field!: BbTextarea;
  let log!: HTMLElement;
  const [messages, setMessages] = createSignal(start);

  const send = () => {
    const text = field.value.trim();
    if (!text) return;
    // Send the text to your server here; answers come from there too.
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((all) => [...all, { text, time, own: true, status: 'Sent' }]);
    field.value = '';
    field.focus();
    // The newest message stays in sight, once it is drawn.
    flush();
    log.scrollTo(0, log.scrollHeight);
  };
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    send();
  };
  // Enter sends, Shift and Enter begin a new line.
  const onKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    send();
  };

  return (
    <section class="chat" aria-label="Messages">
      <div class="chat-box">
        <nav aria-label="People">
          <h2>Messages</h2>
          <bb-list plain label="People">
            <bb-list-item interactive current description="Shall I open it?">
              <bb-avatar slot="start" name="Maya Chen" src="/demo/person-1.svg" status="online" />
              Maya Chen
            </bb-list-item>
            <bb-list-item interactive description="The grinder works again">
              <bb-avatar slot="start" name="Leo Novak" src="/demo/person-3.svg" status="away" />
              Leo Novak
              <bb-badge slot="end" size="sm">
                2
              </bb-badge>
            </bb-list-item>
            <bb-list-item interactive description="Thank you!">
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
          <div
            ref={(el) => (log = el)}
            class="chat-log"
            role="log"
            aria-label="Chat with Maya Chen"
            tabindex={0}
          >
            <For each={messages()}>
              {(message) => (
                <bb-chat-bubble
                  side={message.own ? 'end' : 'start'}
                  time={message.time}
                  status={message.status}
                >
                  {message.text}
                </bb-chat-bubble>
              )}
            </For>
          </div>
          <form onSubmit={submit}>
            <bb-textarea
              ref={(el) => (field = el as BbTextarea)}
              name="text"
              aria-label="Message to Maya Chen"
              placeholder="Write a message"
              rows={1}
              max-rows={4}
              resize="auto"
              onKeyDown={onKeydown}
            />
            <bb-button type="submit">
              <bb-icon slot="start" name="send" size="sm" />
              Send
            </bb-button>
          </form>
        </div>
      </div>
    </section>
  );
}
