import { Component, inject, signal } from '@angular/core';
import { applyEach, form, FormField, pattern } from '@angular/forms/signals';
import { SettingsStore, type CompanySettings } from '../../data/settings-store';
import { GSTIN_PATTERN } from '../../core/validators';
import { emptyParty } from '../../core/editable';

@Component({
  selector: 'app-settings',
  imports: [FormField],
  templateUrl: './settings.html',
})
export class Settings {
  private readonly store = inject(SettingsStore);

  readonly model = signal<CompanySettings>({
    companies: this.store.companies().map((company) => ({ ...company })),
    showHsn: this.store.showHsn(),
  });

  readonly settingsForm = form(this.model, (path) => {
    applyEach(path.companies, (company) => {
      pattern(company.gstin, GSTIN_PATTERN, { message: 'Enter a valid 15-character GSTIN' });
    });
  });

  addCompany(): void {
    this.model.update((settings) => ({ ...settings, companies: [...settings.companies, emptyParty()] }));
  }

  removeCompany(index: number): void {
    this.model.update((settings) => ({
      ...settings,
      companies: settings.companies.filter((_, i) => i !== index),
    }));
  }

  save(): void {
    this.store.save(this.model());
  }
}
