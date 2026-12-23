import { TestBed } from '@angular/core/testing';
import { Settings } from './settings';
import { SettingsStore } from '../../data/settings-store';

describe('Settings', () => {
  beforeEach(() => localStorage.clear());

  it('saves edited company settings to the store', () => {
    const fixture = TestBed.createComponent(Settings);
    const component = fixture.componentInstance;

    component.model.set({
      company: {
        name: 'Acme Traders',
        address: 'Mumbai',
        gstin: '27AAPFU0939F1ZV',
        state: 'Maharashtra',
        stateCode: '27',
      },
      autofillCompany: true,
      showHsn: false,
    });
    component.save();

    const store = TestBed.inject(SettingsStore);
    expect(store.company().name).toBe('Acme Traders');
    expect(store.autofillCompany()).toBe(true);
    expect(store.showHsn()).toBe(false);
  });
});
