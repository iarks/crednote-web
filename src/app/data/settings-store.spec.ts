import { SettingsStore } from './settings-store';

describe('SettingsStore', () => {
  beforeEach(() => localStorage.clear());

  it('exposes defaults when nothing is stored', () => {
    const store = new SettingsStore();
    expect(store.autofillCompany()).toBe(false);
    expect(store.showHsn()).toBe(true);
    expect(store.company().name).toBe('');
  });

  it('persists and reloads saved settings', () => {
    const store = new SettingsStore();
    store.save({
      company: { name: 'Acme', address: ['X'], gstin: 'G', state: 'MH', stateCode: '27' },
      autofillCompany: true,
      showHsn: false,
    });
    const reloaded = new SettingsStore();
    expect(reloaded.company().name).toBe('Acme');
    expect(reloaded.autofillCompany()).toBe(true);
    expect(reloaded.showHsn()).toBe(false);
  });

  it('falls back to defaults on corrupt JSON', () => {
    localStorage.setItem('credit-note-settings', '{not valid json');
    const store = new SettingsStore();
    expect(store.showHsn()).toBe(true);
    expect(store.company().name).toBe('');
  });
});
