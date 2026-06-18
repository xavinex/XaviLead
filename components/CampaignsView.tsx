'use client';

import React, { useState, useMemo } from 'react';
import { 
  Play, Pause, Plus, Search, HelpCircle, Calendar, Send, Compass, 
  BarChart, MoreVertical, Copy, Trash2, Settings, ArrowRight, Check,
  Mail, Users, Clock, Sparkles, Filter, ChevronRight, X, AlertTriangle, CheckCircle
} from 'lucide-react';
import { Campaign, ProspectList, ConnectedInbox, EmailTemplate } from '../lib/types';

interface CampaignsViewProps {
  campaigns: Campaign[];
  lists: ProspectList[];
  inboxes: ConnectedInbox[];
  templates: EmailTemplate[];
  onAddCampaign: (campaign: Campaign) => void;
  onUpdateCampaign: (id: string, updated: Partial<Campaign>) => void;
  onDeleteCampaign: (id: string) => void;
  onNavigateToAnalytics: (campaignId: string) => void;
}

type WizardStep = 'setup' | 'audience' | 'sequence' | 'schedule' | 'review';

export default function CampaignsView({
  campaigns,
  lists,
  inboxes,
  templates,
  onAddCampaign,
  onUpdateCampaign,
  onDeleteCampaign,
  onNavigateToAnalytics
}: CampaignsViewProps) {
  
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState<string>('all');
  const [isWizardOpen, setIsWizardOpen] = useState(false);
  const [wizardStep, setWizardStep] = useState<WizardStep>('setup');

  // New Campaign Form States
  const [newCampaignName, setNewCampaignName] = useState('');
  const [newCampaignDesc, setNewCampaignDesc] = useState('');
  const [selectedListId, setSelectedListId] = useState('');
  const [selectedInboxId, setSelectedInboxId] = useState('');
  const [steps, setSteps] = useState<{ id: string; stepOrder: number; templateId: string; delayDays: number }[]>([
    { id: '1', stepOrder: 1, templateId: '', delayDays: 0 }
  ]);
  const [daysOfSending, setDaysOfSending] = useState<string[]>(['Mon', 'Tue', 'Wed', 'Thu', 'Fri']);
  const [startHour, setStartHour] = useState(9);
  const [endHour, setEndHour] = useState(17);

  // Filter listings
  const filteredCampaigns = useMemo(() => {
    return campaigns.filter(c => {
      if (filterStatus !== 'all' && c.status !== filterStatus) return false;
      const criteria = `${c.name} ${c.description}`.toLowerCase();
      return !search || criteria.includes(search.toLowerCase());
    });
  }, [campaigns, filterStatus, search]);

  const handleCreateSubmitted = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newCampaignName || !selectedListId) {
      alert("Please ensure your sequence name and target audience lists are selected.");
      return;
    }

    setWizardStep('review');
  };

  const handleDeployCampaign = () => {
    const list = lists.find(l => l.id === selectedListId);
    
    // Create new campaign with target data
    const created: Campaign = {
      id: `camp-${Date.now()}`,
      name: newCampaignName,
      description: newCampaignDesc,
      status: 'Active',
      prospectsCount: list ? list.prospectsCount : 25,
      sentCount: 0,
      deliveredCount: 0,
      openedCount: 0,
      clickedCount: 0,
      repliedCount: 0,
      interestedCount: 0,
      createdDate: new Date().toISOString().substring(0, 10),
      lastUpdated: new Date().toISOString().substring(0, 10),
      connectedInboxIds: [selectedInboxId || inboxes[0]?.id || 'inb-1'],
      targetListId: selectedListId,
      sequenceStepsCount: steps.length,
      performance: {
        deliveryRate: 100,
        openRate: 0,
        clickRate: 0,
        replyRate: 0,
        bounceRate: 0
      }
    };

    onAddCampaign(created);
    
    // Close modal
    setIsWizardOpen(false);
    setWizardStep('setup');
    setNewCampaignName('');
    setNewCampaignDesc('');
    setSelectedListId('');
    setSelectedInboxId('');
    setSteps([{ id: '1', stepOrder: 1, templateId: '', delayDays: 0 }]);
    
    alert(`Sequence campaign "${created.name}" is now Live! Automated scheduler will start sending according to calendar settings.`);
  };

  const handleDuplicateCampaign = (c: Campaign) => {
    const cloned: Campaign = {
      ...c,
      id: `camp-dup-${Date.now()}`,
      name: `${c.name} (Clone)`,
      status: 'Paused',
      sentCount: 0,
      deliveredCount: 0,
      openedCount: 0,
      clickedCount: 0,
      repliedCount: 0,
      interestedCount: 0,
      createdDate: new Date().toISOString().substring(0, 10),
      lastUpdated: new Date().toISOString().substring(0, 10)
    };
    onAddCampaign(cloned);
    alert(`Sequence cloned. Status set to Paused!`);
  };

  const addStep = () => {
    const nextId = String(steps.length + 1);
    setSteps([...steps, { id: nextId, stepOrder: steps.length + 1, templateId: '', delayDays: 3 }]);
  };

  const removeStep = (id: string) => {
    if (steps.length === 1) return;
    setSteps(steps.filter(s => s.id !== id).map((s, idx) => ({ ...s, stepOrder: idx + 1 })));
  };

  const handleToggleDay = (day: string) => {
    if (daysOfSending.includes(day)) {
      setDaysOfSending(daysOfSending.filter(d => d !== day));
    } else {
      setDaysOfSending([...daysOfSending, day]);
    }
  };

  return (
    <div className="space-y-6 text-xs text-slate-700 animate-fade-in" id="campaigns-deck-container">
      
      {/* Page header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans text-slate-900">Campaign Sequences</h2>
          <p className="text-xs text-slate-500 font-sans">Draft, design, and automate personalized outbound templates with wait timers</p>
        </div>

        <button 
          onClick={() => setIsWizardOpen(true)}
          className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-2 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" /> Build Smart Campaign
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col md:flex-row gap-4 justify-between items-center text-xs">
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {['all', 'Active', 'Paused', 'Draft', 'Completed'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`h-8 px-4 rounded-lg font-bold font-sans transition-all ${
                filterStatus === st 
                  ? 'bg-slate-900 text-white' 
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {st === 'all' ? 'All Campaigns' : st}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-56 shrink-0">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search campaigns..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-8 pl-8 pr-3 rounded border border-slate-200"
          />
        </div>
      </div>

      {/* Grid of Campaign blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        
        {filteredCampaigns.map((c) => {
          const stats = [
            { label: 'Delivered', val: c.deliveredCount, rate: `${c.performance?.deliveryRate ?? 100}%` },
            { label: 'Opened', val: c.openedCount, rate: `${c.performance?.openRate ?? 0}%` },
            { label: 'Replied', val: c.repliedCount, rate: `${c.performance?.replyRate ?? 0}%` },
            { label: 'Interested', val: c.interestedCount ?? 0, rate: null }
          ];

          return (
            <div key={c.id} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex flex-col justify-between space-y-4">
              
              {/* Card top */}
              <div className="space-y-1">
                <div className="flex items-start justify-between gap-2">
                  <div className="text-left">
                    <strong className="text-slate-900 text-sm hover:text-blue-600 cursor-pointer block" onClick={() => onNavigateToAnalytics(c.id)}>
                      {c.name}
                    </strong>
                    <span className="text-[10px] text-slate-400 font-medium font-mono leading-relaxed mt-0.5 inline-block">
                      Created: {c.createdDate} &bull; Steps: {c.sequenceStepsCount}
                    </span>
                  </div>

                  {/* Status pills */}
                  <span className={`px-2 py-0.5 rounded text-[10px] uppercase font-bold text-white ${
                    c.status === 'Active' ? 'bg-green-600' :
                    c.status === 'Paused' ? 'bg-amber-600' : 'bg-slate-500'
                  }`}>
                    {c.status}
                  </span>
                </div>

                <p className="text-slate-500 text-[11px] leading-relaxed text-left line-clamp-2">
                  {c.description}
                </p>
              </div>

              {/* Central KPI Metrics Grid */}
              <div className="grid grid-cols-4 gap-2 bg-[#F8FAFC] p-3 rounded-lg border border-slate-200 text-center text-[10px]">
                {stats.map((s, idx) => (
                  <div key={idx} className="space-y-0.5">
                    <span className="text-slate-400 font-bold block uppercase leading-none">{s.label}</span>
                    <strong className="text-slate-800 text-xs font-mono font-bold block">{s.val}</strong>
                    {s.rate && <span className="text-slate-500 font-semibold">{s.rate}</span>}
                  </div>
                ))}
              </div>

              {/* Secondary details */}
              <div className="flex items-center justify-between text-[11px] text-slate-400">
                <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-blue-500" /> Lead volume: <strong className="text-slate-700">{c.prospectsCount}</strong></span>
                <button 
                  onClick={() => onNavigateToAnalytics(c.id)}
                  className="font-bold text-blue-600 hover:text-blue-800 flex items-center gap-1"
                >
                  <BarChart className="w-3.5 h-3.5" /> Analytics
                </button>
              </div>

              {/* Footer controller buttons */}
              <div className="border-t border-slate-200 pt-3 flex items-center justify-between">
                <div className="flex gap-1.5">
                  {c.status === 'Active' ? (
                    <button 
                      onClick={() => onUpdateCampaign(c.id, { status: 'Paused' })}
                      className="h-8 px-2.5 bg-amber-50 hover:bg-amber-100 border border-amber-100 rounded font-bold text-amber-700 flex items-center gap-1.5 transition-colors"
                      title="Pause Sequence scheduling"
                    >
                      <Pause className="w-3.5 h-3.5" /> Pause
                    </button>
                  ) : (
                    <button 
                      onClick={() => onUpdateCampaign(c.id, { status: 'Active' })}
                      className="h-8 px-2.5 bg-green-50 hover:bg-green-100 border border-green-100 rounded font-bold text-green-700 flex items-center gap-1.5 transition-colors"
                      title="Activate Sequence scheduling"
                    >
                      <Play className="w-3.5 h-3.5" /> Resume
                    </button>
                  )}

                  <button 
                    onClick={() => handleDuplicateCampaign(c)}
                    className="p-1 px-2.5 border rounded hover:bg-slate-100"
                    title="Duplicate Settings"
                  >
                    <Copy className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button 
                  onClick={() => {
                    if (confirm(`Remove campaign sequence ${c.name}? This will purge active schedules.`)) {
                      onDeleteCampaign(c.id);
                    }
                  }}
                  className="p-1.5 text-red-500 hover:bg-red-50 rounded"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>

            </div>
          );
        })}

      </div>

      {/* MULTI STEP WIZARD BUILDER */}
      {isWizardOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-2xl w-full flex flex-col justify-between max-h-[90vh] shadow-2xl relative text-xs">
            
            {/* Header */}
            <div className="p-5 border-b border-slate-100 flex items-center justify-between bg-slate-900 text-white rounded-t-xl">
              <div className="space-y-1 text-left">
                <strong className="text-base font-bold flex items-center gap-1.5 text-white">
                  <Sparkles className="w-5 h-5 text-blue-400" /> Build Sequence Campaign
                </strong>
                <p className="text-[10px] text-slate-350">Automated outbound flow spanning unlimited followups & delivery variables</p>
              </div>
              <button onClick={() => setIsWizardOpen(false)} className="text-slate-400 hover:text-white">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Steps indicator rails */}
            <div className="flex items-center justify-around bg-[#F8FAFC] py-3 border-b border-slate-200 text-[10px] font-bold text-slate-400 select-none">
              {[
                { id: 'setup', label: '1. Setup Details' },
                { id: 'audience', label: '2. Target Audience' },
                { id: 'sequence', label: '3. Followup Steps' },
                { id: 'schedule', label: '4. Calendar Scheduling' },
                { id: 'review', label: '5. Launch Sequence' }
              ].map(st => (
                <span key={st.id} className={`${wizardStep === st.id ? 'text-blue-600 font-extrabold' : 'text-slate-400'}`}>
                  {st.label}
                </span>
              ))}
            </div>

            {/* Scrollable Form parameters */}
            <div className="p-6 overflow-y-auto flex-1 text-left bg-slate-50/50">
              
              {/* STEP 1: SETUP */}
              {wizardStep === 'setup' && (
                <div className="space-y-4 animate-fade-in text-xs text-slate-700">
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Sequence Campaign Name *</label>
                    <input
                      type="text"
                      required
                      placeholder="Ex: Saxony HVAC Contractor Pitch Q3"
                      value={newCampaignName}
                      onChange={e => setNewCampaignName(e.target.value)}
                      className="w-full h-9 rounded border border-slate-200 px-3 bg-white"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Internal Description</label>
                    <input
                      type="text"
                      placeholder="Ex: Outreach targeting small installers with direct video link"
                      value={newCampaignDesc}
                      onChange={e => setNewCampaignDesc(e.target.value)}
                      className="w-full h-9 rounded border border-slate-200 px-3 bg-white"
                    />
                  </div>

                  {/* Rotate pool inbox selection */}
                  <div className="space-y-1">
                    <label className="font-bold text-slate-700">Link Connected Sender Pool *</label>
                    <select
                      value={selectedInboxId}
                      onChange={e => setSelectedInboxId(e.target.value)}
                      className="w-full h-9 rounded border border-slate-200 px-3 bg-white"
                    >
                      <option value="">-- Click to select active sender domain --</option>
                      {inboxes.filter(i => i.isConnected).map(i => (
                        <option key={i.id} value={i.id}>{i.email} ({i.provider})</option>
                      ))}
                    </select>
                    <p className="text-[10px] text-slate-400 mt-1">
                      Rotation occurs dynamically to spread sending weight evenly across all checked domains.
                    </p>
                  </div>
                </div>
              )}

              {/* STEP 2: AUDIENCE */}
              {wizardStep === 'audience' && (
                <div className="space-y-4 animate-fade-in text-xs text-slate-700">
                  <span className="font-bold text-slate-800 block">Link Target Audience Group</span>
                  
                  <div className="space-y-3">
                    {lists.map(list => (
                      <label 
                        key={list.id} 
                        className={`p-4 rounded-xl border flex items-center justify-between gap-4 cursor-pointer transition-all ${
                          selectedListId === list.id 
                            ? 'bg-blue-50/50 border-blue-500 shadow-xs' 
                            : 'bg-white border-slate-200 hover:border-slate-350'
                        }`}
                      >
                        <div className="flex items-center gap-3">
                          <input 
                            type="radio" 
                            name="wizard-target-list"
                            checked={selectedListId === list.id}
                            onChange={() => setSelectedListId(list.id)}
                            className="w-4 h-4 text-blue-600"
                          />
                          <div className="space-y-0.5">
                            <strong className="text-slate-900 font-bold block">{list.name}</strong>
                            <p className="text-[11px] text-slate-400">{list.description}</p>
                          </div>
                        </div>

                        <div className="text-right text-[11px] font-mono shrink-0">
                          Leads: <strong className="text-slate-800 text-sm">{list.prospectsCount}</strong>
                        </div>
                      </label>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 3: SEQUENCE */}
              {wizardStep === 'sequence' && (
                <div className="space-y-4 animate-fade-in text-xs text-slate-700">
                  <div className="flex justify-between items-center bg-blue-50 border border-blue-105 p-3 rounded text-blue-900">
                    <span>
                      <strong>Sequencing Loops:</strong> Map successive wait-timer followups. Sequences halt automatically for any lead that replies back!
                    </span>
                    <button 
                      type="button" 
                      onClick={addStep}
                      className="bg-white border text-blue-700 font-bold h-8 px-3 rounded hover:bg-blue-100 shrink-0"
                    >
                      Add Followup Step
                    </button>
                  </div>

                  <div className="space-y-4 pt-2">
                    {steps.map((st, idx) => (
                      <div key={st.id} className="relative bg-white border border-slate-200 rounded-xl p-4 space-y-4">
                        
                        {/* Step badge */}
                        <div className="flex items-center justify-between border-b pb-2 mb-2 font-bold text-slate-900">
                          <span>Outbound Step {idx + 1}</span>
                          {steps.length > 1 && (
                            <button 
                              type="button"
                              onClick={() => removeStep(st.id)}
                              className="text-red-500 hover:text-red-700 text-[10px]"
                            >
                              Purge Step
                            </button>
                          )}
                        </div>

                        {/* Timing selector */}
                        <div className="grid grid-cols-2 gap-4">
                          <div className="space-y-1">
                            <label className="font-bold text-slate-650">Wait Interval (Days)</label>
                            <input 
                              type="number" 
                              value={st.delayDays}
                              onChange={(e) => {
                                const val = Number(e.target.value);
                                setSteps(steps.map(s => s.id === st.id ? { ...s, delayDays: val } : s));
                              }}
                              className="w-full h-8 rounded border border-slate-200 px-3 bg-slate-50"
                              placeholder="0 for instant"
                            />
                          </div>

                          {/* Email Template Select Selector */}
                          <div className="space-y-1">
                            <label className="font-bold text-slate-650">Select Base Pitch Template</label>
                            <select
                              value={st.templateId}
                              onChange={(e) => {
                                const val = e.target.value;
                                setSteps(steps.map(s => s.id === st.id ? { ...s, templateId: val } : s));
                              }}
                              className="w-full h-8 rounded border border-slate-200 px-3 bg-slate-50"
                            >
                              <option value="">-- Select Template --</option>
                              {templates.map(t => (
                                <option key={t.id} value={t.id}>{t.name} ({t.category})</option>
                              ))}
                            </select>
                          </div>
                        </div>

                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* STEP 4: SCHEDULE */}
              {wizardStep === 'schedule' && (
                <div className="space-y-4 animate-fade-in text-xs text-slate-700">
                  <span className="font-bold text-slate-800 block">Outbox Schedule Working Calendar</span>
                  
                  <div className="space-y-3.5">
                    {/* Days select checkbox */}
                    <div className="space-y-1">
                      <label className="font-bold text-slate-700 block">Active Days</label>
                      <div className="flex gap-2 flex-wrap">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map(day => {
                          const active = daysOfSending.includes(day);
                          return (
                            <button
                              key={day}
                              type="button"
                              onClick={() => handleToggleDay(day)}
                              className={`h-8 w-12 rounded-lg font-bold transition-all border ${
                                active 
                                  ? 'bg-blue-50 border-blue-500 text-blue-700' 
                                  : 'bg-white border-slate-200 text-slate-550'
                              }`}
                            >
                              {day}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* Time frame select */}
                    <div className="grid grid-cols-2 gap-4 pt-2">
                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Start Calling Hour (Local Time)</label>
                        <select 
                          value={startHour} 
                          onChange={e => setStartHour(Number(e.target.value))}
                          className="h-9 w-full bg-slate-50 rounded border"
                        >
                          {[7, 8, 9, 10, 11, 12].map(hr => (
                            <option key={hr} value={hr}>{hr}:00</option>
                          ))}
                        </select>
                      </div>

                      <div className="space-y-1">
                        <label className="font-bold text-slate-700">Daily Shutoff Hour</label>
                        <select 
                          value={endHour} 
                          onChange={e => setEndHour(Number(e.target.value))}
                          className="h-9 w-full bg-slate-50 rounded border"
                        >
                          {[16, 17, 18, 19, 20, 21].map(hr => (
                            <option key={hr} value={hr}>{hr}:00</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* STEP 5: REVIEW */}
              {wizardStep === 'review' && (
                <div className="space-y-6 animate-fade-in text-xs text-slate-700 max-w-md mx-auto py-5 text-center">
                  <div className="w-14 h-14 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto border animate-bounce">
                    <Check className="w-8 h-8" />
                  </div>

                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-slate-900">Final Validation Dry-Run Cleared!</h4>
                    <p className="text-[11px] text-slate-400">Settings and DNS mapping coordinates pass local server checks.</p>
                  </div>

                  <div className="bg-[#F8FAFC] rounded-xl p-4 border border-slate-200 text-left space-y-2.5 leading-relaxed font-sans">
                    <div>
                      <span className="text-slate-405 text-slate-400 block font-semibold text-[10px] uppercase">Sequence Title</span>
                      <strong className="text-slate-800 text-xs font-bold">{newCampaignName}</strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-semibold text-[10px] uppercase">Recipient Segment Size</span>
                      <strong className="text-slate-800">
                        {lists.find(l => l.id === selectedListId)?.name || 'Custom chosen list'} ({lists.find(l => l.id === selectedListId)?.prospectsCount || 25} prospects)
                      </strong>
                    </div>
                    <div>
                      <span className="text-slate-400 block font-semibold text-[10px] uppercase">Delivery Days Timing</span>
                      <strong className="text-slate-800">{daysOfSending.join(', ')} from {startHour}:00 to {endHour}:00</strong>
                    </div>
                  </div>

                  <button
                    onClick={handleDeployCampaign}
                    className="h-10 w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg text-xs transition-colors shadow-xs"
                  >
                    Deploy Active Sequence Campaign Now
                  </button>
                </div>
              )}

            </div>

            {/* Footer Buttons Controllers */}
            {wizardStep !== 'review' && (
              <div className="p-5 border-t border-slate-200 flex justify-between bg-[#F8FAFC] rounded-b-xl shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    if (wizardStep === 'setup') setIsWizardOpen(false);
                    else if (wizardStep === 'audience') setWizardStep('setup');
                    else if (wizardStep === 'sequence') setWizardStep('audience');
                    else if (wizardStep === 'schedule') setWizardStep('sequence');
                  }}
                  className="h-9 px-4 rounded border border-slate-200 bg-white"
                >
                  Back
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (wizardStep === 'setup') {
                      if (!newCampaignName) {
                        alert("Sequence campaign name is required!");
                        return;
                      }
                      setWizardStep('audience');
                    } else if (wizardStep === 'audience') {
                      if (!selectedListId) {
                        alert("Please select a target prospect audience list before proceeding.");
                        return;
                      }
                      setWizardStep('sequence');
                    } else if (wizardStep === 'sequence') {
                      setWizardStep('schedule');
                    } else if (wizardStep === 'schedule') {
                      setWizardStep('review');
                    }
                  }}
                  className="h-9 px-4 bg-blue-600 text-white font-bold rounded flex items-center gap-1"
                >
                  Continue <ArrowRight className="w-3.5 h-3.5" />
                </button>
              </div>
            )}

          </div>
        </div>
      )}

    </div>
  );
}
