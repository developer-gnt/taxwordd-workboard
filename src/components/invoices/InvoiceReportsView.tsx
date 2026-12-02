import React, { useState, useMemo } from 'react';
import { useApp } from '../../context/AppContext';
import { BentoKpiCard } from '../dashboard/BentoKpiCard';
import { formatINR } from './invoiceUtils';
import { IndianRupee, Wallet, Clock, Receipt, Download } from 'lucide-react';

export const InvoiceReportsView: React.FC = () => {
  const { invoices } = useApp();
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');

  const activeInvoices = useMemo(() => {
    return invoices.filter((inv) => {
      if (inv.status === 'CANCELLED') return false;
      if (dateFrom && inv.invoiceDate < dateFrom) return false;
      if (dateTo && inv.invoiceDate > dateTo) return false;
      return true;
    });
  }, [invoices, dateFrom, dateTo]);

  const totalBilled = activeInvoices.reduce((s, i) => s + i.totalAmount, 0);
  const totalCollected = activeInvoices.reduce((s, i) => s + i.paidAmount, 0);
  const totalOutstanding = activeInvoices.reduce((s, i) => s + i.outstandingAmount, 0);
  const totalTax = activeInvoices.reduce((s, i) => s + i.totalTax, 0);

  const clientBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { clientName: string; count: number; billed: number; paid: number; outstanding: number }
    >();
    for (const inv of activeInvoices) {
      const curr = map.get(inv.clientName) || {
        clientName: inv.clientName,
        count: 0,
        billed: 0,
        paid: 0,
        outstanding: 0,
      };
      curr.count += 1;
      curr.billed += inv.totalAmount;
      curr.paid += inv.paidAmount;
      curr.outstanding += inv.outstandingAmount;
      map.set(inv.clientName, curr);
    }
    return Array.from(map.values()).sort((a, b) => b.billed - a.billed);
  }, [activeInvoices]);

  const serviceBreakdown = useMemo(() => {
    const map = new Map<
      string,
      { serviceName: string; count: number; revenue: number; tax: number }
    >();
    for (const inv of activeInvoices) {
      for (const item of inv.items) {
        const key = item.serviceName || 'Other';
        const curr = map.get(key) || { serviceName: key, count: 0, revenue: 0, tax: 0 };
        curr.count += 1;
        curr.revenue += item.total;
        curr.tax += item.taxAmount;
        map.set(key, curr);
      }
    }
    return Array.from(map.values()).sort((a, b) => b.revenue - a.revenue);
  }, [activeInvoices]);

  const handleExportCsv = () => {
    const headers = [
      'Invoice Number',
      'Client Name',
      'Invoice Date',
      'Due Date',
      'Subtotal',
      'Discount',
      'Tax',
      'Total Amount',
      'Paid Amount',
      'Outstanding Amount',
      'Status',
    ];
    const rows = activeInvoices.map((inv) => [
      inv.invoiceNumber,
      `"${inv.clientName.replace(/"/g, '""')}"`,
      inv.invoiceDate,
      inv.dueDate,
      inv.subtotal,
      inv.totalDiscount,
      inv.totalTax,
      inv.totalAmount,
      inv.paidAmount,
      inv.outstandingAmount,
      inv.status,
    ]);
    const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `taxworldd-invoice-report.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4">
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-2">
          <span className="font-bold text-slate-700">Period:</span>
          <input
            type="date"
            value={dateFrom}
            onChange={(e) => setDateFrom(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
          />
          <span className="text-slate-400">to</span>
          <input
            type="date"
            value={dateTo}
            onChange={(e) => setDateTo(e.target.value)}
            className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs"
          />
          {(dateFrom || dateTo) && (
            <button
              type="button"
              onClick={() => {
                setDateFrom('');
                setDateTo('');
              }}
              className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold cursor-pointer"
            >
              Clear
            </button>
          )}
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={activeInvoices.length === 0}
          className="px-3.5 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white font-semibold shadow-xs flex items-center gap-1.5 cursor-pointer"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <BentoKpiCard
          label="Total Billed"
          value={formatINR(totalBilled)}
          subtext={`${activeInvoices.length} active invoices`}
          icon={IndianRupee}
          colorScheme="blue"
        />
        <BentoKpiCard
          label="Total Collected"
          value={formatINR(totalCollected)}
          subtext="Payments received"
          icon={Wallet}
          colorScheme="emerald"
        />
        <BentoKpiCard
          label="Pending Collections"
          value={formatINR(totalOutstanding)}
          subtext="Receivables outstanding"
          icon={Clock}
          colorScheme="amber"
        />
        <BentoKpiCard
          label="Total GST / Tax"
          value={formatINR(totalTax)}
          subtext="Tax billed in period"
          icon={Receipt}
          colorScheme="slate"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Client-wise Summary */}
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-100 font-bold text-sm text-slate-900">
            Client-wise Revenue & Collections
          </div>
          {clientBreakdown.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">No data for selected period.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-2.5 px-4">Client</th>
                    <th className="py-2.5 px-4 text-center">Invoices</th>
                    <th className="py-2.5 px-4 text-right">Billed</th>
                    <th className="py-2.5 px-4 text-right">Collected</th>
                    <th className="py-2.5 px-4 text-right">Due</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {clientBreakdown.map((row) => (
                    <tr key={row.clientName} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4 font-semibold text-slate-800">{row.clientName}</td>
                      <td className="py-2.5 px-4 text-center text-slate-600">{row.count}</td>
                      <td className="py-2.5 px-4 text-right font-semibold text-slate-900">
                        {formatINR(row.billed)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-emerald-700 font-medium">
                        {formatINR(row.paid)}
                      </td>
                      <td className="py-2.5 px-4 text-right text-amber-700 font-bold">
                        {formatINR(row.outstanding)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>

        {/* Service-wise Summary */}
        <div className="rounded-2xl bg-white border border-slate-200/80 shadow-xs overflow-hidden">
          <div className="px-4 py-3.5 border-b border-slate-100 font-bold text-sm text-slate-900">
            Service-wise Revenue Breakdown
          </div>
          {serviceBreakdown.length === 0 ? (
            <div className="p-8 text-center text-xs text-slate-400">No data for selected period.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left border-collapse text-xs">
                <thead>
                  <tr className="bg-slate-50/70 border-b border-slate-100 text-[11px] font-bold text-slate-500 uppercase">
                    <th className="py-2.5 px-4">Service</th>
                    <th className="py-2.5 px-4 text-center">Line Items</th>
                    <th className="py-2.5 px-4 text-right">Tax</th>
                    <th className="py-2.5 px-4 text-right">Total Revenue</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {serviceBreakdown.map((row) => (
                    <tr key={row.serviceName} className="hover:bg-slate-50/70">
                      <td className="py-2.5 px-4 font-semibold text-slate-800">{row.serviceName}</td>
                      <td className="py-2.5 px-4 text-center text-slate-600">{row.count}</td>
                      <td className="py-2.5 px-4 text-right text-slate-600">
                        {formatINR(row.tax)}
                      </td>
                      <td className="py-2.5 px-4 text-right font-bold text-slate-900">
                        {formatINR(row.revenue)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

