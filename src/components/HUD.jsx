import React, { useState, useEffect } from 'react';
import { useStation } from '../store/useStation';

const BUILD_ID = Date.now();

// Lazy-loaded AudioContext for synthesizing mechanical typewriter ticks
let sfxCtx = null;

function playTickSound() {
  console.log("[SFX] Type Tick Fired");
  try {
    if (!sfxCtx) {
      const AudioContextClass = window.AudioContext || window.webkitAudioContext;
      sfxCtx = new AudioContextClass();
    }
    
    if (sfxCtx.state === 'suspended') {
      sfxCtx.resume();
    }
    
    const ctx = sfxCtx;
    const now = ctx.currentTime;
    
    // Very quiet, lower-pitched sine thump/tick (muted mechanical feel)
    const osc = ctx.createOscillator();
    const oscGain = ctx.createGain();
    
    osc.type = 'sine';
    osc.frequency.setValueAtTime(150 + Math.random() * 25, now);
    osc.frequency.exponentialRampToValueAtTime(45, now + 0.05);
    
    oscGain.gain.setValueAtTime(0.0035, now); // extremely quiet (subtle background tick)
    oscGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.05);
    
    osc.connect(oscGain);
    oscGain.connect(ctx.destination);
    
    osc.start();
    osc.stop(now + 0.06);

    // Muted low-frequency friction tap (very soft noise burst)
    const bufferSize = ctx.sampleRate * 0.012; 
    const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    
    const noiseNode = ctx.createBufferSource();
    noiseNode.buffer = buffer;
    
    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.setValueAtTime(1300, now); // lower bandpass frequency
    filter.Q.setValueAtTime(2.0, now);
    
    const noiseGain = ctx.createGain();
    noiseGain.gain.setValueAtTime(0.0015, now); // barely audible high tap
    noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);
    
    noiseNode.connect(filter);
    filter.connect(noiseGain);
    noiseGain.connect(ctx.destination);
    
    noiseNode.start();
    noiseNode.stop(now + 0.015);
  } catch (e) {
    // ignore
  }
}

export function HUD() {
  const scrollProgress = useStation((state) => state.scrollProgress);
  const currentSceneLabel = useStation((state) => state.currentSceneLabel);
  const activatedTerminals = useStation((state) => state.activatedTerminals);
  const cameraPosition = useStation((state) => state.cameraPosition) || [0, 0, 0];
  const lookAtPoint = useStation((state) => state.lookAtPoint) || [0, 0, 0];
  
  // Diagnostic Readout State
  const audioState = useStation((state) => state.audioState);
  const audioGains = useStation((state) => state.audioGains) || { hum: 0, groan: 0, pad: 0 };
  const flickerIntensity = useStation((state) => state.flickerIntensity) || 0;
  const interactionFired = useStation((state) => state.interactionFired);
  const setIntroCompleted = useStation((state) => state.setIntroCompleted);

  // Typewriter effect states
  const [line1, setLine1] = useState('');
  const [line2, setLine2] = useState('');
  const [line3, setLine3] = useState('');
  const [activeLine, setActiveLine] = useState(1);
  const [showTitleCard, setShowTitleCard] = useState(true);
  const [showPrompt, setShowPrompt] = useState(false);

  // Typewriter animation sequence
  useEffect(() => {
    const text1 = "SIGNAL DETECTED";
    const text2 = "TRACING ORIGIN... KAIROS-9";
    const text3 = "LAST CONTACT: 6 YEARS, 4 MONTHS AGO";
    
    let charIdx1 = 0;
    let charIdx2 = 0;
    let charIdx3 = 0;
    let timeoutId = null;

    const typeLine1 = () => {
      setActiveLine(1);
      if (charIdx1 < text1.length) {
        setLine1(text1.substring(0, charIdx1 + 1));
        playTickSound();
        charIdx1++;
        timeoutId = setTimeout(typeLine1, 65); // ~1s typing
      } else {
        timeoutId = setTimeout(typeLine2, 1500); // 1.5s hold
      }
    };

    const typeLine2 = () => {
      setActiveLine(2);
      if (charIdx2 < text2.length) {
        setLine2(text2.substring(0, charIdx2 + 1));
        playTickSound();
        charIdx2++;
        timeoutId = setTimeout(typeLine2, 58); // ~1.5s typing
      } else {
        timeoutId = setTimeout(typeLine3, 1500); // 1.5s hold
      }
    };

    const typeLine3 = () => {
      setActiveLine(3);
      if (charIdx3 < text3.length) {
        setLine3(text3.substring(0, charIdx3 + 1));
        playTickSound();
        charIdx3++;
        timeoutId = setTimeout(typeLine3, 43); // ~1.5s typing
      } else {
        setActiveLine(0);
        // Completed: wait 1.0s, then enable scroll and display prompt
        timeoutId = setTimeout(() => {
          setShowPrompt(true);
          setIntroCompleted(true);
        }, 1000);
      }
    };

    // 0.5s initial startup pause
    timeoutId = setTimeout(typeLine1, 500);

    return () => {
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  // Automatically fade out the title card once the user starts scrolling
  useEffect(() => {
    if (scrollProgress > 0.01) {
      setShowTitleCard(false);
    }
  }, [scrollProgress]);

  return (
    <div className="absolute inset-0 pointer-events-none z-10 font-sans text-xs flex flex-col justify-between p-6 crt-overlay">
      {/* Cinematic Title Card Overlay (Scene 0 Center-Left Transmission) */}
      {showTitleCard && (
        <div 
          className="absolute inset-0 flex items-center justify-center transition-opacity duration-1000 pointer-events-none select-none bg-[radial-gradient(circle_at_center,rgba(8,8,12,0.92)_0%,rgba(8,8,12,0.65)_35%,transparent_75%)] z-30"
          style={{ opacity: scrollProgress > 0.01 ? 0 : 1 }}
        >
          {/* Centered wrapper containing left-aligned minimalist text */}
          <div className="flex flex-col items-start max-w-2xl space-y-4 font-mono pl-6 border-l border-slate-800/30">
            {/* Line 1 */}
            <div className="text-xl md:text-2xl text-slate-300 tracking-[0.15em] font-medium text-shadow-minimal-white flex items-center h-8">
              {line1}
              {activeLine === 1 && <span className="animate-blink bg-slate-300 w-1.5 h-4 ml-1"></span>}
            </div>
            {/* Line 2 */}
            <div className="text-xl md:text-2xl text-slate-300 tracking-[0.15em] font-medium text-shadow-minimal-white flex items-center h-8">
              {line2}
              {activeLine === 2 && <span className="animate-blink bg-slate-300 w-1.5 h-4 ml-1"></span>}
            </div>
            {/* Line 3 - Dim Amber */}
            <div className="text-xl md:text-2xl text-amber-500/70 tracking-[0.15em] font-semibold text-shadow-minimal-amber flex items-center h-8">
              {line3}
              {activeLine === 3 && <span className="animate-blink bg-amber-500/70 w-1.5 h-4 ml-1"></span>}
            </div>

            {/* Pulsing scroll indicator prompt, appears after typing sequence is fully finished */}
            <div 
              className={`pt-6 text-[10px] md:text-[11px] text-slate-500 tracking-[0.20em] uppercase transition-all duration-1000 ${showPrompt ? 'opacity-100 animate-pulse' : 'opacity-0'}`}
              style={{ minHeight: '20px' }}
            >
              [ SCROLL TO CONTINUE ]
            </div>
          </div>
        </div>
      )}

      {/* Top Section */}
      <div className="flex justify-between items-start pointer-events-auto w-full">
        <div className="bg-space-dark/80 border border-terminal-green/30 p-4 rounded backdrop-blur-sm max-w-sm">
          <div className="text-terminal-green text-sm font-bold tracking-wider mb-2 animate-pulse flex items-center justify-between gap-4">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-terminal-green inline-block"></span>
              SYSTEM STATUS: ONLINE
            </div>
            {audioState !== 'running' && (
              <button
                onClick={() => {
                  if (window.__initKairosAudio) window.__initKairosAudio();
                }}
                className="bg-terminal-amber/25 hover:bg-terminal-amber/40 border border-terminal-amber/50 text-terminal-amber text-[9px] font-bold px-2 py-0.5 rounded cursor-pointer pointer-events-auto transition-all uppercase tracking-wider"
              >
                [ ACTIVATE AUDIO ]
              </button>
            )}
          </div>
          <div className="text-gray-400 space-y-1 text-[11px] font-semibold tracking-wide">
            <p>VESSEL: <span className="font-mono text-gray-300">SALVAGE_DRONE_07</span></p>
            <p>TARGET: <span className="text-gray-300 font-mono">KAIROS-9 RESEARCH STATION</span></p>
            <p className="text-terminal-amber">CONNECTION: <span className="font-mono text-terminal-amber/90">INTERMITTENT (ANALOG_BURST)</span></p>
          </div>
        </div>

        <div className="bg-space-dark/80 border border-terminal-green/30 p-4 rounded backdrop-blur-sm text-right">
          <div className="text-gray-400 text-[10px] font-bold tracking-wider uppercase mb-1">Active Region</div>
          <div className="text-terminal-green text-lg font-bold tracking-widest text-shadow-green uppercase">
            {currentSceneLabel}
          </div>
        </div>
      </div>

      {/* Center Prompt (Instruction to Scroll) */}
      {scrollProgress === 0 && !showTitleCard && (
        <div className="self-center text-center animate-bounce bg-space-dark/90 border border-terminal-blue/40 px-6 py-3 rounded backdrop-blur-md">
          <div className="text-terminal-blue text-sm font-bold tracking-widest mb-1">
            INITIATE APPROACH
          </div>
          <div className="text-gray-400 text-[10px] font-semibold tracking-wider">
            [ SCROLL DOWN TO FLY DRONE ]
          </div>
        </div>
      )}

      {/* Bottom Section */}
      <div className="flex justify-between items-end pointer-events-auto">
        {/* Scroll Progress Bar */}
        <div className="bg-space-dark/80 border border-terminal-green/30 p-4 rounded backdrop-blur-sm w-80">
          <div className="flex justify-between text-gray-400 font-bold tracking-wider text-[10px] mb-1.5">
            <span>FLIGHT PATH PROGRESS</span>
            <span className="text-terminal-green font-mono">{(scrollProgress * 100).toFixed(1)}%</span>
          </div>
          <div className="w-full bg-space-black border border-terminal-green/20 h-2 rounded overflow-hidden">
            <div 
              className="bg-terminal-green h-full transition-all duration-75"
              style={{ width: `${scrollProgress * 100}%` }}
            ></div>
          </div>
          <div className="flex justify-between text-[10px] text-gray-500 font-mono mt-1.5">
            <span>0.0 (EXTERIOR)</span>
            <span>0.5</span>
            <span>1.0 (OBSERVATION)</span>
          </div>
        </div>

        {/* Telemetry data */}
        <div className="bg-space-dark/80 border border-terminal-green/30 p-4 rounded backdrop-blur-sm text-right space-y-1">
          <div className="text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-2">Telemetry Data</div>
          <div className="text-gray-400 text-[11px] font-semibold">
            COORD_X: <span className="text-terminal-green font-mono">{(scrollProgress * 50).toFixed(3)}m</span>
          </div>
          <div className="text-gray-400 text-[11px] font-semibold">
            SPEED: <span className="text-terminal-green font-mono">{scrollProgress > 0 ? "0.82 m/s" : "0.00 m/s"}</span>
          </div>
          <div className="text-gray-400 text-[11px] font-semibold">
            TERMINALS: <span className="text-terminal-green font-mono">{activatedTerminals.length} / 4 ACT</span>
          </div>
        </div>
      </div>
    </div>
  );
}
