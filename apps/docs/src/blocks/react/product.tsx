import {
  Accordion,
  AccordionItem,
  Badge,
  Button,
  NumberField,
  Option,
  Radio,
  RadioGroup,
  Rating,
  Select,
} from '@bonbon-ui/react';
import { Lightbox } from '@bonbon-ui/react/lightbox';
import type { BbRadio } from 'bonbon-ui/radio';
import { toast } from 'bonbon-ui/toast';
import { useState, type FormEvent } from 'react';

const prices: Record<string, number> = { 250: 10, 500: 18, 1000: 32 };

export function Product() {
  const [size, setSize] = useState('500');
  const submit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    // Put it into your basket here.
    const { count } = Object.fromEntries(new FormData(event.currentTarget));
    toast({ message: `Winter roast is in the basket: ${count}`, variant: 'success' });
  };

  return (
    <section className="product">
      <Lightbox label="Pictures of Winter roast">
        <a className="product-main" href="/demo/shop-winter.svg" data-caption="The bag, 500 g">
          <img
            src="/demo/shop-winter.svg"
            alt="A blue bag of Winter roast"
            width="640"
            height="440"
          />
        </a>
        <div className="product-more">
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
      </Lightbox>
      <div>
        <Badge variant="success">Roasted on Tuesday</Badge>
        <h1>Winter roast</h1>
        <p className="product-price">${prices[size]}</p>
        <Rating value={4} readonly size="sm" label="212 ratings" />
        <p>Dark and round, with cocoa and a little orange. Made for milk, good without.</p>
        <form onSubmit={submit}>
          <RadioGroup
            name="size"
            value={size}
            orientation="horizontal"
            onChange={(event) => setSize((event.target as BbRadio).value)}
          >
            <span slot="label">Size</span>
            <Radio value="250">250 g</Radio>
            <Radio value="500">500 g</Radio>
            <Radio value="1000">1 kg</Radio>
          </RadioGroup>
          <Select label="Grind" name="grind" value="beans">
            <Option value="beans">Whole beans</Option>
            <Option value="filter">For a filter</Option>
            <Option value="espresso">For espresso</Option>
          </Select>
          <div className="product-buy">
            <NumberField name="count" label="Bags" value={1} min={1} max={9} />
            <Button type="submit">Add to basket</Button>
          </div>
        </form>
        <Accordion>
          <AccordionItem headingLevel={2}>
            <span slot="summary">Shipping</span>Free from $40. It leaves on Wednesday.
          </AccordionItem>
          <AccordionItem headingLevel={2}>
            <span slot="summary">Where it comes from</span>Two farms in Huila, Colombia.
          </AccordionItem>
        </Accordion>
      </div>
    </section>
  );
}
