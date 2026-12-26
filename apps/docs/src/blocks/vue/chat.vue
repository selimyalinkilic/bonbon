<script setup lang="ts">
import {
  BbAvatar,
  BbBadge,
  BbButton,
  BbChatBubble,
  BbIcon,
  BbList,
  BbListItem,
  BbTextarea,
} from '@bonbon-ui/vue';
import { nextTick, ref, useTemplateRef } from 'vue';

interface Message {
  text: string;
  time: string;
  own?: boolean;
  status?: string;
}
const messages = ref<Message[]>([
  { text: 'Good morning! Your order left yesterday.', time: '09:38', own: true, status: 'Read' },
  { text: 'The parcel is here already!', time: '09:41' },
  { text: 'Shall I open it?', time: '09:41' },
]);
const text = ref('');
const field = useTemplateRef<InstanceType<typeof BbTextarea>>('field');
const log = useTemplateRef<HTMLElement>('log');

const send = async () => {
  const said = text.value.trim();
  if (!said) return;
  // Send the text to your server here; answers come from there too.
  const time = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  messages.value.push({ text: said, time, own: true, status: 'Sent' });
  text.value = '';
  field.value?.$el.focus();
  await nextTick();
  // The newest message stays in sight.
  log.value?.scrollTo(0, log.value.scrollHeight);
};
// Enter sends, Shift and Enter begin a new line.
const onKeydown = (event: KeyboardEvent) => {
  if (event.key !== 'Enter' || event.shiftKey || event.isComposing) return;
  event.preventDefault();
  void send();
};
</script>

<template>
  <section class="chat" aria-label="Messages">
    <div class="chat-box">
      <nav aria-label="People">
        <h2>Messages</h2>
        <BbList plain label="People">
          <BbListItem interactive current description="Shall I open it?">
            <BbAvatar slot="start" name="Maya Chen" src="/demo/person-1.svg" status="online" />
            Maya Chen
          </BbListItem>
          <BbListItem interactive description="The grinder works again">
            <BbAvatar slot="start" name="Leo Novak" src="/demo/person-3.svg" status="away" />
            Leo Novak
            <BbBadge slot="end" size="sm">2</BbBadge>
          </BbListItem>
          <BbListItem interactive description="Thank you!">
            <BbAvatar slot="start" name="Ada Park" src="/demo/person-2.svg" />
            Ada Park
          </BbListItem>
        </BbList>
      </nav>
      <div class="chat-room">
        <header>
          <BbAvatar name="Maya Chen" src="/demo/person-1.svg" size="sm" />
          <h2>Maya Chen</h2>
          <span>Online</span>
        </header>
        <div ref="log" class="chat-log" role="log" aria-label="Chat with Maya Chen" tabindex="0">
          <BbChatBubble
            v-for="(message, index) in messages"
            :key="index"
            :side="message.own ? 'end' : 'start'"
            :time="message.time"
            :status="message.status"
          >
            {{ message.text }}
          </BbChatBubble>
        </div>
        <form @submit.prevent="send">
          <BbTextarea
            ref="field"
            v-model="text"
            name="text"
            aria-label="Message to Maya Chen"
            placeholder="Write a message"
            :rows="1"
            :max-rows="4"
            resize="auto"
            @keydown="onKeydown"
          />
          <BbButton type="submit"><BbIcon slot="start" name="send" size="sm" />Send</BbButton>
        </form>
      </div>
    </div>
  </section>
</template>
