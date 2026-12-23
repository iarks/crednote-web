import { Injectable, computed, signal } from '@angular/core';
import type { Party } from '../core/types';

const STORAGE_KEY = 'credit-note-settings';

export interface CompanySettings {
  company: Party;
  autofillCompany: boolean;
  showHsn: boolean;
}

@Injectable({ providedIn: 'root' })
export class SettingsStore {
  private readonly settings = signal<CompanySettings>(load());

  readonly company = computed(() => this.settings().company);
  readonly autofillCompany = computed(() => this.settings().autofillCompany);
  readonly showHsn = computed(() => this.settings().showHsn);

  save(next: CompanySettings): void {
    this.settings.set(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Persistence is best-effort; a full or unavailable store must not break saving.
    }
  }
}

function emptyCompany(): Party {
  return { name: '', address: '', gstin: '', state: '', stateCode: '' };
}

function defaults(): CompanySettings {
  return { company: emptyCompany(), autofillCompany: false, showHsn: true };
}

function load(): CompanySettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaults();
    }
    const parsed: unknown = JSON.parse(raw);
    return isCompanySettings(parsed) ? parsed : defaults();
  } catch {
    return defaults();
  }
}

function isCompanySettings(value: unknown): value is CompanySettings {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record['autofillCompany'] === 'boolean' &&
    typeof record['showHsn'] === 'boolean' &&
    isParty(record['company'])
  );
}

function isParty(value: unknown): value is Party {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  return (
    typeof record['name'] === 'string' &&
    typeof record['address'] === 'string' &&
    typeof record['gstin'] === 'string' &&
    typeof record['state'] === 'string' &&
    typeof record['stateCode'] === 'string'
  );
}
