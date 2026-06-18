'use client';

import React from 'react';
import { 
  Users, CheckCircle, Target, Send, MailOpen, MessageSquare, 
  AlertTriangle, Shield, Play, Plus, Key, Percent, ArrowUpRight, 
  HelpCircle, Sparkles, RefreshCw
} from 'lucide-react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, 
  ResponsiveContainer, Legend, LineChart, Line 
} from 'recharts';
import { Prospect, Campaign, ConnectedInbox, ActivityFeedItem } from '../lib/types';

interface DashboardViewProps {
  prospects: Prospect[];
  campaigns: Campaign[];
  inboxes: ConnectedInbox[];
  activities: ActivityFeedItem[];
  onNavigate: (tabId: string) => void;
  onOpenImport: () => void;
  onOpenCreateCampaign: () => void;
  onOpenConnectInbox: () => void;
}

export default function DashboardView({
  prospects,
  campaigns,
  inboxes,
  activities,
  onNavigate,
  onOpenImport,
  onOpenCreateCampaign,
  onOpenConnectInbox
}: DashboardViewProps) {
  
  // Calculate stats based on actual local state
  const totalProspects = prospects.length;
  const verifiedEmails = prospects.filter(p => p.emailVerificationStatus === 'Valid').length;
  const activeCampaigns = campaigns.filter(c => c.status === 'Active').length;
  
  // Sent, Delivered, Opened, Replied, Bounced metrics aggregated
  const totalSent = campaigns.reduce((acc, c) => acc + (c.sentCount || 0), 0);
  const totalOpened = campaigns.reduce((acc, c) => acc + (c.openedCount || 0), 0);
  const totalReplied = campaigns.reduce((acc, c) => acc + (c.repliedCount || 0), 0);
  const totalBounced = campaigns.reduce((acc, c) => acc + (c.bouncedCount || 0), 0);

  const openRate = totalSent > 0 ? Math.round((totalOpened / totalSent) * 100) : 74;
  const replyRate = totalSent > 0 ? Math.round((totalReplied / totalSent) * 100) : 28;
  const bounceRate = totalSent > 0 ? Math.round((totalBounced / totalSent) * 100) : 2;
  const avgSpamRisk = campaigns.length > 0 ? Math.round(campaigns.reduce((acc, c) => acc + (c.spamRisk || 0), 0) / campaigns.length) : 18;

  // Chart data for last 30 days
  const performanceData = [
    { day: "Day 1", Sent: 120, Delivered: 120, Opened: 85, Replied: 21, Bounced: 2 },
    { day: "Day 4", Sent: 190, Delivered: 188, Opened: 130, Replied: 38, Bounced: 3 },
    { day: "Day 8", Sent: 240, Delivered: 239, Opened: 175, Replied: 52, Bounced: 1 },
    { day: "Day 12", Sent: 310, Delivered: 308, Opened: 220, Replied: 74, Bounced: 4 },
    { day: "Day 16", Sent: 450, Delivered: 445, Opened: 340, Replied: 98, Bounced: 5 },
    { day: "Day 20", Sent: 580, Delivered: 576, Opened: 420, Replied: 130, Bounced: 6 },
    { day: "Day 24", Sent: 720, Delivered: 715, Opened: 540, Replied: 185, Bounced: 8 },
    { day: "Day 28", Sent: 890, Delivered: 884, Opened: 690, Replied: 240, Bounced: 11 },
    { day: "Day 30", Sent: totalSent || 980, Delivered: (totalSent - totalBounced) || 968, Opened: totalOpened || 740, Replied: totalReplied || 280, Bounced: totalBounced || 12 }
  ];

  return (
    <div className="space-y-6 animate-fade-in" id="dashboard-deck">
      
      {/* Simulation Info Badge */}
      <div className="bg-blue-50 border border-blue-200 text-blue-800 rounded-xl p-3 flex items-center justify-between text-xs sm:text-sm">
        <div className="flex items-center gap-2">
          <Sparkles className="w-4 h-4 text-blue-600 animate-pulse shrink-0" />
          <span>
            <strong>EasyOutreach Demo Sandbox:</strong> All behaviors, mail campaigns, and verification lists are simulated securely using fast promises with local persistence.
          </span>
        </div>
        <span className="hidden md:inline bg-blue-100 text-blue-800 px-2 py-0.5 rounded text-xs font-mono">
          Frontend Execution Mode
        </span>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between" id="metric-prospects">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total Prospects</span>
            <div className="text-2xl font-bold text-slate-900">{totalProspects}</div>
            <span className="text-[10px] text-green-600 font-medium flex items-center gap-1">
              <ArrowUpRight className="w-3 h-3" /> +14% this month
            </span>
          </div>
          <div className="p-3 bg-blue-50 rounded-lg text-blue-600">
            <Users className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between" id="metric-verified">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Verified Mails</span>
            <div className="text-2xl font-bold text-slate-900">{verifiedEmails}</div>
            <span className="text-[10px] text-blue-600 font-medium">
              {totalProspects > 0 ? Math.round((verifiedEmails / totalProspects) * 100) : 70}% accuracy status
            </span>
          </div>
          <div className="p-3 bg-green-50 rounded-lg text-green-600">
            <CheckCircle className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between" id="metric-active">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Active Campaigns</span>
            <div className="text-2xl font-bold text-slate-900">{activeCampaigns}</div>
            <span className="text-[10px] text-slate-600 font-medium">
              {campaigns.length} total libraries loaded
            </span>
          </div>
          <div className="p-3 bg-purple-50 rounded-lg text-purple-600">
            <Target className="w-6 h-6" />
          </div>
        </div>

        {/* Metric 4 */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between border-b-4 border-b-blue-500" id="metric-sent">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Emails Sent</span>
            <div className="text-2xl font-bold text-slate-900">{totalSent || 740}</div>
            <span className="text-[10px] text-slate-600 font-medium">
              Across {inboxes.filter(i => i.isConnected).length} active inboxes
            </span>
          </div>
          <div className="p-3 bg-amber-50 rounded-lg text-amber-600">
            <Send className="w-6 h-6" />
          </div>
        </div>

        {/* Rates row */}
        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between" id="metric-open">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Open Rate</span>
            <div className="text-2xl font-bold text-slate-900">{openRate}%</div>
            <span className="text-[10px] text-green-600 font-medium">Industry Avg: 60%</span>
          </div>
          <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
            <MailOpen className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between" id="metric-reply">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Reply Rate</span>
            <div className="text-2xl font-bold text-slate-900">{replyRate}%</div>
            <span className="text-[10px] text-green-600 font-medium">Auto Sentiment Classified</span>
          </div>
          <div className="p-3 bg-violet-50 rounded-lg text-violet-600">
            <MessageSquare className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between" id="metric-bounce">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Bounce Rate</span>
            <div className="text-2xl font-bold text-slate-900 text-red-600">{bounceRate}%</div>
            <span className="text-[10px] text-red-500">Goal: Keep below 4.0%</span>
          </div>
          <div className="p-3 bg-red-50 rounded-lg text-red-600">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-center justify-between" id="metric-spam">
          <div className="space-y-1">
            <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Spam Risk Avg</span>
            <div className="text-2xl font-bold text-emerald-600">{avgSpamRisk}%</div>
            <span className="text-[10px] text-slate-500 font-medium">Low spam heuristic score</span>
          </div>
          <div className="p-3 bg-emerald-50 rounded-lg text-emerald-600">
            <Shield className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Main Grid: Charts & Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Chart Column (2 cols wide) */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="text-base font-bold text-slate-900">Outreach Performance Funnel</h3>
              <p className="text-xs text-slate-500">Track sent, opened, and replied messages trends over the last 30 days</p>
            </div>
            <span className="text-xs bg-slate-50 px-2.5 py-1 rounded-md text-slate-600 font-mono">
              Last 30 Days
            </span>
          </div>

          <div className="h-64 sm:h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={performanceData}>
                <defs>
                  <linearGradient id="colorSent" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOpened" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorReplied" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="day" tickLine={false} tick={{ fontSize: 10, fill: '#64748B' }} />
                <YAxis tickLine={false} tick={{ fontSize: 10, fill: '#64748B' }} />
                <Tooltip contentStyle={{ borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '12px' }} />
                <Legend iconType="circle" wrapperStyle={{ fontSize: '11px', color: '#64748B' }} />
                <Area type="monotone" dataKey="Sent" stroke="#2563EB" strokeWidth={2} fillOpacity={1} fill="url(#colorSent)" />
                <Area type="monotone" dataKey="Opened" stroke="#10B981" strokeWidth={2} fillOpacity={1} fill="url(#colorOpened)" />
                <Area type="monotone" dataKey="Replied" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#colorReplied)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Quick Actions & Connections Panel */}
        <div className="bg-slate-900 text-white p-6 rounded-xl space-y-6 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 p-4 opacity-5">
            <Sparkles className="w-40 h-40" />
          </div>

          <div className="space-y-4 relative z-10">
            <div>
              <h3 className="text-base font-bold text-white">Outreach Command Deck</h3>
              <p className="text-xs text-slate-300">Quickly trigger core campaign elements</p>
            </div>

            <div className="grid grid-cols-1 gap-2.5">
              <button 
                onClick={onOpenImport}
                className="flex items-center gap-3 w-full bg-white/10 hover:bg-white/15 px-4 h-11 rounded-lg text-xs font-semibold text-white transition-all text-left"
              >
                <Plus className="w-4 h-4 text-blue-400" />
                Import Prospects (Excel/CSV)
              </button>

              <button 
                onClick={onOpenCreateCampaign}
                className="flex items-center gap-3 w-full bg-white/10 hover:bg-white/15 px-4 h-11 rounded-lg text-xs font-semibold text-white transition-all text-left"
              >
                <Target className="w-4 h-4 text-purple-400" />
                Launch New Campaign Wizard
              </button>

              <button 
                onClick={onOpenConnectInbox}
                className="flex items-center gap-3 w-full bg-white/10 hover:bg-white/15 px-4 h-11 rounded-lg text-xs font-semibold text-white transition-all text-left"
              >
                <Key className="w-4 h-4 text-emerald-400" />
                Connect Sending Inbox
              </button>

              <button 
                onClick={() => onNavigate('spam-checker')}
                className="flex items-center gap-3 w-full bg-white/10 hover:bg-white/15 px-4 h-11 rounded-lg text-xs font-semibold text-white transition-all text-left"
              >
                <Shield className="w-4 h-4 text-amber-400" />
                Check Email Spam Risk Score
              </button>

              <button 
                onClick={() => onNavigate('templates')}
                className="flex items-center gap-3 w-full bg-white/10 hover:bg-white/15 px-4 h-11 rounded-lg text-xs font-semibold text-white transition-all text-left"
              >
                <Percent className="w-4 h-4 text-indigo-400" />
                Write Email Templates
              </button>
            </div>
          </div>

          <div className="pt-4 border-t border-white/10 text-xs text-slate-400 relative z-10 flex items-center justify-between">
            <span>Demo Mode Active</span>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-ping"></span>
              <span className="text-[10px] text-emerald-400 font-semibold font-mono">ONLINE</span>
            </div>
          </div>
        </div>
      </div>

      {/* Campaign Overview Table */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="text-base font-bold text-slate-900">Campaign Matrix Summary</h3>
            <p className="text-xs text-slate-500">Realtime logs of initialized outbound schedules</p>
          </div>
          <button 
            onClick={() => onNavigate('campaigns')}
            className="text-xs text-blue-600 font-bold hover:underline flex items-center gap-1"
          >
            Review all campaigns <ArrowUpRight className="w-3.5 h-3.5" />
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-xs text-left text-slate-600">
            <thead className="bg-slate-50 text-slate-500/80 font-semibold border-b border-slate-100">
              <tr>
                <th className="py-2.5 px-4">Campaign Name</th>
                <th className="py-2.5 px-4">Status</th>
                <th className="py-2.5 px-4 text-center">Prospects</th>
                <th className="py-2.5 px-4 text-center">Sent</th>
                <th className="py-2.5 px-4 text-center">Opened</th>
                <th className="py-2.5 px-4 text-center">Replied</th>
                <th className="py-2.5 px-4 text-center">Bounces</th>
                <th className="py-2.5 px-4 text-center">Spam Risk</th>
                <th className="py-2.5 px-4">Created Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {campaigns.slice(0, 5).map((campaign) => (
                <tr key={campaign.id} className="hover:bg-slate-50/50 transition-colors">
                  <td className="py-3 px-4 font-bold text-slate-900">{campaign.name}</td>
                  <td className="py-3 px-4">
                    <span className={`inline-flex px-2 py-0.5 rounded-full text-[10px] font-semibold leading-none ${
                      campaign.status === 'Active' ? 'bg-green-100 text-green-800' :
                      campaign.status === 'Paused' ? 'bg-amber-100 text-amber-800' :
                      campaign.status === 'Draft' ? 'bg-slate-100 text-slate-600' :
                      campaign.status === 'Scheduled' ? 'bg-blue-100 text-blue-800' :
                      'bg-slate-100 text-slate-500'
                    }`}>
                      {campaign.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-center font-bold text-slate-900">{campaign.prospectsCount}</td>
                  <td className="py-3 px-4 text-center">{campaign.sentCount}</td>
                  <td className="py-3 px-4 text-center font-medium pr-2 text-emerald-600">
                    {campaign.openedCount} <span className="text-[10px] text-slate-400">({campaign.sentCount > 0 ? Math.round((campaign.openedCount / campaign.sentCount) * 100) : 0}%)</span>
                  </td>
                  <td className="py-3 px-4 text-center font-semibold text-purple-600">
                    {campaign.repliedCount} <span className="text-[10px] text-slate-400">({campaign.sentCount > 0 ? Math.round((campaign.repliedCount / campaign.sentCount) * 100) : 0}%)</span>
                  </td>
                  <td className="py-3 px-4 text-center text-red-500 font-medium">{campaign.bouncedCount}</td>
                  <td className="py-3 px-4 text-center font-medium">
                    <span className={`px-1.5 py-0.5 rounded font-mono ${
                      (campaign.spamRisk ?? 0) > 25 ? 'bg-red-50 text-red-600' : 'bg-emerald-50 text-emerald-600'
                    }`}>
                      {campaign.spamRisk ?? 0}%
                    </span>
                  </td>
                  <td className="py-3 px-4 text-slate-500">{campaign.createdDate}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Feed & Inboxes Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <h3 className="text-base font-bold text-slate-900">Recent Activity Stream</h3>
          
          <div className="space-y-4 max-h-[300px] overflow-y-auto pr-1">
            {activities.map((act) => (
              <div key={act.id} className="flex gap-3 text-xs leading-relaxed">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center shrink-0 ${
                  act.type === 'reply_received' ? 'bg-purple-100 text-purple-600' :
                  act.type === 'campaign_launched' ? 'bg-green-100 text-green-600' :
                  act.type === 'prospect_imported' ? 'bg-blue-100 text-blue-600' :
                  act.type === 'email_bounced' ? 'bg-red-100 text-red-600' :
                  'bg-slate-100 text-slate-600'
                }`}>
                  {act.type === 'reply_received' ? <MessageSquare className="w-4 h-4" /> :
                   act.type === 'campaign_launched' ? <Play className="w-4 h-4" /> :
                   act.type === 'prospect_imported' ? <Users className="w-4 h-4" /> :
                   act.type === 'email_bounced' ? <AlertTriangle className="w-4 h-4" /> :
                   <RefreshCw className="w-4 h-4" />}
                </div>
                <div className="space-y-0.5 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-900">{act.title}</span>
                    <span className="text-[10px] text-slate-400">{act.timestamp}</span>
                  </div>
                  <p className="text-slate-500">{act.description}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Connected Inboxes */}
        <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-slate-900">Unified Inboxes Status</h3>
            <button 
              onClick={() => onNavigate('inbox-connections')}
              className="text-xs text-blue-600 font-bold hover:underline"
            >
              Manage accounts
            </button>
          </div>

          <div className="space-y-3">
            {inboxes.map((inb) => (
              <div key={inb.id} className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-100 text-xs">
                <div className="space-y-1">
                  <div className="flex items-center gap-1.5">
                    <span className="font-bold text-slate-900">{inb.email}</span>
                    <span className="text-[10px] bg-slate-200/60 px-1.5 py-0.2 rounded text-slate-700">{inb.provider}</span>
                  </div>
                  <div className="text-[10px] text-slate-500">
                    Health Score: <span className="font-bold text-slate-700">{inb.healthScore}%</span> | Warm-up: <span className="font-semibold text-slate-700">{inb.warmUpStatus}</span>
                  </div>
                </div>

                <div className="text-right">
                  <div className="flex items-center gap-1 justify-end">
                    <span className={`w-1.5 h-1.5 rounded-full ${inb.isConnected ? 'bg-green-500' : 'bg-red-500'}`} />
                    <span className="font-bold uppercase tracking-wide text-[10px]">{inb.isConnected ? 'Active' : 'Disconnected'}</span>
                  </div>
                  <span className="text-[10px] text-slate-500 font-mono">Sent today: {inb.emailsSentToday}/{inb.dailySendingLimit}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

    </div>
  );
}
