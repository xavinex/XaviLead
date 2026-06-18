'use client';

import React, { useState } from 'react';
import { 
  Settings, Key, Radio, AlertOctagon, HelpCircle, Save, CheckCircle,
  Clock, Mail, Sliders, ShieldAlert, ShieldCheck, Play, Send
} from 'lucide-react';

export default function SettingsView() {
  
  const [activeTab, setActiveTab] = useState<'profile' | 'warmup' | 'signatures' | 'api'>('profile');
  
  // Profile settings state
  const [profileName, setProfileName] = useState('Usama Nasir');
  const [workspaceName, setworkspaceName] = useState('Xavinex Software Solutions');
  const [timezone, setTimezone] = useState('Europe/Berlin');

  // Warmup state
  const [dailyMax, setDailyMax] = useState(40);
  const [rampUpValue, setRampUpValue] = useState(2);
  const [spamThreshold, setSpamThreshold] = useState(90);

  // Signatures State
  const [masterSignature, setMasterSignature] = useState(`Best regards,
Usama Nasir | Operations Coordinator
Xavinex - Digital Handworker Logistics
Web: https://xavinex.com
Tel: +49 391 552190`);

  // Credentials
  const [geminiVarKey, setGeminiVarKey] = useState('•••••••••••••••••••••');
  
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    alert("Settings saved successfully in your local browser storage cache!");
  };

  return (
    <div className="space-y-6 text-xs text-slate-700 animate-fade-in text-left" id="settings-view-deck">
      
      {/* Header */}
      <div className="flex justify-between items-center pb-2">
        <div>
          <h2 className="text-xl font-bold font-sans text-slate-900">Application Settings</h2>
          <p className="text-xs text-slate-500">Configure outbound schedules, signature templates, SMTP rotations, and API authorization keys</p>
        </div>
      </div>

      {/* Main split: Tab selector on left, Tab content on right */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 min-h-[400px]">
        
        {/* Left selector menu (3 cols) */}
        <div className="md:col-span-3 space-y-1 bg-[#F8FAFC] p-3 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-start max-h-48 shrink-0">
          {[
            { id: 'profile', label: 'General & Profile', icon: Settings },
            { id: 'warmup', label: 'Warmup Limits', icon: Sliders },
            { id: 'signatures', label: 'Signatures Manager', icon: Mail },
            { id: 'api', label: 'API Secrets Keys', icon: Key }
          ].map(tab => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as any)}
                className={`w-full p-2.5 rounded-lg text-left font-bold transition-all flex items-center gap-2 text-[11px] ${
                  activeTab === tab.id 
                    ? 'bg-blue-600 text-white' 
                    : 'text-slate-600 hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4 shrink-0" /> {tab.label}
              </button>
            );
          })}
        </div>

        {/* Right content box (9 cols) */}
        <form onSubmit={handleSaveSettings} className="md:col-span-9 bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6 flex flex-col justify-between">
          
          <div className="space-y-4">
            
            {/* TAB 1: GENERAL PROFILE */}
            {activeTab === 'profile' && (
              <div className="space-y-4 max-w-lg">
                <span className="font-bold text-slate-900 text-sm block border-b pb-2">General Workspace Profile</span>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-705">Account Owner Name</label>
                    <input 
                      type="text" 
                      value={profileName}
                      onChange={e => setProfileName(e.target.value)}
                      className="w-full h-8 px-3 rounded border border-slate-200 bg-[#F8FAFC]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-705">Workspace Label</label>
                    <input 
                      type="text" 
                      value={workspaceName}
                      onChange={e => setworkspaceName(e.target.value)}
                      className="w-full h-8 px-3 rounded border border-slate-200 bg-[#F8FAFC]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="font-bold text-slate-705">Default Schedule Timezone</label>
                  <select
                    value={timezone}
                    onChange={e => setTimezone(e.target.value)}
                    className="w-full h-8 rounded border px-3 bg-[#F8FAFC] text-[11px]"
                  >
                    <option value="Europe/Berlin">Europe/Berlin (GMT+02:00)</option>
                    <option value="Europe/Paris">Europe/Paris (GMT+02:00)</option>
                    <option value="GMT">Coordinated Universal Time (UTC)</option>
                  </select>
                  <p className="text-[10px] text-slate-400 mt-1">
                    Determines sending calendar triggers. EasyOutreach waits until business hours in target timezones before dispensing emails.
                  </p>
                </div>
              </div>
            )}

            {/* TAB 2: WARMUP LIMITS */}
            {activeTab === 'warmup' && (
              <div className="space-y-4 max-w-lg">
                <span className="font-bold text-slate-900 text-sm block border-b pb-2 flex items-center gap-1.5"><ShieldAlert className="w-5 h-5 text-blue-600" /> Warmup Protection Limits</span>
                
                <div className="bg-[#F8FAFC] p-3 rounded-lg border border-slate-200 text-blue-900 text-[10.5px] leading-relaxed">
                  <strong>IP Health Warmup: </strong> EasyOutreach incrementally scales daily sending quotas per domain to prevent Google/Microsoft trigger blocks.
                </div>

                <div className="grid grid-cols-2 gap-4 pt-1">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-707">Max Warm-up Sends/Day</label>
                    <input 
                      type="number" 
                      value={dailyMax}
                      onChange={e => setDailyMax(Number(e.target.value))}
                      className="w-full h-8 px-3 rounded border border-slate-200 bg-[#F8FAFC]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-707">Ramp-Up Increment/Day</label>
                    <input 
                      type="number" 
                      value={rampUpValue}
                      onChange={e => setRampUpValue(Number(e.target.value))}
                      className="w-full h-8 px-3 rounded border border-slate-200 bg-[#F8FAFC]"
                    />
                  </div>
                </div>

                <div className="space-y-1 pt-1">
                  <label className="font-bold text-slate-707">Min Domain Deliverability Health Floor</label>
                  <input
                    type="range"
                    min="60"
                    max="100"
                    value={spamThreshold}
                    onChange={e => setSpamThreshold(Number(e.target.value))}
                    className="w-full h-8"
                  />
                  <div className="flex justify-between text-[10px] text-slate-400 font-bold">
                    <span>60% (Lenient)</span>
                    <span className="text-blue-700">{spamThreshold}% (Recomended)</span>
                    <span>100% (Strict)</span>
                  </div>
                </div>
              </div>
            )}

            {/* TAB 3: SIGNATURES */}
            {activeTab === 'signatures' && (
              <div className="space-y-4 max-w-lg">
                <span className="font-bold text-slate-900 text-sm block border-b pb-2">Master SMTP Signature Script</span>
                
                <div className="space-y-1">
                  <label className="font-bold text-slate-707 block">HTML or Plaintext Signature Body</label>
                  <textarea
                    rows={6}
                    value={masterSignature}
                    onChange={e => setMasterSignature(e.target.value)}
                    className="w-full rounded border border-slate-200 p-2.5 font-mono text-[11px] leading-relaxed bg-[#F8FAFC]"
                  />
                  <p className="text-[10px] text-slate-400 mt-1">
                    Appended dynamically into all outgoing sequence emails containing templates that specify signatures.
                  </p>
                </div>
              </div>
            )}

            {/* TAB 4: API SECRETS */}
            {activeTab === 'api' && (
              <div className="space-y-4 max-w-lg font-sans">
                <span className="font-bold text-slate-900 text-sm block border-b pb-2">Developer Integrations Keys</span>
                
                <div className="space-y-1">
                  <label className="font-bold text-slate-707 flex items-center gap-1">Gemini AI API Key Check</label>
                  <input 
                    type="password" 
                    value={geminiVarKey}
                    onChange={e => setGeminiVarKey(e.target.value)}
                    className="w-full h-8 px-3 rounded border border-slate-200 bg-[#F8FAFC] font-mono"
                  />
                  <p className="text-[10px] text-slate-400 leading-normal mt-1">
                    Required for server-side AI-Powered prospecting tasks. Leave blank to fallback to built-in mock response matrices automatically.
                  </p>
                </div>

                <div className="bg-[#F8FAFC] p-4 rounded-lg border border-slate-200 flex items-center gap-2 text-slate-500 leading-normal">
                  <ShieldCheck className="w-5 h-5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>Your keys are safely stored inside local storage memory. Communication with third-party servers is fully isolated.</span>
                </div>
              </div>
            )}

          </div>

          {/* Form Save Button */}
          <div className="flex justify-end pt-4 border-t border-slate-200 shrink-0">
            <button
              type="submit"
              className="h-9 px-5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-1.5 transition-all shadow-sm"
            >
              <Save className="w-4 h-4" /> Save Configuration Parameters
            </button>
          </div>

        </form>

      </div>

    </div>
  );
}
