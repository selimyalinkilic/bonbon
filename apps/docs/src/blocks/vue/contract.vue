<script setup lang="ts">
import { BbBadge, BbButton, BbCheckbox, BbSignature } from '@bonbon-ui/vue';
import { nextTick, ref, useTemplateRef } from 'vue';

const signed = ref<{ picture: string; when: string }>();
const figure = useTemplateRef<HTMLElement>('figure');

const submit = async (event: Event) => {
  // Send the form to your server. The signature in it is the address of an SVG picture.
  const picture = String(new FormData(event.target as HTMLFormElement).get('signature'));
  const when = new Date().toLocaleString('en', { dateStyle: 'long', timeStyle: 'short' });
  signed.value = { picture, when };
  await nextTick();
  figure.value?.focus();
};
</script>

<template>
  <section class="contract">
    <header>
      <h1>Rent of the roastery kitchen</h1>
      <BbBadge :variant="signed ? 'success' : 'warning'" live>
        {{ signed ? 'Signed' : 'Waiting for you' }}
      </BbBadge>
    </header>
    <div class="contract-text" role="region" aria-label="Text of the contract" tabindex="0">
      <h2>Who and what</h2>
      <p>
        Bean &amp; Cup lets the kitchen beside the roastery to Maya Chen, with the oven, the long
        table and everything in the blue cupboard.
      </p>
      <h2>When</h2>
      <p>Every Monday from seven to noon, for one year. The first Monday is 4 January 2027.</p>
      <h2>Price</h2>
      <p>$240 a month, by the fifth day of the month. Water and power are part of it.</p>
      <h2>The end</h2>
      <p>Both sides may end it with a letter, one month ahead. Nobody has to say why.</p>
    </div>
    <figure v-if="signed" ref="figure" tabindex="-1">
      <img :src="signed.picture" alt="Your signature" />
      <figcaption>Signed on {{ signed.when }}. A copy is in your inbox.</figcaption>
    </figure>
    <form v-else @submit.prevent="submit">
      <BbSignature name="signature" label="Your signature" required />
      <BbCheckbox name="read" value="yes" required>I have read it and I agree</BbCheckbox>
      <div class="contract-actions">
        <BbButton variant="ghost" href="#print">Print it</BbButton>
        <BbButton type="submit">Sign it</BbButton>
      </div>
    </form>
  </section>
</template>
