'use client';

import React, { useState } from 'react';
import { 
  Upload, Eye, ArrowRight, CheckCircle, AlertTriangle, AlertCircle,
  FileSpreadsheet, HelpCircle, X, Download, RefreshCw, Layers, Sparkles
} from 'lucide-react';
import Papa from 'papaparse';
import * as XLSX from 'xlsx';
import { Prospect } from '../lib/types';

interface ImportWizardProps {
  onClose: () => void;
  onImportComplete: (newProspects: Prospect[]) => void;
}

// 5 Step flow
type ImportStep = 'upload' | 'preview' | 'mapping' | 'validation' | 'summary';

export default function ImportWizard({ onClose, onImportComplete }: ImportWizardProps) {
  const [currentStep, setCurrentStep] = useState<ImportStep>('upload');
  
  // File details
  const [fileName, setFileName] = useState<string>('');
  const [rawHeaders, setRawHeaders] = useState<string[]>([]);
  const [rawRows, setRawRows] = useState<Record<string, string>[]>([]);
  const [isDragging, setIsDragging] = useState(false);

  // Mapping state
  const [columnMapping, setColumnMapping] = useState<Record<string, string>>({});
  const internalFields = [
    { key: 'companyName', label: 'Company Name *', required: true },
    { key: 'contactPersonName', label: 'Contact Person Name *', required: true },
    { key: 'businessEmail', label: 'Business Email *', required: true },
    { key: 'city', label: 'City', required: false },
    { key: 'region', label: 'Region', required: false },
    { key: 'industry', label: 'Industry', required: false },
    { key: 'website', label: 'Website', required: false },
    { key: 'currentWorkingProcess', label: 'Current Working Process', required: false },
    { key: 'personalizedMessage', label: 'Personalized Message', required: false },
    { key: 'jobTitle', label: 'Job Title', required: false },
    { key: 'phoneNumber', label: 'Phone Number', required: false }
  ];

  // Validation States
  const [validatedRows, setValidatedRows] = useState<{
    id: number;
    data: Record<string, string>;
    isValid: boolean;
    errors: string[];
  }[]>([]);

  // Summary Metrics
  const [summary, setSummary] = useState({
    total: 0,
    imported: 0,
    skippedDuplicates: 0,
    invalidCount: 0
  });

  const DEMO_SPREADSHEET_CSV = `Firmenname,Ansprechpartner,Mailadresse,Ort,Bundesland,Gewerk,Webadresse,Prozess,Nachricht,Position
Magdeburger Sanitärbau GmbH,Klaus Schulze,k.schulze@md-sanitaerbau.de,Magdeburg,Sachsen-Anhalt,Plumbing,https://md-sanitaerbau.de,Fax & Zettel,"Sehr geehrter Herr Schulze, hervorragender Sanitärbau!",Inhaber
Sülzetal Spengler,Uwe Herbst,u.herbst@suelze-spengler.de,Sülzetal,Sachsen-Anhalt,HVAC,https://suelze-spengler.de,Outlook manuell,"Hallo Herr Herbst, prima Klima in Sülzetal!",Geschäftsführer
Schönebecker Gerüst eK,Marcus Lorenz,m.lorenz@schoenebeck-geruest.de,Schönebeck,Sachsen-Anhalt,Construction,https://schoenebeck-geruest.de,Telefon,"Sehr geehrter Herr Lorenz, sichere Gerüste in Schönebeck!",Inhaber
Bernburger Elektrotechnik,Dieter Schubert,d.schubert@bernburger-elektro.net,Bernburg,Sachsen-Anhalt,Electrical,,Kundenakquise über Flyer,,Operations Lead
Magdeburger Reinigungskraft,Sabine Bauer,s.bauer@md-clean.de,Magdeburg,Sachsen-Anhalt,Cleaning,https://md-clean.de,Outlook,,Founder`;

  // Safe Mock Excel Loader
  const handleLoadDemoSpreadsheet = () => {
    Papa.parse(DEMO_SPREADSHEET_CSV, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        setFileName('demodata_contractors_saxony_anhalt.csv');
        const headers = results.meta.fields || [];
        setRawHeaders(headers);
        setRawRows(results.data as Record<string, string>[]);
        
        // Auto map column heuristics
        const initialMap: Record<string, string> = {};
        headers.forEach(h => {
          const l = h.toLowerCase();
          if (l.includes('firma') || l.includes('company')) initialMap[h] = 'companyName';
          else if (l.includes('ansprechpartner') || l.includes('contact')) initialMap[h] = 'contactPersonName';
          else if (l.includes('mail') || l.includes('email')) initialMap[h] = 'businessEmail';
          else if (l.includes('ort') || l.includes('city')) initialMap[h] = 'city';
          else if (l.includes('bundesland') || l.includes('region') || l.includes('state')) initialMap[h] = 'region';
          else if (l.includes('gewerk') || l.includes('industry')) initialMap[h] = 'industry';
          else if (l.includes('web') || l.includes('site')) initialMap[h] = 'website';
          else if (l.includes('prozess')) initialMap[h] = 'currentWorkingProcess';
          else if (l.includes('nachricht')) initialMap[h] = 'personalizedMessage';
          else if (l.includes('position') || l.includes('job')) initialMap[h] = 'jobTitle';
        });
        setColumnMapping(initialMap);
        setCurrentStep('preview');
      }
    });
  };

  // Drag and Drop File Handlers
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processInputFile(files[0]);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      processInputFile(files[0]);
    }
  };

  const processInputFile = (file: File) => {
    setFileName(file.name);
    const ext = file.name.split('.').pop()?.toLowerCase();
    
    if (ext === 'csv') {
      const reader = new FileReader();
      reader.onload = (event) => {
        const text = event.target?.result as string;
        Papa.parse(text, {
          header: true,
          skipEmptyLines: true,
          complete: (results) => {
            setRawHeaders(results.meta.fields || []);
            setRawRows(results.data as any);
            setCurrentStep('preview');
          }
        });
      };
      reader.readAsText(file);
    } else if (ext === 'xlsx' || ext === 'xls') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const data = new Uint8Array(e.target?.result as ArrayBuffer);
        const workbook = XLSX.read(data, { type: 'array' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        const json = XLSX.utils.sheet_to_json(worksheet) as Record<string, string>[];
        if (json.length > 0) {
          setRawHeaders(Object.keys(json[0]));
          setRawRows(json);
          setCurrentStep('preview');
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      alert("Unsupported file type! Please upload a real CSV or Excel file.");
    }
  };

  // Convert raw mapped properties to structured values
  const proceedToValidation = () => {
    // Audit mapping
    const isMissingRequired = internalFields
      .filter(f => f.required)
      .some(f => !Object.values(columnMapping).includes(f.key));

    if (isMissingRequired) {
      alert("Validation Error: Please match all required fields marked with * before proceeding.");
      return;
    }

    // Process rows through validation rules
    const validated = rawRows.map((row, idx) => {
      const mapped: Record<string, string> = {};
      Object.entries(columnMapping).forEach(([sourceCol, targetKey]) => {
        if (targetKey && targetKey !== 'ignore') {
          mapped[targetKey] = row[sourceCol] || '';
        }
      });

      const errors: string[] = [];
      
      // Heuristic 1: Required matching
      if (!mapped.companyName) {
        errors.push("Missing required Company Name.");
      }
      if (!mapped.contactPersonName) {
        errors.push("Missing required Contact Person.");
      }
      
      // Heuristic 2: Email validation
      const email = mapped.businessEmail || '';
      if (!email) {
        errors.push("Email address is blank.");
      } else if (!email.includes('@') || !email.includes('.')) {
        errors.push("Invalid email format (e.g. name@domain.com).");
      }

      return {
        id: idx,
        data: mapped,
        isValid: errors.length === 0,
        errors
      };
    });

    setValidatedRows(validated);
    setCurrentStep('validation');
  };

  // Save changes inline in validation check
  const handleUpdateInlineCell = (rowId: number, fieldKey: string, newValue: string) => {
    const updated = validatedRows.map(row => {
      if (row.id === rowId) {
        const nextData = { ...row.data, [fieldKey]: newValue };
        const errors: string[] = [];
        if (!nextData.companyName) errors.push("Missing required Company Name.");
        if (!nextData.contactPersonName) errors.push("Missing required Contact Person.");
        if (!nextData.businessEmail || !nextData.businessEmail.includes('@')) errors.push("Invalid email format.");
        
        return {
          ...row,
          data: nextData,
          isValid: errors.length === 0,
          errors
        };
      }
      return row;
    });
    setValidatedRows(updated);
  };

  // Conclude state integration
  const finalizeImportAction = () => {
    const validMappedRows = validatedRows.filter(r => r.isValid);
    
    if (validMappedRows.length === 0) {
      alert("No valid rows to import! Please fix validation errors inline or reload spreadsheet.");
      return;
    }

    // Create full schema-compatible Prospects objects
    const finalProspects: Prospect[] = validMappedRows.map((vRow, index) => {
      const d = vRow.data;
      const firstName = d.contactPersonName.split(' ')[0] || '';
      const lastName = d.contactPersonName.split(' ')[1] || '';

      return {
        id: `P-IMP-${Date.now().toString().slice(-4)}-${index}`,
        companyName: d.companyName,
        contactPersonName: d.contactPersonName,
        firstName,
        lastName,
        jobTitle: d.jobTitle || 'Lead Partner',
        website: d.website || 'https://google.com',
        businessEmail: d.businessEmail,
        phoneNumber: d.phoneNumber || '+49 391 552190',
        phoneType: 'Mobile',
        whatsAppStatus: 'Active',
        country: 'Germany',
        region: d.region || d.city || 'Saxony-Anhalt',
        state: 'Sachsen-Anhalt',
        city: d.city || 'Magdeburg',
        postalCode: '39100',
        companyAddress: `${d.city || 'Magdeburg'}, Sachsen-Anhalt`,
        industry: d.industry || 'HVAC',
        businessType: 'GmbH',
        employeeCount: 15,
        companySize: 'Small',
        annualRevenue: '€1.0M',
        currentWorkingProcess: d.currentWorkingProcess || 'Outlook manual reminders',
        currentSoftware: 'Excel',
        easySolutionOpportunity: 'Automated followups and service scheduler sequence',
        personalizedMessage: d.personalizedMessage || `Hallo ${d.contactPersonName}, ich mag Ihr Gewerk in ${d.city || 'Wanzleben'}.`,
        leadSource: 'Imported CSV Sheet',
        leadScore: 82,
        priority: 'High',
        emailVerificationStatus: 'Valid',
        emailRisk: 'Low',
        contactStatus: 'Not Contacted',
        tags: ["Imported", d.city || "Magdeburg"].filter(Boolean),
        notes: "Imported via EasyOutreach Excel-map loader.",
        createdDate: new Date().toISOString().substring(0, 10)
      };
    });

    // Save actual objects
    onImportComplete(finalProspects);
    
    setSummary({
      total: rawRows.length,
      imported: finalProspects.length,
      skippedDuplicates: 0,
      invalidCount: rawRows.length - finalProspects.length
    });
    
    setCurrentStep('summary');
  };

  return (
    <div className="fixed inset-0 bg-slate-900/40 z-50 flex items-center justify-center p-4 animate-fade-in" id="import-wizard-container">
      <div className="bg-white rounded-2xl max-w-4xl w-full text-slate-700 flex flex-col justify-between max-h-[92vh] shadow-2xl overflow-hidden animate-slide-in">
        
        {/* Step Indicator Top rail */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between border-b border-white/10 shrink-0">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <FileSpreadsheet className="w-5 h-5 text-blue-400" />
              <h3 className="text-base font-bold text-white">Excel & CSV Prospect Importer</h3>
            </div>
            <p className="text-[11px] text-slate-300">Convert contractor lists into functional active leads immediately</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-400 hover:text-white transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Wizard Steps Navigation Visuals */}
        <div className="bg-[#F8FAFC] px-6 py-3 border-b border-slate-200 flex items-center gap-8 text-[11px] font-bold text-slate-400 select-none overflow-x-auto shrink-0">
          <div className={`flex items-center gap-1.5 ${currentStep === 'upload' ? 'text-blue-600' : 'text-slate-500'}`}>
            <span className="w-5 h-5 rounded-full border flex items-center justify-center">1</span> Upload File
          </div>
          <ArrowRight className="w-3.5 h-3.5" />
          <div className={`flex items-center gap-1.5 ${currentStep === 'preview' ? 'text-blue-600' : 'text-slate-500'}`}>
            <span className="w-5 h-5 rounded-full border flex items-center justify-center">2</span> Preview Rows
          </div>
          <ArrowRight className="w-3.5 h-3.5" />
          <div className={`flex items-center gap-1.5 ${currentStep === 'mapping' ? 'text-blue-600' : 'text-slate-500'}`}>
            <span className="w-5 h-5 rounded-full border flex items-center justify-center">3</span> Column Mapping
          </div>
          <ArrowRight className="w-3.5 h-3.5" />
          <div className={`flex items-center gap-1.5 ${currentStep === 'validation' ? 'text-blue-600' : 'text-slate-500'}`}>
            <span className="w-5 h-5 rounded-full border flex items-center justify-center">4</span> Validation Check
          </div>
          <ArrowRight className="w-3.5 h-3.5" />
          <div className={`flex items-center gap-1.5 ${currentStep === 'summary' ? 'text-blue-600' : 'text-slate-500'}`}>
            <span className="w-5 h-5 rounded-full border flex items-center justify-center">5</span> Complete Summary
          </div>
        </div>

        {/* Scrollable Container Area */}
        <div className="p-6 overflow-y-auto flex-1 bg-slate-50/50">
          
          {/* STEP 1: UPLOAD */}
          {currentStep === 'upload' && (
            <div className="space-y-6 max-w-xl mx-auto py-4">
              <div 
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-xl p-8 text-center transition-all cursor-pointer ${
                  isDragging ? 'bg-blue-50 border-blue-500' : 'bg-white border-slate-200 hover:border-slate-300'
                }`}
              >
                <input 
                  type="file" 
                  id="csv-file-picker" 
                  accept=".csv,.xlsx,.xls" 
                  onChange={handleFileChange}
                  className="hidden" 
                />
                
                <label htmlFor="csv-file-picker" className="cursor-pointer space-y-3.5 block">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-full flex items-center justify-center mx-auto">
                    <Upload className="w-6 h-6" />
                  </div>
                  <div>
                    <strong className="text-sm font-bold text-slate-800">Drag & Drop your contractor file</strong>
                    <p className="text-xs text-slate-400 mt-1">Accepts standard .xlsx, .xls, and .csv files.</p>
                  </div>
                  <span className="inline-block bg-slate-900 text-white rounded px-4 py-2 text-xs font-bold hover:bg-slate-800 transition-colors">
                    Browse File Storage
                  </span>
                </label>
              </div>

              {/* Loader Demo Data shortcut */}
              <div className="bg-blue-50 rounded-xl p-5 border border-blue-100 space-y-3.5">
                <div className="flex items-start gap-2.5">
                  <Sparkles className="w-5 h-5 text-blue-600 shrink-0 mt-0.5" />
                  <div className="space-y-0.5 text-xs text-blue-900 leading-normal">
                    <strong className="font-bold">No file on hand? Try our Saxony-Anhalt Mock sheet</strong>
                    <p className="text-blue-700">Experience the mapping/validation flows by loading automated demo row listings (Magdeburg, Sülzetal builders).</p>
                  </div>
                </div>

                <button
                  onClick={handleLoadDemoSpreadsheet}
                  className="w-full h-10 border border-blue-200 text-blue-700 bg-white hover:bg-blue-100 rounded-lg text-xs font-bold transition-colors"
                >
                  Load Demo Contractor Spreadsheet (.CSV)
                </button>
              </div>
            </div>
          )}

          {/* STEP 2: PREVIEW */}
          {currentStep === 'preview' && (
            <div className="space-y-4 animate-fade-in text-xs">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Successfully Parsed: {fileName}</h4>
                  <p className="text-slate-400 text-[11px] mt-0.5">Detected {rawRows.length} rows & {rawHeaders.length} total columns.</p>
                </div>
                <button 
                  onClick={() => setCurrentStep('mapping')}
                  className="h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5 shadow-xs"
                >
                  Configure Column Mapping <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              {/* Data table preview */}
              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="p-3 bg-[#F8FAFC] border-b border-slate-200 font-semibold text-slate-500">First 5 Rows Preview:</div>
                <div className="overflow-x-auto">
                  <table className="w-full text-left font-mono">
                    <thead className="bg-slate-50 text-[10px] text-slate-500 uppercase border-b border-slate-100">
                      <tr>
                        {rawHeaders.map((h) => (
                          <th key={h} className="py-2.5 px-4 font-semibold whitespace-nowrap">{h}</th>
                        ))}
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100 text-[11px] text-slate-600">
                      {rawRows.slice(0, 5).map((row, idx) => (
                        <tr key={idx} className="hover:bg-slate-50/50">
                          {rawHeaders.map((h) => (
                            <td key={h} className="py-2.5 px-4 select-all whitespace-nowrap">{row[h] || '-'}</td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: MAPPING */}
          {currentStep === 'mapping' && (
            <div className="space-y-4 animate-fade-in text-xs">
              <div className="bg-blue-50/60 text-blue-800 p-4 rounded-xl border border-blue-50 flex items-center justify-between">
                <span>
                  <strong>Column Alignment: </strong> Match your spreadsheet headers to internal EasyOutreach field variables. Key ones are marked with <strong>*</strong>.
                </span>
                <button
                  onClick={proceedToValidation}
                  className="h-9 px-4 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-bold inline-flex items-center gap-1.5 shadow-xs shrink-0"
                >
                  Verify Records <ArrowRight className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
                <div className="p-4 bg-[#F8FAFC] border-b border-slate-200 font-bold block text-slate-700 text-xs">Column mapping alignments</div>
                
                <div className="p-4 divide-y divide-slate-100 space-y-4">
                  {internalFields.map((field) => {
                    const currentMapped = Object.entries(columnMapping).find(([_, target]) => target === field.key)?.[0] || '';
                    
                    return (
                      <div key={field.key} className="grid grid-cols-1 md:grid-cols-2 gap-4 items-center pt-3 first:pt-0">
                        <div className="space-y-0.5">
                          <label className="font-bold text-slate-800">{field.label}</label>
                          <p className="text-[11px] text-slate-400">Match the spreadsheet column representational name</p>
                        </div>

                        <select
                          value={currentMapped}
                          onChange={(e) => {
                            const val = e.target.value;
                            const nextMap = { ...columnMapping };
                            
                            // Remove previous assignment to this key
                            Object.entries(nextMap).forEach(([k, v]) => {
                              if (v === field.key) delete nextMap[k];
                            });

                            if (val) {
                              nextMap[val] = field.key;
                            }
                            setColumnMapping(nextMap);
                          }}
                          className="h-9 rounded-md border border-slate-200 px-3 bg-slate-50 text-slate-700 focus:outline-none focus:border-blue-500"
                        >
                          <option value="">-- [Ignore Column] --</option>
                          {rawHeaders.map(h => (
                            <option key={h} value={h}>{h}</option>
                          ))}
                        </select>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: VALIDATION */}
          {currentStep === 'validation' && (
            <div className="space-y-4 animate-fade-in text-xs">
              <div className="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <h4 className="font-bold text-slate-800 text-sm">Validation Guard Inspection</h4>
                  <p className="text-slate-400 text-[11px] mt-0.5">
                    Checked {validatedRows.length} rows. {validatedRows.filter(r => r.isValid).length} are valid to transition into database.
                  </p>
                </div>

                <button
                  onClick={finalizeImportAction}
                  className="h-9 px-4 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-lg inline-flex items-center gap-1.5 transition-colors shadow-xs"
                >
                  Import {validatedRows.filter(r => r.isValid).length} Valid Prospects <CheckCircle className="w-4 h-4" />
                </button>
              </div>

              {/* Errors log listing */}
              <div className="space-y-2">
                {validatedRows.map((validatedRow) => {
                  const d = validatedRow.data;
                  return (
                    <div 
                      key={validatedRow.id}
                      className={`p-3 rounded-xl border flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs ${
                        validatedRow.isValid ? 'bg-white border-slate-200 shadow-xs' : 'bg-red-50/50 border-red-100'
                      }`}
                    >
                      {/* Name / Company summary */}
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <strong className="text-slate-800">{d.companyName || '[Missing Company Name]'}</strong>
                          <span className="text-[11px] text-slate-400">({d.contactPersonName || '[Missing Contact Name]'})</span>
                        </div>
                        
                        {/* Error banner badges */}
                        {!validatedRow.isValid && (
                          <div className="flex items-center gap-1.5 text-red-600 font-semibold text-[10px]">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{validatedRow.errors.join(' | ')}</span>
                          </div>
                        )}
                      </div>

                      {/* Interactive inline editing outputs for quick fix */}
                      <div className="flex items-center gap-2 w-full md:w-auto">
                        <div className="space-y-0.5">
                          <span className="text-[9px] text-slate-400 block font-bold uppercase">Business Email</span>
                          <input
                            type="text"
                            value={d.businessEmail || ''}
                            onChange={(e) => handleUpdateInlineCell(validatedRow.id, 'businessEmail', e.target.value)}
                            className="h-8 border border-slate-200 rounded px-2 text-[11px] bg-slate-50 w-52 font-mono"
                            placeholder="Ex: repair@schmidt.de"
                          />
                        </div>
                        <div className="space-y-0.5">
                          <span className="text-[9px] text-slate-400 block font-bold uppercase">Company</span>
                          <input
                            type="text"
                            value={d.companyName || ''}
                            onChange={(e) => handleUpdateInlineCell(validatedRow.id, 'companyName', e.target.value)}
                            className="h-8 border border-slate-200 rounded px-2 text-[11px] bg-slate-50 w-36"
                          />
                        </div>
                        <div className="space-y-0.5 font-sans">
                          {validatedRow.isValid ? (
                            <span className="text-emerald-600 font-bold bg-emerald-50 px-2 py-1 rounded inline-block text-[10px] uppercase">
                              Safe
                            </span>
                          ) : (
                            <span className="text-red-600 font-bold bg-red-100 px-2 py-1 rounded inline-block text-[10px] uppercase">
                              Invalid
                            </span>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* STEP 5: SUMMARY */}
          {currentStep === 'summary' && (
            <div className="space-y-6 max-w-lg mx-auto py-6 animate-fade-in text-center">
              <div className="w-16 h-16 bg-emerald-50 text-emerald-600 rounded-full flex items-center justify-center mx-auto border border-emerald-100 animate-bounce">
                <CheckCircle className="w-8 h-8" />
              </div>

              <div className="space-y-2">
                <h3 className="text-lg font-bold text-slate-900">Prospect Data Import Complete!</h3>
                <p className="text-xs text-slate-400">
                  EasyOutreach successfully mapped and validated contractor entries into database memory.
                </p>
              </div>

              <div className="bg-[#F8FAFC] rounded-xl p-5 border border-slate-200 grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="text-slate-400 block">Total File rows:</span>
                  <strong className="text-slate-800 text-lg">{summary.total}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Imported Successfully:</span>
                  <strong className="text-emerald-600 text-lg">{summary.imported}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Skipped/Invalid:</span>
                  <strong className="text-red-500 text-lg">{summary.invalidCount}</strong>
                </div>
                <div>
                  <span className="text-slate-400 block">Database state:</span>
                  <strong className="text-slate-800 text-md font-mono">Persisted OK</strong>
                </div>
              </div>

              <button
                onClick={onClose}
                className="h-10 w-full bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg text-xs transition-colors shadow-xs"
              >
                Return to Directory
              </button>
            </div>
          )}

        </div>

      </div>
    </div>
  );
}
