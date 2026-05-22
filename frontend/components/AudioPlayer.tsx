import React, { useRef, useState, useEffect } from 'react';
import { Play, Pause, Volume2, VolumeX, RotateCcw } from 'lucide-react';

interface AudioPlayerProps {
  audioFile: File | null;
  currentTime: number;
  duration: number;
  onTimeUpdate: (time: number) => void;
  onDurationChange: (duration: number) => void;
  playerRef: React.RefObject<HTMLAudioElement | null>;
}

export default function AudioPlayer({
  audioFile,
  currentTime,
  duration,
  onTimeUpdate,
  onDurationChange,
  playerRef,
}: AudioPlayerProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string>('');
  const [waveformBars, setWaveformBars] = useState<number[]>([]);
  const containerRef = useRef<HTMLDivElement>(null);

  // Generate random heights for the waveform once
  useEffect(() => {
    const barsCount = 60;
    const heights = Array.from({ length: barsCount }, () => 
      Math.floor(Math.random() * 32) + 8 // 8px to 40px
    );
    setWaveformBars(heights);
  }, []);

  // Create local URL for the selected file
  useEffect(() => {
    if (audioFile) {
      const url = URL.createObjectURL(audioFile);
      setAudioUrl(url);
      setIsPlaying(false);
      return () => {
        URL.revokeObjectURL(url);
      };
    }
  }, [audioFile]);

  // Handle play/pause
  const togglePlay = () => {
    if (!playerRef.current) return;
    if (isPlaying) {
      playerRef.current.pause();
    } else {
      playerRef.current.play().catch((err) => console.log('Playback error:', err));
    }
  };

  // Sync state with HTML5 audio actions
  const handlePlayState = () => setIsPlaying(true);
  const handlePauseState = () => setIsPlaying(false);

  const handleAudioTimeUpdate = () => {
    if (!playerRef.current) return;
    onTimeUpdate(playerRef.current.currentTime);
  };

  const handleAudioLoadedMetadata = () => {
    if (!playerRef.current) return;
    onDurationChange(playerRef.current.duration);
  };

  const handleAudioEnded = () => {
    setIsPlaying(false);
  };

  const toggleMute = () => {
    if (!playerRef.current) return;
    const nextMuted = !isMuted;
    playerRef.current.muted = nextMuted;
    setIsMuted(nextMuted);
  };

  // Seek handler when clicking on the waveform
  const handleWaveformSeek = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current || !playerRef.current || duration === 0) return;
    
    const rect = containerRef.current.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const percentage = Math.max(0, Math.min(1, clickX / rect.width));
    
    const targetTime = percentage * duration;
    playerRef.current.currentTime = targetTime;
    onTimeUpdate(targetTime);
  };

  // Skip backwards 10 seconds
  const resetPlayback = () => {
    if (!playerRef.current) return;
    playerRef.current.currentTime = 0;
    onTimeUpdate(0);
  };

  // Format time (e.g. 125 seconds -> 02:05)
  const formatTime = (secs: number) => {
    if (isNaN(secs)) return '00:00';
    const minutes = Math.floor(secs / 60);
    const seconds = Math.floor(secs % 60);
    const paddedMin = minutes < 10 ? `0${minutes}` : `${minutes}`;
    const paddedSec = seconds < 10 ? `0${seconds}` : `${seconds}`;
    return `${paddedMin}:${paddedSec}`;
  };

  const progressPercent = duration > 0 ? (currentTime / duration) * 100 : 0;

  return (
    <div className="glass-card rounded-2xl p-5 mb-8 flex flex-col md:flex-row items-center gap-6 shadow-xl border border-slate-800/80">
      {/* HTML5 Hidden Audio Element */}
      {audioUrl && (
        <audio
          ref={playerRef as any}
          src={audioUrl}
          onPlay={handlePlayState}
          onPause={handlePauseState}
          onTimeUpdate={handleAudioTimeUpdate}
          onLoadedMetadata={handleAudioLoadedMetadata}
          onEnded={handleAudioEnded}
        />
      )}

      {/* Playback Controls */}
      <div className="flex items-center gap-3">
        <button
          onClick={resetPlayback}
          className="h-10 w-10 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-400 hover:text-white flex items-center justify-center transition-colors border border-slate-700/30"
          title="Restart"
        >
          <RotateCcw className="h-4.5 w-4.5" />
        </button>

        <button
          onClick={togglePlay}
          className="h-14 w-14 rounded-2xl bg-indigo-500 hover:bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-500/20 hover:scale-[1.04] transition-all"
        >
          {isPlaying ? (
            <Pause className="h-6 w-6 fill-current" />
          ) : (
            <Play className="h-6 w-6 fill-current ml-1" />
          )}
        </button>

        <button
          onClick={toggleMute}
          className="h-10 w-10 rounded-xl bg-slate-800/80 hover:bg-slate-700/80 text-slate-400 hover:text-white flex items-center justify-center transition-colors border border-slate-700/30"
        >
          {isMuted ? <VolumeX className="h-4.5 w-4.5" /> : <Volume2 className="h-4.5 w-4.5" />}
        </button>
      </div>

      {/* Waveform Visualization & Time Markers */}
      <div className="flex-1 w-full flex flex-col gap-2">
        <div 
          ref={containerRef}
          onClick={handleWaveformSeek}
          className="h-12 w-full flex items-center gap-[3px] cursor-pointer group px-2 relative"
        >
          {/* Subtle seek line indicator */}
          <div 
            className="absolute top-0 bottom-0 w-0.5 bg-indigo-400 opacity-0 group-hover:opacity-40 pointer-events-none"
            style={{ left: `${progressPercent}%` }}
          />

          {waveformBars.map((height, idx) => {
            const barProgress = (idx / waveformBars.length) * 100;
            const isActive = progressPercent >= barProgress;
            
            return (
              <div
                key={idx}
                className="flex-1 rounded-full transition-colors duration-150"
                style={{
                  height: `${height}px`,
                  backgroundColor: isActive
                    ? 'rgb(99, 102, 241)'  // Indigo-500
                    : 'rgba(71, 85, 105, 0.4)', // Slate-600 with opacity
                }}
              />
            );
          })}
        </div>

        {/* Time Stamp Track */}
        <div className="flex justify-between items-center text-xs font-semibold text-slate-500 font-mono px-2">
          <span>{formatTime(currentTime)}</span>
          <span className="text-[11px] text-slate-600 font-sans tracking-wide">
            Click Waveform to Seek
          </span>
          <span>{formatTime(duration)}</span>
        </div>
      </div>
    </div>
  );
}
