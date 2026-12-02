import { InvoiceSettings } from '../types';

export const DEFAULT_INVOICE_SETTINGS: InvoiceSettings = {
  firmName: 'TAXWORLDD',
  firmTagline: 'Tax & Investment Consultants',
  firmAddress: 'Mumbai, Maharashtra, India',
  firmState: 'Maharashtra',
  firmGstin: '',
  firmPhone: '',
  firmEmail: 'billing@taxworldd.in',
  invoicePrefix: 'TW-INV-',
  nextSequenceNumber: 1001,
  defaultPaymentTerms: 'Net 15',
  defaultTaxRate: 18,
  bankName: '',
  bankAccountNumber: '',
  bankIfsc: '',
  upiId: '',
  defaultNotes: 'Thank you for your business with TAXWORLDD.',
  defaultTerms: '1. Please quote the invoice number when making payment.\n2. Payments are due within the agreed credit period.',
};

export const PAYMENT_TERMS_OPTIONS = [
  'Due on Receipt',
  'Net 7',
  'Net 15',
  'Net 30',
  'Net 45',
  'Net 60',
] as const;

export const UNIT_OPTIONS = [
  'Service',
  'Filing',
  'Return',
  'Audit',
  'Month',
  'Quarter',
  'Year',
  'Hour',
] as const;

export const TAX_RATE_OPTIONS = [0, 5, 12, 18, 28] as const;

export const INDIAN_STATES = [
  'Andhra Pradesh',
  'Arunachal Pradesh',
  'Assam',
  'Bihar',
  'Chhattisgarh',
  'Delhi',
  'Goa',
  'Gujarat',
  'Haryana',
  'Himachal Pradesh',
  'Jharkhand',
  'Karnataka',
  'Kerala',
  'Madhya Pradesh',
  'Maharashtra',
  'Manipur',
  'Meghalaya',
  'Mizoram',
  'Nagaland',
  'Odisha',
  'Punjab',
  'Rajasthan',
  'Sikkim',
  'Tamil Nadu',
  'Telangana',
  'Tripura',
  'Uttar Pradesh',
  'Uttarakhand',
  'West Bengal',
] as const;

