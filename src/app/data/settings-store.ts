import { Injectable, computed, signal } from '@angular/core';
import type { Party } from '../core/types';

const STORAGE_KEY = 'credit-note-settings';

export interface CompanySettings {
  companies: Party[];
  showHsn: boolean;
}

@Injectable({ providedIn: 'root' })
export class SettingsStore {
  private readonly settings = signal<CompanySettings>(load());

  readonly companies = computed(() => this.settings().companies);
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

function defaults(): CompanySettings {
  return { companies: [], showHsn: true };
}

function load(): CompanySettings {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return defaults();
    }
    const parsed: unknown = JSON.parse(raw);
    if (isCompanySettings(parsed)) {
      return parsed;
    }
    return migrateLegacy(parsed) ?? defaults();
  } catch {
    return defaults();
  }
}

function isCompanySettings(value: unknown): value is CompanySettings {
  if (typeof value !== 'object' || value === null) {
    return false;
  }
  const record = value as Record<string, unknown>;
  const companies = record['companies'];
  return typeof record['showHsn'] === 'boolean' && Array.isArray(companies) && companies.every(isParty);
}

/** Upgrades the earlier single-company shape `{ company, showHsn }` to a company list. */
function migrateLegacy(value: unknown): CompanySettings | null {
  if (typeof value !== 'object' || value === null) {
    return null;
  }
  const record = value as Record<string, unknown>;
  if (!isParty(record['company'])) {
    return null;
  }
  return { companies: [record['company']], showHsn: typeof record['showHsn'] === 'boolean' ? record['showHsn'] : true };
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
