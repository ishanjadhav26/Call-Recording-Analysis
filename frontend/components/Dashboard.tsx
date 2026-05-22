import React, { useState } from 'react';
import { 
  FileText, 
  MessageSquare, 
  Lightbulb, 
  Tags, 
  Copy, 
  Download, 
  Check, 
  FileJson,
  Volume2
} from 'lucide-react';
import { AnalysisResponse, AudioSegment } from '../utils/api';
import { motion, AnimatePresence } from 'framer-motion';

interface DashboardProps {
  data: AnalysisResponse;
  currentTime: number;
  onSeek: (time: number) => void;
}

export default function Dashboard({ data, currentTime, onSeek }: DashboardProps) {
  const [activeSubTab, setActiveSubTab] = useState<'overview' | 'transcript'>('overview');
  const [copied, setCopied] = useState(false);

  // Helper to copy text to clipboard
  const copyToClipboard = () => {
    navigator.clipboard.writeText(data.transcript);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Helper to export transcript as a TXT file
  const exportAsTxt = () => {
    const element = document.createElement("a");
    const file = new Blob([
      `FILENAME: ${data.filename}\n`,
      `SENTIMENT: ${data.sentiment}\n`,
      `SUMMARY:\n${data.summary}\n\n`,
      `TRANSCRIPT:\n${data.transcript}`
    ], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${data.filename.split('.')[0]}_transcript.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Helper to export full response as a JSON file
  const exportAsJson = () => {
    const element = document.createElement("a");
    const file = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    element.href = URL.createObjectURL(file);
    element.download = `${data.filename.split('.')[0]}_analysis.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Format second markers into clean times
  const formatTimestamp = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = Math.floor(seconds % 60);
    return `${minutes.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Retrieve sentiment class based on value
  const getSentimentBadgeClass = (sentiment: string) => {
    switch (sentiment) {
      case 'Positive':
        return 'glow-badge-positive';
      case 'Negative':
        return 'glow-badge-negative';
      default:
        return 'glow-badge-neutral';
    }
  };

  return (
    <div className="max-w-6xl mx-auto py-4 px-4 md:px-8">
      {/* Header Info */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-indigo-400">Analysis Results</span>
          <h2 className="text-2xl font-bold text-white truncate max-w-lg mt-0.5">{data.filename}</h2>
        </div>
        
        {/* Sentiment Display Badge */}
        <div className="flex items-center gap-2">
          <span className="text-xs font-semibold text-slate-500">Overall Sentiment:</span>
          <span className={`px-3 py-1 rounded-full text-xs font-bold tracking-wide uppercase ${getSentimentBadgeClass(data.sentiment)}`}>
            {data.sentiment}
          </span>
        </div>
      </div>

      {/* Tab Switcher */}
      <div className="flex border-b border-slate-800/80 mb-6 gap-2">
        <button
          onClick={() => setActiveSubTab('overview')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-medium text-sm transition-colors ${
            activeSubTab === 'overview'
              ? 'border-indigo-500 text-indigo-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <MessageSquare className="h-4.5 w-4.5" />
          Overview & Insights
        </button>
        <button
          onClick={() => setActiveSubTab('transcript')}
          className={`flex items-center gap-2 px-5 py-3 border-b-2 font-medium text-sm transition-colors ${
            activeSubTab === 'transcript'
              ? 'border-indigo-500 text-indigo-400 font-semibold'
              : 'border-transparent text-slate-400 hover:text-slate-200'
          }`}
        >
          <FileText className="h-4.5 w-4.5" />
          Synchronized Transcript
        </button>
      </div>

      {/* Dashboard Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Main Panel Area (2 columns wide) */}
        <div className="lg:col-span-2 space-y-6">
          <AnimatePresence mode="wait">
            {activeSubTab === 'overview' ? (
              <motion.div
                key="overview-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="space-y-6"
              >
                {/* Summary Card */}
                <div className="glass-card rounded-2xl p-6 relative overflow-hidden">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-9 w-9 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                      <FileText className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold text-white">Executive Summary</h3>
                  </div>
                  <p className="text-sm text-slate-300 leading-relaxed font-normal">
                    {data.summary}
                  </p>
                </div>

                {/* Key Insights Card */}
                <div className="glass-card rounded-2xl p-6">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="h-9 w-9 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                      <Lightbulb className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold text-white">Actionable Insights</h3>
                  </div>
                  <ul className="space-y-3.5">
                    {data.insights.map((insight, idx) => (
                      <li key={idx} className="flex gap-3 text-sm text-slate-300">
                        <span className="flex-shrink-0 h-5 w-5 rounded-full bg-slate-900 border border-slate-800 flex items-center justify-center text-xs font-bold text-indigo-400 mt-0.5">
                          {idx + 1}
                        </span>
                        <span className="leading-relaxed font-normal">{insight}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            ) : (
              <motion.div
                key="transcript-tab"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="glass-card rounded-2xl p-6"
              >
                <div className="flex items-center justify-between gap-4 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="h-9 w-9 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                      <FileText className="h-5 w-5" />
                    </div>
                    <h3 className="text-base font-bold text-white">Transcript Segments</h3>
                  </div>
                  <span className="text-[10px] text-indigo-400 font-semibold bg-indigo-500/10 border border-indigo-500/20 px-2 py-0.5 rounded">
                    Interactive
                  </span>
                </div>

                {/* List of Transcript segments with click to seek */}
                <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
                  {data.segments && data.segments.length > 0 ? (
                    data.segments.map((seg, idx) => {
                      const isActive = currentTime >= seg.start && currentTime <= seg.end;
                      
                      return (
                        <div
                          key={idx}
                          onClick={() => onSeek(seg.start)}
                          className={`flex items-start gap-4 p-3 rounded-xl cursor-pointer transition-all border ${
                            isActive
                              ? 'bg-indigo-500/10 border-indigo-500/30'
                              : 'border-transparent hover:bg-slate-800/40 hover:border-slate-800'
                          }`}
                        >
                          {/* Segment speaker stamp placeholder or timestamp */}
                          <div className={`text-[11px] font-semibold font-mono tracking-wide select-none px-2 py-1 rounded shrink-0 border mt-0.5 ${
                            isActive 
                              ? 'bg-indigo-500/20 border-indigo-400/30 text-indigo-300 shadow-sm shadow-indigo-500/5' 
                              : 'bg-slate-900 border-slate-800 text-slate-500'
                          }`}>
                            {formatTimestamp(seg.start)}
                          </div>
                          
                          <div className="flex-1">
                            <p className={`text-sm leading-relaxed ${
                              isActive ? 'text-white font-medium' : 'text-slate-300'
                            }`}>
                              {seg.text}
                            </p>
                          </div>
                          
                          {isActive && (
                            <Volume2 className="h-4.5 w-4.5 text-indigo-400 animate-pulse shrink-0 self-center" />
                          )}
                        </div>
                      );
                    })
                  ) : (
                    <div className="text-sm text-slate-400 text-center py-6">
                      No transcript segment timestamps available.
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Sidebar Panel Widgets */}
        <div className="space-y-6">
          
          {/* Keywords Card */}
          <div className="glass-card rounded-2xl p-6">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-9 w-9 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                <Tags className="h-5 w-5" />
              </div>
              <h3 className="text-base font-bold text-white">Extracted Keywords</h3>
            </div>
            
            <div className="flex flex-wrap gap-2.5">
              {data.keywords.length > 0 ? (
                data.keywords.map((word, idx) => (
                  <span
                    key={idx}
                    className="px-3 py-1.5 rounded-xl text-xs font-semibold bg-slate-900 border border-slate-800 hover:border-indigo-500/40 text-slate-300 hover:text-indigo-300 cursor-default transition-colors"
                  >
                    #{word}
                  </span>
                ))
              ) : (
                <span className="text-xs text-slate-500">No keywords identified.</span>
              )}
            </div>
          </div>

          {/* Quick Actions Panel */}
          <div className="glass-card rounded-2xl p-6">
            <h3 className="text-sm font-bold text-slate-400 mb-4 uppercase tracking-wider">Export & Share</h3>
            <div className="space-y-3">
              {/* Copy Transcript */}
              <button
                onClick={copyToClipboard}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 text-sm font-medium text-slate-300 hover:text-white transition-all"
              >
                {copied ? (
                  <>
                    <Check className="h-4.5 w-4.5 text-emerald-400" />
                    <span className="text-emerald-400 font-semibold">Copied!</span>
                  </>
                ) : (
                  <>
                    <Copy className="h-4.5 w-4.5 text-slate-400" />
                    <span>Copy Transcript</span>
                  </>
                )}
              </button>

              {/* Download TXT */}
              <button
                onClick={exportAsTxt}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 text-sm font-medium text-slate-300 hover:text-white transition-all"
              >
                <Download className="h-4.5 w-4.5 text-slate-400" />
                <span>Export as Plain Text (.TXT)</span>
              </button>

              {/* Download JSON */}
              <button
                onClick={exportAsJson}
                className="w-full flex items-center gap-3 px-4 py-3 rounded-xl bg-slate-900 hover:bg-slate-800/80 border border-slate-800 text-sm font-medium text-slate-300 hover:text-white transition-all"
              >
                <FileJson className="h-4.5 w-4.5 text-slate-400" />
                <span>Export Metadata (.JSON)</span>
              </button>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
