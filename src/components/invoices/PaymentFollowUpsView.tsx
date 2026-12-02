import React, { useState, useEffect } from 'react';
import { FollowUpStatus, Invoice } from '../../types';
import { useApp } from '../../context/AppContext';
import { formatINR } from './invoiceUtils';
import { getLocalDateString } from '../../utils/dateUtils';
import {
  CalendarClock,
  Plus,
  CheckCircle2,
  Trash2,
  X,
  AlertCircle,
} from 'lucide-react';

interface PaymentFollowUpsViewProps {
  preselectedInvoice: Invoice | null;
  isScheduleModalOpen: boolean;
  onOpenScheduleModal: (invoice: Invoice | null) => void;
  onCloseScheduleModal: () => void;
  onViewInvoice: (invoice: Invoice) => void;
}

export const PaymentFollowUpsView: React.FC<PaymentFollowUpsViewProps> = ({
  preselectedInvoice,
  isScheduleModalOpen,
  onOpenScheduleModal,
  onCloseScheduleModal,
  onViewInvoice,
}) => {
  const {
    invoices,
    invoiceFollowUps,
    createInvoiceFollowUp,
    updateInvoiceFollowUp,
    deleteInvoiceFollowUp,
  } = useApp();

  const [statusFilter, setStatusFilter] = useState<'ALL' | FollowUpStatus>('PENDING');
  const [invoiceId, setInvoiceId] = useState('');
  const [followUpDate, setFollowUpDate] = useState(getLocalDateString());
  const [channel, setChannel] = useState<'CALL' | 'EMAIL' | 'WHATSAPP' | 'MEETING'>('CALL');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');

  const pendingInvoices = invoices.filter(
    (inv) => inv.status !== 'CANCELLED' && inv.outstandingAmount > 0.01
  );

  useEffect(() => {
    if (!isScheduleModalOpen) return;
    if (preselectedInvoice) {
      setInvoiceId(preselectedInvoice.id);
    } else if (pendingInvoices.length > 0) {
      setInvoiceId(pendingInvoices[0].id);
    } else {
      setInvoiceId('');
    }
    setFollowUpDate(getLocalDateString());
    setChannel('CALL');
    setNotes('');
    setError('');
  }, [isScheduleModalOpen, preselectedInvoice]);

  const filtered = invoiceFollowUps.filter((f) => {
    if (statusFilter !== 'ALL' && f.status !== statusFilter) return false;
    return true;
  });

  const handleScheduleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!invoiceId) {
      setError('Please select a pending invoice.');
      return;
    }
    const res = await createInvoiceFollowUp({
      invoiceId,
      followUpDate,
      channel,
      notes,
    });
    if (res.success) {
      onCloseScheduleModal();
    } else {
      setError(res.message);
    }
  };

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as 'ALL' | FollowUpStatus)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white text-xs font-medium text-slate-700 cursor-pointer"
          >
            <option value="PENDING">Pending ({invoiceFollowUps.filter((f) => f.status === 'PENDING').length})</option>
            <option value="COMPLETED">Completed ({invoiceFollowUps.filter((f) => f.status === 'COMPLETED').length})</option>
            <option value="ALL">All Follow-ups ({invoiceFollowUps.length})</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => onOpenScheduleModal(null)}
          className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Plus className="w-4 h-4" />
          <span>Schedule Follow-up</span>
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-slate-200/80 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-blue-50 text-blue-600 flex items-center justify-center mb-3">
            <CalendarClock className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 mb-1">No follow-ups found</h3>
          <p className="text-xs text-slate-500 max-w-sm mb-4">
            Schedule payment reminders and track client follow-ups for outstanding invoices.
          </p>
          <button
            type="button"
            onClick={() => onOpenScheduleModal(null)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-xs flex items-center gap-1.5 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Schedule Follow-up</span>
          </button>
        </div>
      ) : (
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase">
                  <th className="py-3 px-4">Client / Party</th>
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4 text-right">Outstanding</th>
                  <th className="py-3 px-4">Follow-up Date</th>
                  <th className="py-3 px-4">Channel</th>
                  <th className="py-3 px-4">Notes</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((fu) => {
                  const inv = invoices.find((i) => i.id === fu.invoiceId);
                  return (
                    <tr key={fu.id} className="hover:bg-slate-50/70 transition-colors">
                      <td className="py-3 px-4 font-semibold text-slate-800">{fu.clientName}</td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        {inv ? (
                          <button
                            type="button"
                            onClick={() => onViewInvoice(inv)}
                            className="font-bold text-blue-600 hover:underline cursor-pointer"
                          >
                            {fu.invoiceNumber}
                          </button>
                        ) : (
                          <span>{fu.invoiceNumber}</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-bold text-amber-700 whitespace-nowrap">
                        {formatINR(inv ? inv.outstandingAmount : fu.outstandingAmount)}
                      </td>
                      <td className="py-3 px-4 text-slate-600 whitespace-nowrap">
                        {fu.followUpDate}
                      </td>
                      <td className="py-3 px-4 text-slate-700 font-medium">{fu.channel}</td>
                      <td className="py-3 px-4 text-slate-600 max-w-[220px] truncate">
                        {fu.notes || '—'}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`inline-flex px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                            fu.status === 'COMPLETED'
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border border-amber-200'
                          }`}
                        >
                          {fu.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1">
                          {fu.status === 'PENDING' && (
                            <button
                              type="button"
                              onClick={() =>
                                updateInvoiceFollowUp(fu.id, {
                                  status: 'COMPLETED',
                                  completedAt: new Date().toISOString(),
                                })
                              }
                              title="Mark Completed"
                              className="p-1.5 rounded-lg text-emerald-600 hover:bg-emerald-50 cursor-pointer"
                            >
                              <CheckCircle2 className="w-4 h-4" />
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => deleteInvoiceFollowUp(fu.id)}
                            title="Delete Follow-up"
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Schedule Follow-up Modal */}
      {isScheduleModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-xs animate-in fade-in">
          <div className="w-full max-w-md bg-white rounded-2xl border border-slate-200 shadow-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <div>
                <h2 className="text-base font-bold text-slate-900">Schedule Follow-up</h2>
                <p className="text-xs text-slate-500">
                  Set a reminder for an outstanding client invoice
                </p>
              </div>
              <button
                type="button"
                onClick={onCloseScheduleModal}
                className="text-slate-400 hover:text-slate-600 p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleScheduleSubmit} className="p-6 space-y-4 text-xs">
              {error && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}

              <div>
                <label className="block font-bold text-slate-700 mb-1">
                  Invoice <span className="text-rose-500">*</span>
                </label>
                <select
                  value={invoiceId}
                  onChange={(e) => setInvoiceId(e.target.value)}
                  required
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs cursor-pointer"
                >
                  <option value="" disabled>
                    Select outstanding invoice...
                  </option>
                  {pendingInvoices.map((inv) => (
                    <option key={inv.id} value={inv.id}>
                      {inv.invoiceNumber} — {inv.clientName} ({formatINR(inv.outstandingAmount)})
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-bold text-slate-700 mb-1">
                    Follow-up Date <span className="text-rose-500">*</span>
                  </label>
                  <input
                    type="date"
                    required
                    value={followUpDate}
                    onChange={(e) => setFollowUpDate(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                  />
                </div>
                <div>
                  <label className="block font-bold text-slate-700 mb-1">Channel</label>
                  <select
                    value={channel}
                    onChange={(e) =>
                      setChannel(e.target.value as 'CALL' | 'EMAIL' | 'WHATSAPP' | 'MEETING')
                    }
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 bg-white text-xs cursor-pointer"
                  >
                    <option value="CALL">Phone Call</option>
                    <option value="WHATSAPP">WhatsApp</option>
                    <option value="EMAIL">Email</option>
                    <option value="MEETING">Meeting</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-bold text-slate-700 mb-1">Notes</label>
                <textarea
                  rows={2}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Reminder notes or client commitment..."
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs"
                />
              </div>

              <div className="pt-4 border-t border-slate-100 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={onCloseScheduleModal}
                  className="px-4 py-2 rounded-xl border border-slate-200 text-slate-700 font-semibold hover:bg-slate-50 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!invoiceId}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold shadow-xs cursor-pointer"
                >
                  Save Follow-up
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

