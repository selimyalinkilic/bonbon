import '@bonbon-ui/solid';
import '@bonbon-ui/solid/lightbox';
import '@bonbon-ui/lightbox';
import 'bonbon-ui/accordion';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import 'bonbon-ui/number-field';
import 'bonbon-ui/radio';
import 'bonbon-ui/rating';
import 'bonbon-ui/select';
import type { BbRadio } from 'bonbon-ui/radio';
import { toast } from 'bonbon-ui/toast';
import { createSignal } from 'solid-js';

const prices: Record<string, number> = { 250: 10, 500: 18, 1000: 32 };

export function Product() {
  const [size, setSize] = createSignal('500');
  const submit = (event: SubmitEvent) => {
    event.preventDefault();
    const form = event.target as HTMLFormElement;
    // Put it into your basket here.
    const { count } = Object.fromEntries(new FormData(form));
    toast({ message: `Winter roast is in the basket: ${count}`, variant: 'success' });
  };

  return (
    <section class="product">
      <bb-lightbox label="Pictures of Winter roast">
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
      </bb-lightbox>
      <div>
        <bb-badge variant="success">Roasted on Tuesday</bb-badge>
        <h1>Winter roast</h1>
        <p class="product-price">${prices[size()]}</p>
        <bb-rating value={4} readonly size="sm" label="212 ratings" />
        <p>Dark and round, with cocoa and a little orange. Made for milk, good without.</p>
        <form onSubmit={submit}>
          <bb-radio-group
            value={size()}
            onChange={(event) => setSize((event.target as BbRadio).value)}
            name="size"
            orientation="horizontal"
          >
            <span slot="label">Size</span>
            <bb-radio value="250">250 g</bb-radio>
            <bb-radio value="500">500 g</bb-radio>
            <bb-radio value="1000">1 kg</bb-radio>
          </bb-radio-group>
          <bb-select label="Grind" name="grind" value="beans">
            <bb-option value="beans">Whole beans</bb-option>
            <bb-option value="filter">For a filter</bb-option>
            <bb-option value="espresso">For espresso</bb-option>
          </bb-select>
          <div class="product-buy">
            <bb-number-field name="count" label="Bags" value={1} min={1} max={9} />
            <bb-button type="submit">Add to basket</bb-button>
          </div>
        </form>
        <bb-accordion>
          <bb-accordion-item heading-level={2}>
            <span slot="summary">Shipping</span>Free from $40. It leaves on Wednesday.
          </bb-accordion-item>
          <bb-accordion-item heading-level={2}>
            <span slot="summary">Where it comes from</span>Two farms in Huila, Colombia.
          </bb-accordion-item>
        </bb-accordion>
      </div>
    </section>
  );
}
