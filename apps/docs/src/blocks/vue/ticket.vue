<script setup lang="ts">
import { BbBadge, BbButton, BbIcon, BbQrCode } from '@bonbon-ui/vue';

withDefaults(
  defineProps<{
    kind?: string;
    when?: string;
    owner?: string;
    /** The number of the ticket, from your server. */
    code?: string;
  }>(),
  { kind: 'One day', when: 'Saturday, 12 June', owner: 'Maya Chen', code: 'SM-4471-0932' },
);
</script>

<template>
  <section class="ticket" aria-labelledby="ticket-title">
    <div class="ticket-paper">
      <div class="ticket-main">
        <BbBadge>{{ kind }}</BbBadge>
        <h2 id="ticket-title">Slow Morning</h2>
        <p>The small festival of coffee, by the lake</p>
        <dl>
          <div>
            <dt>When</dt>
            <dd>{{ when }}</dd>
          </div>
          <div>
            <dt>Doors</dt>
            <dd>9:00</dd>
          </div>
          <div>
            <dt>Where</dt>
            <dd>Old boat house</dd>
          </div>
          <div>
            <dt>For</dt>
            <dd>{{ owner }}</dd>
          </div>
        </dl>
      </div>
      <div class="ticket-code">
        <BbQrCode
          :value="`https://example.com/ticket/${code}`"
          label="Code of the ticket"
          look="round"
        />
        <code>{{ code }}</code>
      </div>
    </div>
    <p class="ticket-note">Show the code at the door, on paper or on your phone.</p>
    <div class="ticket-actions">
      <BbButton size="sm" href="#calendar">
        <BbIcon slot="start" name="calendar" size="sm" />
        Add to calendar
      </BbButton>
      <BbButton size="sm" variant="ghost" href="#share">Give it to somebody</BbButton>
    </div>
  </section>
</template>
