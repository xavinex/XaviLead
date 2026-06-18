'use client';

import React, { useState } from 'react';
import { 
  Sparkles, CheckCircle, AlertTriangle, AlertCircle, Info, RefreshCw,
  Gauge, Mail, Key, Globe, ShieldCheck, Play, ArrowRight, FileText
} from 'lucide-react';
import { EmailTemplate } from '../lib/types';
import { checkSpamScore } from '../lib/services';

interface SpamCheckerViewProps {
  templates: EmailTemplate[];
}

export default function SpamCheckerView({ templates }: SpamCheckerViewProps) {
  
  // Input fields
  const [subject, setSubject] = useState('JETZT KOSTENLOSE MEISTERBERATUNG SICHERN!!!');
  const [body, setBody] = useState(`Hallo Meister! 

Sichern Sie sich JETZT Ihr KOSTENLOSES Angebot! Wir haben nur noch 3 Plätze frei für das unschlagbare Sonderangebot in dieser Woche. Klicken Sie sofort hier: http://spamlink-test.de/free-money

Beeilen Sie sich!!!

Viele Grüße`);
  const [domainAge, setDomainAge] = useState(2);
  const [spfActive, setSpfActive] = useState(true);
  const [dkimActive, setDkimActive] = useState(false);
  const [dmarcActive, setDmarcActive] = useState(false);

  // Analysis State
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [report, setReport] = useState<any>(null);

  // Load written template layout helper
  const handleLoadTemplateForAudit = (tplId: string) => {
    const tpl = templates.find(t => t.id === tplId);
    if (!tpl) return;
    setSubject(tpl.subject);
    setBody(tpl.body);
    alert(`Loaded template "${tpl.name}" into spam audit suite! Click Analyze below to inspect deliverability score.`);
  };

  const handleRunAnalysis = () => {
    setIsAnalyzing(true);
    setTimeout(() => {
      const results = checkSpamScore(
        subject,
        body,
        domainAge,
        spfActive,
        dkimActive,
        dmarcActive
      );
      setReport(results);
      setIsAnalyzing(false);
    }, 850);
  };

  return (
    <div className="space-y-6 text-xs text-slate-705 text-slate-700 animate-fade-in text-left" id="spam-checker-desk">
      
      {/* Page header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-xl font-bold font-sans text-slate-900">Email deliverability & Spam Checker</h2>
          <p className="text-xs text-slate-500 font-sans">Audit pitch scripts against structural keyword logs & DNS compliance alignment filters to map inbox placement likelihood</p>
        </div>
      </div>

      {/* Main split: Input form on left, diagnostics report on right */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Input variables form (5 cols) */}
        <div className="lg:col-span-5 space-y-4">
          <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-5 space-y-4">
            <span className="font-bold text-slate-900 text-sm block border-b pb-2">Outbox audit content</span>
            
            {/* Quick load template */}
            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-450 text-slate-400 block tracking-wider">Fast-load from Library</label>
              <select
                onChange={(e) => handleLoadTemplateForAudit(e.target.value)}
                defaultValue=""
                className="w-full h-8 bg-slate-50 border border-slate-200 rounded px-2"
              >
                <option value="">-- Click to choose written template as input --</option>
                {templates.map(t => (
                  <option key={t.id} value={t.id}>{t.name} ({t.category})</option>
                ))}
              </select>
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Subject Line *</label>
              <input
                type="text"
                value={subject}
                onChange={e => setSubject(e.target.value)}
                className="w-full h-9 rounded border border-slate-200 px-3 bg-slate-50 text-[11.5px]"
                placeholder="Ex: Effizienter Heizungsbau"
              />
            </div>

            <div className="space-y-1">
              <label className="text-[10px] uppercase font-bold text-slate-400 block tracking-wider">Message Body Text *</label>
              <textarea
                value={body}
                onChange={e => setBody(e.target.value)}
                rows={8}
                className="w-full rounded border border-slate-200 p-3 bg-slate-50 text-[11px] font-sans"
                placeholder="Paste cold outreach pitches here..."
              />
            </div>

            {/* Simulated DNS alignments */}
            <div className="space-y-3 pt-2 bg-[#F8FAFC] p-4 rounded-lg border border-slate-200">
              <span className="font-bold text-slate-800 block text-[11px] flex items-center gap-1.5"><ShieldCheck className="w-4 h-4 text-blue-600" /> DNS Domain parameters</span>
              
              <div className="space-y-2 text-[10.5px]">
                <div className="flex items-center justify-between">
                  <span>Domain Age (Years):</span>
                  <input
                    type="number"
                    value={domainAge}
                    onChange={e => setDomainAge(Number(e.target.value))}
                    className="w-16 h-7 rounded border bg-white text-center font-bold"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">SPF Align Check</span>
                  <input
                    type="checkbox"
                    checked={spfActive}
                    onChange={e => setSpfActive(e.target.checked)}
                    className="w-4 h-4"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">DKIM Align Check</span>
                  <input
                    type="checkbox"
                    checked={dkimActive}
                    onChange={e => setDkimActive(e.target.checked)}
                    className="w-4 h-4"
                  />
                </div>

                <div className="flex items-center justify-between">
                  <span className="flex items-center gap-1">DMARC Policy Check</span>
                  <input
                    type="checkbox"
                    checked={dmarcActive}
                    onChange={e => setDmarcActive(e.target.checked)}
                    className="w-4 h-4"
                  />
                </div>
              </div>
            </div>

            <button
              onClick={handleRunAnalysis}
              disabled={isAnalyzing}
              className="w-full h-10 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-lg flex items-center justify-center gap-2 transition-colors shadow-xs"
            >
              <RefreshCw className={`w-4 h-4 ${isAnalyzing && 'animate-spin'}`} />
              {isAnalyzing ? 'Auditing linguistics...' : 'Analyze Deliverability & Spam Risk'}
            </button>

          </div>
        </div>

        {/* Audit results diagnostics (7 cols) */}
        <div className="lg:col-span-7">
          {report ? (
            <div className="bg-white rounded-xl border border-slate-200 shadow-sm p-6 space-y-6 animate-fade-in">
              
              {/* Deliverability score metric block */}
              <div className="flex flex-col md:flex-row items-center justify-between gap-6 border-b border-slate-200 pb-5">
                <div className="text-center md:text-left space-y-1">
                  <span className="font-bold text-slate-400 block uppercase text-[10px]">Deliverability Index</span>
                  <div className="flex items-baseline gap-1.5 justify-center md:justify-start">
                    <strong className="text-4xl font-extrabold text-slate-900 font-mono">{report.score}</strong>
                    <span className="text-slate-400 font-bold text-sm">/ 100</span>
                  </div>
                  <p className="text-slate-500 font-medium">Placement: <strong className={`${
                    report.score >= 85 ? 'text-green-600' : 
                    report.score >= 60 ? 'text-amber-600' : 'text-red-500'
                  }`}>{report.placementRating}</strong></p>
                </div>

                {/* Score badge bar */}
                <div className="space-y-1 text-center md:text-right">
                  <span className="text-[10px] text-slate-400 font-bold block uppercase">Spam risk level</span>
                  <span className={`inline-block px-3 py-1 rounded-full font-bold text-white text-xs ${
                    report.riskLevel === 'Low' ? 'bg-green-600' :
                    report.riskLevel === 'Medium' ? 'bg-amber-600' : 'bg-red-500'
                  }`}>
                    {report.riskLevel} Spam Risk
                  </span>
                </div>
              </div>

              {/* Warnings details accordion */}
              <div className="space-y-3.5">
                <span className="font-bold text-slate-800 text-xs block">Diagnostic Audit Findings</span>
                
                <div className="divide-y divide-slate-100 space-y-3">
                  
                  {/* Keywords matches */}
                  <div className="flex items-start gap-3 pt-3 first:pt-0">
                    {report.diagnostics.flaggedKeywordsCount > 0 ? (
                      <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-0.5">
                      <strong className="text-slate-900">Blacklisted Sales Trigger-words: {report.diagnostics.flaggedKeywordsCount} found</strong>
                      <p className="text-slate-500 leading-normal">
                        Avoid spam filter magnets like &quot;FREE&quot;, &quot;LIMITED-TIME&quot;, or &quot;JETZT&quot;. We found matches: {report.diagnostics.flaggedKeywordsCount > 0 ? "Flagged" : "None detected."}
                      </p>
                    </div>
                  </div>

                  {/* Caps punctuation matches */}
                  <div className="flex items-start gap-3 pt-3">
                    {report.diagnostics.excessiveCapitalization || report.diagnostics.excessivePunctuation ? (
                      <AlertTriangle className="w-5 h-5 text-amber-500 shrink-0 mt-0.5" />
                    ) : (
                      <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-0.5">
                      <strong className="text-slate-900">Exclamation caps formatting checks</strong>
                      <p className="text-slate-500 leading-normal">
                        Avoid shouting in emails. Multiple exclamations (!!!) or all-caps paragraphs prompt spam traps to trigger instantly.
                      </p>
                    </div>
                  </div>

                  {/* Personalization bonus */}
                  <div className="flex items-start gap-3 pt-3">
                    {report.diagnostics.hasPersonalization ? (
                      <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                    ) : (
                      <AlertCircle className="w-5 h-5 text-slate-400 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-0.5">
                      <strong className="text-slate-900">Dynamic Personalization Bonus</strong>
                      <p className="text-slate-500 leading-normal">
                        Your script {report.diagnostics.hasPersonalization ? "includes" : "does not include"} modular personalization markers (last_name). Dynamic pitches look like genuine human letters.
                      </p>
                    </div>
                  </div>

                  {/* Domain age and alignments */}
                  <div className="flex items-start gap-3 pt-3">
                    {spfActive && dkimActive && dmarcActive ? (
                      <CheckCircle className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                    ) : (
                      <AlertTriangle className="w-5 h-5 text-red-500 shrink-0 mt-0.5" />
                    )}
                    <div className="space-y-0.5">
                      <strong className="text-slate-900">SMTP Auth Alignment (SPF, DKIM, DMARC)</strong>
                      <p className="text-slate-500 leading-normal">
                        To maintain inbox delivery rates, verify DNS records are correctly aligned on your sender domains. Missing DKIM lowers placement scores.
                      </p>
                    </div>
                  </div>

                </div>
              </div>

              {/* Actionable recommendations */}
              <div className="bg-blue-50/50 rounded-xl p-4 border border-blue-100/50 space-y-2 text-blue-900">
                <span className="font-bold flex items-center gap-1.5 text-xs"><Sparkles className="w-4 h-4 text-blue-600" /> Human Deliverability Suggestions:</span>
                <ul className="list-disc pl-5 space-y-1.5 text-[11px] text-blue-800 leading-normal">
                  {report.suggestions.map((sug: string, idx: number) => (
                    <li key={idx}>{sug}</li>
                  ))}
                  <li>Ensure your connected domains warm-up slowly (limit initial sends to 15-20 per day) to build IP reputation flags.</li>
                </ul>
              </div>

            </div>
          ) : (
            <div className="bg-[#F8FAFC] border-2 border-dashed border-slate-200 rounded-xl flex flex-col items-center justify-center p-8 text-slate-400 min-h-[350px] h-full text-center">
              <Gauge className="w-12 h-12 stroke-1 mb-2 text-slate-350" />
              <strong className="text-slate-650 font-sans font-bold">Diagnostics Console Ready</strong>
              <p className="text-[11px] text-slate-400 max-w-xs mt-1">Configure your outbound content details on the left, then click analyze to audit spam score coordinates.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
