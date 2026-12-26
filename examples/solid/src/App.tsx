import '@bonbon-ui/solid';
import 'bonbon-ui/badge';
import 'bonbon-ui/button';
import 'bonbon-ui/card';
import 'bonbon-ui/checkbox';
import 'bonbon-ui/dialog';
import 'bonbon-ui/input';
import 'bonbon-ui/progress';
import 'bonbon-ui/select';
import 'bonbon-ui/switch';
import 'bonbon-ui/tabs';
import 'bonbon-ui/theme-toggle';
import 'bonbon-ui/toast';
import { toast } from 'bonbon-ui/toast';
import { createSignal } from 'solid-js';

import './styles.css';

const valueOf = (event: Event) => (event.target as HTMLInputElement).value;
const checkedOf = (event: Event) => (event.target as HTMLInputElement).checked;

export function App() {
  const [name, setName] = createSignal('Robin');
  const [language, setLanguage] = createSignal('en');
  const [newsletter, setNewsletter] = createSignal(true);
  const [terms, setTerms] = createSignal(false);
  const [confirming, setConfirming] = createSignal(false);
  const [saved, setSaved] = createSignal(0);

  const save = () => {
    setSaved(saved() + 1);
    toast({ message: `Saved settings for ${name()}`, variant: 'success', testId: 'saved-toast' });
  };
  const remove = () => {
    setConfirming(false);
    toast({ message: 'Account deleted', variant: 'error', testId: 'deleted-toast' });
  };

  return (
    <main class="page">
      <div class="row" style="justify-content: space-between">
        <h1>Settings</h1>
        <bb-theme-toggle />
      </div>

      <bb-card>
        <bb-tabs value="profile">
          <bb-tab value="profile">Profile</bb-tab>
          <bb-tab value="notifications">Notifications</bb-tab>
          <bb-tab-panel value="profile">
            <div class="stack">
              <bb-input
                label="Name"
                name="name"
                prop:value={name()}
                onInput={(event) => setName(valueOf(event))}
              />
              <bb-select
                label="Language"
                prop:value={language()}
                onChange={(event) => setLanguage(valueOf(event))}
              >
                <bb-option value="en">English</bb-option>
                <bb-option value="de">Deutsch</bb-option>
              </bb-select>
              <bb-progress label="Profile complete" value={saved() > 0 ? 100 : 60} show-value />
            </div>
          </bb-tab-panel>
          <bb-tab-panel value="notifications">
            <div class="stack">
              <bb-switch
                prop:checked={newsletter()}
                onChange={(event) => setNewsletter(checkedOf(event))}
              >
                Send the newsletter
              </bb-switch>
              <bb-checkbox prop:checked={terms()} onChange={(event) => setTerms(checkedOf(event))}>
                I read the terms
              </bb-checkbox>
            </div>
          </bb-tab-panel>
        </bb-tabs>
      </bb-card>

      <div class="row">
        <bb-button data-testid="save" onClick={save}>
          Save
        </bb-button>
        <bb-button variant="danger" data-testid="delete" onClick={() => setConfirming(true)}>
          Delete account
        </bb-button>
        <bb-badge>{saved()} saved</bb-badge>
      </div>

      <bb-dialog
        label="Delete account"
        prop:open={confirming()}
        data-testid="confirm"
        ref={(el) => el.addEventListener('bb-close', () => setConfirming(false))}
      >
        <div class="stack">
          <p>This cannot be undone.</p>
          <div class="row">
            <bb-button variant="ghost" onClick={() => setConfirming(false)}>
              Cancel
            </bb-button>
            <bb-button variant="danger" data-testid="confirm-delete" onClick={remove}>
              Delete
            </bb-button>
          </div>
        </div>
      </bb-dialog>

      <bb-toast-region />
    </main>
  );
}
