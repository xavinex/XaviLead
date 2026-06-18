'use client';

import React, { useState } from 'react';
import { 
  Key, Radio, RefreshCw, Trash2, Power, Play, Pause, AlertTriangle, 
  Settings, CheckCircle, Info, Plus, ChevronRight, X, Mail, Globe, Sparkles
} from 'lucide-react';
import { ConnectedInbox } from '../lib/types';

interface ConnectionsViewProps {
  inboxes: ConnectedInbox[];
  onConnectInbox: (inbox: ConnectedInbox) => void;
  onUpdateInbox: (id: string, updated: Partial<ConnectedInbox>) => void;
  onDeleteInbox: (id: string) => void;
}

export default function ConnectionsView({
  inboxes,
  onConnectInbox,
  onUpdateInbox,
  onDeleteInbox
}: ConnectionsViewProps) {
  
  const [isConnectModalOpen, setIsConnectModalOpen] = useState(false);
  const [isSyncing, setIsSyncing] = useState<string | null>(null);

  // New connection state variables
  const [newEmail, setNewEmail] = useState('');
  const [newProvider, setNewProvider] = useState<'Gmail' | 'Google Workspace' | 'Microsoft Outlook' | 'Microsoft 365' | 'SMTP/IMAP' | 'Custom Domain Email'>('Google Workspace');
  const [newLimit, setNewLimit] = useState(200);
  const [newSignature, setNewSignature] = useState('Regards, Usama');
  const [connectionStep, setConnectionStep] = useState<'provider' | 'credentials' | 'loading' | 'success'>('provider');

  // Trigger sync delay simulation
  const handleTriggerSync = (id: string) => {
    setIsSyncing(id);
    setTimeout(() => {
      onUpdateInbox(id, { 
        lastSynced: new Date().toISOString().replace('T', ' ').substring(0, 16),
        healthScore: Math.min(100, Math.max(70, Math.floor(Math.random() * 20) + 80))
      });
      setIsSyncing(null);
      alert("Inbox sync checks completed! DKIM/SPF DNS alignments verified.");
    }, 1200);
  };

  const handleCreateSubmitted = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newEmail) return;

    setConnectionStep('loading');
    setTimeout(() => {
      const created: ConnectedInbox = {
        id: `inb-${Date.now()}`,
        email: newEmail,
        provider: newProvider,
        isConnected: true,
        dailySendingLimit: Number(newLimit),
        warmUpStatus: 'Active',
        emailsSentToday: 0,
        healthScore: 99,
        lastSynced: new Date().toISOString().replace('T', ' ').substring(0, 16),
        isDefault: inboxes.length === 0,
        signature: newSignature
      };
      
      onConnectInbox(created);
      setConnectionStep('success');
    }, 1500);
  };

  const resetModalForm = () => {
    setIsConnectModalOpen(false);
    setNewEmail('');
    setNewLimit(200);
    setNewSignature('Regards, Usama');
    setConnectionStep('provider');
  };

  return (
    <div className="space-y-6 text-xs text-slate-700 animate-fade-in" id="connections-deck">
      
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans text-slate-900">Inbox Connections</h2>
          <p className="text-xs text-slate-500 font-sans">
            Connect and warm-up multiple email domains to scale sending reputation. Rotation prevents spam filters.
          </p>
        </div>

        <button 
          onClick={() => setIsConnectModalOpen(true)}
          className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-2 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" /> Link Active Inbox
        </button>
      </div>

      {/* Warning banner */}
      <div className="bg-amber-50 border border-amber-200 text-amber-900 rounded-xl p-4 flex items-start gap-3">
        <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
        <div className="space-y-1">
          <strong className="font-bold">OAuth & SMTP Credentials Simulated: </strong>
          <p className="text-amber-700 leading-normal">
            No real email credentials leave your browser cache. Connecting accounts configures mock sending parameters so you can verify inbox scheduling, automated follow-ups, and rotation heuristics immediately.
          </p>
        </div>
      </div>

      {/* List Grid representation of connected channels */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {inboxes.map((inb) => (
          <div key={inb.id} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
            
            {/* Header channel */}
            <div className="flex items-start justify-between">
              <div className="space-y-1 text-left">
                <div className="flex items-center gap-1.5 flex-wrap">
                  <span className="font-bold text-slate-900 text-sm">{inb.email}</span>
                  {inb.isDefault && (
                    <span className="bg-blue-100 text-blue-700 text-[9px] font-extrabold px-1.5 py-0.2 rounded uppercase">
                      Default
                    </span>
                  )}
                </div>
                <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-1.5 py-0.2 rounded inline-block">
                  {inb.provider}
                </span>
              </div>

              {/* Toggle Connection Mode */}
              <button 
                onClick={() => onUpdateInbox(inb.id, { isConnected: !inb.isConnected })}
                className={`p-1.5 rounded-lg border transition-colors ${
                  inb.isConnected 
                    ? 'bg-green-50 text-green-700 border-green-100' 
                    : 'bg-red-50 text-red-700 border-red-100'
                }`}
                title={inb.isConnected ? "Pause Connection" : "Re-activate Connection"}
              >
                <Power className="w-4 h-4" />
              </button>
            </div>

            {/* Metrics parameters */}
            <div className="grid grid-cols-2 gap-3 bg-[#F8FAFC] p-3 rounded-lg border border-slate-200 text-[11px]">
              <div>
                <span className="text-slate-400 block font-medium">Daily Send Limit</span>
                <strong className="text-slate-800">{inb.emailsSentToday} / {inb.dailySendingLimit} today</strong>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Warm-up Rating</span>
                <span className="font-semibold text-slate-800 flex items-center gap-1">
                  <Radio className="w-3.5 h-3.5 text-blue-600 animate-pulse" /> {inb.warmUpStatus}
                </span>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Reputation Score</span>
                <strong className={`${inb.healthScore > 90 ? 'text-green-600' : 'text-amber-600'}`}>{inb.healthScore}% Health</strong>
              </div>
              <div>
                <span className="text-slate-400 block font-medium">Last Synced DNS</span>
                <span className="text-[10px] text-slate-500 font-mono">{inb.lastSynced}</span>
              </div>
            </div>

            {/* Signature detail preview */}
            <div className="space-y-1 text-slate-500 text-[10px]">
              <span className="font-bold text-slate-400 uppercase">SMTP Outgoing Signature:</span>
              <pre className="bg-[#F8FAFC]/55 p-2 border border-slate-200/60 rounded text-slate-600 leading-normal font-mono truncate max-h-16 overflow-y-auto">
                {inb.signature || "No signature defined."}
              </pre>
            </div>

            {/* Actions panel */}
            <div className="border-t border-slate-200/80 pt-3 flex items-center justify-between">
              
              <div className="flex gap-1">
                <button 
                  disabled={isSyncing !== null}
                  onClick={() => handleTriggerSync(inb.id)}
                  className="h-8 px-2.5 border border-slate-200 bg-white hover:bg-slate-50 rounded font-semibold text-slate-700 flex items-center gap-1 transition-colors"
                >
                  <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isSyncing === inb.id && 'animate-spin'}`} />
                  {isSyncing === inb.id ? 'Syncing...' : 'Test Sync'}
                </button>

                <button 
                  onClick={() => {
                    const next = prompt("Update daily sending limit (max 500):", String(inb.dailySendingLimit));
                    if (next) onUpdateInbox(inb.id, { dailySendingLimit: Number(next) });
                  }}
                  className="h-8 px-2 border border-slate-200 bg-white hover:bg-slate-200 rounded text-slate-600"
                >
                  Edit Limit
                </button>
              </div>

              {inboxes.length > 1 && (
                <button 
                  onClick={() => {
                    if (confirm(`Remove SMTP sending profile ${inb.email}?`)) {
                      onDeleteInbox(inb.id);
                    }
                  }}
                  className="p-1.5 text-red-500 hover:text-red-700 hover:bg-red-50 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}

            </div>

          </div>
        ))}

      </div>

      {/* CONNECT CHANNEL MODAL DIALOG OVERLAY */}
      {isConnectModalOpen && (
        <div className="fixed inset-0 bg-slate-900/65 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-slate-950">Link Outbound Email Node</h3>
              <button onClick={resetModalForm} className="p-1 rounded text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {connectionStep === 'provider' && (
              <div className="space-y-4">
                <span className="font-bold text-slate-700 block">Select Outbox Channel Provider</span>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  {[
                    { id: 'Google Workspace', label: 'Google Workspace / Gmail', icon: Globe },
                    { id: 'Microsoft 365', label: 'Office 365 / Outlook', icon: Mail },
                    { id: 'SMTP/IMAP', label: 'Custom IMAP/SMTP Gateway', icon: Key },
                    { id: 'Custom Domain Email', label: 'Custom SPF Domain Outbox', icon: Sparkles }
                  ].map(prov => (
                    <button
                      key={prov.id}
                      onClick={() => {
                        setNewProvider(prov.id as any);
                        setConnectionStep('credentials');
                      }}
                      className="p-4 border border-slate-200 rounded-xl hover:border-blue-500 text-left space-y-2 group transition-colors bg-slate-50/50 hover:bg-white"
                    >
                      <prov.icon className="w-6 h-6 text-slate-400 group-hover:text-blue-600" />
                      <strong className="block text-slate-800">{prov.label}</strong>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {connectionStep === 'credentials' && (
              <form onSubmit={handleCreateSubmitted} className="space-y-4">
                <div className="bg-slate-50 rounded p-3 border text-slate-600">
                  Selected channel: <strong className="text-slate-800 font-bold">{newProvider} Integration</strong>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Email Address *</label>
                  <input
                    type="email"
                    required
                    placeholder="Ex: sales@schmidt-heizung.de"
                    value={newEmail}
                    onChange={e => setNewEmail(e.target.value)}
                    className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50 focus:bg-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Daily Sending Cap</label>
                  <input
                    type="number"
                    max="500"
                    value={newLimit}
                    onChange={e => setNewLimit(Number(e.target.value))}
                    className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50 focus:bg-white"
                  />
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-700 font-mono">Custom Signature</label>
                  <textarea
                    rows={3}
                    value={newSignature}
                    onChange={e => setNewSignature(e.target.value)}
                    placeholder="Mit freundlichen Grüßen..."
                    className="w-full rounded border border-slate-200 p-2.5 bg-slate-50 focus:bg-white"
                  />
                </div>

                <div className="flex justify-end gap-2 border-t pt-3">
                  <button type="button" onClick={() => setConnectionStep('provider')} className="h-9 px-4 rounded border">Back</button>
                  <button type="submit" className="h-9 px-4 bg-blue-600 text-white font-bold rounded">Simulate OAuth Link</button>
                </div>
              </form>
            )}

            {connectionStep === 'loading' && (
              <div className="py-12 text-center space-y-4 animate-fade-in text-xs">
                <RefreshCw className="w-10 h-10 text-blue-600 animate-spin mx-auto stroke-1" />
                <div>
                  <strong className="text-slate-800 text-sm block font-bold">Establishing Handshake...</strong>
                  <p className="text-slate-400 mt-1">Acquiring transient OAuth authorization tokens securely</p>
                </div>
              </div>
            )}

            {connectionStep === 'success' && (
              <div className="py-8 text-center space-y-5 animate-fade-in text-xs">
                <div className="w-14 h-14 bg-green-50 text-green-600 border border-green-150 border-green-100 rounded-full flex items-center justify-center mx-auto">
                  <CheckCircle className="w-8 h-8" />
                </div>
                <div>
                  <strong className="text-slate-850 text-sm font-bold block">OAuth Authorization Succeeded!</strong>
                  <p className="text-slate-400 mt-1">Channel {newEmail} linked to sequence rotation matrix.</p>
                </div>

                <button 
                  onClick={resetModalForm}
                  className="h-10 w-full bg-slate-900 hover:bg-slate-800 text-white font-bold rounded-lg transition-colors"
                >
                  Return to Dashboard
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
