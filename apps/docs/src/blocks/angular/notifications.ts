import { Component, computed, signal } from '@angular/core';
import {
  BbAvatar,
  BbBadge,
  BbButton,
  BbCard,
  BbEmptyState,
  BbIcon,
  BbList,
  BbListItem,
  BbSegment,
  BbSegmented,
  BbSegmentedValueAccessor,
} from '@bonbon-ui/angular';
import { FormsModule } from '@angular/forms';

const start = [
  {
    id: 1,
    text: 'Maya wrote a review of Winter roast',
    when: '10 minutes ago',
    fresh: true,
    who: 'Maya Chen',
    picture: '/demo/person-1.svg',
  },
  {
    id: 2,
    text: 'Three orders are waiting to be packed',
    when: 'An hour ago',
    fresh: true,
    icon: 'inbox',
  },
  {
    id: 3,
    text: 'Leo changed the price of Lake cup',
    when: 'Yesterday',
    fresh: false,
    who: 'Leo Novak',
    picture: '/demo/person-3.svg',
  },
  {
    id: 4,
    text: 'Somebody signed in from a new place',
    when: 'Monday',
    fresh: false,
    icon: 'lock',
  },
];

@Component({
  selector: 'app-notifications',
  imports: [
    BbAvatar,
    BbBadge,
    BbButton,
    BbCard,
    BbEmptyState,
    BbIcon,
    BbList,
    BbListItem,
    BbSegment,
    BbSegmented,
    BbSegmentedValueAccessor,
    FormsModule,
  ],
  template: `
    <section class="news" aria-labelledby="news-title">
      <bb-card>
        <div slot="heading" class="news-head">
          <h2 id="news-title">Notifications</h2>
          @if (fresh() > 0) {
            <bb-badge size="sm">{{ fresh() }} new</bb-badge>
          }
        </div>
        <bb-segmented [(ngModel)]="filter" size="sm" aria-label="Show">
          <bb-segment value="all">All</bb-segment>
          <bb-segment value="new">New</bb-segment>
        </bb-segmented>
        @if (shown().length > 0) {
          <bb-list [plain]="true" label="Notifications">
            @for (item of shown(); track item.id) {
              <bb-list-item [interactive]="true" [description]="item.when" (click)="read(item.id)">
                @if (item.icon) {
                  <span slot="start" class="news-icon"><bb-icon [name]="item.icon" /></span>
                } @else {
                  <bb-avatar slot="start" [name]="item.who" [src]="item.picture" />
                }
                {{ item.text }}
                @if (item.fresh) {
                  <span slot="end" class="news-dot" role="img" aria-label="New"></span>
                }
              </bb-list-item>
            }
          </bb-list>
        } @else {
          <bb-empty-state size="sm">
            <h3 slot="heading">All read</h3>
            New ones appear here.
          </bb-empty-state>
        }
        <bb-button
          slot="footer"
          size="sm"
          variant="ghost"
          [disabled]="fresh() === 0"
          (click)="readAll()"
        >
          Mark all as read
        </bb-button>
      </bb-card>
    </section>
  `,
})
export class Notifications {
  readonly items = signal(start);
  readonly filter = signal('all');
  readonly fresh = computed(() => this.items().filter((item) => item.fresh).length);
  readonly shown = computed(() =>
    this.filter() === 'new' ? this.items().filter((item) => item.fresh) : this.items(),
  );

  read(id: number) {
    this.items.update((all) =>
      all.map((item) => (item.id === id ? { ...item, fresh: false } : item)),
    );
  }

  readAll() {
    this.items.update((all) => all.map((item) => ({ ...item, fresh: false })));
  }
}
