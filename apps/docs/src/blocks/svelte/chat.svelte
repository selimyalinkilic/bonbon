<script lang="ts">
  import {
    Avatar,
    Badge,
    Button,
    ChatBubble,
    Icon,
    List,
    ListItem,
    Textarea,
  } from '@bonbon-ui/svelte';
  import type { BbTextarea } from 'bonbon-ui/textarea';
  import { tick } from 'svelte';

  interface Message {
    text: string;
    time: string;
    own?: boolean;
    status?: string;
  }
  let messages = $state<Message[]>([
    { text: 'Good morning! Your order left yesterday.', time: '09:38', own: true, status: 'Read' },
    { text: 'The parcel is here already!', time: '09:41' },
    { text: 'Shall I open it?', time: '09:41' },
  ]);
  let text = $state('');
  let field = $state<BbTextarea | null>(null);
  let log = $state<HTMLElement>();

  const send = async () => {
    const said = text.trim();
    if (!said) return;
    // Send the text to your server here; answers come from there too.
    const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    messages.push({ text: said, time, own: true, status: 'Sent' });
    text = '';
    field?.focus();
    await tick();
    // The newest message stays in sight.
    log?.scrollTo(0, log.scrollHeight);
  };
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    void send();
  };
  // Enter sends, Shift and Enter begin a new line.
  const onKeydown = (event: KeyboardEvent) => {
    if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
    event.preventDefault();
    void send();
  };
</script>

<section class="chat" aria-label="Messages">
  <div class="chat-box">
    <nav aria-label="People">
      <h2>Messages</h2>
      <List plain label="People">
        <ListItem interactive current description="Shall I open it?">
          {#snippet children()}
            <Avatar slot="start" name="Maya Chen" src="/demo/person-1.svg" status="online" />Maya
            Chen
          {/snippet}
        </ListItem>
        <ListItem interactive description="The grinder works again">
          {#snippet children()}
            <Avatar slot="start" name="Leo Novak" src="/demo/person-3.svg" status="away" />Leo Novak<Badge
              slot="end"
              size="sm"
            >
              2
            </Badge>
          {/snippet}
        </ListItem>
        <ListItem interactive description="Thank you!">
          {#snippet children()}
            <Avatar slot="start" name="Ada Park" src="/demo/person-2.svg" />Ada Park
          {/snippet}
        </ListItem>
      </List>
    </nav>
    <div class="chat-room">
      <header>
        <Avatar name="Maya Chen" src="/demo/person-1.svg" size="sm" />
        <h2>Maya Chen</h2>
        <span>Online</span>
      </header>
      <!-- svelte-ignore a11y_no_noninteractive_tabindex -->
      <div
        bind:this={log}
        class="chat-log"
        role="log"
        aria-label="Chat with Maya Chen"
        tabindex="0"
      >
        {#each messages as message, index (index)}
          <ChatBubble
            side={message.own ? 'end' : 'start'}
            time={message.time}
            status={message.status}
          >
            {message.text}
          </ChatBubble>
        {/each}
      </div>
      <form onsubmit={submit}>
        <Textarea
          bind:el={field}
          bind:value={text}
          name="text"
          aria-label="Message to Maya Chen"
          placeholder="Write a message"
          rows={1}
          maxRows={4}
          resize="auto"
          onkeydown={onKeydown}
        />
        <Button type="submit">
          {#snippet children()}
            <Icon slot="start" name="send" size="sm" />Send
          {/snippet}
        </Button>
      </form>
    </div>
  </div>
</section>
