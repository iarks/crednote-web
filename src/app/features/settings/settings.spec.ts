import { TestBed } from '@angular/core/testing';
import { Settings } from './settings';
import { SettingsStore } from '../../data/settings-store';

describe('Settings', () => {
  beforeEach(() => localStorage.clear());

  it('saves companies and the HSN toggle to the store', () => {
    const fixture = TestBed.createComponent(Settings);
    const component = fixture.componentInstance;

    component.model.set({
      companies: [
        { name: 'Acme Traders', address: 'Mumbai', gstin: '27AAPFU0939F1ZV', state: 'Maharashtra', stateCode: '27' },
      ],
      showHsn: false,
    });
    component.save();

    const store = TestBed.inject(SettingsStore);
    expect(store.companies()[0].name).toBe('Acme Traders');
    expect(store.showHsn()).toBe(false);
  });

  it('adds and removes companies', () => {
    const fixture = TestBed.createComponent(Settings);
    const component = fixture.componentInstance;
    const start = component.model().companies.length;
    component.addCompany();
    expect(component.model().companies.length).toBe(start + 1);
    component.removeCompany(0);
    expect(component.model().companies.length).toBe(start);
  });
});
