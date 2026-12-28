export type Currency = 'AOA' | 'BRL' | 'USD' | 'EUR';
export type Status = 'paid' | 'pending' | 'partial';
export type DiscountType = 'none' | 'percent' | 'fixed';

export interface Item { id: string; name: string; qty: string; price: string }

export interface ReceiptData {
  company: { name: string; logo: string; phone: string; email: string; address: string; nif: string };
  client: { name: string; contact: string; email: string };
  number: string;
  date: string; // aaaa-mm-dd
  description: string;
  items: Item[];
  currency: Currency;
  discountType: DiscountType;
  discountValue: string;
  method: string;
  paymentDetails: string;
  status: Status;
  amountPaid: string;
  notes: string;
  footer: { message: string; extra: string; signName: string; showSign: boolean };
  templateId: string;
  primary: string | null;   // null = cor original do modelo
  secondary: string | null;
}
