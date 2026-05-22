import React, { useState, useRef } from 'react';
import { CloudUpload, FileAudio, CheckCircle2, AlertCircle, RefreshCw } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

interface UploadAreaProps {
  onUploadStart: (file: File) => void;
  isProcessing: boolean;
  uploadProgress: number;
  error: string | null;
  resetError: () => void;
}

export default function UploadArea({
  onUploadStart,
  isProcessing,
  uploadProgress,
  error,
  resetError,
}: UploadAreaProps) {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    resetError();

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
      validateAndSetFile(file);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    e.preventDefault();
    resetError();
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      validateAndSetFile(file);
    }
  };

  const validateAndSetFile = (file: File) => {
    const fileExt = file.name.substring(file.name.lastIndexOf('.')).toLowerCase();
    const allowed = ['.mp3', '.wav', '.m4a'];

    if (!allowed.includes(fileExt)) {
      setSelectedFile(null);
      alert(`Invalid format. Allowed formats: ${allowed.join(', ')}`);
      return;
    }

    // Limit to 25MB for Groq
    if (file.size > 25 * 1024 * 1024) {
      setSelectedFile(null);
      alert('File size exceeds the 25MB limit allowed by the Whisper API.');
      return;
    }

    setSelectedFile(file);
  };

  const onButtonClick = () => {
    inputRef.current?.click();
  };

  const handleAnalyze = () => {
    if (selectedFile) {
      onUploadStart(selectedFile);
    }
  };

  // Human readable file size conversion
  const formatBytes = (bytes: number, decimals = 2) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const dm = decimals < 0 ? 0 : decimals;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(dm)) + ' ' + sizes[i];
  };

  // Display status text depending on the progress value
  const getProcessingStatusText = (progress: number) => {
    if (progress < 30) {
      return 'Uploading audio to processing server...';
    } else if (progress < 65) {
      return 'Generating high-fidelity transcription with Groq Whisper-large-v3...';
    } else if (progress < 90) {
      return 'Analyzing call transcript & sentiment with Groq Llama-3...';
    } else {
      return 'Formatting dashboard metrics and insights...';
    }
  };

  return (
    <div className="max-w-4xl mx-auto py-8 px-4 md:px-8">
      {/* Introduction text */}
      <div className="text-center mb-10">
        <h2 className="text-4xl font-extrabold tracking-tight mb-3 text-white">
          Analyze Call Recordings Instantly
        </h2>
        <p className="text-lg text-slate-400 max-w-2xl mx-auto">
          Upload phone calls, meetings, or voice memos. AuraCast transcribes your recordings, extracts summaries, and delivers AI-driven sentiment logs.
        </p>
      </div>

      <div className="glass-panel rounded-3xl p-8 shadow-2xl relative overflow-hidden">
        {/* Glow decoration */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-indigo-500/10 rounded-full blur-[100px] pointer-events-none" />
        <div className="absolute -bottom-10 -left-10 w-80 h-80 bg-purple-500/5 rounded-full blur-[100px] pointer-events-none" />

        <AnimatePresence mode="wait">
          {!isProcessing ? (
            <motion.div
              key="uploader"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
            >
              {/* Drag and Drop Zone */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                onClick={onButtonClick}
                className={`border-2 border-dashed rounded-2xl p-10 text-center cursor-pointer transition-all duration-300 ${
                  dragActive
                    ? 'border-indigo-500 bg-indigo-500/10 shadow-indigo-500/5'
                    : 'border-slate-800 hover:border-slate-700 hover:bg-slate-900/20'
                }`}
              >
                <input
                  ref={inputRef}
                  type="file"
                  className="hidden file-upload-input"
                  accept=".mp3,.wav,.m4a"
                  onChange={handleFileChange}
                />

                <div className="flex flex-col items-center justify-center gap-4">
                  <div className="h-16 w-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-105 transition-transform">
                    <CloudUpload className="h-8 w-8" />
                  </div>
                  <div>
                    <p className="text-base font-semibold text-white">
                      Drag & drop your recording here, or{' '}
                      <span className="text-indigo-400 hover:text-indigo-300 underline">browse files</span>
                    </p>
                    <p className="text-xs text-slate-500 mt-2">
                      Supports MP3, WAV, and M4A formats (Max 25MB)
                    </p>
                  </div>
                </div>
              </div>

              {/* Selected File Details */}
              {selectedFile && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  className="mt-6 flex items-center gap-4 p-4 rounded-xl bg-slate-900/60 border border-slate-800"
                >
                  <div className="h-10 w-10 rounded-lg bg-indigo-500/10 flex items-center justify-center text-indigo-400">
                    <FileAudio className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-semibold text-white truncate">{selectedFile.name}</p>
                    <p className="text-xs text-slate-500">{formatBytes(selectedFile.size)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="h-5 w-5 text-emerald-500" />
                  </div>
                </motion.div>
              )}

              {/* Error Box */}
              {error && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="mt-6 flex items-start gap-3 p-4 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-300 text-sm"
                >
                  <AlertCircle className="h-5 w-5 text-rose-400 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <p className="font-semibold text-rose-200">Analysis Failed</p>
                    <p className="mt-1">{error}</p>
                  </div>
                  <button 
                    onClick={resetError}
                    className="text-xs font-semibold uppercase tracking-wider text-rose-400 hover:text-rose-300 border border-rose-500/30 hover:border-rose-500/50 px-2 py-1 rounded"
                  >
                    Dismiss
                  </button>
                </motion.div>
              )}

              {/* Submit Button */}
              <div className="mt-8 flex justify-end">
                <button
                  disabled={!selectedFile}
                  onClick={handleAnalyze}
                  className={`flex items-center gap-2 px-8 py-3.5 rounded-xl font-semibold shadow-lg shadow-indigo-600/20 transition-all duration-300 ${
                    selectedFile
                      ? 'bg-gradient-to-r from-indigo-500 to-violet-600 hover:from-indigo-600 hover:to-violet-700 text-white cursor-pointer hover:scale-[1.02]'
                      : 'bg-slate-800 text-slate-500 cursor-not-allowed border border-slate-700/50'
                  }`}
                >
                  Analyze Recording
                </button>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="loader"
              initial={{ opacity: 0, y: 15 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -15 }}
              transition={{ duration: 0.3 }}
              className="py-12 flex flex-col items-center justify-center"
            >
              {/* Spinner animation */}
              <div className="relative h-24 w-24 mb-8">
                {/* Outward glow ring */}
                <div className="absolute inset-0 rounded-full border-4 border-indigo-500/10" />
                <motion.div
                  className="absolute inset-0 rounded-full border-4 border-indigo-500 border-t-transparent"
                  animate={{ rotate: 360 }}
                  transition={{ repeat: Infinity, duration: 1, ease: 'linear' }}
                />
                <div className="absolute inset-4 rounded-full bg-slate-950 flex items-center justify-center">
                  <RefreshCw className="h-6 w-6 text-indigo-400 animate-spin" style={{ animationDuration: '3s' }} />
                </div>
              </div>

              {/* Status and Progress percentage */}
              <h3 className="text-xl font-bold text-white mb-2">Analyzing Recording</h3>
              <p className="text-sm text-slate-400 text-center max-w-md min-h-[40px] px-4">
                {getProcessingStatusText(uploadProgress)}
              </p>

              {/* Progress Bar Container */}
              <div className="w-full max-w-md mt-6">
                <div className="flex justify-between items-center text-xs font-semibold text-slate-500 mb-2">
                  <span>Progress</span>
                  <span>{uploadProgress}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-900 overflow-hidden border border-slate-800">
                  <motion.div
                    className="h-full bg-gradient-to-r from-indigo-500 to-violet-600 rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${uploadProgress}%` }}
                    transition={{ ease: 'easeOut', duration: 0.2 }}
                  />
                </div>
              </div>

              <span className="text-[11px] font-mono text-slate-600 uppercase mt-8 tracking-widest">
                Whisper + Llama3 Integration
              </span>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
