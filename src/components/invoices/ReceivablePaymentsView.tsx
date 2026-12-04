import React, { useState, useMemo } from 'react';
import { Invoice } from '../../types';
import { useApp } from '../../context/AppContext';
import { BentoKpiCard } from '../dashboard/BentoKpiCard';
import { formatINR, getEffectiveInvoiceStatus, InvoiceStatusBadge } from './invoiceUtils';
import { getLocalDateString } from '../../utils/dateUtils';
import {
  Search,
  Wallet,
  AlertTriangle,
  Clock,
  CalendarClock,
  CheckCircle2,
  X,
  MessageCircle,
} from 'lucide-react';

interface ReceivablePaymentsViewProps {
  onRecordPayment: (invoice: Invoice) => void;
  onScheduleFollowUp: (invoice: Invoice) => void;
  onViewInvoice: (invoice: Invoice) => void;
}

type ReceivableFilter = 'ALL' | 'OVERDUE' | 'PARTIAL' | 'UNPAID';

function getDaysDiff(dueDate: string, today: string): number {
  const due = new Date(`${dueDate}T00:00:00`);
  const now = new Date(`${today}T00:00:00`);
  return Math.round((due.getTime() - now.getTime()) / (1000 * 60 * 60 * 24));
}

export const ReceivablePaymentsView: React.FC<ReceivablePaymentsViewProps> = ({
  onRecordPayment,
  onScheduleFollowUp,
  onViewInvoice,
}) => {
  const { invoices, projects, showToast } = useApp();
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<ReceivableFilter>('ALL');

  const formatWhatsAppPhone = (raw?: string): string => {
    if (!raw) return '';
    const digits = raw.replace(/\D/g, '');
    if (digits.length === 10) return `91${digits}`;
    if (digits.length === 11 && digits.startsWith('0')) return `91${digits.slice(1)}`;
    return digits;
  };

  const handleWhatsAppFollowUp = (inv: Invoice) => {
    const party = projects.find(
      (p) =>
        p.id === inv.projectId ||
        p.projectName.toLowerCase() === inv.clientName.toLowerCase()
    );
    const rawNumber =
      inv.whatsappNumber ||
      party?.whatsappNumber ||
      inv.contactNumber ||
      party?.contactNumber;
    const phone = formatWhatsAppPhone(rawNumber);

    const message = `Hello ${inv.clientName},\n\nThis is a gentle reminder regarding your pending invoice *${inv.invoiceNumber}* (Due Date: ${inv.dueDate}).\n\nPending Amount: *${formatINR(inv.outstandingAmount)}*\n\nPlease clear this due at your earliest convenience. Thank you!`;

    if (!phone) {
      showToast(
        'No WhatsApp Number Saved',
        `Add a WhatsApp number for "${inv.clientName}" in Parties to pre-fill the contact.`,
        'info'
      );
    }

    const url = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(message)}`
      : `https://wa.me/?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank', 'noopener,noreferrer');
  };

  const today = getLocalDateString();

  // All active invoices that still have a balance left to collect
  const receivables = useMemo(() => {
    return invoices
      .filter(
        (inv) =>
          inv.status !== 'CANCELLED' &&
          inv.status !== 'DRAFT' &&
          inv.outstandingAmount > 0
      )
      .sort((a, b) => a.dueDate.localeCompare(b.dueDate));
  }, [invoices]);

  const totalDueAmount = receivables.reduce((sum, inv) => sum + inv.outstandingAmount, 0);

  const overdueItems = receivables.filter(
    (inv) => getEffectiveInvoiceStatus(inv) === 'OVERDUE'
  );
  const overdueAmount = overdueItems.reduce((sum, inv) => sum + inv.outstandingAmount, 0);

  const upcomingItems = receivables.filter(
    (inv) => getEffectiveInvoiceStatus(inv) !== 'OVERDUE'
  );
  const upcomingAmount = upcomingItems.reduce((sum, inv) => sum + inv.outstandingAmount, 0);

  const filtered = useMemo(() => {
    return receivables.filter((inv) => {
      const eff = getEffectiveInvoiceStatus(inv);
      if (filter === 'OVERDUE' && eff !== 'OVERDUE') return false;
      if (filter === 'PARTIAL' && inv.paidAmount <= 0) return false;
      if (filter === 'UNPAID' && inv.paidAmount > 0) return false;

      if (search.trim()) {
        const q = search.toLowerCase().trim();
        const matchInv = inv.invoiceNumber.toLowerCase().includes(q);
        const matchClient = inv.clientName.toLowerCase().includes(q);
        if (!matchInv && !matchClient) return false;
      }
      return true;
    });
  }, [receivables, filter, search]);

  const filterTabs: { id: ReceivableFilter; label: string }[] = [
    { id: 'ALL', label: `All Due (${receivables.length})` },
    { id: 'OVERDUE', label: `Overdue (${overdueItems.length})` },
    {
      id: 'PARTIAL',
      label: `Partial (${receivables.filter((i) => i.paidAmount > 0).length})`,
    },
    {
      id: 'UNPAID',
      label: `Unpaid (${receivables.filter((i) => i.paidAmount === 0).length})`,
    },
  ];

  return (
    <div className="space-y-4">
      {/* KPI Summary Row */}
      <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 sm:gap-4">
        <div className="col-span-2 sm:col-span-1">
          <BentoKpiCard
            label="Total Receivable"
            value={formatINR(totalDueAmount)}
            subtext={`${receivables.length} ${receivables.length === 1 ? 'payment' : 'payments'} left to collect`}
            icon={Wallet}
            colorScheme="blue"
          />
        </div>
        <BentoKpiCard
          label="Overdue Balance"
          value={formatINR(overdueAmount)}
          subtext={`${overdueItems.length} ${overdueItems.length === 1 ? 'invoice' : 'invoices'} past due`}
          icon={AlertTriangle}
          colorScheme="rose"
          isUrgent={overdueItems.length > 0}
        />
        <BentoKpiCard
          label="Upcoming Due"
          value={formatINR(upcomingAmount)}
          subtext={`${upcomingItems.length} within due date`}
          icon={Clock}
          colorScheme="amber"
        />
      </div>

      {/* Search & Filter Bar */}
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="Search by invoice # or client name..."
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

        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 overflow-x-auto no-scrollbar sm:flex-wrap">
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`px-3 py-1 rounded-lg text-xs whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                filter === tab.id
                  ? 'font-bold bg-white text-slate-900 shadow-xs'
                  : 'font-semibold text-slate-600 hover:text-slate-900'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Receivables Table */}
      {filtered.length === 0 ? (
        <div className="p-12 rounded-2xl bg-white border border-slate-200/80 text-center flex flex-col items-center">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-emerald-600 flex items-center justify-center mb-3">
            <CheckCircle2 className="w-6 h-6" />
          </div>
          <h3 className="text-sm font-bold text-slate-800 mb-1">
            {receivables.length === 0
              ? 'All payments collected!'
              : 'No matching receivables'}
          </h3>
          <p className="text-xs text-slate-500 max-w-sm">
            {receivables.length === 0
              ? 'There are no pending or overdue invoice balances left to collect right now.'
              : 'Try adjusting your search or filter to see other due payments.'}
          </p>
        </div>
      ) : (
        <>
          {/* Mobile Cards View */}
          <div className="md:hidden space-y-3">
            {filtered.map((inv) => {
              const eff = getEffectiveInvoiceStatus(inv);
              const daysDiff = inv.dueDate ? getDaysDiff(inv.dueDate, today) : null;

              return (
                <div
                  key={inv.id}
                  className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-xs space-y-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2 flex-wrap">
                        <button
                          type="button"
                          onClick={() => onViewInvoice(inv)}
                          className="text-xs font-bold text-blue-600 hover:underline cursor-pointer"
                        >
                          {inv.invoiceNumber}
                        </button>
                        {daysDiff !== null && daysDiff < 0 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200/70">
                            {Math.abs(daysDiff)}d overdue
                          </span>
                        )}
                        {daysDiff === 0 && (
                          <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200/70">
                            Due today
                          </span>
                        )}
                      </div>
                      <p className="text-sm font-bold text-slate-900 mt-1 truncate">
                        {inv.clientName}
                      </p>
                    </div>
                    <InvoiceStatusBadge status={eff} />
                  </div>

                  <div className="grid grid-cols-3 gap-2 p-2.5 rounded-xl bg-slate-50/80 border border-slate-100 text-[11px]">
                    <div>
                      <span className="text-slate-400 block">Total</span>
                      <span className="font-semibold text-slate-700">{formatINR(inv.totalAmount)}</span>
                    </div>
                    <div>
                      <span className="text-slate-400 block">Paid</span>
                      <span className="font-semibold text-emerald-700">{formatINR(inv.paidAmount)}</span>
                    </div>
                    <div className="text-right">
                      <span className="text-slate-400 block">Balance Due</span>
                      <span className="font-extrabold text-amber-700">{formatINR(inv.outstandingAmount)}</span>
                    </div>
                  </div>

                  <div className="flex items-center justify-between gap-2 pt-1">
                    <span className="text-[11px] text-slate-500">Due {inv.dueDate}</span>
                    <div className="flex items-center gap-1.5">
                      <button
                        type="button"
                        onClick={() => onRecordPayment(inv)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-semibold shadow-2xs transition-colors cursor-pointer"
                      >
                        <Wallet className="w-3.5 h-3.5" />
                        <span>Collect</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleWhatsAppFollowUp(inv)}
                        className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-emerald-200 bg-emerald-50/80 text-emerald-700 hover:bg-emerald-100 text-xs font-semibold transition-colors cursor-pointer"
                      >
                        <MessageCircle className="w-3.5 h-3.5" />
                        <span>WhatsApp</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => onScheduleFollowUp(inv)}
                        title="Schedule Follow-up"
                        className="p-1.5 rounded-xl border border-slate-200 text-slate-600 hover:text-amber-700 hover:border-amber-300 hover:bg-amber-50/50 transition-colors cursor-pointer"
                      >
                        <CalendarClock className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Desktop Table View */}
          <div className="hidden md:block rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50/80 border-b border-slate-200/80 text-[11px] font-bold text-slate-500 uppercase">
                  <th className="py-3 px-4">Invoice #</th>
                  <th className="py-3 px-4">Client / Party</th>
                  <th className="py-3 px-4">Due Date</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4 text-right">Paid</th>
                  <th className="py-3 px-4 text-right">Balance Due</th>
                  <th className="py-3 px-4 text-center">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.map((inv) => {
                  const eff = getEffectiveInvoiceStatus(inv);
                  const daysDiff = inv.dueDate ? getDaysDiff(inv.dueDate, today) : null;

                  return (
                    <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-4 whitespace-nowrap">
                        <button
                          type="button"
                          onClick={() => onViewInvoice(inv)}
                          className="font-bold text-blue-600 hover:underline cursor-pointer"
                        >
                          {inv.invoiceNumber}
                        </button>
                      </td>
                      <td className="py-3 px-4 font-medium text-slate-800 max-w-[200px] truncate">
                        {inv.clientName}
                      </td>
                      <td className="py-3 px-4 whitespace-nowrap">
                        <div className="flex items-center gap-2">
                          <span className="text-slate-700">{inv.dueDate}</span>
                          {daysDiff !== null && daysDiff < 0 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200/70">
                              {Math.abs(daysDiff)}d overdue
                            </span>
                          )}
                          {daysDiff === 0 && (
                            <span className="text-[10px] font-bold px-1.5 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200/70">
                              Due today
                            </span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4 text-right text-slate-600 whitespace-nowrap">
                        {formatINR(inv.totalAmount)}
                      </td>
                      <td className="py-3 px-4 text-right text-emerald-700 font-medium whitespace-nowrap">
                        {formatINR(inv.paidAmount)}
                      </td>
                      <td className="py-3 px-4 text-right font-extrabold text-amber-700 whitespace-nowrap">
                        {formatINR(inv.outstandingAmount)}
                      </td>
                      <td className="py-3 px-4 text-center whitespace-nowrap">
                        <InvoiceStatusBadge status={eff} />
                      </td>
                      <td className="py-3 px-4 text-right whitespace-nowrap">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => onRecordPayment(inv)}
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-semibold shadow-2xs transition-colors cursor-pointer"
                          >
                            <Wallet className="w-3 h-3" />
                            <span>Collect</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleWhatsAppFollowUp(inv)}
                            title="Follow up on WhatsApp"
                            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg border border-emerald-200 bg-emerald-50/80 text-emerald-700 hover:bg-emerald-100 text-[11px] font-semibold transition-colors cursor-pointer"
                          >
                            <MessageCircle className="w-3 h-3" />
                            <span>WhatsApp</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => onScheduleFollowUp(inv)}
                            title="Schedule Follow-up"
                            className="p-1.5 rounded-lg border border-slate-200 text-slate-600 hover:text-amber-700 hover:border-amber-300 hover:bg-amber-50/50 transition-colors cursor-pointer"
                          >
                            <CalendarClock className="w-3.5 h-3.5" />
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
        </>
      )}
    </div>
  );
};
