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
  gstRatePct: number;
  qty: number;
  unit: string;
  ratePaise: Paise;
  discountPct: number;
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
}

export interface CreditNote {
  meta: CreditNoteMeta;
  seller: Party;
  buyer: Party;
  items: LineItem[];
}

export interface TaxLine {
  ratePct: number;
  taxablePaise: Paise;
  cgstPaise: Paise;
  sgstPaise: Paise;
  igstPaise: Paise;
}

export interface HsnSummaryRow {
  hsn: string;
  ratePct: number;
  taxablePaise: Paise;
  cgstPaise: Paise;
  sgstPaise: Paise;
  igstPaise: Paise;
  totalTaxPaise: Paise;
}

export interface Totals {
  subtotalPaise: Paise;
  taxLines: TaxLine[];
  totalTaxPaise: Paise;
  roundOffPaise: Paise;
  grossTotalPaise: Paise;
  grossInWords: string;
}
