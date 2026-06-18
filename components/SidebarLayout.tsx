'use client';

import React, { useState } from 'react';
import { 
  Gauge, Users, Layers, Send, FileText, Inbox, Globe, 
  ShieldCheck, BarChart2, Settings, Menu, X, Sparkles, Database,
  ArrowRight, Radio, RefreshCw, AlertCircle, Play, Heart, ChevronDown
} from 'lucide-react';

interface SidebarLayoutProps {
  activeTab: string;
  setActiveTab: (tabId: string) => void;
  onResetData: () => void;
  children: React.ReactNode;
}

export default function SidebarLayout({
  activeTab,
  setActiveTab,
  onResetData,
  children
}: SidebarLayoutProps) {
  
  const [isMobileOpen, setIsMobileOpen] = useState(false);
  const [isSystemAlertVisible, setIsSystemAlertVisible] = useState(true);

  const menuItems = [
    { id: 'dashboard', label: 'Overview Dashboard', icon: Gauge },
    { id: 'prospects', label: 'Prospects Directory', icon: Users },
    { id: 'lists', label: 'Lists & Segments', icon: Layers },
    { id: 'campaigns', label: 'Campaign Sequences', icon: Send },
    { id: 'templates', label: 'Template Library', icon: FileText },
    { id: 'inbox', label: 'Unified Inbox', icon: Inbox },
    { id: 'connections', label: 'Inbox Connections', icon: Globe },
    { id: 'spam', label: 'Deliverability Checker', icon: ShieldCheck },
    { id: 'analytics', label: 'Performance Reports', icon: BarChart2 },
    { id: 'settings', label: 'Workspace Settings', icon: Settings }
  ];

  const handleNavigation = (id: string) => {
    setActiveTab(id);
    setIsMobileOpen(false);
  };

  return (
    <div className="min-h-screen bg-[#F8FAFC] flex text-slate-800 antialiased font-sans select-none" id="applet-saas-layout">
      
      {/* 1. DESKTOP SIDEBAR RAIL */}
      <aside className="hidden md:flex flex-col justify-between w-64 bg-[#0F172A] border-r border-slate-200 shrink-0 text-white font-medium select-none text-left">
        
        <div className="space-y-6 py-6 flex-1 flex flex-col justify-start">
          {/* Logo brand */}
          <div className="px-6 flex items-center space-x-3">
            <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white shrink-0">
              EO
            </div>
            <div className="space-y-0.5">
              <div className="flex items-center gap-2">
                <strong className="text-lg font-bold tracking-tight text-white font-sans">EasyOutreach</strong>
              </div>
              <p className="text-[10px] text-slate-400">AI Outreach Workspace</p>
            </div>
          </div>

          {/* Navigation Links list */}
          <nav className="space-y-1 px-4">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.id)}
                  className={`w-full px-3 py-2 rounded-md text-left font-medium transition-colors flex items-center gap-3 text-xs ${
                    isActive 
                      ? 'bg-blue-600/10 text-blue-400 font-semibold' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>
        </div>

        {/* Sidebar Footer block */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/20 space-y-3.5 text-left shrink-0">
          <div className="bg-slate-900/60 p-3 rounded-lg border border-slate-800 space-y-1.5 text-[10.5px]">
            <span className="font-bold text-blue-400 uppercase tracking-wider block text-[9px]">Developer Sandbox Mode</span>
            <p className="text-slate-400 leading-normal">
              Direct and mock persistence are synced to local memory rules.
            </p>
            
            <button
              onClick={() => {
                if (confirm("Reset current browser memory? All added prospects or campaigns will return to pristine initial mock logs.")) {
                  onResetData();
                }
              }}
              className="w-full h-8 text-left pl-2 bg-slate-800 hover:bg-slate-700 rounded text-slate-300 flex items-center gap-1.5 font-bold text-[10px] transition-colors"
            >
              <Database className="w-3.5 h-3.5 text-blue-400" /> Reset Database Logs
            </button>
          </div>

          <div className="flex items-center space-x-3 px-2">
            <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center font-bold text-sm text-white">
              US
            </div>
            <div className="space-y-0.5 leading-none">
              <strong className="text-white text-sm font-medium block">Usama Nasir</strong>
              <span className="text-[10px] text-slate-450 text-slate-400">Pro Plan &bull; Magdeburg</span>
            </div>
          </div>
        </div>

      </aside>

      {/* 2. MOBILE RESPONSIVE NAVIGATION TOP-BAR */}
      <div className="md:hidden flex items-center justify-between bg-[#0F172A] text-white px-4 py-3.5 fixed top-0 left-0 right-0 z-40 shrink-0 border-b border-slate-800 select-none">
        <div className="flex items-center gap-3">
          <div className="w-7 h-7 bg-blue-600 rounded-lg flex items-center justify-center font-bold text-white text-xs">
            EO
          </div>
          <strong className="text-xs font-bold uppercase tracking-wide text-white">EasyOutreach</strong>
        </div>

        <button 
          onClick={() => setIsMobileOpen(!isMobileOpen)}
          className="p-1.5 hover:bg-white/10 rounded transition-colors"
        >
          {isMobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {/* Mobile Menu expanded drawer overlay */}
      {isMobileOpen && (
        <div className="fixed inset-0 bg-[#0F172A]/95 z-30 flex flex-col justify-between p-6 pt-20 animate-fade-in text-white text-left md:hidden select-none">
          <nav className="space-y-2">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              
              return (
                <button
                  key={item.id}
                  onClick={() => handleNavigation(item.id)}
                  className={`w-full p-3 rounded-lg text-left font-medium transition-colors flex items-center gap-3.5 text-xs ${
                    isActive 
                      ? 'bg-blue-600/10 text-blue-400 font-semibold' 
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`}
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </nav>

          <div className="pt-6 border-t border-slate-800 space-y-4">
            <button
              onClick={() => {
                if (confirm("Reset current sandbox data log?")) {
                  onResetData();
                  setIsMobileOpen(false);
                }
              }}
              className="w-full h-10 border border-slate-800 hover:bg-white/5 rounded-lg flex items-center justify-center gap-2 font-bold text-xs"
            >
              <Database className="w-4 h-4 text-blue-400" /> Reset Database Logs
            </button>

            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-full bg-slate-700 flex items-center justify-center font-bold text-sm text-white">
                US
              </div>
              <div className="space-y-0.5">
                <strong className="text-white block font-medium leading-none">Usama Nasir</strong>
                <span className="text-[11px] text-slate-400">Pro Plan &bull; Magdeburg</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 3. CORE CONTENT AREA */}
      <div className="flex-1 flex flex-col min-h-screen pt-[53px] md:pt-0 overflow-x-hidden">
        
        {/* Global Progress top message bar */}
        {isSystemAlertVisible && (
          <div className="bg-[#0F172A] text-slate-300 border-b border-slate-800 py-2.5 px-6 flex items-center justify-between text-xs font-sans select-none shrink-0" id="global-sandbox-alert-bar">
            <div className="flex items-center gap-2">
              <Radio className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
              <span>EasyOutreach Sandbox Node is Active &bull; Automated Followup Scheduler is running on mock schedules.</span>
            </div>
            
            <button 
              onClick={() => setIsSystemAlertVisible(false)} 
              className="text-slate-400 hover:text-white pl-4 text-xs font-bold"
            >
              Dismiss
            </button>
          </div>
        )}

        {/* Global Header */}
        <header className="h-16 bg-white border-b border-slate-200 px-8 flex items-center justify-between shrink-0 select-none text-left">
          <div className="flex items-center space-x-4">
            <h1 className="text-lg font-semibold text-slate-850 text-slate-800 font-sans tracking-tight">EasyOutreach Desk</h1>
            <span className="bg-blue-50 text-blue-700 text-[11px] font-bold px-2 py-0.5 rounded-full border border-blue-150 border-blue-100 flex items-center gap-1.5 leading-none uppercase tracking-wider">
              <span className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-ping" /> Simulated Data
            </span>
          </div>

          <div className="hidden sm:flex items-center gap-6">
            <div className="text-right space-y-0.5">
              <span className="text-[10px] text-slate-400 font-bold block">Current Segment Queue</span>
              <strong className="text-slate-700 text-xs font-mono font-bold">Magdeburg Craft Hub</strong>
            </div>
            
            <div className="h-8 w-[1px] bg-slate-200" />

            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center font-mono text-[11px] font-bold text-slate-600 border border-slate-200">
                UN
              </div>
            </div>
          </div>
        </header>

        {/* Main Routed Content Page Container */}
        <main className="p-8 flex-1 bg-[#F8FAFC] overflow-y-auto">
          {children}
        </main>

      </div>

    </div>
  );
}
