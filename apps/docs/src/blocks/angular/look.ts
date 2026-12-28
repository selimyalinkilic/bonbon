import { Component } from '@angular/core';
import { BbButton } from '@bonbon-ui/angular';
import { BbHotspot, BbHotspots } from '@bonbon-ui/angular/hotspots';
import { toast } from 'bonbon-ui/toast';

const things = [
  {
    id: 'lamp',
    name: 'Table lamp',
    text: 'Warm light, linen shade',
    price: 48,
    x: 24,
    y: 32,
    placement: 'bottom',
  },
  {
    id: 'chair',
    name: 'Armchair',
    text: 'Soft velvet, oak legs',
    price: 320,
    x: 54,
    y: 44,
    placement: 'bottom',
  },
  {
    id: 'table',
    name: 'Side table',
    text: 'Solid oak, 50 cm',
    price: 95,
    x: 24,
    y: 69,
    placement: 'top',
  },
  {
    id: 'pot',
    name: 'Plant pot',
    text: 'Blue clay, with a saucer',
    price: 36,
    x: 83.5,
    y: 77,
    placement: 'top',
  },
] as const;

@Component({
  selector: 'app-look',
  imports: [BbButton, BbHotspot, BbHotspots],
  template: `
    <section class="look" aria-labelledby="look-title">
      <bb-hotspots label="What is in the room">
        <img src="/demo/room.svg" alt="A reading corner by the window" width="960" height="640" />
        @for (one of things; track one.id) {
          <bb-hotspot
            [x]="one.x"
            [y]="one.y"
            [label]="one.name + ', $' + one.price"
            [placement]="one.placement"
          >
            <span slot="marker">{{ $index + 1 }}</span>
            <h3>{{ one.name }}</h3>
            <p>{{ one.text }}</p>
            <strong>\${{ one.price }}</strong>
            <bb-button size="sm" [attr.aria-label]="'Add ' + one.name" (click)="add(one.name)">
              Add
            </bb-button>
          </bb-hotspot>
        }
      </bb-hotspots>
      <div class="look-text">
        <h2 id="look-title">The reading corner</h2>
        <p>Everything in the picture, on its own or all at once.</p>
        <ol>
          @for (one of things; track one.id) {
            <li>
              <a [href]="'#' + one.id">{{ one.name }}</a>
              <strong>\${{ one.price }}</strong>
            </li>
          }
        </ol>
        <bb-button (click)="add('The reading corner')">Add all four, $499</bb-button>
      </div>
    </section>
  `,
})
export class Look {
  readonly things = things;

  add(name: string) {
    // Put it into your basket here.
    toast({ message: `${name} is in the basket`, variant: 'success' });
  }
}
