import React, { useState, useMemo } from 'react';
import { Invoice, PaymentMethod } from '../../types';
import { useApp } from '../../context/AppContext';
import { BentoKpiCard } from '../dashboard/BentoKpiCard';
import { formatINR } from './invoiceUtils';
import { Search, Plus, Wallet, Receipt, Clock, X } from 'lucide-react';

interface PaymentManagementViewProps {
  onOpenRecordPayment: (invoice: Invoice | null) => void;
  onViewInvoice: (invoice: Invoice) => void;
}

export const PaymentManagementView: React.FC<PaymentManagementViewProps> = ({
  onOpenRecordPayment,
  onViewInvoice,
}) => {
  const { invoicePayments, invoices } = useApp();
  const [search, setSearch] = useState('');
  const [methodFilter, setMethodFilter] = useState<'ALL' | PaymentMethod>('ALL');

  const totalCollected = invoicePayments.reduce((sum, p) => sum + p.amount, 0);
  const totalOutstanding = invoices
    .filter((inv) => inv.status !== 'CANCELLED')
    .reduce((sum, inv) => sum + inv.outstandingAmount, 0);

  const filtered = useMemo(() => {
    return invoicePayments.filter((p) => {
      if (methodFilter !== 'ALL' && p.paymentMethod !== methodFilter) return false;
      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const matchPay = p.paymentNumber.toLowerCase().includes(q);
        const matchInv = p.invoiceNumber.toLowerCase().includes(q);
        const matchClient = p.clientName.toLowerCase().includes(q);
        const matchRef = p.referenceId && p.referenceId.toLowerCase().includes(q);
        if (!matchPay && !matchInv && !matchClient && !matchRef) return false;
      }
      return true;
    });
  }, [invoicePayments, search, methodFilter]);

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <BentoKpiCard
          label="Total Amount Collected"
          value={formatINR(totalCollected)}
          subtext="Across all recorded payments"
          icon={Wallet}
          colorScheme="emerald"
        />
        <BentoKpiCard
          label="Total Payments"
          value={invoicePayments.length}
          subtext="Logged payment transactions"
          icon={Receipt}
          colorScheme="blue"
        />
        <BentoKpiCard
          label="Pending Collections"
          value={formatINR(totalOutstanding)}
          subtext="Remaining receivable balance"
          icon={Clock}
          colorScheme="amber"
        />
      </div>

      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by payment ID, invoice #, client, or UTR..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-9 pr-8 py-1.5 rounded-xl border border-slate-200 text-xs bg-slate-50/50 focus:bg-white focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 text-slate-800"
          />
          {search && (
            <button
              type="button"
              onClick={() => setSearch('')}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>

        <div className="flex items-center gap-2">
          <select
            value={methodFilter}
            onChange={(e) => setMethodFilter(e.target.value as 'ALL' | PaymentMethod)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 cursor-pointer"
          >
            <option value="ALL">All Methods</option>
            <option value="BANK_TRANSFER">Bank Transfer</option>
            <option value="UPI">UPI</option>
            <option value="CHEQUE">Cheque</option>
            <option value="CARD">Card</option>
            <option value="CASH">Cash</option>
            <option value="OTHER">Other</option>
          </select>

          <button
            type="button"
            onClick={() => onOpenRecordPayment(null)}
            className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs flex items-center gap-1.5 whitespace-nowrap cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record Payment</span>
          </button>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-slate-200/80 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
            <Wallet className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 mb-1">No payments recorded</h3>
          <p className="text-xs text-slate-500 max-w-sm mb-4">
            Record partial or full payments against pending invoices to keep receivables up to date.
          </p>
          <button
            type="button"
            onClick={() => onOpenRecordPayment(null)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Record Payment</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase">
                  <th className="py-3 px-4">Payment ID</th>
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Client / Party</th>
                  <th className="py-3 px-4">Payment Date</th>
                  <th className="py-3 px-4">Method</th>
                  <th className="py-3 px-4">Reference / UTR</th>
                  <th className="py-3 px-4 text-right">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((pay) => {
                  const inv = invoices.find((i) => i.id === pay.invoiceId);
                  return (
                    <tr key={pay.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 whitespace-nowrap">
                        {pay.paymentNumber}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {inv ? (
                          <button
                            type="button"
                            onClick={() => onViewInvoice(inv)}
                            className="font-bold text-blue-600 hover:underline cursor-pointer"
                          >
                            {pay.invoiceNumber}
                          </button>
                        ) : (
                          <span className="font-semibold text-slate-700">{pay.invoiceNumber}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800">{pay.clientName}</td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {pay.paymentDate}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {pay.paymentMethod.replace('_', ' ')}
                      </td>
                      <td className="py-3 px-4 text-slate-500">{pay.referenceId || '—'}</td>
                      <td className="py-3 px-4 text-right font-bold text-emerald-700 whitespace-nowrap">
                        {formatINR(pay.amount)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

