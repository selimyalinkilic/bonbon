/* eslint-disable no-restricted-syntax -- Angular metadata needs decorators */
import { ChangeDetectionStrategy, Component, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import {
  BbBadge,
  BbButton,
  BbCard,
  BbCheckbox,
  BbCheckboxValueAccessor,
  BbDialog,
  BbInput,
  BbInputValueAccessor,
  BbOption,
  BbProgress,
  BbSelect,
  BbSelectValueAccessor,
  BbSwitch,
  BbSwitchValueAccessor,
  BbTab,
  BbTabPanel,
  BbTabs,
  BbThemeToggle,
  BbToastRegion,
} from '@bonbon-ui/angular';
import { toast } from 'bonbon-ui/toast';

@Component({
  selector: 'app-root',
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    FormsModule,
    BbBadge,
    BbButton,
    BbCard,
    BbCheckbox,
    BbCheckboxValueAccessor,
    BbDialog,
    BbInput,
    BbInputValueAccessor,
    BbOption,
    BbProgress,
    BbSelect,
    BbSelectValueAccessor,
    BbSwitch,
    BbSwitchValueAccessor,
    BbTab,
    BbTabPanel,
    BbTabs,
    BbThemeToggle,
    BbToastRegion,
  ],
  template: `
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
              <bb-input label="Name" name="name" [(ngModel)]="name" />
              <bb-select label="Language" [(ngModel)]="language">
                <bb-option value="en">English</bb-option>
                <bb-option value="de">Deutsch</bb-option>
              </bb-select>
              <bb-progress
                label="Profile complete"
                [value]="saved() > 0 ? 100 : 60"
                [showValue]="true"
              />
            </div>
          </bb-tab-panel>
          <bb-tab-panel value="notifications">
            <div class="stack">
              <bb-switch [(ngModel)]="newsletter">Send the newsletter</bb-switch>
              <bb-checkbox [(ngModel)]="terms">I read the terms</bb-checkbox>
            </div>
          </bb-tab-panel>
        </bb-tabs>
      </bb-card>

      <div class="row">
        <bb-button data-testid="save" (click)="save()">Save</bb-button>
        <bb-button variant="danger" data-testid="delete" (click)="confirming.set(true)">
          Delete account
        </bb-button>
        <bb-badge>{{ saved() }} saved</bb-badge>
      </div>

      <bb-dialog
        label="Delete account"
        [open]="confirming()"
        data-testid="confirm"
        (bbClose)="confirming.set(false)"
      >
        <div class="stack">
          <p>This cannot be undone.</p>
          <div class="row">
            <bb-button variant="ghost" (click)="confirming.set(false)">Cancel</bb-button>
            <bb-button variant="danger" data-testid="confirm-delete" (click)="remove()">
              Delete
            </bb-button>
          </div>
        </div>
      </bb-dialog>

      <bb-toast-region />
    </main>
  `,
})
export class App {
  protected name = 'Robin';
  protected language = 'en';
  protected newsletter = true;
  protected terms = false;
  protected readonly confirming = signal(false);
  protected readonly saved = signal(0);

  protected save(): void {
    this.saved.update((count) => count + 1);
    toast({
      message: `Saved settings for ${this.name}`,
      variant: 'success',
      testId: 'saved-toast',
    });
  }

  protected remove(): void {
    this.confirming.set(false);
    toast({ message: 'Account deleted', variant: 'error', testId: 'deleted-toast' });
  }
}
