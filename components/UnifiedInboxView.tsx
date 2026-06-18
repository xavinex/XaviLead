'use client';

import React, { useState, useMemo } from 'react';
import { 
  Inbox, Star, Send, FileText, Trash2, Archive, AlertOctagon, 
  Search, Filter, ChevronRight, CornerUpLeft, MoreVertical, Paperclip,
  Check, Clock, User, Building, MapPin, Sparkles, CheckCircle, 
  HelpCircle, Eye, AlertCircle, Plus, SendToBack, ChevronDown, X
} from 'lucide-react';
import { ConnectedInbox, InboxMessage, Prospect, Campaign, EmailTemplate } from '../lib/types';

interface UnifiedInboxViewProps {
  inboxes: ConnectedInbox[];
  messages: InboxMessage[];
  prospects: Prospect[];
  campaigns: Campaign[];
  templates: EmailTemplate[];
  onAddMessage: (msg: InboxMessage) => void;
  onUpdateMessage: (id: string, updated: Partial<InboxMessage>) => void;
}

export default function UnifiedInboxView({
  inboxes,
  messages,
  prospects,
  campaigns,
  templates,
  onAddMessage,
  onUpdateMessage
}: UnifiedInboxViewProps) {
  
  // UI Layout State
  const [activeFolder, setActiveFolder] = useState<InboxMessage['folder']>('inbox');
  const [activeInboxId, setActiveInboxId] = useState<string>('all');
  const [search, setSearch] = useState('');
  const [selectedThreadId, setSelectedThreadId] = useState<string | null>('thread-102');
  const [filterSentiment, setFilterSentiment] = useState<string>('all');

  // Compose State
  const [isComposing, setIsComposing] = useState(false);
  const [composeToEmail, setComposeToEmail] = useState('');
  const [composeSubject, setComposeSubject] = useState('');
  const [composeBody, setComposeBody] = useState('');
  const [replyBody, setReplyBody] = useState('');
  const [selectedTemplateId, setSelectedTemplateId] = useState('');

  // Folder configuration helper
  const folders: { id: InboxMessage['folder']; label: string; icon: any }[] = [
    { id: 'inbox', label: 'All Inbox', icon: Inbox },
    { id: 'unread', label: 'Unread Only', icon: AlertCircle },
    { id: 'starred', label: 'Starred', icon: Star },
    { id: 'sent', label: 'Sent Mail', icon: Send },
    { id: 'drafts', label: 'Drafts', icon: FileText },
    { id: 'archived', label: 'Archived', icon: Archive },
    { id: 'spam', label: 'Spam Junk', icon: AlertOctagon },
    { id: 'trash', label: 'Trash Bin', icon: Trash2 }
  ];

  // Filtering messages according to folder, selected inbox account, and custom classifications
  const filteredMessagesList = useMemo(() => {
    return messages.filter(m => {
      // Folder assignment check
      if (activeFolder === 'unread') {
        if (m.isRead) return false;
      } else if (activeFolder === 'starred') {
        if (!m.isStarred) return false;
      } else {
        if (m.folder !== activeFolder) return false;
      }

      // Inbox account check
      if (activeInboxId !== 'all' && m.inboxAccountId !== activeInboxId) {
        return false;
      }

      // Sentiment filter
      if (filterSentiment !== 'all' && m.classification !== filterSentiment) {
        return false;
      }

      // Search bar filter
      if (search) {
        const criteria = `${m.subject} ${m.senderName} ${m.senderEmail} ${m.body}`.toLowerCase();
        if (!criteria.includes(search.toLowerCase())) return false;
      }

      return true;
    });
  }, [messages, activeFolder, activeInboxId, filterSentiment, search]);

  // Retrieve current active conversation thread messages
  const activeThreadMessages = useMemo(() => {
    if (!selectedThreadId) return [];
    return messages
      .filter(m => m.threadId === selectedThreadId)
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime());
  }, [selectedThreadId, messages]);

  // Map first sender information in active thread to a CRM Prospect
  const threadProspect = useMemo(() => {
    const mainMsg = activeThreadMessages.find(m => m.prospectId);
    if (mainMsg && mainMsg.prospectId) {
      return prospects.find(p => p.id === mainMsg.prospectId) || null;
    }
    // Fallback search by email
    const firstIn = activeThreadMessages.find(m => m.senderEmail);
    if (firstIn) {
      return prospects.find(p => p.businessEmail.toLowerCase() === firstIn.senderEmail.toLowerCase()) || null;
    }
    return null;
  }, [activeThreadMessages, prospects]);

  // Handle template selection insertion
  const handleInsertTemplateIntoText = (templateId: string, isReply: boolean) => {
    const template = templates.find(t => t.id === templateId);
    if (!template) return;

    let processedBody = template.body;
    
    // Apply template personalization tags with actual prospect data or placeholder fallback
    const prospect = threadProspect || prospects[0];
    if (prospect) {
      processedBody = processedBody
        .replace(/\{\{first_name\}\}/g, prospect.firstName || 'Thomas')
        .replace(/\{\{last_name\}\}/g, prospect.lastName || 'Weber')
        .replace(/\{\{company_name\}\}/g, prospect.companyName || 'Bördeland Sanitär')
        .replace(/\{\{city\}\}/g, prospect.city || 'Bördeland')
        .replace(/\{\{region\}\}/g, prospect.region || 'Sachsen-Anhalt')
        .replace(/\{\{industry\}\}/g, prospect.industry || 'Plumbing')
        .replace(/\{\{sender_name\}\}/g, 'Usama Nasir')
        .replace(/\{\{sender_company\}\}/g, 'EasyOutreach');
    }

    if (isReply) {
      setReplyBody(processedBody);
    } else {
      setComposeBody(processedBody);
      setComposeSubject(template.subject);
    }
  };

  // Dispatch mock customer response
  const handleSendDraftResponse = (e: React.FormEvent, isReply: boolean) => {
    e.preventDefault();
    const activeInbox = inboxes.find(i => i.isConnected) || inboxes[0];

    const currentRecipient = isReply 
      ? activeThreadMessages[activeThreadMessages.length - 1]?.senderEmail 
      : composeToEmail;
    
    const currentSubject = isReply 
      ? `Re: ${activeThreadMessages[0]?.subject || 'Direct Response'}` 
      : composeSubject;

    const currentBody = isReply ? replyBody : composeBody;

    if (!currentRecipient || !currentBody) {
      alert("Recipient email address or body content cannot be empty!");
      return;
    }

    // Append standard simulated sent email to persistent local messages array
    const sentMessage: InboxMessage = {
      id: `msg-out-${Date.now()}`,
      inboxAccountId: activeInbox.id,
      prospectId: threadProspect?.id,
      senderName: 'Usama Nasir - EasyOutreach Support',
      senderEmail: activeInbox.email,
      companyName: 'EasyOutreach GmbH',
      subject: currentSubject,
      body: currentBody,
      timestamp: new Date().toISOString().replace('T', ' ').substring(0, 19),
      isRead: true,
      isStarred: false,
      folder: 'sent',
      replyStatus: 'replied',
      sentiment: 'neutral',
      classification: 'Neutral',
      threadId: selectedThreadId || `thread-new-${Date.now()}`
    };

    onAddMessage(sentMessage);
    
    if (isReply) {
      setReplyBody('');
    } else {
      setIsComposing(false);
      setComposeToEmail('');
      setComposeSubject('');
      setComposeBody('');
    }

    alert(`Simulated email sent securely via SMTP routing ${activeInbox.email}!`);
  };

  return (
    <div className="bg-white border border-slate-200 rounded-xl shadow-sm grid grid-cols-1 md:grid-cols-12 min-h-[580px] text-xs text-slate-700 overflow-hidden animate-fade-in" id="unified-inbox-deck">
      
      {/* 1. Left Folder Sidebar Panel (3 cols span) */}
      <div className="md:col-span-2 border-r border-slate-200 p-4 space-y-4 bg-[#F8FAFC]">
        
        {/* Compose Trigger */}
        <button 
          onClick={() => {
            setIsComposing(true);
            setSelectedThreadId(null);
          }}
          className="w-full text-center py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs flex items-center justify-center gap-1.5 transition-all shadow-xs shrink-0"
        >
          <Plus className="w-4 h-4" /> Compose Outbound
        </button>

        {/* Connected Account Select Selector */}
        <div className="space-y-1">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block">Unified Inboxes</span>
          <select
            value={activeInboxId}
            onChange={(e) => setActiveInboxId(e.target.value)}
            className="w-full h-8 rounded border border-slate-200 px-2.5 bg-white text-slate-700"
          >
            <option value="all">All Linked Channels (3)</option>
            {inboxes.filter(i => i.isConnected).map(i => (
              <option key={i.id} value={i.id}>{i.email}</option>
            ))}
          </select>
        </div>

        {/* Categories / Folders rail */}
        <div className="space-y-1 pt-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Status Folders</span>
          <div className="space-y-1 text-slate-600 font-medium">
            {folders.map((f) => {
              const Icon = f.icon;
              return (
                <button
                  key={f.id}
                  onClick={() => {
                    setActiveFolder(f.id);
                    setIsComposing(false);
                  }}
                  className={`flex items-center justify-between w-full p-2 rounded-lg text-[11px] transition-all ${
                    activeFolder === f.id 
                      ? 'bg-blue-50/70 text-blue-700 font-bold' 
                      : 'hover:bg-slate-100/70 text-slate-600'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <Icon className="w-4 h-4" /> {f.label}
                  </span>
                  
                  {/* Mock Count Indicators */}
                  {f.id === 'inbox' && (
                    <span className="bg-blue-100 text-blue-700 text-[10px] px-1.5 rounded-full font-bold">
                      {messages.filter(m => m.folder === 'inbox').length}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </div>

        {/* AI Auto Classification Badging filter */}
        <div className="space-y-1 pt-2">
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider block mb-1">Simulated Reply AI Filter</span>
          <select
            value={filterSentiment}
            onChange={(e) => setFilterSentiment(e.target.value)}
            className="w-full h-8 rounded border border-slate-250 border-slate-200 bg-white"
          >
            <option value="all">All Intent Types</option>
            <option value="Interested">Interested Only</option>
            <option value="Needs More Information">More Info needed</option>
            <option value="Meeting Request">Meeting Requested</option>
            <option value="Out of Office">Out of Office</option>
            <option value="Unsubscribe">Unsubscribe request</option>
          </select>
        </div>

      </div>

      {/* 2. Middle Message Thread List (4 cols span) */}
      <div className="md:col-span-4 border-r border-slate-200 flex flex-col justify-start">
        
        {/* Search header container */}
        <div className="p-3 border-b border-slate-200 whitespace-nowrap overflow-hidden shrink-0 bg-[#F8FAFC]">
          <div className="relative">
            <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search conversations..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full h-8 pl-8 pr-3 rounded border border-slate-200 bg-slate-50 focus:bg-white text-xs"
            />
          </div>
        </div>

        {/* Messages scrolling stack */}
        <div className="flex-1 overflow-y-auto max-h-[500px] divide-y divide-slate-100">
          {filteredMessagesList.length > 0 ? (
            filteredMessagesList.map((m) => {
              const isSelected = selectedThreadId === m.threadId;
              
              return (
                <div
                  key={m.id}
                  onClick={() => {
                    setSelectedThreadId(m.threadId);
                    setIsComposing(false);
                    // Mark as read
                    if (!m.isRead) {
                      onUpdateMessage(m.id, { isRead: true });
                    }
                  }}
                  className={`p-3.5 text-left transition-colors cursor-pointer space-y-1.5 ${
                    isSelected ? 'bg-blue-50/50 border-l-2 border-blue-600' : 'hover:bg-slate-50/40'
                  }`}
                >
                  <div className="flex justify-between items-start gap-1">
                    <span className={`font-bold truncate text-slate-900 ${!m.isRead && 'text-blue-800'}`}>
                      {m.senderName}
                    </span>
                    <span className="text-[10px] text-slate-400 font-mono shrink-0">
                      {m.timestamp.slice(11, 16)}
                    </span>
                  </div>

                  {m.companyName && (
                    <div className="text-[10px] text-slate-400 font-medium">
                      {m.companyName}
                    </div>
                  )}

                  <div className="font-semibold text-slate-800 truncate pr-4">
                    {m.subject}
                  </div>
                  
                  <p className="text-slate-500 text-[11px] truncate leading-normal">
                    {m.body}
                  </p>

                  <div className="flex items-center justify-between pt-1">
                    {/* Classification Badges */}
                    <span className={`px-1.5 py-0.2 rounded-full font-bold text-[9px] ${
                      m.classification === 'Interested' || m.classification === 'Meeting Request' ? 'bg-green-100 text-green-700' :
                      m.classification === 'Out of Office' ? 'bg-amber-100 text-amber-700' :
                      m.classification === 'Unsubscribe' || m.classification === 'Not Interested' ? 'bg-red-50 text-red-700' :
                      'bg-slate-100 text-slate-600'
                    }`}>
                      {m.classification}
                    </span>

                    {/* Star favorite */}
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onUpdateMessage(m.id, { isStarred: !m.isStarred });
                      }}
                      className="p-1 hover:bg-slate-200 rounded"
                    >
                      <Star className={`w-3.5 h-3.5 ${m.isStarred ? 'fill-amber-400 stroke-amber-500' : 'text-slate-400'}`} />
                    </button>
                  </div>
                </div>
              );
            })
          ) : (
            <div className="py-12 text-center text-slate-350 flex flex-col items-center justify-center">
              <Inbox className="w-8 h-8 text-slate-300 stroke-1 mb-2" />
              <span>No conversations match catalog index.</span>
            </div>
          )}
        </div>

      </div>

      {/* 3. Right Thread Inspector & CRM Details (6 cols span) */}
      <div className="md:col-span-6 flex flex-col justify-start">
        
        {/* COMPOSING VIEW COMPONENT */}
        {isComposing && (
          <div className="p-6 flex-1 flex flex-col justify-between space-y-4 animate-fade-in animate-slide-in">
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-sm font-bold text-slate-900">Compose Outbound Dispatch</span>
                <button onClick={() => setIsComposing(false)} className="text-slate-400 hover:text-slate-600">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Template quick select */}
              <div className="flex items-center gap-2 bg-[#F8FAFC] p-2.5 rounded border border-slate-200 text-[11px]">
                <span className="font-bold text-slate-500 shrink-0">Template Layout:</span>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => {
                    setSelectedTemplateId(e.target.value);
                    handleInsertTemplateIntoText(e.target.value, false);
                  }}
                  className="bg-white border rounded h-7 text-[11px] font-sans flex-1"
                >
                  <option value="">-- Click to insert template layout --</option>
                  {templates.map(t => (
                    <option key={t.id} value={t.id}>{t.name} ({t.category})</option>
                  ))}
                </select>
              </div>

              <form onSubmit={(e) => handleSendDraftResponse(e, false)} className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 block uppercase">To Customer Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="k.schulze@md-sanitaerbau.de"
                    value={composeToEmail}
                    onChange={e => setComposeToEmail(e.target.value)}
                    className="w-full h-8 rounded border border-slate-200 px-3 font-mono text-[11px] bg-[#F8FAFC]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 block uppercase">Outbound Subject *</label>
                  <input
                    type="text"
                    required
                    placeholder="Wartungsangebote für Ihren Salon"
                    value={composeSubject}
                    onChange={e => setComposeSubject(e.target.value)}
                    className="w-full h-8 rounded border border-slate-200 px-3 bg-[#F8FAFC]"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[10px] font-bold text-slate-400 block uppercase">Email Body Outbox *</label>
                  <textarea
                    required
                    rows={8}
                    placeholder="Write client email message body here..."
                    value={composeBody}
                    onChange={e => setComposeBody(e.target.value)}
                    className="w-full rounded border border-slate-200 p-3 bg-[#F8FAFC] font-sans"
                  />
                </div>

                {/* Personalized parameters note */}
                <div className="text-[10px] text-slate-400 flex items-start gap-1 pb-2">
                  <AlertCircle className="w-3.5 h-3.5 text-blue-500 shrink-0 mt-0.5" />
                  <span>Supports auto-personalization parameters like {"{{first_name}}"}, {"{{company_name}}"}, and {"{{city}}"}.</span>
                </div>

                <div className="flex justify-end gap-2 border-t border-slate-200 pt-3">
                  <button
                    type="button"
                    onClick={() => setIsComposing(false)}
                    className="h-8 px-4 rounded border border-slate-200"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="h-8 px-4 bg-blue-600 text-white font-bold rounded flex items-center gap-1.5"
                  >
                    Verify & Send SMTP <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* THREAD DETAIL VIEW CONTEXT */}
        {!isComposing && selectedThreadId && (
          <div className="flex-1 flex flex-col justify-between p-5 min-h-[500px]">
            {/* Thread timeline scroll area */}
            <div className="space-y-1.5 flex-1 pr-1">
              
              {/* Thread header */}
              <div className="flex items-center justify-between border-b border-slate-200 pb-3 mb-4">
                <div>
                  <h3 className="font-bold text-slate-900 text-sm">
                    {activeThreadMessages[0]?.subject || 'Email Conversation'}
                  </h3>
                  <div className="text-[10px] text-slate-400">
                    Active Thread ID: {selectedThreadId} &bull; Channel Linked
                  </div>
                </div>

                <div className="flex items-center gap-1 text-[11px]">
                  {/* Mark category */}
                  <button 
                    onClick={() => {
                      const msgId = activeThreadMessages[activeThreadMessages.length - 1]?.id;
                      if (msgId) {
                        onUpdateMessage(msgId, { folder: 'archived' });
                        alert(`Thread archived!`);
                        setSelectedThreadId(null);
                      }
                    }}
                    className="bg-slate-50 hover:bg-slate-105 hover:bg-slate-100 text-slate-600 px-2 py-1 rounded border border-slate-200"
                  >
                    Archive
                  </button>
                </div>
              </div>

              {/* CRM Prospect summary bar in Unified Inbox thread header */}
              {threadProspect && (
                <div className="bg-[#F8FAFC] border border-slate-200 rounded-lg p-3 grid grid-cols-3 gap-2 text-[11px] leading-relaxed select-all">
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 font-bold block uppercase">Prospect Details</span>
                    <strong className="text-slate-700 block">{threadProspect.contactPersonName}</strong>
                    <span>{threadProspect.companyName}</span>
                  </div>
                  <div className="space-y-0.5">
                    <span className="text-[9px] text-slate-400 font-bold block uppercase">Opportunity Index</span>
                    <strong className="text-blue-700 block text-xs">{threadProspect.leadScore}/100 score</strong>
                    <span className="text-slate-500 text-[10px]">{threadProspect.city} / {threadProspect.region}</span>
                  </div>
                  <div className="space-y-0.5 text-right flex flex-col justify-center">
                    <span className="text-[10px] font-bold text-slate-500">Contact Status:</span>
                    <span className="text-purple-700 font-sans font-extrabold block text-xs tracking-wide">
                      {threadProspect.contactStatus}
                    </span>
                  </div>
                </div>
              )}

              {/* Message balloons */}
              <div className="space-y-4 pt-3">
                {activeThreadMessages.map(m => {
                  const isSentBySystem = m.folder === 'sent';
                  
                  return (
                    <div 
                      key={m.id} 
                      className={`p-4 rounded-xl border max-w-[90%] leading-relaxed space-y-2 ${
                        isSentBySystem 
                          ? 'bg-blue-50/50 border-blue-100 select-all ml-auto text-left' 
                          : 'bg-white border-slate-200 text-left mr-auto'
                      }`}
                    >
                      <div className="flex justify-between items-center text-[10px] text-slate-400">
                        <strong className="text-slate-700">{m.senderName} &lt;{m.senderEmail}&gt;</strong>
                        <span>{m.timestamp}</span>
                      </div>
                      
                      <div className="whitespace-pre-wrap font-sans text-[11.5px] text-slate-800 leading-normal">
                        {m.body}
                      </div>

                      {m.attachments && m.attachments.length > 0 && (
                        <div className="border-t border-slate-100/60 pt-2 flex items-center gap-2">
                          <Paperclip className="w-3.5 h-3.5 text-slate-400" />
                          <div className="flex gap-1.5">
                            {m.attachments.map((a, i) => (
                              <span key={i} className="bg-slate-100 text-slate-600 px-2.0 px-1.5 py-0.5 rounded text-[9px] font-semibold">
                                {a.name} ({a.size})
                              </span>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

            </div>

            {/* Inline Quick reply compose editor */}
            <div className="border-t border-slate-200 pt-4 mt-4 space-y-3">
              
              {/* Insert template loop dropdown */}
              <div className="flex items-center gap-2 text-[11px]">
                <span className="font-bold text-slate-400 uppercase tracking-wider block shrink-0">Reply Template:</span>
                <select
                  value={selectedTemplateId}
                  onChange={(e) => {
                    setSelectedTemplateId(e.target.value);
                    handleInsertTemplateIntoText(e.target.value, true);
                  }}
                  className="bg-[#F8FAFC] border border-slate-200 rounded h-7 text-[10px] font-sans flex-1"
                >
                  <option value="">-- Tap to inject quick-reply template --</option>
                  {templates.filter(t => t.category === 'Follow-Up' || t.category === 'Final Follow-Up' || t.category === 'Free Pilot Offer').map(t => (
                    <option key={t.id} value={t.id}>{t.name}</option>
                  ))}
                </select>
              </div>

              <form onSubmit={(e) => handleSendDraftResponse(e, true)} className="space-y-2">
                <textarea
                  required
                  rows={3}
                  placeholder={`Type reply to ${activeThreadMessages[activeThreadMessages.length - 1]?.senderName}...`}
                  value={replyBody}
                  onChange={e => setReplyBody(e.target.value)}
                  className="w-full rounded border border-slate-200 p-2.5 bg-[#F8FAFC] focus:bg-white focus:outline-none focus:border-blue-500 font-sans text-[11px]"
                />

                <div className="flex justify-between items-center text-[10px] text-slate-400">
                  <span className="flex items-center gap-1">
                    <CheckCircle className="w-3.5 h-3.5 text-emerald-500" />
                    Verified Sandbox SMTP Active
                  </span>

                  <button
                    type="submit"
                    className="h-8 px-4 bg-blue-600 text-white font-bold rounded hover:bg-blue-700 flex items-center gap-1.5 transition-colors"
                  >
                    Quick Send Mail <Send className="w-3.5 h-3.5" />
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}

        {/* EMPTY STATE */}
        {!isComposing && !selectedThreadId && (
          <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400 min-h-[400px]">
            <Inbox className="w-12 h-12 stroke-1 mb-2 text-slate-300" />
            <strong className="font-bold text-slate-600 text-sm">No Thread Active</strong>
            <p className="text-[11px] text-slate-400 max-w-xs mt-1">Select any conversation from the list to view thread log history or write custom outbound emails.</p>
          </div>
        )}

      </div>

    </div>
  );
}
