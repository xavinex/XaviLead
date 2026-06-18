'use client';

import React, { useState, useMemo } from 'react';
import { 
  Plus, Search, HelpCircle, Layers, Calendar, User, Copy, 
  Trash2, Play, Download, Sparkles, Filter, X, ChevronRight, CheckCircle
} from 'lucide-react';
import { Prospect, ProspectList } from '../lib/types';

interface ListsViewProps {
  lists: ProspectList[];
  prospects: Prospect[];
  onAddList: (list: ProspectList) => void;
  onDeleteList: (id: string) => void;
  onNavigate: (tabId: string) => void;
}

export default function ListsView({
  lists,
  prospects,
  onAddList,
  onDeleteList,
  onNavigate
}: ListsViewProps) {
  
  const [search, setSearch] = useState('');
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [selectedList, setSelectedList] = useState<ProspectList | null>(null);

  // New list form details
  const [newName, setNewName] = useState('');
  const [newDesc, setNewDesc] = useState('');
  const [isDynamic, setIsDynamic] = useState(false);
  const [ruleRegion, setRuleRegion] = useState('');
  const [rulePriority, setRulePriority] = useState('');
  const [ruleVerify, setRuleVerify] = useState('');

  // Filter list summary row
  const filteredLists = useMemo(() => {
    return lists.filter(l => {
      const criteria = `${l.name} ${l.description} ${l.owner}`.toLowerCase();
      return !search || criteria.includes(search.toLowerCase());
    });
  }, [lists, search]);

  const handleCreateSubmitted = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName) return;

    let matchingCount = 0;
    if (isDynamic) {
      matchingCount = prospects.filter(p => {
        if (ruleRegion && p.region !== ruleRegion) return false;
        if (rulePriority && p.priority !== rulePriority) return false;
        if (ruleVerify && p.emailVerificationStatus !== ruleVerify) return false;
        return true;
      }).length;
    }

    const created: ProspectList = {
      id: `list-${Date.now()}`,
      name: newName,
      description: newDesc,
      prospectsCount: isDynamic ? matchingCount : 0,
      createdDate: new Date().toISOString().substring(0, 10),
      lastUpdated: new Date().toISOString().substring(0, 10),
      activeCampaignsCount: 0,
      owner: 'Usama Nasir',
      isDynamic,
      dynamicRules: isDynamic ? {
        region: ruleRegion || undefined,
        priority: rulePriority || undefined,
        emailVerificationStatus: ruleVerify || undefined
      } : undefined
    };

    onAddList(created);
    setIsCreateOpen(false);
    setNewName('');
    setNewDesc('');
    setIsDynamic(false);
    setRuleRegion('');
    setRulePriority('');
    setRuleVerify('');
    alert(`List "${created.name}" created successfully!`);
  };

  const handleDuplicateList = (l: ProspectList) => {
    const duplicated: ProspectList = {
      ...l,
      id: `${l.id}-copy`,
      name: `${l.name} (Copy)`,
      createdDate: new Date().toISOString().substring(0, 10),
      lastUpdated: new Date().toISOString().substring(0, 10)
    };
    onAddList(duplicated);
    alert(`List duplicated as "${duplicated.name}"!`);
  };

  // Get matching prospects belonging to currently active/selected list
  const activeListProspects = useMemo(() => {
    if (!selectedList) return [];
    
    if (selectedList.isDynamic && selectedList.dynamicRules) {
      const rules = selectedList.dynamicRules;
      return prospects.filter(p => {
        if (rules.region && p.region !== rules.region) return false;
        if (rules.priority && p.priority !== rules.priority) return false;
        if (rules.emailVerificationStatus && p.emailVerificationStatus !== rules.emailVerificationStatus) return false;
        return true;
      });
    }

    // Static mapping - heuristic selection
    // For our static lists list-1 up to list-3 we match them on target industry
    if (selectedList.id === 'list-1') return prospects.filter(p => p.industry === 'HVAC');
    if (selectedList.id === 'list-2') return prospects.filter(p => p.industry === 'Construction');
    if (selectedList.id === 'list-3') return prospects.filter(p => p.industry === 'Cleaning' || p.industry === 'Facility Management');
    
    // Otherwise fallback
    return prospects.filter(p => p.tags.includes(selectedList.name) || p.tags.includes(selectedList.id));
  }, [selectedList, prospects]);

  return (
    <div className="space-y-6 text-xs text-slate-700 animate-fade-in" id="lists-view-container">
      
      {/* List Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans text-slate-900">Prospect Lists</h2>
          <p className="text-xs text-slate-500">Group prospect targets statically or dynamically using condition rules</p>
        </div>

        <button 
          onClick={() => setIsCreateOpen(true)}
          className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-2 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" /> Create New List
        </button>
      </div>

      {/* Grid of lists */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Lists listings left block */}
        <div className="md:col-span-1 space-y-4">
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search lists..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-lg bg-white border border-slate-200"
            />
          </div>

          <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
            {filteredLists.map((l) => (
              <div 
                key={l.id}
                onClick={() => setSelectedList(l)}
                className={`p-4 rounded-xl border transition-all cursor-pointer text-left space-y-3 ${
                  selectedList?.id === l.id 
                    ? 'bg-blue-50/50 border-blue-200 shadow-xs' 
                    : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <div className="flex justify-between items-start gap-2">
                  <div>
                    <h3 className="font-bold text-slate-900 text-sm flex items-center gap-1.5">
                      {l.name}
                      {l.isDynamic && (
                        <span className="bg-purple-100 text-purple-700 font-bold px-1.5 py-0.2 rounded-full text-[9px] uppercase tracking-wide inline-flex items-center gap-0.5">
                          <Filter className="w-2 h-2" /> Dynamic
                        </span>
                      )}
                    </h3>
                    <p className="text-slate-500 text-[11px] leading-relaxed mt-0.5">{l.description}</p>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-[10px] text-slate-400 border-t border-slate-100/60 pt-2 font-medium">
                  <div>
                    Count: <strong className="text-slate-800 text-[11px] font-bold">{l.prospectsCount}</strong>
                  </div>
                  <div>
                    Active Campaigns: <strong className="text-slate-800">{l.activeCampaignsCount}</strong>
                  </div>
                </div>

                <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                  <span className="flex items-center gap-1"><User className="w-3.5 h-3.5" /> {l.owner}</span>
                  <div className="flex items-center gap-1">
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDuplicateList(l);
                      }}
                      className="p-1 hover:bg-slate-100 text-slate-500 hover:text-slate-700 rounded"
                      title="Duplicate"
                    >
                      <Copy className="w-3.5 h-3.5" />
                    </button>
                    {l.id !== 'list-4' && l.id !== 'list-5' && (
                      <button 
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Delete list "${l.name}"? Leads inside are not affected.`)) {
                            onDeleteList(l.id);
                            if (selectedList?.id === l.id) setSelectedList(null);
                          }
                        }}
                        className="p-1 hover:bg-red-50 text-red-500 hover:text-red-700 rounded"
                        title="Delete"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Selected List Detail Listing table right block */}
        <div className="md:col-span-2">
          {selectedList ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4 text-xs">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-950">{selectedList.name}</h3>
                    {selectedList.isDynamic && (
                      <span className="bg-purple-100 text-purple-700 font-extrabold px-2 py-0.5 rounded text-[10px] uppercase">
                        Dynamic Rule Sync
                      </span>
                    )}
                  </div>
                  <p className="text-slate-500 mt-1">{selectedList.description}</p>
                </div>

                <button 
                  onClick={() => onNavigate('campaigns')}
                  className="h-8 px-3 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded flex items-center gap-1.5"
                >
                  <Play className="w-3.5 h-3.5" /> Launch Campaign from List
                </button>
              </div>

              {/* Rules banner if dynamic */}
              {selectedList.isDynamic && selectedList.dynamicRules && (
                <div className="bg-purple-50 border border-purple-100 text-purple-900 rounded-lg p-3 space-y-1">
                  <span className="font-bold flex items-center gap-1.5 text-[11px]"><Filter className="w-3.5 h-3.5 text-purple-600" /> Active Dynamic Rules:</span>
                  <div className="grid grid-cols-3 gap-2 text-[10px] pt-1">
                    {selectedList.dynamicRules.region && (
                      <span>Region = <strong>{selectedList.dynamicRules.region}</strong></span>
                    )}
                    {selectedList.dynamicRules.priority && (
                      <span>Priority = <strong>{selectedList.dynamicRules.priority}</strong></span>
                    )}
                    {selectedList.dynamicRules.emailVerificationStatus && (
                      <span>SMTP Verification = <strong>{selectedList.dynamicRules.emailVerificationStatus}</strong></span>
                    )}
                  </div>
                </div>
              )}

              {/* List table */}
              <div>
                <h4 className="font-bold text-slate-800 mb-2">Matching Directory Prospects ({activeListProspects.length})</h4>
                
                <div className="overflow-x-auto border border-slate-200 rounded-lg max-h-[350px]">
                  <table className="w-full text-left">
                    <thead className="bg-[#F8FAFC] font-bold border-b border-slate-200">
                      <tr>
                        <th className="py-2 px-3 text-slate-500">Company Name</th>
                        <th className="py-2 px-3 text-slate-500 text-center">Contact Person</th>
                        <th className="py-2 px-3 text-slate-500">Business Email</th>
                        <th className="py-2 px-3 text-slate-500">City</th>
                        <th className="py-2 px-3 text-slate-500 text-right">Verification</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {activeListProspects.length > 0 ? (
                        activeListProspects.map(p => (
                          <tr key={p.id} className="hover:bg-slate-50/50">
                            <td className="py-2 px-3 font-bold text-slate-900">{p.companyName}</td>
                            <td className="py-2 px-3 text-center">{p.contactPersonName}</td>
                            <td className="py-2 px-3 text-slate-600 font-mono select-all">{p.businessEmail}</td>
                            <td className="py-2 px-3 text-slate-500">{p.city}</td>
                            <td className="py-2 px-3 text-right">
                              <span className={`inline-block px-1.5 py-0.2 rounded text-[10px] uppercase font-bold text-white ${
                                p.emailVerificationStatus === 'Valid' ? 'bg-emerald-600' : 'bg-amber-600'
                              }`}>
                                {p.emailVerificationStatus}
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr>
                          <td colSpan={5} className="py-8 text-center text-slate-400">
                            No prospects mapped statically or matching this list&apos;s dynamically defined constraints.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>

            </div>
          ) : (
            <div className="h-full bg-[#F8FAFC] border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-8 text-slate-400 min-h-[300px]">
              <Layers className="w-10 h-10 stroke-1 mb-2" />
              <p className="font-bold text-slate-600">Select a List Prospect Group</p>
              <p className="text-[11px] text-slate-400 text-center mt-1">Review constituent contacts, duplicate lists, or launch targeted bulk campaigns.</p>
            </div>
          )}
        </div>

      </div>

      {/* CREATE NEW LIST MODAL */}
      {isCreateOpen && (
        <div className="fixed inset-0 bg-slate-900/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-md w-full p-6 shadow-2xl relative">
            <div className="flex justify-between items-center border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-slate-900">Declare Prospect Group</h3>
              <button onClick={() => setIsCreateOpen(false)} className="p-1 rounded text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleCreateSubmitted} className="space-y-4">
              <div className="space-y-1">
                <label className="font-bold text-slate-700">List Name *</label>
                <input 
                  type="text" 
                  required
                  placeholder="Ex: Schönebeck Painters"
                  value={newName}
                  onChange={e => setNewName(e.target.value)}
                  className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50"
                />
              </div>

              <div className="space-y-1">
                <label className="font-bold text-slate-700">Description</label>
                <input 
                  type="text" 
                  placeholder="Ex: Paint shops with validated emails for Pilot sequence"
                  value={newDesc}
                  onChange={e => setNewDesc(e.target.value)}
                  className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50"
                />
              </div>

              {/* Dynamic rule selector */}
              <div className="space-y-3 pt-2 bg-[#F8FAFC] p-3.5 rounded-lg border border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="font-bold text-slate-800 flex items-center gap-1.5"><Filter className="w-3.5 h-3.5 text-blue-600" /> Convert to Dynamic List Group?</span>
                  <input 
                    type="checkbox"
                    checked={isDynamic}
                    onChange={e => setIsDynamic(e.target.checked)}
                    className="w-4 h-4 text-blue-600"
                  />
                </div>

                {isDynamic && (
                  <div className="space-y-2.5 text-[11px] animate-fade-in pt-1 border-t border-slate-200/50">
                    <div className="flex items-center gap-2 justify-between">
                      <span className="font-medium text-slate-600">Location/Region:</span>
                      <select 
                        value={ruleRegion} 
                        onChange={e => setRuleRegion(e.target.value)}
                        className="h-8 rounded bg-white border border-slate-200 px-1 w-32"
                      >
                        <option value="">Any Region</option>
                        <option value="Magdeburg">Magdeburg</option>
                        <option value="Schönebeck">Schönebeck</option>
                        <option value="Bördeland">Bördeland</option>
                        <option value="Sülzetal">Sülzetal</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2 justify-between">
                      <span className="font-medium text-slate-600">Priority Level:</span>
                      <select 
                        value={rulePriority} 
                        onChange={e => setRulePriority(e.target.value)}
                        className="h-8 rounded bg-white border border-slate-200 px-1 w-32"
                      >
                        <option value="">Any Priority</option>
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                        <option value="Very High">Very High</option>
                      </select>
                    </div>

                    <div className="flex items-center gap-2 justify-between">
                      <span className="font-medium text-slate-600">SMTP Verification:</span>
                      <select 
                        value={ruleVerify} 
                        onChange={e => setRuleVerify(e.target.value)}
                        className="h-8 rounded bg-white border border-slate-200 px-1 w-32"
                      >
                        <option value="">Any Verification</option>
                        <option value="Valid">Valid (Safe)</option>
                        <option value="Risky">Risky</option>
                        <option value="Invalid">Invalid</option>
                      </select>
                    </div>
                  </div>
                )}
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button 
                  type="button" 
                  onClick={() => setIsCreateOpen(false)}
                  className="h-9 px-4 rounded border border-slate-200"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="h-9 px-4 bg-blue-600 text-white font-bold rounded"
                >
                  Generate List Group
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
}
