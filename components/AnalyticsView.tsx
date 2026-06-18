'use client';

import React, { useState, useMemo } from 'react';
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, 
  AreaChart, Area, PieChart, Pie, Cell 
} from 'recharts';
import { 
  Calendar, ArrowUpRight, TrendingUp, Users, Inbox, Heart, 
  Percent, Sparkles, Filter, ChevronRight, RefreshCw, BarChart2
} from 'lucide-react';
import { Campaign } from '../lib/types';

interface AnalyticsViewProps {
  campaigns: Campaign[];
}

export default function AnalyticsView({ campaigns }: AnalyticsViewProps) {
  
  const [selectedCampaignId, setSelectedCampaignId] = useState<string>('all');
  const [timeRange, setTimeRange] = useState<'7' | '30' | '90'>('30');
  const [isRefreshing, setIsRefreshing] = useState(false);

  // Fake historic timeline generator based on selected campaign parameters
  const chartData = useMemo(() => {
    const isSpecialCampaign = selectedCampaignId !== 'all';
    const activeCamp = campaigns.find(c => c.id === selectedCampaignId);
    
    // Scale baseline based on selections
    const scale = activeCamp ? Math.max(0.1, activeCamp.sentCount / 65) : 1.0;
    
    const daysCount = Number(timeRange);
    const dataList = [];
    
    for (let i = daysCount; i >= 1; i--) {
      const date = new Date();
      date.setDate(date.getDate() - i);
      const dateString = date.toLocaleDateString('de-DE', { month: 'short', day: 'numeric' });
      
      // Heuristic wave counts
      const sent = Math.floor((Math.sin(i / 2) * 15 + 30) * scale);
      const activeOpenRate = activeCamp ? Math.round((activeCamp.openedCount / (activeCamp.sentCount || 1)) * 100) : 65;
      const activeReplyRate = activeCamp ? Math.round((activeCamp.repliedCount / (activeCamp.openedCount || 1)) * 100) : 22;
      const opened = Math.floor(sent * (activeOpenRate / 100));
      const replied = Math.floor(opened * (activeReplyRate / 100));

      dataList.push({
        name: dateString,
        Outbound: sent,
        Opened: opened,
        Replies: replied
      });
    }
    
    return dataList;
  }, [selectedCampaignId, timeRange, campaigns]);

  // Current active statistics summaries
  const totals = useMemo(() => {
    if (selectedCampaignId === 'all') {
      const sent = campaigns.reduce((acc, c) => acc + c.sentCount, 0);
      const opened = campaigns.reduce((acc, c) => acc + c.openedCount, 0);
      const replied = campaigns.reduce((acc, c) => acc + c.repliedCount, 0);
      const interested = Math.round(replied * 0.45);
      
      return {
        sent,
        opened,
        replied,
        interested,
        openRate: Math.round((opened / (sent || 1)) * 100),
        replyRate: Math.round((replied / (opened || 1)) * 100),
        interestedRate: Math.round((interested / (replied || 1)) * 100)
      };
    } else {
      const c = campaigns.find(comp => comp.id === selectedCampaignId);
      if (!c) return { sent: 0, opened: 0, replied: 0, interested: 0, openRate: 0, replyRate: 0, interestedRate: 0 };
      
      const openRate = Math.round((c.openedCount / (c.sentCount || 1)) * 100);
      const replyRate = Math.round((c.repliedCount / (c.openedCount || 1)) * 100);
      const interested = Math.round(c.repliedCount * 0.45);

      return {
        sent: c.sentCount,
        opened: c.openedCount,
        replied: c.repliedCount,
        interested,
        openRate,
        replyRate,
        interestedRate: Math.round((interested / (c.repliedCount || 1)) * 100)
      };
    }
  }, [selectedCampaignId, campaigns]);

  const handleManualRefresh = () => {
    setIsRefreshing(true);
    setTimeout(() => {
      setIsRefreshing(false);
    }, 750);
  };

  // Pie chart variables representation
  const sentimentDistribution = [
    { name: 'Meeting Booked', value: 35, color: '#16A34A' },
    { name: 'More Information', value: 40, color: '#2563EB' },
    { name: 'Out of Office', value: 15, color: '#D97706' },
    { name: 'Unsubscribe', value: 10, color: '#DC2626' }
  ];

  return (
    <div className="space-y-6 text-xs text-slate-705 text-slate-700 animate-fade-in text-left" id="analytics-deck">
      
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans text-slate-900">Performance Analytics</h2>
          <p className="text-xs text-slate-500 font-sans">Monitor email outreach velocities, open ratios, and sentiment book yields in real time</p>
        </div>

        <button
          onClick={handleManualRefresh}
          className="h-9 px-4 border border-slate-200 bg-white hover:bg-slate-50 text-slate-705 rounded-lg font-bold flex items-center gap-2 transition-all shadow-xs"
        >
          <RefreshCw className={`w-4 h-4 ${isRefreshing && 'animate-spin'}`} />
          {isRefreshing ? 'Recalculating...' : 'Refresh Metrics'}
        </button>
      </div>

      {/* KPI Controls Strip */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row gap-4 items-center justify-between text-xs shadow-sm">
        
        <div className="flex flex-wrap gap-3 w-full md:w-auto">
          {/* Campaign Selector dropdown */}
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-400 uppercase text-[10px]">Sequence:</span>
            <select
              value={selectedCampaignId}
              onChange={e => setSelectedCampaignId(e.target.value)}
              className="h-8 rounded border border-slate-200 bg-slate-50 px-2 font-sans font-semibold text-slate-700 focus:outline-none"
            >
              <option value="all">All Outreach Pool Combined</option>
              {campaigns.map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Range Selector */}
          <div className="flex items-center gap-1.5">
            <span className="font-bold text-slate-400 uppercase text-[10px]">Range:</span>
            <div className="flex rounded border bg-slate-50 overflow-hidden h-8 p-0.5">
              {[
                { id: '7', label: '7D' },
                { id: '30', label: '30D' },
                { id: '90', label: '90D' }
              ].map(r => (
                <button
                  key={r.id}
                  onClick={() => setTimeRange(r.id as any)}
                  className={`px-3 font-semibold text-[10px] rounded transition-all ${
                    timeRange === r.id 
                      ? 'bg-slate-900 text-white' 
                      : 'text-slate-550 hover:bg-slate-205 hover:bg-slate-200'
                  }`}
                >
                  {r.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="text-[10px] text-slate-400 font-mono">
          Last Calculation Ref: Just now
        </div>

      </div>

      {/* Summary KPI grid widgets */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
        {[
          { label: 'Outbox Sent', val: totals.sent, desc: 'Emails Dispatched', icon: Inbox, color: 'text-slate-800' },
          { label: 'Average Open Rate', val: `${totals.openRate}%`, desc: 'Industry benchmark: 42%', icon: Percent, color: 'text-blue-600' },
          { label: 'Reply Conversation Rate', val: `${totals.replyRate}%`, desc: 'Warm engagement index', icon: TrendingUp, color: 'text-emerald-600' },
          { label: 'Pitch Interest Yield', val: `${totals.interested}% leads`, desc: 'Meeting queries recorded', icon: Heart, color: 'text-purple-600' }
        ].map((k, idx) => {
          const Icon = k.icon;
          return (
            <div key={idx} className="bg-white rounded-xl p-5 border border-slate-200 shadow-sm flex items-start gap-4">
              <div className="p-3 bg-[#F8FAFC] rounded-lg text-slate-500 shrink-0">
                <Icon className="w-5 h-5 text-slate-400" />
              </div>
              <div className="space-y-0.5 text-left">
                <span className="text-[10px] text-slate-400 font-bold uppercase block tracking-wider">{k.label}</span>
                <strong className={`text-2xl font-black font-mono block ${k.color}`}>{k.val}</strong>
                <span className="text-[10px] text-slate-450 text-slate-400 block">{k.desc}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* Main Charts block */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Timeline Chart (8 cols) */}
        <div className="lg:col-span-8 bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between border-b pb-3 mb-2">
            <span className="font-bold text-slate-900 text-sm flex items-center gap-1.5 font-sans"><BarChart2 className="w-4 h-4 text-blue-605 text-blue-600" /> Historic Performance timelines</span>
            <span className="text-[10px] bg-slate-100 text-slate-500 font-bold px-2 py-0.5 rounded">
              Daily intervals
            </span>
          </div>

          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="colorOutbound" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#2563EB" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorOpened" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10B981" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#10B981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={9} />
                <YAxis stroke="#94A3B8" fontSize={9} />
                <Tooltip />
                <Legend />
                <Area type="monotone" dataKey="Outbound" stroke="#2563EB" fillOpacity={1} fill="url(#colorOutbound)" strokeWidth={2} />
                <Area type="monotone" dataKey="Opened" stroke="#10B981" fillOpacity={1} fill="url(#colorOpened)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Sentiment breakdown donut chart (4 cols) */}
        <div className="lg:col-span-4 bg-white p-5 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div className="border-b pb-3 mb-2 text-left">
            <span className="font-bold text-slate-900 text-sm block font-sans">Simulated Intent Classifier Split</span>
            <p className="text-[10px] text-slate-400 mt-0.5">Distribution of categorized inbound responses</p>
          </div>

          {/* Simple percentage list visualizer to prevent hard dependency bugs on nested Pie charts */}
          <div className="space-y-4 py-4 text-left">
            {sentimentDistribution.map((el, idx) => (
              <div key={idx} className="space-y-1">
                <div className="flex justify-between text-[11px] font-semibold text-slate-700">
                  <span className="flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full inline-block" style={{ backgroundColor: el.color }} />
                    {el.name}
                  </span>
                  <strong className="font-mono">{el.value}%</strong>
                </div>
                
                {/* Horizontal progress bar */}
                <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden">
                  <div className="h-full rounded-full" style={{ width: `${el.value}%`, backgroundColor: el.color }} />
                </div>
              </div>
            ))}
          </div>

          <div className="bg-[#F8FAFC] rounded-lg p-3 text-[10.5px] border border-slate-200 text-slate-500 leading-normal">
            AI automatically categorizes prospect threads as soon as they drop inside the Unified Inbox workspace.
          </div>
        </div>

      </div>

    </div>
  );
}
