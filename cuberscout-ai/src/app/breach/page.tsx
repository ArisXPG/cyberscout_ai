'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function BreachAssistant() {
  const [targetInput, setTargetInput] = useState('');
  const [analysisResult, setAnalysisResult] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleBreachCheck = async (e: React.FormEvent, presetTarget?: string) => {
    if (e) e.preventDefault();
    
    const target = presetTarget || targetInput;
    if (!target.trim() || isAnalyzing) return;

    if (presetTarget) setTargetInput(presetTarget);

    setIsAnalyzing(true);
    setAnalysisResult('');
    setErrorMsg('');

    try {
      const response = await fetch('/api/breach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ target }),
      });

      if (!response.ok) throw new Error(`Terminal responded with status ${response.status}`);
      if (!response.body) throw new Error('Data stream unreadable.');

      const reader = response.body.getReader();
      const decoder = new TextDecoder();

      while (true) {
        const { value, done } = await reader.read();
        if (done) break;

        const rawChunk = decoder.decode(value, { stream: true });
        const cleanedChunk = rawChunk.replace(/^\d+:"|"\n?/g, '').replace(/\\n/g, '\n');
        
        setAnalysisResult((prev) => prev + cleanedChunk);
      }
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'OSINT uplink failed.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  return (
    <main className="min-h-screen p-4 md:p-12 flex flex-col items-center justify-center bg-black font-mono selection:bg-cyber-green selection:text-black">
      
      {/* Navigation Header */}
      <div className="w-full max-w-2xl flex justify-between items-center mb-8 border-b border-cyber-green/20 pb-4">
        <Link href="/" className="text-xs text-cyber-green/60 hover:text-cyber-green transition-all">
          &lt;&lt; [Return_To_Main_Scanner]
        </Link>
        <h1 className="text-xl font-extrabold tracking-wider text-cyber-green uppercase">
          OSINT_BREACH_INTEL
        </h1>
      </div>

      <div className="w-full max-w-2xl p-6 bg-black border border-cyber-green/30 rounded-md shadow-[0_0_20px_rgba(0,255,65,0.15)]">
        
        {/* Terminal Screen */}
        <div className="h-80 overflow-y-auto mb-6 border border-cyber-green/20 p-4 bg-zinc-950 text-sm leading-relaxed rounded whitespace-pre-wrap text-cyber-green/90">
          {(!analysisResult && !isAnalyzing) && '>> Awaiting OSINT Target Vector... Input an email, domain, or corporation to audit exposure.'}
          {analysisResult}

          {isAnalyzing && (
            <div className="text-cyber-green animate-pulse mt-2">
              Querying dark web data lakes... Compiling known historical breaches... Mapping exploit maps...
            </div>
          )}
          
          {errorMsg && (
            <div className="text-red-500 border border-red-500/30 p-2 bg-red-950/20 mt-2">
              CRITICAL UNLINK ERROR: {errorMsg}
            </div>
          )}
        </div>

        {/* Target Input Form */}
        <form onSubmit={(e) => handleBreachCheck(e)} className="space-y-4">
          <div className="flex gap-2">
            <input
              type="text"
              value={targetInput}
              onChange={(e) => setTargetInput(e.target.value)}
              placeholder="e.g., target-user@email.com or CorporateName"
              className="flex-1 bg-zinc-900 border border-cyber-green/30 text-cyber-green p-3 rounded focus:outline-none focus:border-cyber-green text-sm placeholder:text-cyber-green/40"
            />
            <button
              type="submit"
              disabled={isAnalyzing}
              className="bg-cyber-green/20 border border-cyber-green text-cyber-green hover:bg-cyber-green hover:text-black px-6 rounded uppercase text-xs tracking-wider font-bold transition-all disabled:opacity-50"
            >
              Audit_Target
            </button>
          </div>
        </form>

        {/* Quick Presets for Demo */}
        <div className="mt-4 pt-4 border-t border-cyber-green/10">
          <span className="text-xs text-cyber-green/40 block mb-2">Simulate Corporate Vector Audits:</span>
          <div className="flex flex-wrap gap-2">
            {['Ticketmaster Breach', 'AT&T Leak', 'T-Mobile OSINT'].map((preset) => (
              <button
                key={preset}
                type="button"
                onClick={(e) => handleBreachCheck(e, preset)}
                className="text-xs border border-cyber-green/20 text-cyber-green/70 hover:border-cyber-green hover:text-cyber-green px-2 py-1 rounded bg-zinc-950 transition-all"
              >
                [{preset}]
              </button>
            ))}
          </div>
        </div>

      </div>
    </main>
  );
}