import type { CreditNote, CreditNoteMeta, Party } from './types';
import { rupeesToPaise } from './money';

export interface EditableLineItem {
  description: string;
  hsn: string;
  qty: number | null;
  unit: string;
  rate: number | null;
  discountPct: number | null;
}

export interface EditableHsnRate {
  hsn: string;
  cgstRatePct: number | null;
  sgstRatePct: number | null;
}

export interface EditableNote {
  meta: CreditNoteMeta;
  seller: Party;
  buyer: Party;
  items: EditableLineItem[];
  hsnRates: EditableHsnRate[];
  roundOffOverride: number | null;
}

export function emptyParty(): Party {
  return { name: '', address: '', gstin: '', state: '', stateCode: '' };
}

export function emptyEditableItem(): EditableLineItem {
  return { description: '', hsn: '', qty: 1, unit: '', rate: 0, discountPct: 0 };
}

export function emptyEditableHsnRate(): EditableHsnRate {
  return { hsn: '', cgstRatePct: 0, sgstRatePct: 0 };
}

export function emptyMeta(): CreditNoteMeta {
  return {
    number: '',
    date: '',
    reason: '',
    originalInvoiceNo: '',
    originalInvoiceDate: '',
    deliveryNote: '',
    modeOfPayment: '',
    suppliersRef: '',
    otherRef: '',
    buyerOrderNo: '',
    buyerOrderDate: '',
    dispatchDocNo: '',
    deliveryNoteDate: '',
    dispatchThrough: '',
    destination: '',
    termsOfDelivery: '',
    declaration:
      'We declare that this credit note shows the actual amount credited and that all particulars are true and correct.',
  };
}

export function emptyEditableNote(): EditableNote {
  return {
    meta: emptyMeta(),
    seller: emptyParty(),
    buyer: emptyParty(),
    items: [emptyEditableItem()],
    hsnRates: [emptyEditableHsnRate()],
    roundOffOverride: null,
  };
}

export function toCreditNote(note: EditableNote): CreditNote {
  return {
    meta: note.meta,
    seller: note.seller,
    buyer: note.buyer,
    items: note.items.map((item) => ({
      description: item.description,
      hsn: item.hsn,
      qty: item.qty ?? 0,
      unit: item.unit,
      ratePaise: rupeesToPaise(item.rate ?? 0),
      discountPct: item.discountPct ?? 0,
    })),
    hsnRates: note.hsnRates.map((rate) => ({
      hsn: rate.hsn,
      cgstRatePct: rate.cgstRatePct ?? 0,
      sgstRatePct: rate.sgstRatePct ?? 0,
    })),
    roundOffPaise: note.roundOffOverride === null ? null : rupeesToPaise(note.roundOffOverride),
  };
}
