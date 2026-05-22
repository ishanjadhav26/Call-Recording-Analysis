'use client';

import React, { useState, useRef } from 'react';
import Sidebar from '../components/Sidebar';
import UploadArea from '../components/UploadArea';
import AudioPlayer from '../components/AudioPlayer';
import Dashboard from '../components/Dashboard';
import { uploadAudioFile, AnalysisResponse } from '../utils/api';
import { 
  Menu, 
  X, 
  FileAudio, 
  BarChart3, 
  Clock, 
  TrendingUp, 
  Shield, 
  Cpu, 
  CheckCircle2, 
  FileText 
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Home() {
  const [activeTab, setActiveTab] = useState<string>('upload');
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState<string | null>(null);
  
  // Shared audio state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [analysisData, setAnalysisData] = useState<AnalysisResponse | null>(null);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  
  // Mobile Nav Drawer Toggle
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Audio Player Ref
  const playerRef = useRef<HTMLAudioElement>(null);

  // API Call handler
  const handleUploadStart = async (file: File) => {
    setIsProcessing(true);
    setUploadProgress(0);
    setError(null);
    setSelectedFile(file);

    try {
      const response = await uploadAudioFile(file, (progress) => {
        setUploadProgress(progress);
      });
      
      setAnalysisData(response);
      setActiveTab('dashboard');
    } catch (err: any) {
      console.error(err);
      setError(err.message || 'An unexpected error occurred during transcription.');
      setIsProcessing(false);
      setSelectedFile(null);
    } finally {
      setIsProcessing(false);
    }
  };

  // Jump to specific time inside the audio element
  const handleSeek = (time: number) => {
    if (playerRef.current) {
      playerRef.current.currentTime = time;
      setCurrentTime(time);
      playerRef.current.play().catch((err) => console.log('Playback error:', err));
    }
  };

  const handleMobileNavClick = (tabId: string) => {
    setActiveTab(tabId);
    setMobileMenuOpen(false);
  };

  return (
    <div className="min-h-screen bg-mesh text-slate-100 flex flex-col md:flex-row">
      
      {/* 1. Desktop Sidebar */}
      <Sidebar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        hasData={!!analysisData} 
      />

      {/* 2. Mobile Navigation Header */}
      <header className="md:hidden glass-panel border-b border-slate-800 flex justify-between items-center px-6 py-4 z-30 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="h-8 w-8 rounded-lg bg-indigo-600 flex items-center justify-center">
            <FileAudio className="h-4 w-4 text-white" />
          </div>
          <span className="font-bold text-lg text-white tracking-wide">AuraCast</span>
        </div>
        
        <button 
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="p-1 text-slate-400 hover:text-white"
        >
          {mobileMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
        </button>
      </header>

      {/* 3. Mobile Navigation Menu Drawer */}
      <AnimatePresence>
        {mobileMenuOpen && (
          <motion.div 
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="md:hidden glass-panel border-b border-slate-800 text-slate-300 w-full z-20 absolute top-[60px] left-0 overflow-hidden"
          >
            <nav className="flex flex-col p-4 space-y-1">
              <button 
                onClick={() => handleMobileNavClick('upload')}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm ${activeTab === 'upload' ? 'bg-indigo-600/10 text-white' : 'text-slate-400'}`}
              >
                Upload Recording
              </button>
              <button 
                disabled={!analysisData}
                onClick={() => handleMobileNavClick('dashboard')}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm ${
                  !analysisData ? 'opacity-40 cursor-not-allowed' : activeTab === 'dashboard' ? 'bg-indigo-600/10 text-white' : 'text-slate-400'
                }`}
              >
                Analysis Dashboard
              </button>
              <button 
                onClick={() => handleMobileNavClick('analytics')}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm ${activeTab === 'analytics' ? 'bg-indigo-600/10 text-white' : 'text-slate-400'}`}
              >
                Analytics Summary
              </button>
              <button 
                onClick={() => handleMobileNavClick('settings')}
                className={`w-full text-left px-4 py-3 rounded-xl text-sm ${activeTab === 'settings' ? 'bg-indigo-600/10 text-white' : 'text-slate-400'}`}
              >
                Settings
              </button>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 4. Main Body Container */}
      <main className="flex-1 md:ml-64 p-6 md:p-10 min-h-[calc(100vh-60px)] md:min-h-screen flex flex-col justify-start">
        
        {/* Render content depending on selected tab */}
        <AnimatePresence mode="wait">
          {activeTab === 'upload' && (
            <motion.div
              key="upload-section"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              <UploadArea
                onUploadStart={handleUploadStart}
                isProcessing={isProcessing}
                uploadProgress={uploadProgress}
                error={error}
                resetError={() => setError(null)}
              />
            </motion.div>
          )}

          {activeTab === 'dashboard' && analysisData && (
            <motion.div
              key="dashboard-section"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
            >
              {/* Display Integrated Media Player */}
              <div className="max-w-6xl mx-auto px-4 md:px-8">
                <AudioPlayer
                  audioFile={selectedFile}
                  currentTime={currentTime}
                  duration={duration}
                  onTimeUpdate={setCurrentTime}
                  onDurationChange={setDuration}
                  playerRef={playerRef}
                />
              </div>

              {/* Display Dashboard Cards */}
              <Dashboard 
                data={analysisData}
                currentTime={currentTime}
                onSeek={handleSeek}
              />
            </motion.div>
          )}

          {activeTab === 'analytics' && (
            <motion.div
              key="analytics-section"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="max-w-4xl mx-auto w-full py-8 px-4 md:px-8"
            >
              <h2 className="text-3xl font-extrabold text-white mb-2">Analytics Summary</h2>
              <p className="text-slate-400 mb-8 text-sm md:text-base">
                Cross-call analytics aggregating all call details, sentiments, and business outcomes.
              </p>

              {/* Dashboard Grid metrics */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
                <div className="glass-card rounded-2xl p-5 border border-slate-800/80">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Total Calls Analyzed</p>
                      <h3 className="text-3xl font-extrabold text-white mt-2">128</h3>
                    </div>
                    <div className="h-10 w-10 rounded-xl bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                      <FileText className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium mt-4">
                    <TrendingUp className="h-3.5 w-3.5" />
                    <span>+12.4% this week</span>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5 border border-slate-800/80">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Average Duration</p>
                      <h3 className="text-3xl font-extrabold text-white mt-2">08:32</h3>
                    </div>
                    <div className="h-10 w-10 rounded-xl bg-violet-500/10 flex items-center justify-center text-violet-400">
                      <Clock className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-slate-400 mt-4">
                    <span>Average call resolution</span>
                  </div>
                </div>

                <div className="glass-card rounded-2xl p-5 border border-slate-800/80">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider">Positive Sentiment Ratio</p>
                      <h3 className="text-3xl font-extrabold text-white mt-2">84.2%</h3>
                    </div>
                    <div className="h-10 w-10 rounded-xl bg-emerald-500/10 flex items-center justify-center text-emerald-400">
                      <TrendingUp className="h-5 w-5" />
                    </div>
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-emerald-400 font-medium mt-4">
                    <TrendingUp className="h-3.5 w-3.5" />
                    <span>+4.2% since yesterday</span>
                  </div>
                </div>
              </div>

              {/* Large graphic visualization mockup */}
              <div className="glass-card rounded-2xl p-6 border border-slate-800/80 mb-8">
                <div className="flex justify-between items-center mb-6">
                  <h4 className="text-sm font-bold text-white uppercase tracking-wider">Sentiment Trend Chart</h4>
                  <span className="text-[10px] text-slate-400 bg-slate-900 border border-slate-800 px-2 py-0.5 rounded">
                    Last 7 days
                  </span>
                </div>
                
                {/* SVG Graph representation */}
                <div className="h-48 w-full flex items-end justify-between gap-2.5 pt-4">
                  {[45, 60, 52, 75, 82, 79, 90].map((val, idx) => (
                    <div key={idx} className="flex-1 flex flex-col items-center gap-3">
                      <div className="w-full bg-slate-850 rounded-lg relative overflow-hidden h-36">
                        <motion.div
                          className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-indigo-600 to-indigo-400 rounded-lg"
                          initial={{ height: 0 }}
                          animate={{ height: `${val}%` }}
                          transition={{ delay: idx * 0.1, duration: 0.5 }}
                        />
                      </div>
                      <span className="text-[10px] font-mono text-slate-500 uppercase font-semibold">
                        {['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'][idx]}
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'settings' && (
            <motion.div
              key="settings-section"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.25 }}
              className="max-w-3xl mx-auto w-full py-8 px-4 md:px-8"
            >
              <h2 className="text-3xl font-extrabold text-white mb-2">Application Settings</h2>
              <p className="text-slate-400 mb-8 text-sm md:text-base">
                Configure your API settings, model endpoints, and display preferences.
              </p>

              <div className="space-y-6">
                {/* Groq configurations */}
                <div className="glass-card rounded-2xl p-6 border border-slate-800/80">
                  <div className="flex items-center gap-3 mb-5">
                    <Cpu className="h-5 w-5 text-indigo-400" />
                    <h3 className="text-base font-bold text-white">AI Model Endpoints</h3>
                  </div>

                  <div className="space-y-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Speech-to-Text Model</label>
                      <select className="w-full glass-input rounded-xl px-4 py-3 text-sm text-slate-200 border border-slate-800">
                        <option>whisper-large-v3 (Default - High accuracy)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Analysis LLM Model</label>
                      <select className="w-full glass-input rounded-xl px-4 py-3 text-sm text-slate-200 border border-slate-800">
                        <option>llama3-8b-8192 (Fast & structured JSON support)</option>
                        <option>mixtral-8x7b-32768 (Alternative)</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* API Authorization configurations */}
                <div className="glass-card rounded-2xl p-6 border border-slate-800/80">
                  <div className="flex items-center gap-3 mb-5">
                    <Shield className="h-5 w-5 text-indigo-400" />
                    <h3 className="text-base font-bold text-white">Security & API Keys</h3>
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-400 mb-1.5 uppercase">Groq API Key</label>
                    <input
                      type="password"
                      value="************************************************"
                      disabled
                      className="w-full glass-input rounded-xl px-4 py-3 text-sm text-slate-450 border border-slate-800 font-mono"
                    />
                    <p className="text-[10px] text-slate-500 mt-2 flex items-center gap-1.5">
                      <CheckCircle2 className="h-3.5 w-3.5 text-indigo-400" />
                      <span>Loaded from backend environment variable (.env)</span>
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
