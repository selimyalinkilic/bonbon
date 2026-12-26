import {
  Avatar,
  Badge,
  Button,
  ChatBubble,
  Icon,
  List,
  ListItem,
  Textarea,
} from '@bonbon-ui/react';
import type { BbTextarea } from 'bonbon-ui/textarea';
import { useEffect, useRef, useState, type KeyboardEvent } from 'react';

interface Message {
  id: number;
  text: string;
  time: string;
  own?: boolean;
  status?: string;
}
const start: Message[] = [
  {
    id: 1,
    text: 'Good morning! Your order left yesterday.',
    time: '09:38',
    own: true,
    status: 'Read',
  },
  { id: 2, text: 'The parcel is here already!', time: '09:41' },
  { id: 3, text: 'Shall I open it?', time: '09:41' },
];

export function Chat() {
  const [messages, setMessages] = useState(start);
  const field = useRef<BbTextarea>(null);
  const log = useRef<HTMLDivElement>(null);

  // The newest message stays in sight.
  useEffect(() => {
    log.current?.scrollTo(0, log.current.scrollHeight);
  }, [messages]);

  const send = () => {
    const text = field.current?.value.trim();
    if (!field.current || !text) return;
    // Send the text to your server here; answers come from there too.
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    setMessages((all) => [...all, { id: all.length + 1, text, time, own: true, status: 'Sent' }]);
    field.current.value = '';
    field.current.focus();
  };
  // Enter sends, Shift and Enter begin a new line.
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent.isComposing) return;
    event.preventDefault();
    send();
  };

  return (
    <section className="chat" aria-label="Messages">
      <div className="chat-box">
        <nav aria-label="People">
          <h2>Messages</h2>
          <List plain label="People">
            <ListItem interactive current description="Shall I open it?">
              <Avatar slot="start" name="Maya Chen" src="/demo/person-1.svg" status="online" />
              Maya Chen
            </ListItem>
            <ListItem interactive description="The grinder works again">
              <Avatar slot="start" name="Leo Novak" src="/demo/person-3.svg" status="away" />
              Leo Novak
              <Badge slot="end" size="sm">
                2
              </Badge>
            </ListItem>
            <ListItem interactive description="Thank you!">
              <Avatar slot="start" name="Ada Park" src="/demo/person-2.svg" />
              Ada Park
            </ListItem>
          </List>
        </nav>
        <div className="chat-room">
          <header>
            <Avatar name="Maya Chen" src="/demo/person-1.svg" size="sm" />
            <h2>Maya Chen</h2>
            <span>Online</span>
          </header>
          <div
            ref={log}
            className="chat-log"
            role="log"
            aria-label="Chat with Maya Chen"
            tabIndex={0}
          >
            {messages.map(({ id, text, time, own, status }) => (
              <ChatBubble key={id} side={own ? 'end' : 'start'} time={time} status={status}>
                {text}
              </ChatBubble>
            ))}
          </div>
          <form
            onSubmit={(event) => {
              event.preventDefault();
              send();
            }}
          >
            <Textarea
              ref={field}
              name="text"
              aria-label="Message to Maya Chen"
              placeholder="Write a message"
              rows={1}
              maxRows={4}
              resize="auto"
              onKeyDown={onKeyDown}
            />
            <Button type="submit">
              <Icon slot="start" name="send" size="sm" />
              Send
            </Button>
          </form>
        </div>
      </div>
    </section>
  );
}
