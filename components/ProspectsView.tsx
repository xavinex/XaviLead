'use client';

import React, { useState, useMemo } from 'react';
import { 
  Search, SlidersHorizontal, Plus, ChevronLeft, ChevronRight, 
  Trash2, Download, Tag, CheckSquare, Square, MoreVertical, 
  Eye, CornerDownRight, X, Phone, Globe, Mail, MapPin, 
  Calendar, CheckCircle, AlertTriangle, HelpCircle, Save, Info,
  ExternalLink, Edit, Upload
} from 'lucide-react';
import { Prospect, Campaign, ProspectList } from '../lib/types';
import ImportWizard from './ImportWizard';

interface ProspectsViewProps {
  prospects: Prospect[];
  campaigns: Campaign[];
  lists: ProspectList[];
  onAddProspect: (prospect: Prospect) => void;
  onBulkImportProspects: (importedList: Prospect[]) => void;
  onDeleteProspects: (ids: string[]) => void;
  onUpdateProspect: (id: string, updated: Partial<Prospect>) => void;
  onAddProspectsToCampaign: (prospectIds: string[], campaignId: string) => void;
  onAddProspectsToList: (prospectIds: string[], listId: string) => void;
}

export default function ProspectsView({
  prospects,
  campaigns,
  lists,
  onAddProspect,
  onBulkImportProspects,
  onDeleteProspects,
  onUpdateProspect,
  onAddProspectsToCampaign,
  onAddProspectsToList
}: ProspectsViewProps) {
  
  // Grid/UI States
  const [search, setSearch] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [sortBy, setSortBy] = useState<keyof Prospect>('leadScore');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  
  // Drawer & Modal States
  const [selectedProspectId, setSelectedProspectId] = useState<string | null>(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isFilterPanelOpen, setIsFilterPanelOpen] = useState(false);
  const [isImportOpen, setIsImportOpen] = useState(false);

  // Filter properties state
  const [filterRegion, setFilterRegion] = useState('');
  const [filterCity, setFilterCity] = useState('');
  const [filterIndustry, setFilterIndustry] = useState('');
  const [filterPriority, setFilterPriority] = useState('');
  const [filterVerification, setFilterVerification] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterRisk, setFilterRisk] = useState('');

  // Saved Filters State
  const [savedFilters, setSavedFilters] = useState<{name: string, filter: any}[]>([
    { name: "Magdeburg HVAC Validated", filter: { region: "Magdeburg", industry: "HVAC", verification: "Valid" } },
    { name: "High Risk Bounces", filter: { verification: "Invalid", priority: "Very High" } },
    { name: "Sülzetal All Contractors", filter: { region: "Sülzetal" } }
  ]);
  const [currentSavedFilterName, setCurrentSavedFilterName] = useState('');

  // Bulk dropdowns
  const [bulkCampaignId, setBulkCampaignId] = useState('');
  const [bulkListId, setBulkListId] = useState('');
  const [bulkPriority, setBulkPriority] = useState('');
  const [bulkStatus, setBulkStatus] = useState('');

  // New Prospect manual input state
  const [newProspect, setNewProspect] = useState({
    companyName: '',
    contactPersonName: '',
    firstName: '',
    lastName: '',
    jobTitle: '',
    website: '',
    businessEmail: '',
    phoneNumber: '',
    phoneType: 'Mobile' as const,
    whatsAppStatus: 'Active' as const,
    city: '',
    region: '',
    industry: '',
    leadScore: 80,
    priority: 'High' as const,
    emailVerificationStatus: 'Valid' as const,
    emailRisk: 'Low' as const,
    contactStatus: 'Not Contacted' as const,
    tags: '',
    notes: ''
  });

  // Extract unique filter helpers
  const regions = useMemo(() => Array.from(new Set(prospects.map(p => p.region).filter(Boolean))), [prospects]);
  const cities = useMemo(() => Array.from(new Set(prospects.map(p => p.city).filter(Boolean))), [prospects]);
  const industries = useMemo(() => Array.from(new Set(prospects.map(p => p.industry).filter(Boolean))), [prospects]);

  // Master Filtering logic
  const filteredProspects = useMemo(() => {
    return prospects.filter(p => {
      // Global Search
      const searchStr = `${p.companyName} ${p.contactPersonName} ${p.businessEmail} ${p.city} ${p.industry}`.toLowerCase();
      if (search && !searchStr.includes(search.toLowerCase())) return false;

      // Dropdown filters
      if (filterRegion && p.region !== filterRegion) return false;
      if (filterCity && p.city !== filterCity) return false;
      if (filterIndustry && p.industry !== filterIndustry) return false;
      if (filterPriority && p.priority !== filterPriority) return false;
      if (filterVerification && p.emailVerificationStatus !== filterVerification) return false;
      if (filterStatus && p.contactStatus !== filterStatus) return false;
      if (filterRisk && p.emailRisk !== filterRisk) return false;

      return true;
    });
  }, [prospects, search, filterRegion, filterCity, filterIndustry, filterPriority, filterVerification, filterStatus, filterRisk]);

  // Sorting
  const sortedProspects = useMemo(() => {
    return [...filteredProspects].sort((a, b) => {
      let valA = a[sortBy];
      let valB = b[sortBy];

      if (typeof valA === 'string' && typeof valB === 'string') {
        const comp = valA.localeCompare(valB);
        return sortOrder === 'asc' ? comp : -comp;
      }
      
      const numA = (valA as number) || 0;
      const numB = (valB as number) || 0;
      return sortOrder === 'asc' ? numA - numB : numB - numA;
    });
  }, [filteredProspects, sortBy, sortOrder]);

  // Pagination bounds
  const paginatedProspects = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return sortedProspects.slice(start, start + pageSize);
  }, [sortedProspects, currentPage, pageSize]);

  const totalPages = Math.ceil(sortedProspects.length / pageSize) || 1;

  // Selected Prospect Detail
  const selectedProspect = useMemo(() => {
    return prospects.find(p => p.id === selectedProspectId) || null;
  }, [selectedProspectId, prospects]);

  // Clear filters
  const resetFilters = () => {
    setFilterRegion('');
    setFilterCity('');
    setFilterIndustry('');
    setFilterPriority('');
    setFilterVerification('');
    setFilterStatus('');
    setFilterRisk('');
    setSearch('');
    setCurrentSavedFilterName('');
  };

  // Saved Filter Application
  const applySavedFilter = (sf: any) => {
    setFilterRegion(sf.region || '');
    setFilterCity(sf.city || '');
    setFilterIndustry(sf.industry || '');
    setFilterPriority(sf.priority || '');
    setFilterVerification(sf.verification || '');
    setFilterStatus(sf.status || '');
    setFilterRisk(sf.risk || '');
  };

  const handleSaveFilterView = () => {
    if (!currentSavedFilterName) return;
    const item = {
      name: currentSavedFilterName,
      filter: {
        region: filterRegion,
        city: filterCity,
        industry: filterIndustry,
        priority: filterPriority,
        verification: filterVerification,
        status: filterStatus,
        risk: filterRisk
      }
    };
    setSavedFilters([...savedFilters, item]);
    setCurrentSavedFilterName('');
    alert(`Filter view "${item.name}" registered successfully!`);
  };

  // Bulk actions handlers
  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    if (window.confirm(`Are you sure you want to delete ${selectedIds.length} selected prospects?`)) {
      onDeleteProspects(selectedIds);
      setSelectedIds([]);
      if (selectedProspectId && selectedIds.includes(selectedProspectId)) {
        setSelectedProspectId(null);
      }
    }
  };

  const handleBulkExport = () => {
    const listToExport = prospects.filter(p => selectedIds.includes(p.id));
    const target = listToExport.length > 0 ? listToExport : sortedProspects;
    
    // Simple mock CSV construction
    const headers = "ID,Company,Contact,Email,Phone,City,Industry,VerificationStatus,LeadScore\n";
    const rows = target.map(p => 
      `"${p.id}","${p.companyName}","${p.contactPersonName}","${p.businessEmail}","${p.phoneNumber}","${p.city}","${p.industry}","${p.emailVerificationStatus}",${p.leadScore}`
    ).join("\n");
    
    const blob = new Blob([headers + rows], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.setAttribute('href', url);
    a.setAttribute('download', `easyoutreach_prospects_${Date.now()}.csv`);
    a.click();
    setSelectedIds([]);
  };

  const handleApplyBulkCampaign = () => {
    if (!bulkCampaignId || selectedIds.length === 0) return;
    onAddProspectsToCampaign(selectedIds, bulkCampaignId);
    alert(`Successfully registered ${selectedIds.length} checked prospects to Campaign!`);
    setBulkCampaignId('');
    setSelectedIds([]);
  };

  const handleApplyBulkList = () => {
    if (!bulkListId || selectedIds.length === 0) return;
    onAddProspectsToList(selectedIds, bulkListId);
    alert(`Instantly associated ${selectedIds.length} checked prospects with the target list!`);
    setBulkListId('');
    setSelectedIds([]);
  };

  const handleApplyBulkPriority = () => {
    if (!bulkPriority || selectedIds.length === 0) return;
    selectedIds.forEach(id => {
      onUpdateProspect(id, { priority: bulkPriority as any });
    });
    setBulkPriority('');
    setSelectedIds([]);
  };

  const handleApplyBulkStatus = () => {
    if (!bulkStatus || selectedIds.length === 0) return;
    selectedIds.forEach(id => {
      onUpdateProspect(id, { contactStatus: bulkStatus as any });
    });
    setBulkStatus('');
    setSelectedIds([]);
  };

  // Toggle single selection
  const toggleSelectRow = (id: string) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(selectedIds.filter(x => x !== id));
    } else {
      setSelectedIds([...selectedIds, id]);
    }
  };

  const toggleSelectAll = () => {
    if (selectedIds.length === paginatedProspects.length) {
      setSelectedIds([]);
    } else {
      setSelectedIds(paginatedProspects.map(p => p.id));
    }
  };

  // Submit manual prospect form
  const handleAddProspectSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProspect.companyName || !newProspect.businessEmail || !newProspect.contactPersonName) {
      alert("Missing required fields: Company, Contact Person, and Business Email!");
      return;
    }

    const created: Prospect = {
      id: `P-${Date.now().toString().slice(-4)}`,
      companyName: newProspect.companyName,
      contactPersonName: newProspect.contactPersonName,
      firstName: newProspect.firstName || newProspect.contactPersonName.split(' ')[0],
      lastName: newProspect.lastName || newProspect.contactPersonName.split(' ')[1] || '',
      jobTitle: newProspect.jobTitle || 'Lead Contact',
      website: newProspect.website || 'https://google.com',
      businessEmail: newProspect.businessEmail,
      phoneNumber: newProspect.phoneNumber || '+49 30 119451',
      phoneType: newProspect.phoneType,
      whatsAppStatus: newProspect.whatsAppStatus,
      country: 'Germany',
      region: newProspect.region || 'Magdeburg',
      state: 'Sachsen-Anhalt',
      city: newProspect.city || 'Magdeburg',
      postalCode: '39100',
      companyAddress: `${newProspect.city || 'Magdeburg'}, Sachsen-Anhalt`,
      industry: newProspect.industry || 'HVAC',
      businessType: 'GmbH',
      employeeCount: 12,
      companySize: 'Small',
      annualRevenue: '€1.1M',
      currentWorkingProcess: 'Manual Outlook templates',
      currentSoftware: 'Excel',
      easySolutionOpportunity: 'Automated email dispatch campaign',
      personalizedMessage: `Hallo ${newProspect.contactPersonName}, ich mag Ihre B2B-Projekte. Sollen wir Kundenkontakte digitalisieren?`,
      leadSource: 'Manual Input',
      leadScore: Number(newProspect.leadScore),
      priority: newProspect.priority,
      emailVerificationStatus: newProspect.emailVerificationStatus,
      emailRisk: newProspect.emailRisk,
      contactStatus: newProspect.contactStatus,
      tags: newProspect.tags ? newProspect.tags.split(',').map(t => t.trim()) : [],
      notes: newProspect.notes,
      createdDate: new Date().toISOString().substring(0, 10)
    };

    onAddProspect(created);
    setIsAddModalOpen(false);
    // Reset form
    setNewProspect({
      companyName: '',
      contactPersonName: '',
      firstName: '',
      lastName: '',
      jobTitle: '',
      website: '',
      businessEmail: '',
      phoneNumber: '',
      phoneType: 'Mobile',
      whatsAppStatus: 'Active',
      city: '',
      region: '',
      industry: '',
      leadScore: 80,
      priority: 'High',
      emailVerificationStatus: 'Valid',
      emailRisk: 'Low',
      contactStatus: 'Not Contacted',
      tags: '',
      notes: ''
    });
  };

  return (
    <div className="space-y-6 relative" id="prospects-view-container">
      
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <h2 className="text-xl font-bold font-sans text-slate-900">Prospect Directory</h2>
          <p className="text-xs text-slate-500">
            Analyze, filter, and organize your lead targets. Connected to persistent local schema.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button 
            onClick={() => setIsFilterPanelOpen(!isFilterPanelOpen)}
            className={`h-9 px-3 rounded-lg border text-xs font-semibold flex items-center gap-2 transition-colors ${
              isFilterPanelOpen ? 'bg-blue-50 border-blue-200 text-blue-700' : 'bg-white border-slate-200 text-slate-700 hover:bg-slate-50'
            }`}
          >
            <SlidersHorizontal className="w-3.5 h-3.5" />
            Filters {filteredProspects.length !== prospects.length && `(${filteredProspects.length} matches)`}
          </button>

          <button 
            onClick={() => setIsImportOpen(true)}
            className="h-9 px-3 rounded-lg border border-slate-200 bg-white text-xs font-semibold text-slate-700 hover:bg-slate-50 flex items-center gap-2 transition-colors"
          >
            <Upload className="w-3.5 h-3.5 text-slate-500" />
            Import Excel/CSV
          </button>

          <button 
            onClick={() => setIsAddModalOpen(true)}
            className="h-9 px-3.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-xs font-bold text-white flex items-center gap-2 transition-colors shadow-xs"
          >
            <Plus className="w-4 h-4" />
            Add Prospect Hand
          </button>
        </div>
      </div>

      {/* Interactive Filters Panel */}
      {(isFilterPanelOpen || filteredProspects.length !== prospects.length) && (
        <div className="bg-white p-5 rounded-xl border border-slate-200 shadow-sm space-y-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-900 uppercase tracking-wide">Dynamic Query Filters</span>
            <button 
              onClick={resetFilters}
              className="text-xs text-blue-600 hover:underline font-semibold"
            >
              Clear All Filters
            </button>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-7 gap-3 text-xs">
            {/* Region */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Region</label>
              <select 
                value={filterRegion} 
                onChange={e => setFilterRegion(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-200 px-2.5 bg-slate-50"
              >
                <option value="">All Regions</option>
                {regions.map(r => (
                  <option key={r} value={r}>{r}</option>
                ))}
              </select>
            </div>

            {/* City */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">City</label>
              <select 
                value={filterCity} 
                onChange={e => setFilterCity(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-200 px-2.5 bg-slate-50"
              >
                <option value="">All Cities</option>
                {cities.map(c => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>

            {/* Industry */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Industry</label>
              <select 
                value={filterIndustry} 
                onChange={e => setFilterIndustry(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-200 px-2.5 bg-slate-50"
              >
                <option value="">All Industries</option>
                {industries.map(i => (
                  <option key={i} value={i}>{i}</option>
                ))}
              </select>
            </div>

            {/* Priority */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Priority</label>
              <select 
                value={filterPriority} 
                onChange={e => setFilterPriority(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-200 px-2.5 bg-slate-50"
              >
                <option value="">All Priorities</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Very High">Very High</option>
              </select>
            </div>

            {/* Verification */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Verification</label>
              <select 
                value={filterVerification} 
                onChange={e => setFilterVerification(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-200 px-2.5 bg-slate-50"
              >
                <option value="">All Statuses</option>
                <option value="Valid">Valid (Safe)</option>
                <option value="Risky">Risky</option>
                <option value="Unknown">Unknown</option>
                <option value="Invalid">Invalid (Avoid)</option>
              </select>
            </div>

            {/* Contact Status */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Contact Status</label>
              <select 
                value={filterStatus} 
                onChange={e => setFilterStatus(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-200 px-2.5 bg-slate-50"
              >
                <option value="">All Contact States</option>
                <option value="Not Contacted">Not Contacted</option>
                <option value="Contacted">Contacted</option>
                <option value="In Sequence">In Sequence</option>
                <option value="Replied">Replied</option>
                <option value="Bounced">Bounced</option>
                <option value="Unsubscribed">Unsubscribed</option>
                <option value="Meeting Scheduled">Meeting Scheduled</option>
              </select>
            </div>

            {/* Email Risk */}
            <div className="space-y-1">
              <label className="font-semibold text-slate-600">Email Risk</label>
              <select 
                value={filterRisk} 
                onChange={e => setFilterRisk(e.target.value)}
                className="w-full h-9 rounded-md border border-slate-200 px-2.5 bg-slate-50"
              >
                <option value="">All Risk levels</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Critical">Critical</option>
              </select>
            </div>
          </div>

          {/* Saved Filters Dropdown & View Saving */}
          <div className="pt-3 border-t border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
            <div className="flex flex-wrap items-center gap-2">
              <span className="font-bold text-slate-500">Saved Filter Queries:</span>
              <div className="flex gap-2">
                {savedFilters.map((sf) => (
                  <button
                    key={sf.name}
                    onClick={() => applySavedFilter(sf.filter)}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 px-2.5 py-1 rounded"
                  >
                    {sf.name}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex items-center gap-2 w-full md:w-auto">
              <input
                type="text"
                placeholder="View name (e.g. Magdeburg Solar)"
                value={currentSavedFilterName}
                onChange={e => setCurrentSavedFilterName(e.target.value)}
                className="h-8 border border-slate-200 rounded px-2 text-xs w-48 bg-slate-50"
              />
              <button 
                onClick={handleSaveFilterView}
                className="h-8 bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 px-3 rounded font-bold flex items-center gap-1.5"
              >
                <Save className="w-3.5 h-3.5" /> Save Filter View
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Global search and table toolings */}
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        
        {/* Bulk Actions Shelf */}
        <div className="p-4 bg-[#F8FAFC] border-b border-slate-200 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-xs">
          
          <div className="relative w-full md:w-72">
            <Search className="w-4 h-4 absolute left-3 top-2.5 text-slate-400" />
            <input
              type="text"
              placeholder="Search by company, name, email, city..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full h-9 pl-9 pr-4 rounded-lg border border-slate-200 bg-white text-xs text-slate-700 focus:outline-none focus:border-blue-500"
            />
          </div>

          {selectedIds.length > 0 ? (
            <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto bg-blue-50/50 p-2 rounded-lg border border-blue-100">
              <span className="font-bold text-blue-700 font-mono px-1.5">{selectedIds.length} Selected:</span>
              
              {/* Campaign assign */}
              <select
                value={bulkCampaignId}
                onChange={e => setBulkCampaignId(e.target.value)}
                className="h-8 rounded border border-slate-200 px-2 bg-white"
              >
                <option value="">Add to Campaign...</option>
                {campaigns.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
              {bulkCampaignId && (
                <button onClick={handleApplyBulkCampaign} className="bg-blue-600 text-white font-bold h-8 px-2.5 rounded hover:bg-blue-700">Apply</button>
              )}

              {/* List assign */}
              <select
                value={bulkListId}
                onChange={e => setBulkListId(e.target.value)}
                className="h-8 rounded border border-slate-200 px-2 bg-white"
              >
                <option value="">Add to List...</option>
                {lists.map(l => (
                  <option key={l.id} value={l.id}>{l.name}</option>
                ))}
              </select>
              {bulkListId && (
                <button onClick={handleApplyBulkList} className="bg-blue-600 text-white font-bold h-8 px-2.5 rounded hover:bg-blue-700">Apply</button>
              )}

              {/* Priority override */}
              <select
                value={bulkPriority}
                onChange={e => setBulkPriority(e.target.value)}
                className="h-8 rounded border border-slate-200 px-1.5 bg-white"
              >
                <option value="">Set Priority...</option>
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
                <option value="Very High">Very High</option>
              </select>
              {bulkPriority && (
                <button onClick={handleApplyBulkPriority} className="bg-blue-600 text-white font-bold h-8 px-2.5 rounded hover:bg-blue-700">Set</button>
              )}

              {/* Status change */}
              <select
                value={bulkStatus}
                onChange={e => setBulkStatus(e.target.value)}
                className="h-8 rounded border border-slate-200 px-1.2 bg-white"
              >
                <option value="">Set Contact Status...</option>
                <option value="Not Contacted">Not Contacted</option>
                <option value="Contacted">Contacted</option>
                <option value="In Sequence">In Sequence</option>
                <option value="Replied">Replied</option>
                <option value="Bounced">Bounced</option>
                <option value="Unsubscribed">Unsubscribed</option>
              </select>
              {bulkStatus && (
                <button onClick={handleApplyBulkStatus} className="bg-blue-600 text-white font-bold h-8 px-2.5 rounded hover:bg-blue-700">Update</button>
              )}

              <button 
                onClick={handleBulkDelete}
                className="h-8 text-red-600 hover:text-red-700 hover:bg-red-50 p-1.5 rounded transition-all ml-1.5"
                title="Delete Selected"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ) : (
            <div className="flex items-center gap-1.5">
              <button 
                onClick={handleBulkExport}
                className="h-8 px-3 rounded border border-slate-200 bg-white text-slate-700 hover:bg-slate-50 flex items-center gap-1.5 transition-colors"
              >
                <Download className="w-3.5 h-3.5" /> Export Page List
              </button>
            </div>
          )}

        </div>

        {/* Data list Table */}
        <div className="overflow-x-auto min-h-[350px]">
          <table className="w-full text-xs text-left text-slate-600 relative">
            <thead className="bg-[#F8FAFC] text-slate-500 font-bold border-b border-slate-200 sticky top-0 z-10 shadow-xs">
              <tr>
                <th className="py-3 px-4 w-10">
                  <button onClick={toggleSelectAll} className="text-slate-500 p-0.5 hover:bg-slate-200 rounded">
                    {selectedIds.length === paginatedProspects.length && paginatedProspects.length > 0 ? (
                      <CheckSquare className="w-4 h-4 text-blue-600" />
                    ) : (
                      <Square className="w-4 h-4" />
                    )}
                  </button>
                </th>
                <th className="py-3 px-4">Company Name</th>
                <th className="py-3 px-4">Contact Person</th>
                <th className="py-3 px-4">Business Email</th>
                <th className="py-3 px-4">Region/City</th>
                <th className="py-3 px-4">Industry</th>
                <th className="py-3 px-4 text-center">Score</th>
                <th className="py-3 px-4 text-center">Verification</th>
                <th className="py-3 px-4 text-center">Priority</th>
                <th className="py-3 px-4 text-center">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {paginatedProspects.length > 0 ? (
                paginatedProspects.map((prospect) => (
                  <tr key={prospect.id} className="hover:bg-slate-50/50 transition-colors">
                    
                    {/* Multiselect Checkbox */}
                    <td className="py-3 px-4">
                      <button onClick={() => toggleSelectRow(prospect.id)} className="p-0.5 hover:bg-slate-100 rounded">
                        {selectedIds.includes(prospect.id) ? (
                          <CheckSquare className="w-4 h-4 text-blue-600" />
                        ) : (
                          <Square className="w-4 h-4 text-slate-400" />
                        )}
                      </button>
                    </td>

                    {/* Company */}
                    <td className="py-3 px-4 font-bold text-slate-900">
                      <button 
                        onClick={() => setSelectedProspectId(prospect.id)}
                        className="hover:underline hover:text-blue-600 text-left block"
                      >
                        {prospect.companyName}
                      </button>
                      <span className="text-[10px] text-slate-400 block font-normal">{prospect.businessType} &bull; {prospect.id}</span>
                    </td>

                    {/* Contact Person */}
                    <td className="py-3 px-4">
                      <div className="font-medium text-slate-800">{prospect.contactPersonName}</div>
                      <span className="text-[10px] text-slate-400 block">{prospect.jobTitle}</span>
                    </td>

                    {/* Business Email */}
                    <td className="py-3 px-4 font-mono text-slate-600 select-all">
                      {prospect.businessEmail}
                    </td>

                    {/* Location */}
                    <td className="py-3 px-4">
                      <span className="text-slate-800 font-medium">{prospect.city}</span>
                      <span className="text-[10px] text-slate-400 block">{prospect.region}</span>
                    </td>

                    {/* Industry */}
                    <td className="py-3 px-4">
                      <span className="bg-slate-100 text-slate-700 px-2 py-0.5 rounded text-[10px] uppercase font-bold tracking-wide">
                        {prospect.industry}
                      </span>
                    </td>

                    {/* Lead Score */}
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block px-1.5 py-0.5 rounded-full text-[10px] font-bold ${
                        prospect.leadScore > 85 ? 'bg-green-50 text-green-700' :
                        prospect.leadScore > 65 ? 'bg-blue-50 text-blue-700' :
                        'bg-slate-50 text-slate-600'
                      }`}>
                        {prospect.leadScore}
                      </span>
                    </td>

                    {/* Verification Status */}
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-flex px-1.8 py-0.3 rounded-sm text-[10px] font-bold ${
                        prospect.emailVerificationStatus === 'Valid' ? 'bg-emerald-50 text-emerald-700 border border-emerald-100' :
                        prospect.emailVerificationStatus === 'Risky' ? 'bg-amber-50 text-amber-700 border border-amber-100' :
                        prospect.emailVerificationStatus === 'Invalid' ? 'bg-red-50 text-red-700 border border-red-100' :
                        'bg-slate-100 text-slate-600'
                      }`}>
                        {prospect.emailVerificationStatus}
                      </span>
                    </td>

                    {/* Priority Badge */}
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded text-[10px] font-semibold ${
                        prospect.priority === 'Very High' ? 'bg-red-50 text-red-700 border border-red-100' :
                        prospect.priority === 'High' ? 'bg-orange-50 text-orange-700' :
                        prospect.priority === 'Medium' ? 'bg-blue-50 text-blue-700' :
                        'bg-slate-50 text-slate-500'
                      }`}>
                        {prospect.priority}
                      </span>
                    </td>

                    {/* Contact status */}
                    <td className="py-3 px-4 text-center">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-medium ${
                        prospect.contactStatus === 'Replied' || prospect.contactStatus === 'Meeting Scheduled' ? 'bg-green-100 text-green-800 font-semibold' :
                        prospect.contactStatus === 'In Sequence' ? 'bg-blue-100 text-blue-800' :
                        prospect.contactStatus === 'Contacted' ? 'bg-purple-100 text-purple-800' :
                        prospect.contactStatus === 'Bounced' ? 'bg-red-100 text-red-800' :
                        prospect.contactStatus === 'Unsubscribed' ? 'bg-gray-100 text-gray-500' :
                        'bg-slate-50 text-slate-600'
                      }`}>
                        {prospect.contactStatus}
                      </span>
                    </td>

                    {/* Detail Triggers */}
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button 
                          onClick={() => setSelectedProspectId(prospect.id)}
                          className="p-1 hover:bg-slate-100 text-blue-600 hover:text-blue-700 rounded transition-colors"
                          title="View Details"
                        >
                          <Eye className="w-4 h-4" />
                        </button>
                      </div>
                    </td>

                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={11} className="py-12 text-center text-slate-400">
                    <SlidersHorizontal className="w-8 h-8 mx-auto stroke-1 mb-2 text-slate-300" />
                    <p className="text-xs font-semibold">No prospects match your active search or filters.</p>
                    <button onClick={resetFilters} className="text-xs text-blue-600 font-bold hover:underline mt-1">
                      Clear current filters
                    </button>
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination bar */}
        <div className="p-4 border-t border-slate-200 flex items-center justify-between text-xs bg-[#F8FAFC]">
          <span className="text-slate-500">
            Showing <strong className="text-slate-700">{Math.min(sortedProspects.length, (currentPage - 1) * pageSize + 1)}</strong> to <strong className="text-slate-700">{Math.min(sortedProspects.length, currentPage * pageSize)}</strong> of <strong className="text-slate-700">{sortedProspects.length}</strong> prospects
          </span>

          <div className="flex items-center gap-1">
            <button 
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(currentPage - 1)}
              className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-3 text-slate-700 font-bold">Page {currentPage} of {totalPages}</span>
            <button 
              disabled={currentPage === totalPages}
              onClick={() => setCurrentPage(currentPage + 1)}
              className="p-1.5 rounded border border-slate-200 bg-white hover:bg-slate-50 text-slate-600 disabled:opacity-40 disabled:hover:bg-white cursor-pointer"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

      </div>

      {/* RIGHT SIDE DETAIL DRAWER */}
      {selectedProspect && (
        <div className="fixed inset-0 bg-black/40 z-50 flex justify-end animate-fade-in" id="drawer-back-container">
          {/* Backdrop closer */}
          <div className="absolute inset-0" onClick={() => setSelectedProspectId(null)} />

          <div className="relative w-full max-w-lg bg-white h-full shadow-2xl flex flex-col justify-between animate-slide-in p-6 z-10 border-l border-slate-100 overflow-y-auto">
            
            {/* Drawer Header */}
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <h3 className="text-base font-bold text-slate-900">{selectedProspect.companyName}</h3>
                  <p className="text-xs text-slate-400">Prospect ID: {selectedProspect.id} &bull; Created {selectedProspect.createdDate}</p>
                </div>
                <button 
                  onClick={() => setSelectedProspectId(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400 hover:text-slate-600"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Status and Badges */}
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="bg-slate-100 font-bold px-2 py-0.5 rounded text-slate-700 uppercase tracking-wide">
                  {selectedProspect.industry}
                </span>
                <span className={`px-2 py-0.5 rounded-full font-semibold ${
                  selectedProspect.priority === 'Very High' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'
                }`}>
                  Priority: {selectedProspect.priority}
                </span>
                <span className={`px-2 py-0.5 rounded-full font-medium ${
                  selectedProspect.emailVerificationStatus === 'Valid' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                }`}>
                  Verification: {selectedProspect.emailVerificationStatus}
                </span>
              </div>

              {/* Core Information Section */}
              <div className="space-y-3 pt-2">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Contact Information</h4>
                
                <div className="bg-slate-50 rounded-xl p-4 space-y-2 text-xs text-slate-700">
                  <div className="flex items-center gap-2">
                    <Mail className="w-4 h-4 text-slate-400" />
                    <span className="font-medium font-mono select-all text-slate-900">{selectedProspect.businessEmail}</span>
                  </div>
                  {selectedProspect.phoneNumber && (
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Phone className="w-4 h-4 text-slate-400" />
                        <span className="font-semibold text-slate-900">{selectedProspect.phoneNumber}</span>
                      </div>
                      <span className="text-[10px] text-slate-400 font-bold">{selectedProspect.phoneType} &bull; WhatsApp: {selectedProspect.whatsAppStatus}</span>
                    </div>
                  )}
                  {selectedProspect.website && (
                    <div className="flex items-center gap-2">
                      <Globe className="w-4 h-4 text-slate-400" />
                      <a href={selectedProspect.website} target="_blank" rel="noopener noreferrer" className="text-blue-600 font-semibold hover:underline flex items-center gap-1.5">
                        {selectedProspect.website} <ExternalLink className="w-3 h-3" />
                      </a>
                    </div>
                  )}
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-slate-400" />
                    <span>{selectedProspect.companyAddress} ({selectedProspect.city})</span>
                  </div>
                </div>
              </div>

              {/* Business intelligence parameters */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Business Intelligence</h4>
                
                <div className="grid grid-cols-2 gap-3 text-xs bg-slate-50/50 rounded-xl p-4 border border-slate-100">
                  <div>
                    <span className="text-slate-400 block font-medium">Contact Person</span>
                    <strong className="text-slate-800">{selectedProspect.contactPersonName}</strong>
                    <span className="text-[10px] text-slate-500 block">{selectedProspect.jobTitle}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Lead score</span>
                    <strong className="text-blue-700 font-bold block text-sm">{selectedProspect.leadScore}/100 Rating</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Revenue & Employees</span>
                    <strong className="text-slate-800">{selectedProspect.annualRevenue} &bull; {selectedProspect.employeeCount} staff</strong>
                  </div>
                  <div>
                    <span className="text-slate-400 block font-medium">Software Stack</span>
                    <strong className="text-slate-800">{selectedProspect.currentSoftware || "Excel & Webmail"}</strong>
                  </div>
                </div>
              </div>

              {/* Custom notes timeline */}
              <div className="space-y-3">
                <h4 className="text-xs font-bold text-slate-400 uppercase tracking-wider">Outreach & Personalization Strategy</h4>
                
                <div className="space-y-2.5 text-xs text-slate-700 bg-blue-50/20 border border-blue-50 p-4 rounded-xl">
                  <div>
                    <span className="font-bold text-blue-800 block">Personalized Intro Prompt Option:</span>
                    <p className="italic text-slate-600 pt-0.5 font-sans leading-normal">&quot;{selectedProspect.personalizedMessage}&quot;</p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 block">Identified EasySolution Opportunity:</span>
                    <p className="text-slate-600 block pt-0.5">{selectedProspect.easySolutionOpportunity}</p>
                  </div>
                  <div>
                    <span className="font-bold text-slate-800 block">Internal System Notes:</span>
                    <p className="text-slate-600 pt-0.5 whitespace-pre-wrap">{selectedProspect.notes || "No notes logged yet."}</p>
                  </div>
                </div>
              </div>

              {/* Tags Section */}
              <div className="space-y-2">
                <span className="text-xs font-bold text-slate-400 block uppercase tracking-wider">Assigned Campaign Tags</span>
                <div className="flex flex-wrap gap-1">
                  {selectedProspect.tags.map(tag => (
                    <span key={tag} className="bg-slate-100 text-slate-600 rounded px-2 py-0.5 text-xs font-semibold">
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

            </div>

            {/* Edit/Controls Footer */}
            <div className="border-t border-slate-100 pt-4 flex gap-2">
              <button 
                onClick={() => {
                  const newNotes = prompt("Update notes for prospect:", selectedProspect.notes);
                  if (newNotes !== null) {
                    onUpdateProspect(selectedProspect.id, { notes: newNotes });
                  }
                }}
                className="flex-1 h-10 border border-slate-200 text-slate-700 bg-white hover:bg-slate-50 rounded-lg text-xs font-bold"
              >
                Configure Custom Notes
              </button>
              <button 
                onClick={() => {
                  if (confirm(`Remove ${selectedProspect.companyName} from EasyOutreach database?`)) {
                    onDeleteProspects([selectedProspect.id]);
                    setSelectedProspectId(null);
                  }
                }}
                className="h-10 px-4 bg-red-50 text-red-600 hover:bg-red-100 rounded-lg text-xs font-bold"
              >
                Delete Prospect
              </button>
            </div>

          </div>
        </div>
      )}

      {/* ADD MANUALLY MODAL OVERLAY */}
      {isAddModalOpen && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4 animate-fade-in" id="add-modal-backdrop">
          <div className="bg-white rounded-xl max-w-2xl w-full p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3 mb-4">
              <h3 className="text-base font-bold text-slate-900">Add Lead Record Manually</h3>
              <button onClick={() => setIsAddModalOpen(false)} className="p-1 rounded-sm text-slate-400 hover:text-slate-600">
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleAddProspectSubmit} className="space-y-4 text-xs">
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                
                {/* Company Name */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Company Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Schmidt Heizungsbau GmbH"
                    value={newProspect.companyName}
                    onChange={e => setNewProspect({...newProspect, companyName: e.target.value})}
                    className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50 focus:bg-white"
                  />
                </div>

                {/* Contact Person Name */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Contact Person Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="Thomas Schmidt"
                    value={newProspect.contactPersonName}
                    onChange={e => setNewProspect({...newProspect, contactPersonName: e.target.value})}
                    className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50 focus:bg-white"
                  />
                </div>

                {/* Email Address */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Business Email *</label>
                  <input
                    type="email"
                    required
                    placeholder="schmidt@schmidt-heizung.de"
                    value={newProspect.businessEmail}
                    onChange={e => setNewProspect({...newProspect, businessEmail: e.target.value})}
                    className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50 focus:bg-white font-mono"
                  />
                </div>

                {/* City */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">City</label>
                  <input
                    type="text"
                    placeholder="Magdeburg"
                    value={newProspect.city}
                    onChange={e => setNewProspect({...newProspect, city: e.target.value})}
                    className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50"
                  />
                </div>

                {/* Region */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Region</label>
                  <input
                    type="text"
                    placeholder="Magdeburg"
                    value={newProspect.region}
                    onChange={e => setNewProspect({...newProspect, region: e.target.value})}
                    className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50"
                  />
                </div>

                {/* Industry */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Industry</label>
                  <select
                    value={newProspect.industry}
                    onChange={e => setNewProspect({...newProspect, industry: e.target.value})}
                    className="w-full h-9 rounded border border-slate-200 px-2.5 bg-slate-50"
                  >
                    <option value="HVAC">HVAC</option>
                    <option value="Plumbing">Plumbing</option>
                    <option value="Electrical">Electrical</option>
                    <option value="Construction">Construction</option>
                    <option value="Facility Management">Facility Management</option>
                    <option value="Solar">Solar</option>
                    <option value="Painting">Painting</option>
                  </select>
                </div>

                {/* Phone */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Phone Number</label>
                  <input
                    type="text"
                    placeholder="+49 391 1202395"
                    value={newProspect.phoneNumber}
                    onChange={e => setNewProspect({...newProspect, phoneNumber: e.target.value})}
                    className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50"
                  />
                </div>

                {/* Website */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Website URL</label>
                  <input
                    type="text"
                    placeholder="https://schmidt-heizung.de"
                    value={newProspect.website}
                    onChange={e => setNewProspect({...newProspect, website: e.target.value})}
                    className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50"
                  />
                </div>

                {/* Priority Selection */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Priority Tier</label>
                  <select
                    value={newProspect.priority}
                    onChange={e => setNewProspect({...newProspect, priority: e.target.value as any})}
                    className="w-full h-9 rounded border border-slate-200 px-2.5 bg-slate-50"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High</option>
                    <option value="Very High">Very High</option>
                  </select>
                </div>

                {/* Email Verification Mock status */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Email SMTP Verify Status</label>
                  <select
                    value={newProspect.emailVerificationStatus}
                    onChange={e => setNewProspect({...newProspect, emailVerificationStatus: e.target.value as any})}
                    className="w-full h-9 rounded border border-slate-200 px-2.5 bg-slate-50"
                  >
                    <option value="Valid">Valid (Green)</option>
                    <option value="Risky">Risky (Amber)</option>
                    <option value="Unknown">Unknown (Grey)</option>
                    <option value="Invalid">Invalid (Red)</option>
                  </select>
                </div>

                {/* Lead Score */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Lead Score Estimator (0-100)</label>
                  <input
                    type="number"
                    min="1"
                    max="100"
                    value={newProspect.leadScore}
                    onChange={e => setNewProspect({...newProspect, leadScore: Number(e.target.value)})}
                    className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50"
                  />
                </div>

                {/* Contact Status */}
                <div className="space-y-1">
                  <label className="font-bold text-slate-700">Initial Outbound Status</label>
                  <select
                    value={newProspect.contactStatus}
                    onChange={e => setNewProspect({...newProspect, contactStatus: e.target.value as any})}
                    className="w-full h-9 rounded border border-slate-200 px-2.5 bg-slate-50"
                  >
                    <option value="Not Contacted">Not Contacted</option>
                    <option value="Contacted">Contacted</option>
                    <option value="In Sequence">In Sequence</option>
                    <option value="Replied">Replied Action</option>
                  </select>
                </div>

              </div>

              {/* Tags split */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Custom Tags (Comma Separated)</label>
                <input
                  type="text"
                  placeholder="Magdeburg, HighPotential, HVAC"
                  value={newProspect.tags}
                  onChange={e => setNewProspect({...newProspect, tags: e.target.value})}
                  className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50"
                />
              </div>

              {/* Notes */}
              <div className="space-y-1">
                <label className="font-bold text-slate-700">Prospect Bio & Notes</label>
                <textarea
                  placeholder="Insert custom notes here about customer needs..."
                  value={newProspect.notes}
                  onChange={e => setNewProspect({...newProspect, notes: e.target.value})}
                  rows={3}
                  className="w-full rounded border border-slate-200 p-2.5 bg-slate-50"
                />
              </div>

              {/* Form Buttons */}
              <div className="flex gap-2 justify-end pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="h-9 px-4 rounded border border-slate-200 hover:bg-slate-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="h-9 px-5 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded shadow-xs transition-colors"
                >
                  Register Lead Record
                </button>
              </div>

            </form>

          </div>
        </div>
      )}

      {/* SPREADSHEET EXCEL/CSV WIZARD OVERLAY */}
      {isImportOpen && (
        <ImportWizard 
          onClose={() => setIsImportOpen(false)} 
          onImportComplete={(importedList) => {
            onBulkImportProspects(importedList);
            setIsImportOpen(false);
          }} 
        />
      )}

    </div>
  );
}
