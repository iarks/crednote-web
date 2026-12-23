import { Injectable, signal } from '@angular/core';

export type SectionKey =
  | 'creditNote'
  | 'buyer'
  | 'seller'
  | 'items'
  | 'hsnRates'
  | 'roundOff'
  | 'moreDetails';

@Injectable({ providedIn: 'root' })
export class EditorUiStore {
  readonly openSections = signal<Record<SectionKey, boolean>>({
    creditNote: true,
    buyer: true,
    seller: true,
    items: true,
    hsnRates: true,
    roundOff: true,
    moreDetails: false,
  });

  setOpen(key: SectionKey, open: boolean): void {
    this.openSections.update((sections) => ({ ...sections, [key]: open }));
  }
}
