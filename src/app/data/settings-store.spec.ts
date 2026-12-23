import { SettingsStore } from './settings-store';

describe('SettingsStore', () => {
  beforeEach(() => localStorage.clear());

  it('exposes defaults when nothing is stored', () => {
    const store = new SettingsStore();
    expect(store.companies()).toEqual([]);
    expect(store.showHsn()).toBe(true);
  });

  it('persists and reloads saved companies', () => {
    const store = new SettingsStore();
    store.save({
      companies: [{ name: 'Acme', address: 'X', gstin: 'G', state: 'MH', stateCode: '27' }],
      showHsn: false,
    });
    const reloaded = new SettingsStore();
    expect(reloaded.companies()).toHaveLength(1);
    expect(reloaded.companies()[0].name).toBe('Acme');
    expect(reloaded.showHsn()).toBe(false);
  });

  it('falls back to defaults on corrupt JSON', () => {
    localStorage.setItem('credit-note-settings', '{not valid json');
    const store = new SettingsStore();
    expect(store.companies()).toEqual([]);
    expect(store.showHsn()).toBe(true);
  });

  it('migrates the legacy single-company setting', () => {
    localStorage.setItem(
      'credit-note-settings',
      JSON.stringify({
        company: { name: 'Old Co', address: '', gstin: '', state: '', stateCode: '27' },
        autofillCompany: true,
        showHsn: false,
      }),
    );
    const store = new SettingsStore();
    expect(store.companies()).toHaveLength(1);
    expect(store.companies()[0].name).toBe('Old Co');
    expect(store.showHsn()).toBe(false);
  });
});
