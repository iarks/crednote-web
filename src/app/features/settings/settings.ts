import { Component, inject, signal } from '@angular/core';
import { form, FormField, pattern, required } from '@angular/forms/signals';
import { SettingsStore, type CompanySettings } from '../../data/settings-store';
import { GSTIN_PATTERN } from '../../core/validators';

@Component({
  selector: 'app-settings',
  imports: [FormField],
  templateUrl: './settings.html',
})
export class Settings {
  private readonly store = inject(SettingsStore);

  readonly model = signal<CompanySettings>({
    company: { ...this.store.company() },
    autofillCompany: this.store.autofillCompany(),
    showHsn: this.store.showHsn(),
  });

  readonly settingsForm = form(this.model, (path) => {
    required(path.company.name, { message: 'Company name is required' });
    pattern(path.company.gstin, GSTIN_PATTERN, { message: 'Enter a valid 15-character GSTIN' });
  });

  save(): void {
    this.store.save(this.model());
  }
}
