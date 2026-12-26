import { useState } from 'react';
import { createRoot } from 'react-dom/client';

import { Button, Switch } from '../../src/index.js';

function App() {
  const [clicks, setClicks] = useState(0);
  const [on, setOn] = useState(false);
  return (
    <main>
      <Button data-testid="btn" onClick={() => setClicks((n) => n + 1)}>
        Send
      </Button>
      <p data-testid="clicks">{clicks}</p>
      <Switch
        data-testid="sw"
        checked={on}
        onChange={(event) => setOn((event.currentTarget as HTMLInputElement).checked)}
      >
        Notifications
      </Switch>
      <p data-testid="state">{on ? 'on' : 'off'}</p>
      <button data-testid="force-on" onClick={() => setOn(true)}>
        Open
      </button>
    </main>
  );
}

createRoot(document.getElementById('root') as HTMLElement).render(<App />);
