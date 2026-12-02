import { Service } from '../types';

export const SERVICE_CATEGORIES = [
  'GST & Indirect Tax',
  'Audit & Assurance',
  'Corporate & LLP',
  'Direct Tax',
  'Accounting & Bookkeeping',
  'Legal & Advisory',
  'Other',
] as const;

const now = new Date().toISOString();

export const SEED_SERVICES: Service[] = [
  {
    id: 'srv-gst-compliance',
    name: 'GST Compliance',
    description:
      'End-to-end GST return filing, input tax credit reconciliation, and monthly or quarterly tax compliance.',
    category: 'GST & Indirect Tax',
    icon: 'scale',
    subServices: [
      { id: 'sub-gst-1', name: 'GSTR-1 (Outward Supplies Return)' },
      { id: 'sub-gst-2', name: 'GSTR-2A & GSTR-2B Reconciliation (Input Tax Credit)' },
      { id: 'sub-gst-3', name: 'GSTR-3B (Monthly/Quarterly Summary Return & Tax Payment)' },
    ],
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'srv-tax-audit',
    name: 'Tax Audit',
    description:
      'Statutory tax audit reporting and preparation of particulars under Section 44AB of the Income Tax Act.',
    category: 'Audit & Assurance',
    icon: 'file-check',
    subServices: [
      { id: 'sub-ta-1', name: 'Form 3CB (Audit Report for Non-Corporate/Non-Audited Entities)' },
      { id: 'sub-ta-2', name: 'Form 3CD (Statement of Particulars)' },
    ],
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'srv-llp-compliance',
    name: 'LLP Compliance',
    description:
      'Annual ROC filings, financial solvency statements, and designated partner KYC compliance for LLPs.',
    category: 'Corporate & LLP',
    icon: 'handshake',
    subServices: [
      { id: 'sub-llp-1', name: 'Form 11 (Annual Return of LLP)' },
      { id: 'sub-llp-2', name: 'Form 8 (Statement of Account & Solvency)' },
      { id: 'sub-llp-3', name: 'Director / Designated Partner KYC (DIR-3 KYC)' },
    ],
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
  },
  {
    id: 'srv-itr',
    name: 'Income Tax Return (ITR)',
    description:
      'Comprehensive direct tax computation and annual income tax return filing across entity types.',
    category: 'Direct Tax',
    icon: 'receipt',
    subServices: [
      { id: 'sub-itr-1', name: 'ITR Filing (Individuals, Firms, LLPs & Companies)' },
    ],
    status: 'ACTIVE',
    createdAt: now,
    updatedAt: now,
  },
];

