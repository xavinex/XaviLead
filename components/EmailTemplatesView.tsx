'use client';

import React, { useState, useMemo } from 'react';
import { 
  Sparkles, Search, HelpCircle, Code, Copy, Trash2, Edit, Plus,
  Layout, Eye, Save, X, AlignLeft, Info, Check, CornerDownLeft
} from 'lucide-react';
import { EmailTemplate } from '../lib/types';

interface EmailTemplatesViewProps {
  templates: EmailTemplate[];
  onAddTemplate: (tpl: EmailTemplate) => void;
  onUpdateTemplate: (id: string, updated: Partial<EmailTemplate>) => void;
  onDeleteTemplate: (id: string) => void;
}

export default function EmailTemplatesView({
  templates,
  onAddTemplate,
  onUpdateTemplate,
  onDeleteTemplate
}: EmailTemplatesViewProps) {
  
  const [search, setSearch] = useState('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [selectedTemplate, setSelectedTemplate] = useState<EmailTemplate | null>(templates[0] || null);

  // Editor/Modal States
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState<EmailTemplate | null>(null);
  
  // Create / Edit fields
  const [formName, setFormName] = useState('');
  const [formCategory, setFormCategory] = useState<EmailTemplate['category']>('Outreach');
  const [formSubject, setFormSubject] = useState('');
  const [formBody, setFormBody] = useState('');
  const [formLang, setFormLang] = useState<EmailTemplate['language']>('de');

  // AI Pitch Generator helpers
  const [aiIndustry, setAiIndustry] = useState('HVAC / Sanitär');
  const [aiTone, setAiTone] = useState('Professional & Polite');
  const [isGeneratingAi, setIsGeneratingAi] = useState(false);

  // Filter listings
  const filteredTemplates = useMemo(() => {
    return templates.filter(t => {
      if (filterCategory !== 'all' && t.category !== filterCategory) return false;
      const criteria = `${t.name} ${t.subject} ${t.body}`.toLowerCase();
      return !search || criteria.includes(search.toLowerCase());
    });
  }, [templates, filterCategory, search]);

  const handleOpenCreator = (tpl?: EmailTemplate) => {
    if (tpl) {
      setEditingTemplate(tpl);
      setFormName(tpl.name);
      setFormCategory(tpl.category);
      setFormSubject(tpl.subject);
      setFormBody(tpl.body);
      setFormLang(tpl.language);
    } else {
      setEditingTemplate(null);
      setFormName('');
      setFormCategory('Outreach');
      setFormSubject('');
      setFormBody('');
      setFormLang('de');
    }
    setIsEditorOpen(true);
  };

  const handleSaveSubmitted = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formName || !formSubject || !formBody) return;

    if (editingTemplate) {
      // Update
      onUpdateTemplate(editingTemplate.id, {
        name: formName,
        category: formCategory,
        subject: formSubject,
        body: formBody,
        language: formLang
      });
      // Update selected
      if (selectedTemplate?.id === editingTemplate.id) {
        setSelectedTemplate({
          ...selectedTemplate,
          name: formName,
          category: formCategory,
          subject: formSubject,
          body: formBody,
          language: formLang
        });
      }
    } else {
      // Create
      const created: EmailTemplate = {
        id: `tpl-${Date.now()}`,
        name: formName,
        subject: formSubject,
        body: formBody,
        category: formCategory,
        language: formLang,
        variablesCount: (formBody.match(/\{\{.*?\}\}/g) || []).length
      };
      onAddTemplate(created);
      setSelectedTemplate(created);
    }

    setIsEditorOpen(false);
    alert("Template saved in campaign memory pool successfully!");
  };

  // Helper inserts placeholder variable at current cursor position
  const handleInsertVariable = (variable: string) => {
    setFormBody(prev => prev + ` {{${variable}}}`);
  };

  // Mock AI Generator logic for crafting excellent German pitches
  const handleGenerateAiPitch = () => {
    setIsGeneratingAi(true);
    setTimeout(() => {
      let suggestedSubject = '';
      let suggestedBody = '';
      
      if (aiIndustry.includes('HVAC') || aiIndustry.includes('Heizung')) {
        suggestedSubject = "Effizientere Aufträge für Ihren Meisterbetrieb {{company_name}} in {{city}}";
        suggestedBody = `Sehr geehrter Herr {{last_name}},

als Handwerker-Spezialist in {{city}} wissen Sie: Zeitfresser bei Kundenterminen kosten bares Geld. Mir ist aufgefallen, dass Sie Ihr Gewerk {{industry}} auf hohem Niveau ausführen. Trotzdem verlieren viele Betriebe bis zu 8 Stunden pro Woche durch administrative Reibungsverluste wie "{{current_working_process}}".

Mit EasyOutreach digitalisieren wir exakt diesen Prozess - vollkommen unkompliziert. 

Haben Sie nächste Woche Dienstag um 10:00 Uhr Zeit für ein kurzes 5-Minuten-Telefonat?

Mit freundlichen Grüßen,
{{sender_name}}
{{sender_company}}`;
      } else {
        suggestedSubject = "Schnellere Abwicklung & Neukunden in {{city}} - {{company_name}}";
        suggestedBody = `Hallo Herr {{last_name}},

ich habe mir Ihre Website zum Thema {{industry}} in {{region}} angesehen. Mir gefällt Ihre transparente Arbeitsweise bei {{company_name}} sehr!

Häufig wickeln erfolgreiche Betriebe Ihre Notfälle per "{{current_working_process}}" ab, was unnötig Fachkräfte-Zeit bindet. Mit unserem schlüsselfertigen Portal verkürzen Sie die Reaktionszeit um 35%.

Wäre ein kurzes Kennenlernen am kommenden Donnerstag für Sie denkbar?

Viele Grüße nach {{city}},
{{sender_name}}`;
      }

      setFormSubject(suggestedSubject);
      setFormBody(suggestedBody);
      setIsGeneratingAi(false);
      alert("AI Copywriter constructed contextually aligned German pitching templates! Review parameters below.");
    }, 1000);
  };

  return (
    <div className="space-y-6 text-xs text-slate-700 animate-fade-in" id="templates-view-deck">
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans text-slate-900">Email Template Library</h2>
          <p className="text-xs text-slate-500 font-sans">Craft personalized email scripts with automated metadata parameter placeholders</p>
        </div>

        <button 
          onClick={() => handleOpenCreator()}
          className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center gap-2 transition-colors shadow-xs"
        >
          <Plus className="w-4 h-4" /> Create Custom Template
        </button>
      </div>

      {/* Categories scroll controls */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row gap-4 justify-between items-center text-xs shadow-sm">
        <div className="flex flex-wrap gap-2 w-full md:w-auto">
          {['all', 'Outreach', 'Follow-Up', 'Offer', 'Nurture'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`h-8 px-4 rounded-lg font-bold font-sans transition-all ${
                filterCategory === cat 
                  ? 'bg-slate-900 text-white' 
                  : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              {cat === 'all' ? 'All Layouts (12)' : cat}
            </button>
          ))}
        </div>

        <div className="relative w-full md:w-56 shrink-0">
          <Search className="w-3.5 h-3.5 absolute left-3 top-2.5 text-slate-400" />
          <input
            type="text"
            placeholder="Search email body..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="w-full h-8 pl-8 pr-3 rounded border border-slate-200"
          />
        </div>
      </div>

      {/* Main structure: lists on left, detail view on right */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Templates cards column list (1 col span) */}
        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
          {filteredTemplates.map((t) => (
            <div
              key={t.id}
              onClick={() => setSelectedTemplate(t)}
              className={`p-4 rounded-xl border text-left cursor-pointer transition-all space-y-2 ${
                selectedTemplate?.id === t.id 
                  ? 'bg-blue-50/50 border-blue-200' 
                  : 'bg-white border-slate-200 hover:border-slate-300'
              }`}
            >
              <div className="flex items-start justify-between">
                <div>
                  <strong className="text-slate-900 text-sm font-sans block">{t.name}</strong>
                  <span className="text-[10px] text-slate-400 font-mono">Variables: {t.variablesCount}</span>
                </div>
                <span className="bg-slate-150 text-slate-600 font-bold px-1.5 py-0.2 rounded text-[9px] uppercase">
                  {t.category}
                </span>
              </div>

              <p className="text-slate-500 text-[11px] truncate leading-normal">
                {t.subject}
              </p>

              <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1 border-t border-slate-100/50">
                <span className="uppercase font-bold">Lang: {t.language}</span>
                <div className="flex gap-1.5">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleOpenCreator(t);
                    }}
                    className="p-1 hover:bg-slate-100 text-slate-500 rounded"
                    title="Edit Script"
                  >
                    <Edit className="w-3.5 h-3.5" />
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      if (confirm(`Delete template blueprint "${t.name}"?`)) {
                        onDeleteTemplate(t.id);
                        if (selectedTemplate?.id === t.id) setSelectedTemplate(null);
                      }
                    }}
                    className="p-1 hover:bg-red-50 text-red-500 rounded"
                    title="Delete Blueprint"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Selected template render context block (2 col span) */}
        <div className="md:col-span-2">
          {selectedTemplate ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-4 text-left">
              
              {/* Header script */}
              <div className="flex justify-between items-start border-b pb-4 mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-base font-bold text-slate-950 font-sans">{selectedTemplate.name}</h3>
                    <span className="bg-blue-105 bg-blue-100 text-blue-700 font-bold px-2 py-0.5 rounded text-[10px] uppercase">
                      {selectedTemplate.category}
                    </span>
                  </div>
                  <p className="text-slate-400 text-[10px] uppercase tracking-wider font-semibold mt-1">Placeholder coordinates synced</p>
                </div>

                <button
                  onClick={() => handleOpenCreator(selectedTemplate)}
                  className="h-8 px-3 bg-slate-900 text-white font-bold rounded flex items-center gap-1.5 hover:bg-slate-800"
                >
                  <Edit className="w-3.5 h-3.5" /> Edit Template Body
                </button>
              </div>

              {/* Subject header */}
              <div className="bg-[#F8FAFC] p-3 rounded-lg border border-slate-200 font-semibold font-sans text-slate-800">
                <span className="text-slate-400 text-[10px] uppercase font-bold block pb-0.5">Subject Layout:</span>
                {selectedTemplate.subject}
              </div>

              {/* Body */}
              <div className="bg-[#F8FAFC] p-5 rounded-xl border border-slate-200 font-sans min-h-[220px]">
                <span className="text-slate-400 text-[10px] uppercase font-bold block pb-2 border-b">Message Outbox Body:</span>
                <p className="whitespace-pre-wrap leading-relaxed text-slate-800 text-[11.5px] pt-3">
                  {selectedTemplate.body}
                </p>
              </div>

              {/* Instruction banner */}
              <div className="bg-blue-50/40 p-3.5 rounded-lg border border-blue-100/30 flex items-start gap-2 text-[11px] text-blue-900">
                <Info className="w-4 h-4 text-blue-600 shrink-0 mt-0.5" />
                <p>
                  Placeholders wrapped in double curly brackets (e.g. <code>{"{{first_name}}"}</code>, <code>{"{{city}}"}</code>) swap automatically with prospects database properties during batch scheduling sweeps.
                </p>
              </div>

            </div>
          ) : (
            <div className="bg-[#F8FAFC] border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-8 text-slate-400 min-h-[350px]">
              <Layout className="w-10 h-10 stroke-1 mb-2 text-slate-350" />
              <strong className="text-slate-650 font-sans font-bold">Select Template Layout</strong>
              <p className="text-[11px] text-slate-400 text-center mt-1">Configure automated variable scripting loops or invoke the copywriter AI.</p>
            </div>
          )}
        </div>

      </div>

      {/* EDITOR/CREATOR MODAL */}
      {isEditorOpen && (
        <div className="fixed inset-0 bg-slate-900/60 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-xl max-w-4xl w-full grid grid-cols-1 md:grid-cols-12 max-h-[92vh] shadow-2xl overflow-hidden relative text-xs">
            
            {/* Left side editor form (8 columns) */}
            <form onSubmit={handleSaveSubmitted} className="md:col-span-8 p-6 flex flex-col justify-between max-h-[85vh] overflow-y-auto space-y-4">
              
              <div className="space-y-4">
                <div className="flex justify-between items-center border-b pb-3">
                  <h3 className="text-base font-bold text-slate-900 font-sans">
                    {editingTemplate ? `Edit Template: ${editingTemplate.name}` : 'Assemble Pitch script'}
                  </h3>
                  <button type="button" onClick={() => setIsEditorOpen(false)} className="p-1 text-slate-400 hover:text-slate-600 md:hidden">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1 text-left">
                    <label className="font-bold text-slate-750">Template Name *</label>
                    <input 
                      type="text" 
                      required
                      placeholder="Ex: HVAC Lead Generator Warm Offer"
                      value={formName}
                      onChange={e => setFormName(e.target.value)}
                      className="w-full h-8 rounded border border-slate-200 px-3 bg-slate-50"
                    />
                  </div>

                  <div className="space-y-1 text-left">
                    <label className="font-bold text-slate-750">Sequence Category</label>
                    <select
                      value={formCategory}
                      onChange={e => setFormCategory(e.target.value as any)}
                      className="w-full h-8 bg-slate-50 rounded border px-3"
                    >
                      <option value="Outreach">Cold Outreach Pitch</option>
                      <option value="Follow-Up">Follow-Up Loop</option>
                      <option value="Offer">Offer Proposition</option>
                      <option value="Nurture">Passive Nurture Sequence</option>
                    </select>
                  </div>
                </div>

                <div className="space-y-1 text-left">
                  <label className="font-bold text-slate-755 font-sans">Oubound Email Subject *</label>
                  <input 
                    type="text" 
                    required
                    placeholder="Wollen Sie Zeitfresser per {{current_working_process}} mindern?"
                    value={formSubject}
                    onChange={e => setFormSubject(e.target.value)}
                    className="w-full h-8 rounded border border-slate-200 px-3 bg-slate-50"
                  />
                </div>

                <div className="space-y-1 text-left">
                  <div className="flex items-center justify-between pb-1">
                    <label className="font-bold text-slate-755 font-sans">Script Body Text *</label>
                    <span className="text-[10px] text-slate-400">Insert variables from the right sidebar panel</span>
                  </div>
                  <textarea 
                    required
                    rows={12}
                    placeholder="Sehr geehrte/r Herr/Frau {{last_name}}, ..."
                    value={formBody}
                    onChange={e => setFormBody(e.target.value)}
                    className="w-full rounded border border-slate-200 p-3 bg-slate-50 font-sans text-[11.5px] leading-relaxed"
                  />
                </div>
              </div>

              {/* Action buttons */}
              <div className="flex justify-end gap-2 border-t pt-4 shrink-0">
                <button 
                  type="button" 
                  onClick={() => setIsEditorOpen(false)}
                  className="h-9 px-4 rounded border border-slate-200 bg-white hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button 
                  type="submit"
                  className="h-9 px-4 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded"
                >
                  Save to Catalog
                </button>
              </div>

            </form>

            {/* Right side AI generator & variables panel (4 columns) */}
            <div className="md:col-span-4 bg-slate-900 text-slate-300 p-6 border-l border-slate-800 space-y-6 flex flex-col justify-start max-h-[92vh] overflow-y-auto">
              
              <div className="flex justify-between items-center pb-2 border-b border-white/10 shrink-0">
                <span className="font-bold text-white flex items-center gap-1.5"><Sparkles className="w-4 h-4 text-blue-400" /> AI Pitch Assistant</span>
                <button type="button" onClick={() => setIsEditorOpen(false)} className="p-1 text-slate-400 hover:text-white hidden md:block">
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* AI Auto Input Box */}
              <div className="space-y-4 text-left">
                <p className="text-[10px] text-slate-400 leading-normal">
                  Auto-write compelling handworker sales sequences targeting small services.
                </p>

                <div className="space-y-1">
                  <span className="font-bold text-slate-300 uppercase text-[9px]">Target Gewerk / Industry</span>
                  <input
                    type="text"
                    value={aiIndustry}
                    onChange={e => setAiIndustry(e.target.value)}
                    className="w-full h-8 rounded border border-white/10 bg-white/5 text-white px-2.5 text-[11px]"
                    placeholder="Ex: Roofers / Dachdecker"
                  />
                </div>

                <div className="space-y-1">
                  <span className="font-bold text-slate-300 uppercase text-[9px]">Voice Protocol Tone</span>
                  <select
                    value={aiTone}
                    onChange={e => setAiTone(e.target.value)}
                    className="w-full h-8 rounded border border-white/10 bg-white/5 text-white px-2"
                  >
                    <option value="Professional">Professional German (Sie)</option>
                    <option value="Direct">Direct Friendly (Du)</option>
                    <option value="Urgent">Value Proposition Focus</option>
                  </select>
                </div>

                <button
                  type="button"
                  disabled={isGeneratingAi}
                  onClick={handleGenerateAiPitch}
                  className="w-full h-9 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded flex items-center justify-center gap-1.5 transition-colors shadow-xs py-2 text-[10px] uppercase tracking-wide"
                >
                  <Sparkles className="w-3.5 h-3.5" /> 
                  {isGeneratingAi ? 'Drafting copy...' : 'Synthesize AI Copy'}
                </button>
              </div>

              {/* Dynamic placeholders insert helper list */}
              <div className="space-y-2 text-left pt-2 border-t border-white/10">
                <span className="font-bold text-white text-[10px] uppercase tracking-wider block">CRM Variables Panel</span>
                <p className="text-[10px] text-slate-400 leading-relaxed mb-3">
                  Click any blue card keyword below to paste it into the cursor outbox template grid automatically:
                </p>

                <div className="flex flex-wrap gap-1.5">
                  {[
                    { key: 'first_name', desc: 'Recipient First Name (Klaus)' },
                    { key: 'last_name', desc: 'Recipient Last Name (Schulze)' },
                    { key: 'company_name', desc: 'Company Title (Sanitär GmbH)' },
                    { key: 'city', desc: 'City Location (Magdeburg)' },
                    { key: 'region', desc: 'Region Territory (Sachsen-Anhalt)' },
                    { key: 'industry', desc: 'Gewerk Segment (HVAC / Craft)' },
                    { key: 'current_working_process', desc: 'Inefficient Process (Flyers)' },
                    { key: 'sender_name', desc: 'Your Name (Usama Nasir)' },
                    { key: 'sender_company', desc: 'Your Company (EasyOutreach)' }
                  ].map((v) => (
                    <button
                      key={v.key}
                      type="button"
                      onClick={() => handleInsertVariable(v.key)}
                      className="bg-blue-950 hover:bg-blue-900 text-blue-300 border border-blue-800/35 px-2 py-1 rounded text-[10px] font-mono hover:text-white transition-colors"
                      title={v.desc}
                    >
                      +{v.key}
                    </button>
                  ))}
                </div>
              </div>

            </div>

          </div>
        </div>
      )}

    </div>
  );
}
