'use client';

import { useState, useCallback, useEffect } from 'react';
import PhysicsScene from '@/components/PhysicsScene';
import { useAudio } from '@/hooks/use-audio';
import { useCountdown } from '@/hooks/use-countdown';
import { motion, AnimatePresence } from 'motion/react';
import { Play, RotateCcw, Share2, Volume2, VolumeX, Download } from 'lucide-react';

// Frozen demo moment: always ~3 days, 7 hours, 42 minutes from now
// so the physics sandbox has interesting characters to drop.
const DEMO_OFFSET_MS = (3 * 24 + 7) * 60 * 60 * 1000 + 42 * 60 * 1000;
const GOOGLE_IO_DATE = new Date(Date.now() + DEMO_OFFSET_MS);

export default function Page() {
  const [isStarted, setIsStarted] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const { initAudio, playCharSound, isReady } = useAudio();
  const timeLeft = useCountdown(GOOGLE_IO_DATE);
  
  // Format the message for the physics engine
  const countdownMessage = `Google I/O is in ${timeLeft.days}d ${timeLeft.hours}h ${timeLeft.minutes}m`;

  const [isRecording, setIsRecording] = useState(false);
  const [recordedGif, setRecordedGif] = useState<string | null>(null);

  const handleStart = async () => {
    await initAudio();
    setIsStarted(true);
  };

  const handleShare = () => {
    if (isRecording) return;
    
    setIsRecording(true);
    const canvas = document.querySelector('canvas');
    if (!canvas) return;

    const frames: string[] = [];
    const captureInterval = setInterval(() => {
      frames.push(canvas.toDataURL('image/png'));
      if (frames.length >= 30) {
        clearInterval(captureInterval);

        import('gifshot').then((gifshotModule) => {
          const gifshot = gifshotModule.default || gifshotModule;
          gifshot.createGIF({
            images: frames,
            interval: 0.1,
            numFrames: 30,
            gifWidth: canvas.width / 2,
            gifHeight: canvas.height / 2,
          }, (obj: any) => {
            if (!obj.error) {
              setRecordedGif(obj.image);
            }
            setIsRecording(false);
          });
        });
      }
    }, 100);
  };

  const handleCollision = useCallback((char: string) => {
    if (!isMuted) {
      playCharSound(char);
    }
  }, [isMuted, playCharSound]);

  return (
    <div className="min-h-screen bg-gray-50 text-gray-900 font-sans selection:bg-blue-500/30 overflow-x-hidden">
      {/* Navigation / Toolbar */}
      <nav className="h-16 px-8 flex items-center justify-between bg-white border-b border-gray-200 sticky top-0 z-50 shadow-sm">
        <div className="flex items-center gap-4">
          <div className="flex gap-1">
            <div className="w-3 h-3 rounded-full bg-blue-500"></div>
            <div className="w-3 h-3 rounded-full bg-red-500"></div>
            <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
            <div className="w-3 h-3 rounded-full bg-green-500"></div>
          </div>
          <span className="text-xl font-bold text-gray-800">Google I/O <span className="font-normal text-gray-500">2026</span></span>
        </div>
        
        <div className="flex items-center gap-3">
          <button 
            onClick={handleShare}
            disabled={!isStarted || isRecording}
            className={`flex items-center gap-2 px-4 py-2 rounded-full border-2 border-red-500 text-red-600 font-bold transition-all ${
              isRecording ? 'opacity-50' : 'hover:bg-red-50 active:scale-95'
            } disabled:hidden`}
          >
            <div className={`w-3 h-3 bg-red-500 rounded-full ${isRecording ? 'animate-pulse' : ''}`}></div>
            {isRecording ? 'RECORDING' : 'RECORD'}
          </button>
          {recordedGif && (
            <a 
              href={recordedGif} 
              download="countdown.gif"
              className="px-6 py-2 bg-blue-600 text-white font-bold rounded-full shadow-lg shadow-blue-200 hover:bg-blue-700 transition-all flex items-center gap-2"
            >
              <Download size={18} />
              <span>Share GIF</span>
            </a>
          )}
        </div>
      </nav>

      <main className="max-w-6xl mx-auto px-6 py-8 flex flex-col gap-8">
        {!isStarted ? (
          <motion.section 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex-1 min-h-[60vh] flex flex-col items-center justify-center text-center p-12 bg-white rounded-3xl border border-gray-100 shadow-xl"
          >
            <div className="mb-8 p-6 bg-blue-50 rounded-full">
              <Play size={48} className="text-blue-600 ml-1" fill="currentColor" />
            </div>
            <h2 className="text-4xl font-black text-gray-900 mb-4 tracking-tight">The countdown is falling into place</h2>
            <p className="text-lg text-gray-500 mb-8 max-w-lg mx-auto leading-relaxed">
              Experience the laws of physics and the melody of time as we approach Google I/O 2026.
            </p>
            <button 
              onClick={handleStart}
              className="px-10 py-4 bg-blue-600 text-white text-lg font-black rounded-full shadow-2xl shadow-blue-200 hover:scale-105 active:scale-95 transition-all"
            >
              Initialize Physics Engine
            </button>
          </motion.section>
        ) : (
          <>
            <section className="relative group p-4 bg-white rounded-3xl border border-gray-100 shadow-2xl overflow-hidden min-h-[60vh]">
              {/* Decorative objects backgrounds controlled by theme */}
              <div className="absolute top-20 left-1/4 w-32 h-2 bg-blue-400 rounded-full rotate-12 opacity-10 pointer-events-none"></div>
              <div className="absolute top-40 right-1/4 w-40 h-2 bg-red-400 rounded-full -rotate-6 opacity-10 pointer-events-none"></div>
              
              <PhysicsScene message={countdownMessage} onCollision={handleCollision} />
              
              {/* Live Overlay */}
              <div className="absolute bottom-6 right-8 pointer-events-none">
                <div className="flex items-center gap-2 px-3 py-1 bg-red-500 text-white rounded-full text-[10px] font-black tracking-widest shadow-lg">
                  <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                  LIVE_FEED
                </div>
              </div>
            </section>

            {/* Timer Cards Display */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex flex-col items-center group">
                <div className="w-full h-32 bg-white rounded-2xl shadow-xl flex items-center justify-center border-b-8 border-blue-500 transform group-hover:-translate-y-1 transition-transform">
                  <span className="text-6xl font-black text-blue-600 tabular-nums">{timeLeft.days}</span>
                </div>
                <span className="mt-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Days Left</span>
              </div>

              <div className="flex flex-col items-center group">
                <div className="w-full h-32 bg-white rounded-2xl shadow-xl flex items-center justify-center border-b-8 border-red-500 transform group-hover:-translate-y-1 transition-transform">
                  <span className="text-6xl font-black text-red-600 tabular-nums">{timeLeft.hours}</span>
                </div>
                <span className="mt-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Hours</span>
              </div>

              <div className="flex flex-col items-center group">
                <div className="w-full h-32 bg-white rounded-2xl shadow-xl flex items-center justify-center border-b-8 border-yellow-500 transform group-hover:-translate-y-1 transition-transform">
                  <span className="text-6xl font-black text-yellow-600 tabular-nums">{timeLeft.minutes}</span>
                </div>
                <span className="mt-4 text-xs font-bold text-gray-500 uppercase tracking-widest">Minutes</span>
              </div>
            </div>

            {/* Enhanced GIF Preview */}
            <AnimatePresence>
              {recordedGif && (
                <motion.div 
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.9 }}
                  className="p-6 bg-white rounded-3xl border-2 border-dashed border-blue-200 relative overflow-hidden"
                >
                  <div className="flex justify-between items-center mb-4">
                    <h3 className="text-sm font-black text-blue-600 uppercase tracking-widest">Generated Sequence Preview</h3>
                    <button onClick={() => setRecordedGif(null)} className="text-xs font-bold text-gray-400 hover:text-gray-600 px-3 py-1 rounded-full hover:bg-gray-100 transition-colors">Discard</button>
                  </div>
                  <img src={recordedGif} alt="Countdown GIF" className="w-full rounded-2xl border border-gray-100 shadow-inner" />
                  <div className="absolute top-0 right-0 w-24 h-24 bg-blue-50 -translate-y-12 translate-x-12 rounded-full -z-10 opacity-50"></div>
                </motion.div>
              )}
            </AnimatePresence>
          </>
        )}
      </main>

      {/* Persistent Footer Controls */}
      <footer className="mt-auto h-24 bg-white border-t border-gray-100 px-8 flex items-center justify-center gap-8 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)] sticky bottom-0 z-50">
        <div className="flex items-center gap-4">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Audio Profile</span>
          <div className="flex gap-2">
            <button 
              onClick={() => setIsMuted(false)} 
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${!isMuted ? 'bg-blue-100 text-blue-700 shadow-sm' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
            >
              Xylophone
            </button>
            <button 
              onClick={() => setIsMuted(true)}
              className={`px-4 py-1.5 rounded-full text-xs font-bold transition-all ${isMuted ? 'bg-red-100 text-red-700 shadow-sm' : 'bg-gray-50 text-gray-500 hover:bg-gray-100'}`}
            >
              Muted
            </button>
          </div>
        </div>

        <div className="h-8 w-px bg-gray-200 hidden sm:block"></div>

        <div className="flex items-center gap-4 hidden md:flex">
          <span className="text-xs font-bold text-gray-400 uppercase tracking-wider">Physics</span>
          <button 
            onClick={() => window.location.reload()}
            className="flex items-center gap-2 px-4 py-1.5 rounded-full bg-gray-50 text-gray-700 text-xs font-bold hover:bg-gray-100 hover:text-blue-600 transition-all border border-transparent hover:border-blue-100"
          >
            <RotateCcw size={14} />
            Reset Simulation
          </button>
        </div>

        <div className="h-8 w-px bg-gray-200"></div>

        <div className="flex items-center gap-2">
          <div className="w-2 h-2 rounded-full bg-green-500"></div>
          <span className="text-[10px] font-mono font-bold text-gray-400">SERVER_SYNC_ACTIVE</span>
        </div>
      </footer>
    </div>
  );
}
