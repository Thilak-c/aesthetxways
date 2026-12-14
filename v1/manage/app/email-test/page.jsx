'use client';

import { useState, useEffect, useCallback } from 'react';
import { Mail, Send, Monitor, Smartphone, RefreshCw, CheckCircle2, AlertCircle } from 'lucide-react';

const EMAIL_TABS = [
  { id: 'admin_order', label: 'Admin Order Email', desc: 'Sent to admin on every online order' },
  { id: 'customer_order', label: 'Customer Order Email', desc: 'Sent to customer when an online order is placed' },
  { id: 'cod_vote', label: 'COD Vote Email', desc: 'Sent to admin whenever a shopper votes for COD' },
  { id: 'admin_bill', label: 'Admin Bill Email', desc: 'Sent to admin on every new POS bill' },
  { id: 'customer_bill', label: 'Customer Bill Email', desc: 'Sent to customer when bill email is filled' },
];

export default function EmailTestPage() {
  const [activeTab, setActiveTab] = useState('cod_vote');
  const [viewport, setViewport] = useState('desktop'); // 'desktop' | 'mobile'
  const [previews, setPreviews] = useState({});
  const [recentOrders, setRecentOrders] = useState([]);
  const [recentBills, setRecentBills] = useState([]);
  const [recentVotes, setRecentVotes] = useState([]);
  const [selectedOrderId, setSelectedOrderId] = useState('');
  const [selectedBillNumber, setSelectedBillNumber] = useState('');
  const [selectedVoteId, setSelectedVoteId] = useState('');
  const [recipientEmail, setRecipientEmail] = useState('thilak8797@gmail.com');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [sendStatus, setSendStatus] = useState(null);

  const loadPreviews = useCallback(async (orderId = '', billNumber = '', voteId = '') => {
    setLoading(true);
    try {
      const qs = new URLSearchParams();
      if (orderId) qs.set('orderId', orderId);
      if (billNumber) qs.set('billNumber', billNumber);
      if (voteId) qs.set('voteId', voteId);
      const res = await fetch(`/api/email-test?${qs.toString()}`, { cache: 'no-store' });
      const data = await res.json();
      if (data.success) {
        setPreviews(data.previews || {});
        setRecentOrders(data.recentOrders || []);
        setRecentBills(data.recentBills || []);
        setRecentVotes(data.recentVotes || []);
        if (!orderId && data.orderId) setSelectedOrderId(data.orderId);
        if (!billNumber && data.billNumber) setSelectedBillNumber(data.billNumber);
        if (!voteId && data.voteId) setSelectedVoteId(data.voteId);
      }
    } catch (err) {
      console.error('Failed loading email previews:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadPreviews();
  }, [loadPreviews]);

  const handleOrderChange = (newId) => {
    setSelectedOrderId(newId);
    loadPreviews(newId, selectedBillNumber, selectedVoteId);
  };

  const handleBillChange = (newBill) => {
    setSelectedBillNumber(newBill);
    loadPreviews(selectedOrderId, newBill, selectedVoteId);
  };

  const handleVoteChange = (newVoteId) => {
    setSelectedVoteId(newVoteId);
    loadPreviews(selectedOrderId, selectedBillNumber, newVoteId);
  };

  const handleSendTest = async (e) => {
    e?.preventDefault();
    if (!recipientEmail.trim()) return;
    setSending(true);
    setSendStatus(null);
    try {
      const res = await fetch('/api/email-test', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          type: activeTab,
          to: recipientEmail.trim(),
          orderId: selectedOrderId,
          billNumber: selectedBillNumber,
          voteId: selectedVoteId,
        }),
      });
      const json = await res.json();
      if (res.ok && json.success) {
        setSendStatus({ ok: true, text: `Sent "${json.subject}" to ${json.to}` });
      } else {
        setSendStatus({ ok: false, text: json.error || 'Failed to send test email' });
      }
    } catch (err) {
      setSendStatus({ ok: false, text: err.message });
    } finally {
      setSending(false);
    }
  };

  const activePreview = previews[activeTab];
  const isOrderTab = activeTab === 'admin_order' || activeTab === 'customer_order';
  const isVoteTab = activeTab === 'cod_vote';

  return (
    <div className="min-h-screen bg-[#f6f6f6] text-[#111111] p-4 sm:p-6">
      <div className="max-w-5xl mx-auto space-y-4">
        {/* Header Bar */}
        <div className="bg-white border border-neutral-200 rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#111111] text-white flex items-center justify-center shrink-0">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <h1 className="text-[18px] font-semibold tracking-tight text-[#111111]">Email Test</h1>
              <p className="text-[12.5px] text-neutral-500">
                Preview live Order &amp; Billing emails and send tests to your inbox
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="inline-flex rounded-lg border border-neutral-200 bg-neutral-50 p-0.5">
              <button
                type="button"
                onClick={() => setViewport('desktop')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium cursor-pointer transition-colors ${
                  viewport === 'desktop' ? 'bg-[#111111] text-white' : 'text-neutral-600 hover:text-black'
                }`}
              >
                <Monitor className="w-3.5 h-3.5" />
                Desktop
              </button>
              <button
                type="button"
                onClick={() => setViewport('mobile')}
                className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-md text-[12px] font-medium cursor-pointer transition-colors ${
                  viewport === 'mobile' ? 'bg-[#111111] text-white' : 'text-neutral-600 hover:text-black'
                }`}
              >
                <Smartphone className="w-3.5 h-3.5" />
                Mobile
              </button>
            </div>

            <button
              type="button"
              onClick={() => loadPreviews(selectedOrderId, selectedBillNumber, selectedVoteId)}
              className="p-2 rounded-lg border border-neutral-200 bg-white hover:bg-neutral-50 text-neutral-600 hover:text-black cursor-pointer"
              title="Refresh preview data"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
          </div>
        </div>

        {/* Template Tabs & Controls */}
        <div className="bg-white border border-neutral-200 rounded-xl p-4 space-y-4">
          <div className="flex flex-wrap items-center gap-2">
            {EMAIL_TABS.map((tab) => {
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => {
                    setActiveTab(tab.id);
                    setSendStatus(null);
                  }}
                  className={`px-3.5 py-2 rounded-lg text-[13px] font-medium transition-colors cursor-pointer border ${
                    isActive
                      ? 'bg-[#111111] text-white border-[#111111]'
                      : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-400'
                  }`}
                >
                  {tab.label}
                </button>
              );
            })}
          </div>

          <div className="grid grid-cols-1 md:grid-cols-12 gap-3 pt-2 border-t border-neutral-100 items-end">
            <div className="md:col-span-4">
              <label className="block text-[11px] font-medium uppercase tracking-wider text-neutral-500 mb-1">
                {isVoteTab ? 'Sample COD Vote' : (isOrderTab ? 'Sample Order' : 'Sample Bill')}
              </label>
              {isVoteTab ? (
                <select
                  value={selectedVoteId}
                  onChange={(e) => handleVoteChange(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-neutral-300 bg-white text-[13px] text-[#111111] outline-none focus:border-[#111111]"
                >
                  {recentVotes.map((v) => (
                    <option key={v.voteId} value={v.voteId}>
                      {v.label}
                    </option>
                  ))}
                </select>
              ) : isOrderTab ? (
                <select
                  value={selectedOrderId}
                  onChange={(e) => handleOrderChange(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-neutral-300 bg-white text-[13px] text-[#111111] outline-none focus:border-[#111111]"
                >
                  {recentOrders.map((o) => (
                    <option key={o.orderId} value={o.orderId}>
                      {o.label}
                    </option>
                  ))}
                </select>
              ) : (
                <select
                  value={selectedBillNumber}
                  onChange={(e) => handleBillChange(e.target.value)}
                  className="w-full h-9 px-3 rounded-lg border border-neutral-300 bg-white text-[13px] text-[#111111] outline-none focus:border-[#111111]"
                >
                  {recentBills.map((b) => (
                    <option key={b.billNumber} value={b.billNumber}>
                      {b.label}
                    </option>
                  ))}
                </select>
              )}
            </div>

            <form onSubmit={handleSendTest} className="md:col-span-8 flex flex-col sm:flex-row gap-2">
              <div className="flex-1">
                <label className="block text-[11px] font-medium uppercase tracking-wider text-neutral-500 mb-1">
                  Send Test To
                </label>
                <input
                  type="email"
                  required
                  value={recipientEmail}
                  onChange={(e) => setRecipientEmail(e.target.value)}
                  placeholder="thilak8797@gmail.com"
                  className="w-full h-9 px-3 rounded-lg border border-neutral-300 bg-white text-[13px] text-[#111111] outline-none focus:border-[#111111]"
                />
              </div>
              <button
                type="submit"
                disabled={sending || loading || !activePreview}
                className="h-9 px-4 sm:self-end rounded-lg bg-[#111111] hover:bg-black disabled:opacity-50 text-white text-[13px] font-medium inline-flex items-center justify-center gap-2 cursor-pointer shrink-0"
              >
                <Send className="w-3.5 h-3.5" />
                {sending ? 'Sending...' : 'Send Test Email'}
              </button>
            </form>
          </div>

          {sendStatus && (
            <div
              className={`flex items-center gap-2 px-3 py-2 rounded-lg text-[12.5px] font-medium ${
                sendStatus.ok
                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                  : 'bg-rose-50 text-rose-700 border border-rose-200'
              }`}
            >
              {sendStatus.ok ? (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              ) : (
                <AlertCircle className="w-4 h-4 shrink-0" />
              )}
              <span>{sendStatus.text}</span>
            </div>
          )}
        </div>

        {/* Live Subject + Rendered Email Frame */}
        <div className="bg-white border border-neutral-200 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-neutral-200 bg-neutral-50 flex flex-wrap items-center justify-between gap-2">
            <div className="text-[12.5px]">
              <span className="text-neutral-500 font-medium mr-2">Subject:</span>
              <span className="font-semibold text-[#111111]">
                {activePreview?.subject || (loading ? 'Loading preview...' : 'No preview available')}
              </span>
            </div>
            <span className="text-[11px] text-neutral-500">
              {EMAIL_TABS.find((t) => t.id === activeTab)?.desc}
            </span>
          </div>

          <div className="p-4 sm:p-6 bg-[#efefef] flex justify-center min-h-[680px]">
            {loading ? (
              <div className="flex items-center justify-center text-[13px] text-neutral-500">
                Loading email preview...
              </div>
            ) : activePreview?.html ? (
              <iframe
                title="Email Preview"
                srcDoc={activePreview.html}
                className={`bg-white border border-neutral-300 rounded-lg shadow-sm transition-all duration-200 ${
                  viewport === 'mobile' ? 'w-[390px]' : 'w-full max-w-[680px]'
                } h-[760px]`}
              />
            ) : (
              <div className="flex items-center justify-center text-[13px] text-neutral-500">
                No email HTML available.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
