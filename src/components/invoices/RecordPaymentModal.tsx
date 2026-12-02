import React, { useState, useEffect } from 'react';
import { Invoice, PaymentMethod } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatINR } from './invoiceUtils';
import { getLocalDateString } from '../../utils/dateUtils';
import { X, AlertCircle, IndianRupee } from 'lucide-react';

interface RecordPaymentModalProps {
  invoice: Invoice | null;
  isOpen: boolean;
  onClose: () => void;
}

export const RecordPaymentModal: React.FC<RecordPaymentModalProps> = ({
  invoice,
  isOpen,
  onClose,
}) => {
  const { invoices, recordInvoicePayment } = useApp();

  const payableInvoices = invoices.filter(
    (inv) => inv.status !== 'CANCELLED' && inv.outstandingAmount > 0.01
  );

  const [selectedInvoiceId, setSelectedInvoiceId] = useState('');
  const [amount, setAmount] = useState('');
  const [paymentDate, setPaymentDate] = useState(getLocalDateString());
  const [paymentMethod, setPaymentMethod] = useState<PaymentMethod>('BANK_TRANSFER');
  const [referenceId, setReferenceId] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const activeInvoice =
    invoice || payableInvoices.find((inv) => inv.id === selectedInvoiceId) || null;

  useEffect(() => {
    if (!isOpen) return;
    if (invoice) {
      setSelectedInvoiceId(invoice.id);
      setAmount(String(invoice.outstandingAmount));
    } else if (payableInvoices.length > 0) {
      setSelectedInvoiceId(payableInvoices[0].id);
      setAmount(String(payableInvoices[0].outstandingAmount));
    } else {
      setSelectedInvoiceId('');
      setAmount('');
    }
    setPaymentDate(getLocalDateString());
    setPaymentMethod('BANK_TRANSFER');
    setReferenceId('');
    setNotes('');
    setError('');
  }, [invoice, isOpen]);

  if (!isOpen) return null;

  const handleInvoiceChange = (invId: string) => {
    setSelectedInvoiceId(invId);
    const found = payableInvoices.find((inv) => inv.id === invId);
    setAmount(found ? String(found.outstandingAmount) : '');
    setError('');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!activeInvoice) {
      setError('Please select an invoice.');
      return;
    }

    const numAmount = Number(amount);
    if (!Number.isFinite(numAmount) || numAmount <= 0) {
      setError('Enter a valid payment amount greater than zero.');
      return;
    }

    if (numAmount > activeInvoice.outstandingAmount + 0.01) {
      setError(
        `Amount cannot exceed outstanding balance (${formatINR(activeInvoice.outstandingAmount)}).`
      );
      return;
    }

    setLoading(true);
    const res = await recordInvoicePayment({
      invoiceId: activeInvoice.id,
      amount: numAmount,
      paymentDate,
      paymentMethod,
      referenceId,
      notes,
    });
    setLoading(false);

    if (res.success) {
      onClose();
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
      <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden flex flex-col">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Record Payment</h2>
            <p className="text-xs text-slate-500">
              Log partial or full payment against an invoice
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-4 text-xs">
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {!invoice && (
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Select Invoice <span className="text-rose-500">*</span>
              </label>
              <select
                value={selectedInvoiceId}
                onChange={(e) => handleInvoiceChange(e.target.value)}
                required
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs bg-white cursor-pointer"
              >
                <option value="" disabled>
                  Select pending invoice...
                </option>
                {payableInvoices.map((inv) => (
                  <option key={inv.id} value={inv.id}>
                    {inv.invoiceNumber} — {inv.clientName} (Due: {formatINR(inv.outstandingAmount)})
                  </option>
                ))}
              </select>
            </div>
          )}

          {activeInvoice && (
            <div className="p-3 rounded-xl bg-slate-50 border border-slate-200/80 space-y-1">
              <div className="flex items-center justify-between">
                <span className="font-bold text-slate-800">{activeInvoice.invoiceNumber}</span>
                <span className="text-slate-500">{activeInvoice.clientName}</span>
              </div>
              <div className="flex items-center justify-between text-[11px] text-slate-600 pt-1 border-t border-slate-200/60">
                <span>Total: {formatINR(activeInvoice.totalAmount)}</span>
                <span>Paid: {formatINR(activeInvoice.paidAmount)}</span>
                <span className="font-bold text-blue-700">
                  Due: {formatINR(activeInvoice.outstandingAmount)}
                </span>
              </div>
            </div>
          )}

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Amount Received (₹) <span className="text-rose-500">*</span>
              </label>
              <div className="relative">
                <IndianRupee className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  max={activeInvoice?.outstandingAmount || undefined}
                  required
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  className="w-full pl-8 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs"
                />
              </div>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Payment Date <span className="text-rose-500">*</span>
              </label>
              <input
                type="date"
                required
                value={paymentDate}
                onChange={(e) => setPaymentDate(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Payment Method
              </label>
              <select
                value={paymentMethod}
                onChange={(e) => setPaymentMethod(e.target.value as PaymentMethod)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs bg-white cursor-pointer"
              >
                <option value="BANK_TRANSFER">Bank Transfer (NEFT/RTGS/IMPS)</option>
                <option value="UPI">UPI</option>
                <option value="CHEQUE">Cheque</option>
                <option value="CARD">Card</option>
                <option value="CASH">Cash</option>
                <option value="OTHER">Other</option>
              </select>
            </div>

            <div>
              <label className="block font-bold text-slate-700 mb-1">
                Reference / UTR No.
              </label>
              <input
                type="text"
                placeholder="e.g. UTR123456789"
                value={referenceId}
                onChange={(e) => setReferenceId(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs"
              />
            </div>
          </div>

          <div>
            <label className="block font-medium text-slate-600 mb-1">
              Notes (Optional)
            </label>
            <textarea
              rows={2}
              placeholder="Payment remarks..."
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 focus:outline-hidden focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 text-xs"
            />
          </div>

          <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 transition-colors cursor-pointer"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading || !activeInvoice}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold shadow-xs transition-colors cursor-pointer"
            >
              {loading ? 'Recording...' : 'Record Payment'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

