import type { Item, ReceiptData } from './types';

export const uid = () => Math.random().toString(36).slice(2, 9);
export const newItem = (): Item => ({ id: uid(), name: '', qty: '1', price: '' });
export const today = () => { const d = new Date(); return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); };

export const METHODS = ['Numerário', 'Multicaixa Express', 'Transferência bancária', 'TPA / Cartão', 'PIX', 'Outro'];
export const STATUS_LABEL = { paid: 'Pago', pending: 'Pendente', partial: 'Parcialmente pago' } as const;

export function emptyData(): ReceiptData {
  return {
    company: { name: '', logo: '', phone: '', email: '', address: '', nif: '' },
    client: { name: '', contact: '', email: '' },
    number: 'REC-0001', date: today(), description: '', items: [newItem()],
    currency: 'AOA', discountType: 'none', discountValue: '',
    method: 'Numerário', paymentDetails: '', status: 'paid', amountPaid: '', notes: '',
    footer: { message: 'Obrigado pela preferência!', extra: '', signName: '', showSign: false },
    templateId: 'essencial', primary: null, secondary: null,
  };
}

export function sampleData(): ReceiptData {
  return {
    ...emptyData(),
    company: { name: 'Loja Kianda', logo: '', phone: '+244 923 000 000', email: 'ola@lojakianda.ao', address: 'Rua da Missão, 24, Luanda', nif: '5400000000' },
    client: { name: 'Marta Domingos', contact: '+244 912 000 000', email: 'marta@exemplo.com' },
    number: 'REC-0042', date: '2026-12-28', description: 'Encomenda de fim de ano',
    items: [
      { id: 'a', name: 'Cesta artesanal', qty: '2', price: '12500' },
      { id: 'b', name: 'Vela aromática', qty: '4', price: '3200' },
      { id: 'c', name: 'Entrega ao domicílio', qty: '1', price: '2000' },
    ],
    discountType: 'percent', discountValue: '5', method: 'Multicaixa Express', paymentDetails: 'Ref. 934 221 008',
    notes: 'Trocas até 8 dias mediante apresentação deste recibo.',
    footer: { message: 'Obrigado pela preferência!', extra: '', signName: 'Ana Manuel', showSign: true },
  };
}
