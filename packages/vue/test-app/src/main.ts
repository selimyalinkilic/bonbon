import { createApp, ref } from 'vue';

import { BbButton, BbCard, BbSwitch, BbTabs, BbTab, BbTabPanel } from '../../src/index.js';

createApp({
  components: { BbButton, BbCard, BbSwitch, BbTabs, BbTab, BbTabPanel },
  setup() {
    return { clicks: ref(0), on: ref(false), tab: ref('a') };
  },
  template: `
    <main>
      <BbButton data-testid="btn" @click="clicks++">Send</BbButton>
      <p data-testid="clicks">{{ clicks }}</p>
      <BbSwitch data-testid="sw" v-model="on">Notifications</BbSwitch>
      <p data-testid="state">{{ on ? 'on' : 'off' }}</p>
      <button data-testid="force-on" @click="on = true">Open</button>
      <BbTabs data-testid="tabs" v-model="tab">
        <BbTab value="a" data-testid="tab-a">A</BbTab>
        <BbTab value="b" data-testid="tab-b">B</BbTab>
        <BbTabPanel value="a">First</BbTabPanel>
        <BbTabPanel value="b">Second</BbTabPanel>
      </BbTabs>
      <BbCard data-testid="card">
        <template #heading>Heading</template>
        Body
      </BbCard>
      <p data-testid="tab-value">{{ tab }}</p>
    </main>
  `,
}).mount('#app');
