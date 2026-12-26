<script setup lang="ts">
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
} from '@bonbon-ui/vue';
import { computed, ref } from 'vue';

const items = ref([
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
]);
const filter = ref('all');
const fresh = computed(() => items.value.filter((item) => item.fresh).length);
const shown = computed(() =>
  filter.value === 'new' ? items.value.filter((item) => item.fresh) : items.value,
);

const readAll = () => {
  for (const item of items.value) item.fresh = false;
};
</script>

<template>
  <section class="news" aria-labelledby="news-title">
    <BbCard>
      <div slot="heading" class="news-head">
        <h2 id="news-title">Notifications</h2>
        <BbBadge v-if="fresh > 0" size="sm">{{ fresh }} new</BbBadge>
      </div>
      <BbSegmented v-model="filter" size="sm" aria-label="Show">
        <BbSegment value="all">All</BbSegment>
        <BbSegment value="new">New</BbSegment>
      </BbSegmented>
      <BbList v-if="shown.length > 0" plain label="Notifications">
        <BbListItem
          v-for="item in shown"
          :key="item.id"
          interactive
          :description="item.when"
          @click="item.fresh = false"
        >
          <span v-if="item.icon" slot="start" class="news-icon"><BbIcon :name="item.icon" /></span>
          <BbAvatar v-else slot="start" :name="item.who" :src="item.picture" />
          {{ item.text }}
          <span v-if="item.fresh" slot="end" class="news-dot" role="img" aria-label="New"></span>
        </BbListItem>
      </BbList>
      <BbEmptyState v-else size="sm">
        <h3 slot="heading">All read</h3>
        New ones appear here.
      </BbEmptyState>
      <BbButton slot="footer" size="sm" variant="ghost" :disabled="fresh === 0" @click="readAll">
        Mark all as read
      </BbButton>
    </BbCard>
  </section>
</template>
