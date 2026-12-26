'use client';

import {
  Badge,
  Button,
  Card,
  Checkbox,
  Dialog,
  Input,
  Option,
  Progress,
  Select,
  Switch,
  Tab,
  TabPanel,
  Tabs,
  ThemeToggle,
  ToastRegion,
} from '@bonbon-ui/react';
import { toast } from 'bonbon-ui/toast';
import { useState } from 'react';

export function Settings() {
  const [name, setName] = useState('Robin');
  const [newsletter, setNewsletter] = useState(true);
  const [terms, setTerms] = useState(false);
  const [language, setLanguage] = useState('en');
  const [confirming, setConfirming] = useState(false);
  const [saved, setSaved] = useState(0);

  function save() {
    setSaved((count) => count + 1);
    toast({ message: `Saved settings for ${name}`, variant: 'success', testId: 'saved-toast' });
  }

  function remove() {
    setConfirming(false);
    toast({ message: 'Account deleted', variant: 'error', testId: 'deleted-toast' });
  }

  return (
    <>
      <div className="row" style={{ justifyContent: 'space-between' }}>
        <h1>Settings</h1>
        <ThemeToggle />
      </div>

      <Card>
        <Tabs value="profile">
          <Tab value="profile">Profile</Tab>
          <Tab value="notifications">Notifications</Tab>
          <TabPanel value="profile">
            <div className="stack">
              <Input
                label="Name"
                name="name"
                value={name}
                onInput={(event) => setName((event.target as HTMLInputElement).value)}
              />
              <Select
                label="Language"
                value={language}
                onChange={(event) => setLanguage((event.target as HTMLSelectElement).value)}
              >
                <Option value="en">English</Option>
                <Option value="de">Deutsch</Option>
              </Select>
              <Progress label="Profile complete" value={saved > 0 ? 100 : 60} showValue />
            </div>
          </TabPanel>
          <TabPanel value="notifications">
            <div className="stack">
              <Switch checked={newsletter} onChange={() => setNewsletter(!newsletter)}>
                Send the newsletter
              </Switch>
              <Checkbox checked={terms} onChange={() => setTerms(!terms)}>
                I read the terms
              </Checkbox>
            </div>
          </TabPanel>
        </Tabs>
      </Card>

      <div className="row">
        <Button onClick={save} data-testid="save">
          Save
        </Button>
        <Button variant="danger" onClick={() => setConfirming(true)} data-testid="delete">
          Delete account
        </Button>
        <Badge>{saved} saved</Badge>
      </div>

      <Dialog
        label="Delete account"
        open={confirming}
        onClose={() => setConfirming(false)}
        data-testid="confirm"
      >
        <div className="stack">
          <p>This cannot be undone.</p>
          <div className="row">
            <Button variant="ghost" onClick={() => setConfirming(false)}>
              Cancel
            </Button>
            <Button variant="danger" onClick={remove} data-testid="confirm-delete">
              Delete
            </Button>
          </div>
        </div>
      </Dialog>

      <ToastRegion />
    </>
  );
}
