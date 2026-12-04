import React, { useState } from 'react';
import { Invoice } from '../../types';
import { useApp } from '../../context/AppContext';
import { InvoiceDashboardView, InvoiceTab } from './InvoiceDashboardView';
import { AllInvoicesView } from './AllInvoicesView';
import { CreateInvoiceView } from './CreateInvoiceView';
import { InvoiceDetailsView } from './InvoiceDetailsView';
import { PaymentManagementView } from './PaymentManagementView';
import { ReceivablePaymentsView } from './ReceivablePaymentsView';
import { PaymentFollowUpsView } from './PaymentFollowUpsView';
import { InvoiceReportsView } from './InvoiceReportsView';
import { InvoiceSettingsView } from './InvoiceSettingsView';
import { RecordPaymentModal } from './RecordPaymentModal';
import {
  LayoutDashboard,
  FileText,
  Plus,
  Wallet,
  CalendarClock,
  BarChart3,
  Settings,
  IndianRupee,
} from 'lucide-react';

export const InvoiceManagementView: React.FC = () => {
  const { invoices } = useApp();

  const [activeTab, setActiveTab] = useState<InvoiceTab>('dashboard');
  const [selectedInvoiceId, setSelectedInvoiceId] = useState<string | null>(null);
  const [editingInvoice, setEditingInvoice] = useState<Invoice | null>(null);

  const [paymentModalInvoice, setPaymentModalInvoice] = useState<Invoice | null>(null);
  const [isPaymentModalOpen, setIsPaymentModalOpen] = useState(false);

  const [followUpModalInvoice, setFollowUpModalInvoice] = useState<Invoice | null>(null);
  const [isFollowUpModalOpen, setIsFollowUpModalOpen] = useState(false);

  const selectedInvoice =
    invoices.find((inv) => inv.id === selectedInvoiceId) || null;

  const handleViewInvoice = (inv: Invoice) => {
    setSelectedInvoiceId(inv.id);
    setActiveTab('details');
  };

  const handleOpenCreate = () => {
    setEditingInvoice(null);
    setActiveTab('create');
  };

  const handleOpenEdit = (inv: Invoice) => {
    setEditingInvoice(inv);
    setActiveTab('create');
  };

  const handleOpenRecordPayment = (inv: Invoice | null) => {
    setPaymentModalInvoice(inv);
    setIsPaymentModalOpen(true);
  };

  const handleOpenScheduleFollowUp = (inv: Invoice | null) => {
    setFollowUpModalInvoice(inv);
    setIsFollowUpModalOpen(true);
    if (activeTab !== 'followups') {
      setActiveTab('followups');
    }
  };

  const navTabs: { id: InvoiceTab; label: string; icon: React.ComponentType<{ className?: string }> }[] = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'all', label: 'All Invoices', icon: FileText },
    { id: 'receivables', label: 'Receivables', icon: IndianRupee },
    { id: 'payments', label: 'Payments', icon: Wallet },
    { id: 'followups', label: 'Follow-ups', icon: CalendarClock },
    { id: 'reports', label: 'Reports', icon: BarChart3 },
    { id: 'settings', label: 'Settings', icon: Settings },
  ];

  return (
    <div className="space-y-4 pb-20 sm:pb-6">
      {/* Sub-navigation Tabs Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 sm:gap-3 border-b border-slate-200/80 pb-2.5">
        <div className="flex items-center gap-1 p-1 rounded-xl bg-slate-100/90 border border-slate-200/60 overflow-x-auto no-scrollbar sm:flex-wrap">
          {navTabs.map((tab) => {
            const Icon = tab.icon;
            const isActive =
              activeTab === tab.id ||
              (tab.id === 'all' && activeTab === 'details');
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs whitespace-nowrap shrink-0 transition-all cursor-pointer ${
                  isActive
                    ? 'font-bold bg-white text-blue-700 shadow-xs'
                    : 'font-semibold text-slate-600 hover:text-slate-900 hover:bg-slate-200/50'
                }`}
              >
                <Icon className={`w-3.5 h-3.5 ${isActive ? 'text-blue-600' : 'text-slate-500'}`} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </div>

        {activeTab !== 'create' && (
          <button
            type="button"
            onClick={handleOpenCreate}
            className="w-full sm:w-auto justify-center px-3.5 py-2 sm:py-1.5 rounded-xl bg-blue-600 hover:bg-blue-700 active:scale-[0.98] text-white font-semibold text-xs shadow-xs transition-all flex items-center gap-1.5 whitespace-nowrap cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4" />
            <span>Create Invoice</span>
          </button>
        )}
      </div>

      {/* Active Sub-page */}
      {activeTab === 'dashboard' && (
        <InvoiceDashboardView
          onNavigateTab={setActiveTab}
          onViewInvoice={handleViewInvoice}
          onCreateInvoice={handleOpenCreate}
          onRecordPayment={() => handleOpenRecordPayment(null)}
        />
      )}

      {activeTab === 'all' && (
        <AllInvoicesView
          onCreateInvoice={handleOpenCreate}
          onViewInvoice={handleViewInvoice}
          onEditInvoice={handleOpenEdit}
          onRecordPayment={handleOpenRecordPayment}
        />
      )}

      {activeTab === 'create' && (
        <CreateInvoiceView
          editingInvoice={editingInvoice}
          onCancel={() => {
            setEditingInvoice(null);
            setActiveTab(selectedInvoice ? 'details' : 'all');
          }}
          onSaved={(saved) => {
            setEditingInvoice(null);
            setSelectedInvoiceId(saved.id);
            setActiveTab('details');
          }}
        />
      )}

      {activeTab === 'details' && selectedInvoice && (
        <InvoiceDetailsView
          invoice={selectedInvoice}
          onBack={() => setActiveTab('all')}
          onEdit={handleOpenEdit}
          onRecordPayment={handleOpenRecordPayment}
          onScheduleFollowUp={handleOpenScheduleFollowUp}
        />
      )}

      {activeTab === 'details' && !selectedInvoice && (
        <AllInvoicesView
          onCreateInvoice={handleOpenCreate}
          onViewInvoice={handleViewInvoice}
          onEditInvoice={handleOpenEdit}
          onRecordPayment={handleOpenRecordPayment}
        />
      )}

      {activeTab === 'receivables' && (
        <ReceivablePaymentsView
          onRecordPayment={handleOpenRecordPayment}
          onScheduleFollowUp={handleOpenScheduleFollowUp}
          onViewInvoice={handleViewInvoice}
        />
      )}

      {activeTab === 'payments' && (
        <PaymentManagementView
          onOpenRecordPayment={handleOpenRecordPayment}
          onViewInvoice={handleViewInvoice}
        />
      )}

      {activeTab === 'followups' && (
        <PaymentFollowUpsView
          preselectedInvoice={followUpModalInvoice}
          isScheduleModalOpen={isFollowUpModalOpen}
          onOpenScheduleModal={(inv) => {
            setFollowUpModalInvoice(inv);
            setIsFollowUpModalOpen(true);
          }}
          onCloseScheduleModal={() => {
            setIsFollowUpModalOpen(false);
            setFollowUpModalInvoice(null);
          }}
          onViewInvoice={handleViewInvoice}
        />
      )}

      {activeTab === 'reports' && <InvoiceReportsView />}

      {activeTab === 'settings' && <InvoiceSettingsView />}

      {/* Global Record Payment Modal */}
      <RecordPaymentModal
        invoice={paymentModalInvoice}
        isOpen={isPaymentModalOpen}
        onClose={() => {
          setIsPaymentModalOpen(false);
          setPaymentModalInvoice(null);
        }}
      />
    </div>
  );
};

