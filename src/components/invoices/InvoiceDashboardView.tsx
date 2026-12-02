import React from 'react';
import { Invoice } from '../../types';
import { useApp } from '../../context/AppContext';
import { BentoKpiCard } from '../dashboard/BentoKpiCard';
import { formatINR, getEffectiveInvoiceStatus, InvoiceStatusBadge } from './invoiceUtils';
import {
  FileText,
  CheckCircle2,
  Clock,
  AlertTriangle,
  IndianRupee,
  Wallet,
  ArrowRight,
  CalendarClock,
} from 'lucide-react';

export type InvoiceTab =
  | 'dashboard'
  | 'all'
  | 'create'
  | 'details'
  | 'payments'
  | 'followups'
  | 'reports'
  | 'settings';

interface InvoiceDashboardViewProps {
  onNavigateTab: (tab: InvoiceTab) => void;
  onViewInvoice: (invoice: Invoice) => void;
}

export const InvoiceDashboardView: React.FC<InvoiceDashboardViewProps> = ({
  onNavigateTab,
  onViewInvoice,
}) => {
  const { invoices, invoicePayments, invoiceFollowUps } = useApp();

  const activeInvoices = invoices.filter((inv) => inv.status !== 'CANCELLED');

  const totalInvoices = invoices.length;
  const paidInvoices = invoices.filter((inv) => getEffectiveInvoiceStatus(inv) === 'PAID').length;
  const overdueInvoices = invoices.filter(
    (inv) => getEffectiveInvoiceStatus(inv) === 'OVERDUE'
  ).length;
  const pendingInvoices = invoices.filter((inv) => {
    const eff = getEffectiveInvoiceStatus(inv);
    return eff === 'SENT' || eff === 'PARTIAL' || eff === 'DRAFT';
  }).length;

  const totalInvoiceAmount = activeInvoices.reduce((sum, inv) => sum + inv.totalAmount, 0);
  const totalAmountReceived = activeInvoices.reduce((sum, inv) => sum + inv.paidAmount, 0);
  const outstandingAmount = activeInvoices.reduce((sum, inv) => sum + inv.outstandingAmount, 0);

  const recentInvoices = [...invoices]
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const recentPayments = [...invoicePayments]
    .sort((a, b) => b.paymentDate.localeCompare(a.paymentDate) || b.createdAt.localeCompare(a.createdAt))
    .slice(0, 5);

  const upcomingFollowUps = [...invoiceFollowUps]
    .filter((f) => f.status === 'PENDING')
    .sort((a, b) => a.followUpDate.localeCompare(b.followUpDate))
    .slice(0, 5);

  return (
    <div className="space-y-4">
      {/* Count Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <BentoKpiCard
          label="Total Invoices"
          value={totalInvoices}
          subtext="All generated invoices"
          icon={FileText}
          colorScheme="blue"
          onClick={() => onNavigateTab('all')}
        />
        <BentoKpiCard
          label="Paid Invoices"
          value={paidInvoices}
          subtext="Settled in full"
          icon={CheckCircle2}
          colorScheme="emerald"
          onClick={() => onNavigateTab('all')}
        />
        <BentoKpiCard
          label="Pending Invoices"
          value={pendingInvoices}
          subtext="Awaiting or partial payment"
          icon={Clock}
          colorScheme="amber"
          onClick={() => onNavigateTab('all')}
        />
        <BentoKpiCard
          label="Overdue Invoices"
          value={overdueInvoices}
          subtext="Past due date"
          icon={AlertTriangle}
          colorScheme="rose"
          isUrgent={overdueInvoices > 0}
          onClick={() => onNavigateTab('all')}
        />
      </div>

      {/* Financial Summary Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <BentoKpiCard
          label="Total Invoice Amount"
          value={formatINR(totalInvoiceAmount)}
          subtext="Excluding cancelled invoices"
          icon={IndianRupee}
          colorScheme="slate"
        />
        <BentoKpiCard
          label="Total Amount Received"
          value={formatINR(totalAmountReceived)}
          subtext="Collected across all payments"
          icon={Wallet}
          colorScheme="emerald"
          onClick={() => onNavigateTab('payments')}
        />
        <BentoKpiCard
          label="Outstanding Amount"
          value={formatINR(outstandingAmount)}
          subtext="Pending client collections"
          icon={CalendarClock}
          colorScheme="amber"
          onClick={() => onNavigateTab('followups')}
        />
      </div>

      {/* Three Key Tables: Recent Invoices, Recent Payments, Upcoming Follow-ups */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* A. Recent Invoices */}
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recent Invoices</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('all')}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto flex-1">
            {recentInvoices.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No invoices created yet.
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-2.5 px-3.5">Invoice #</th>
                    <th className="py-2.5 px-3.5">Client</th>
                    <th className="py-2.5 px-3.5 text-right">Amount</th>
                    <th className="py-2.5 px-3.5 text-right">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentInvoices.map((inv) => (
                    <tr
                      key={inv.id}
                      onClick={() => onViewInvoice(inv)}
                      className="hover:bg-slate-50/80 transition-colors cursor-pointer"
                    >
                      <td className="py-2.5 px-3.5 font-bold text-blue-600 whitespace-nowrap">
                        {inv.invoiceNumber}
                      </td>
                      <td className="py-2.5 px-3.5 text-slate-700 font-medium truncate max-w-[120px]">
                        {inv.clientName}
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-semibold text-slate-900 whitespace-nowrap">
                        {formatINR(inv.totalAmount)}
                      </td>
                      <td className="py-2.5 px-3.5 text-right whitespace-nowrap">
                        <InvoiceStatusBadge status={getEffectiveInvoiceStatus(inv)} />
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* B. Recent Payments */}
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Recent Payments</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('payments')}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto flex-1">
            {recentPayments.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No payments recorded yet.
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-2.5 px-3.5">Payment ID</th>
                    <th className="py-2.5 px-3.5">Client</th>
                    <th className="py-2.5 px-3.5 text-right">Amount</th>
                    <th className="py-2.5 px-3.5 text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {recentPayments.map((pay) => (
                    <tr key={pay.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3.5 font-bold text-slate-800 whitespace-nowrap">
                        {pay.paymentNumber}
                      </td>
                      <td className="py-2.5 px-3.5 text-slate-700 font-medium truncate max-w-[120px]">
                        {pay.clientName}
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-semibold text-emerald-700 whitespace-nowrap">
                        {formatINR(pay.amount)}
                      </td>
                      <td className="py-2.5 px-3.5 text-right text-slate-500 whitespace-nowrap">
                        {pay.paymentDate}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>

        {/* C. Upcoming Follow-ups */}
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden flex flex-col">
          <div className="px-4 py-3.5 border-b border-slate-100 flex items-center justify-between">
            <h3 className="text-sm font-bold text-slate-900">Upcoming Follow-ups</h3>
            <button
              type="button"
              onClick={() => onNavigateTab('followups')}
              className="text-xs font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1 cursor-pointer"
            >
              <span>View All</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <div className="overflow-x-auto flex-1">
            {upcomingFollowUps.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No upcoming follow-ups scheduled.
              </div>
            ) : (
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-2.5 px-3.5">Client</th>
                    <th className="py-2.5 px-3.5">Invoice #</th>
                    <th className="py-2.5 px-3.5 text-right">Due Amt</th>
                    <th className="py-2.5 px-3.5 text-right">Follow-up</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {upcomingFollowUps.map((fu) => (
                    <tr key={fu.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-2.5 px-3.5 text-slate-800 font-medium truncate max-w-[110px]">
                        {fu.clientName}
                      </td>
                      <td className="py-2.5 px-3.5 font-bold text-blue-600 whitespace-nowrap">
                        {fu.invoiceNumber}
                      </td>
                      <td className="py-2.5 px-3.5 text-right font-semibold text-amber-700 whitespace-nowrap">
                        {formatINR(fu.outstandingAmount)}
                      </td>
                      <td className="py-2.5 px-3.5 text-right text-slate-500 whitespace-nowrap">
                        {fu.followUpDate}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

