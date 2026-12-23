import type { Paise } from './money';

export interface Party {
  name: string;
  address: string;
  gstin: string;
  state: string;
  stateCode: string;
}

export interface LineItem {
  description: string;
  hsn: string;
  qty: number;
  unit: string;
  ratePaise: Paise;
  discountPct: number;
}

export interface HsnRate {
  hsn: string;
  cgstRatePct: number;
  sgstRatePct: number;
}

export interface CreditNoteMeta {
  number: string;
  date: string;
  reason: string;
  originalInvoiceNo: string;
  originalInvoiceDate: string;
  deliveryNote: string;
  modeOfPayment: string;
  suppliersRef: string;
  otherRef: string;
  buyerOrderNo: string;
  buyerOrderDate: string;
  dispatchDocNo: string;
  deliveryNoteDate: string;
  dispatchThrough: string;
  destination: string;
  termsOfDelivery: string;
  declaration: string;
  footerNote: string;
}

export interface CreditNote {
  meta: CreditNoteMeta;
  seller: Party;
  buyer: Party;
  items: LineItem[];
  hsnRates: HsnRate[];
  roundOffPaise: Paise | null;
  grossInWordsOverride: string;
}

export interface HsnSummaryRow {
  hsn: string;
  cgstRatePct: number;
  sgstRatePct: number;
  taxablePaise: Paise;
  cgstPaise: Paise;
  sgstPaise: Paise;
  totalTaxPaise: Paise;
}

export interface Totals {
  subtotalPaise: Paise;
  cgstPaise: Paise;
  sgstPaise: Paise;
  roundOffPaise: Paise;
  grossTotalPaise: Paise;
  grossInWords: string;
}
