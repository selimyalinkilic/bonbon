<script setup lang="ts">
import {
  BbAccordion,
  BbAccordionItem,
  BbBadge,
  BbButton,
  BbNumberField,
  BbOption,
  BbRadio,
  BbRadioGroup,
  BbRating,
  BbSelect,
} from '@bonbon-ui/vue';
import { BbLightbox } from '@bonbon-ui/vue/lightbox';
import { toast } from 'bonbon-ui/toast';
import { ref } from 'vue';

const prices: Record<string, number> = { 250: 10, 500: 18, 1000: 32 };
const size = ref('500');

const submit = (event: Event) => {
  const form = event.target as HTMLFormElement;
  // Put it into your basket here.
  const { count } = Object.fromEntries(new FormData(form));
  toast({ message: `Winter roast is in the basket: ${count}`, variant: 'success' });
};
</script>

<template>
  <section class="product">
    <BbLightbox label="Pictures of Winter roast">
      <a class="product-main" href="/demo/shop-winter.svg" data-caption="The bag, 500 g">
        <img
          src="/demo/shop-winter.svg"
          alt="A blue bag of Winter roast"
          width="640"
          height="440"
        />
      </a>
      <div class="product-more">
        <a href="/demo/coffee.svg" data-caption="In the cup">
          <img src="/demo/coffee.svg" alt="A cup of coffee on a table" width="640" height="440" />
        </a>
        <a href="/demo/shop-grinder.svg" data-caption="Grind it medium">
          <img src="/demo/shop-grinder.svg" alt="A hand grinder" width="640" height="440" />
        </a>
        <a href="/demo/lake.svg" data-caption="Where the beans rest">
          <img src="/demo/lake.svg" alt="The lake behind the roastery" width="640" height="440" />
        </a>
      </div>
    </BbLightbox>
    <div>
      <BbBadge variant="success">Roasted on Tuesday</BbBadge>
      <h1>Winter roast</h1>
      <p class="product-price">${{ prices[size] }}</p>
      <BbRating :value="4" readonly size="sm" label="212 ratings" />
      <p>Dark and round, with cocoa and a little orange. Made for milk, good without.</p>
      <form @submit.prevent="submit">
        <BbRadioGroup v-model="size" name="size" orientation="horizontal">
          <span slot="label">Size</span>
          <BbRadio value="250">250 g</BbRadio>
          <BbRadio value="500">500 g</BbRadio>
          <BbRadio value="1000">1 kg</BbRadio>
        </BbRadioGroup>
        <BbSelect label="Grind" name="grind" value="beans">
          <BbOption value="beans">Whole beans</BbOption>
          <BbOption value="filter">For a filter</BbOption>
          <BbOption value="espresso">For espresso</BbOption>
        </BbSelect>
        <div class="product-buy">
          <BbNumberField name="count" label="Bags" :value="1" :min="1" :max="9" />
          <BbButton type="submit">Add to basket</BbButton>
        </div>
      </form>
      <BbAccordion>
        <BbAccordionItem :heading-level="2">
          <span slot="summary">Shipping</span>
          Free from $40. It leaves on Wednesday.
        </BbAccordionItem>
        <BbAccordionItem :heading-level="2">
          <span slot="summary">Where it comes from</span>
          Two farms in Huila, Colombia.
        </BbAccordionItem>
      </BbAccordion>
    </div>
  </section>
</template>
