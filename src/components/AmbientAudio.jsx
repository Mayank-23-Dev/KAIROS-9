import React, { useEffect, useRef } from 'react';
import { useStation } from '../store/useStation';

export function AmbientAudio() {
  const scrollProgress = useStation((state) => state.scrollProgress);
  const cameraPosition = useStation((state) => state.cameraPosition) || [0, 0, 0];
  const setAudioState = useStation((state) => state.setAudioState);
  const setAudioGains = useStation((state) => state.setAudioGains);
  const setInteractionFired = useStation((state) => state.setInteractionFired);
  const audioState = useStation((state) => state.audioState);
  
  // Audio Nodes references
  const audioCtxRef = useRef(null);
  const humGainRef = useRef(null);
  const groanGainRef = useRef(null);
  const groanPannerRef = useRef(null);
  const padGainRef = useRef(null);
  const padPannerRef = useRef(null);
  const melodyIntervalRef = useRef(null);
  const creakTimeoutRef = useRef(null);
  const staticTimeoutRef = useRef(null);

  // Initialize Web Audio API nodes for synthesizing atmospheric ambient layers
  useEffect(() => {
    let initialized = false;

    // Helper to generate a white noise buffer for radio static bursts
    const createNoiseBuffer = (ctx) => {
      const bufferSize = ctx.sampleRate * 0.35; // 0.35 seconds duration
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      return buffer;
    };

    // Procedural metallic creaks (thermal stress/scraps) panned randomly left/right
    const scheduleNextCreak = (ctx, delayNode) => {
      const delayTimeMs = 15000 + Math.random() * 25000; // 15-40 seconds
      
      creakTimeoutRef.current = setTimeout(() => {
        if (ctx.state !== 'running') {
          scheduleNextCreak(ctx, delayNode);
          return;
        }

        const osc1 = ctx.createOscillator();
        const osc2 = ctx.createOscillator();
        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const panner = ctx.createStereoPanner();

        osc1.type = 'sawtooth';
        osc2.type = 'sawtooth';

        const startFreq = 120 + Math.random() * 40;
        osc1.frequency.setValueAtTime(startFreq, ctx.currentTime);
        osc1.frequency.linearRampToValueAtTime(startFreq - 20, ctx.currentTime + 2.0);

        osc2.frequency.setValueAtTime(startFreq * 1.5, ctx.currentTime);
        osc2.frequency.linearRampToValueAtTime(startFreq * 1.5 - 30, ctx.currentTime + 2.0);

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(700, ctx.currentTime);
        filter.Q.setValueAtTime(3.0, ctx.currentTime);

        const panVal = (Math.random() * 1.2) - 0.6; 
        panner.pan.setValueAtTime(panVal, ctx.currentTime);

        gain.gain.setValueAtTime(0.0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.04, ctx.currentTime + 0.4);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 2.0);

        osc1.connect(filter);
        osc2.connect(filter);
        filter.connect(gain);
        gain.connect(panner);
        panner.connect(ctx.destination);
        panner.connect(delayNode);

        osc1.start();
        osc2.start();
        osc1.stop(ctx.currentTime + 2.1);
        osc2.stop(ctx.currentTime + 2.1);

        scheduleNextCreak(ctx, delayNode);
      }, delayTimeMs);
    };

    // Procedural radio static bursts
    const scheduleNextStatic = (ctx) => {
      const delayTimeMs = 10000 + Math.random() * 20000;

      staticTimeoutRef.current = setTimeout(() => {
        if (ctx.state !== 'running') {
          scheduleNextStatic(ctx);
          return;
        }

        const noiseBuffer = createNoiseBuffer(ctx);
        const source = ctx.createBufferSource();
        source.buffer = noiseBuffer;

        const gain = ctx.createGain();
        const filter = ctx.createBiquadFilter();
        const panner = ctx.createStereoPanner();

        filter.type = 'bandpass';
        filter.frequency.setValueAtTime(1800 + Math.random() * 600, ctx.currentTime);
        filter.Q.setValueAtTime(4.0, ctx.currentTime);

        const panVal = (Math.random() * 1.4) - 0.7;
        panner.pan.setValueAtTime(panVal, ctx.currentTime);

        gain.gain.setValueAtTime(0.0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.03, ctx.currentTime + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.35);

        source.connect(filter);
        filter.connect(gain);
        gain.connect(panner);
        panner.connect(ctx.destination);

        source.start();
        scheduleNextStatic(ctx);
      }, delayTimeMs);
    };

    const startMelodyGenerator = (ctx, delayNode) => {
      const scale = [110.00, 130.81, 146.83, 164.81, 196.00, 220.00, 261.63, 293.66, 329.63, 392.00, 440.00];
      
      const playNote = () => {
        const progress = useStation.getState().scrollProgress;
        if (ctx.state !== 'running' || progress < 0.72) return;
        
        const freq = scale[Math.floor(Math.random() * scale.length)];
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        
        const depthFactor = (progress - 0.72) / 0.28;
        const targetVol = 0.045 * depthFactor;

        gain.gain.setValueAtTime(0.0, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(targetVol, ctx.currentTime + 1.8);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 5.8);
        
        osc.connect(gain);
        gain.connect(ctx.destination);
        gain.connect(delayNode);
        
        osc.start();
        osc.stop(ctx.currentTime + 5.9);
      };

      melodyIntervalRef.current = setInterval(() => {
        const progress = useStation.getState().scrollProgress;
        if (progress >= 0.72 && Math.random() < 0.7) {
          playNote();
        }
      }, 4000);
    };

    const initAudio = () => {
      if (initialized) {
        if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
          audioCtxRef.current.resume().then(() => setAudioState(audioCtxRef.current.state));
        }
        return;
      }
      initialized = true;
      setInteractionFired(true);

      try {
        const AudioContextClass = window.AudioContext || window.webkitAudioContext;
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;
        setAudioState(ctx.state);

        ctx.onstatechange = () => setAudioState(ctx.state);

        const delayNode = ctx.createDelay(2.0);
        delayNode.delayTime.setValueAtTime(0.7, ctx.currentTime);
        const delayFeedback = ctx.createGain();
        delayFeedback.gain.setValueAtTime(0.55, ctx.currentTime);
        
        delayNode.connect(delayFeedback);
        delayFeedback.connect(delayNode);
        delayNode.connect(ctx.destination);

        const humOsc = ctx.createOscillator();
        const humGain = ctx.createGain();
        humOsc.type = 'triangle';
        humOsc.frequency.setValueAtTime(55, ctx.currentTime);
        humGain.gain.setValueAtTime(0.08, ctx.currentTime);
        
        const humLfo = ctx.createOscillator();
        const humLfoGain = ctx.createGain();
        humLfo.frequency.setValueAtTime(0.07, ctx.currentTime);
        humLfoGain.gain.setValueAtTime(0.02, ctx.currentTime);
        humLfo.connect(humLfoGain);
        humLfoGain.connect(humGain.gain);
        
        humOsc.connect(humGain);
        humGain.connect(ctx.destination);
        humLfo.start();
        humOsc.start();
        humGainRef.current = humGain;
        setAudioGains({ hum: 0.08 });

        const groanOsc = ctx.createOscillator();
        const groanGain = ctx.createGain();
        const groanFilter = ctx.createBiquadFilter();
        const groanPanner = ctx.createStereoPanner();
        groanOsc.type = 'sawtooth';
        groanOsc.frequency.setValueAtTime(80, ctx.currentTime);
        groanFilter.type = 'lowpass';
        groanFilter.frequency.setValueAtTime(140, ctx.currentTime);
        
        const lfo = ctx.createOscillator();
        const lfoGain = ctx.createGain();
        lfo.frequency.setValueAtTime(0.15, ctx.currentTime);
        lfoGain.gain.setValueAtTime(8, ctx.currentTime);
        lfo.connect(lfoGain);
        lfoGain.connect(groanOsc.frequency);
        
        groanGain.gain.setValueAtTime(0.0, ctx.currentTime);
        groanPanner.pan.setValueAtTime(0.0, ctx.currentTime);
        groanOsc.connect(groanFilter);
        groanFilter.connect(groanGain);
        groanGain.connect(groanPanner);
        groanPanner.connect(ctx.destination);
        groanPanner.connect(delayNode);
        
        lfo.start();
        groanOsc.start();
        groanGainRef.current = groanGain;
        groanPannerRef.current = groanPanner;
        setAudioGains({ groan: 0.0 });

        const padOsc1 = ctx.createOscillator();
        const padOsc2 = ctx.createOscillator();
        const padGain = ctx.createGain();
        const padPanner = ctx.createStereoPanner();
        padOsc1.type = 'sine';
        padOsc1.frequency.setValueAtTime(220, ctx.currentTime);
        padOsc2.type = 'sine';
        padOsc2.frequency.setValueAtTime(220.8, ctx.currentTime);
        padGain.gain.setValueAtTime(0.0, ctx.currentTime);
        padPanner.pan.setValueAtTime(0.0, ctx.currentTime);
        padOsc1.connect(padGain);
        padOsc2.connect(padGain);
        padGain.connect(padPanner);
        padPanner.connect(ctx.destination);
        padPanner.connect(delayNode);
        
        padOsc1.start();
        padOsc2.start();
        padGainRef.current = padGain;
        padPannerRef.current = padPanner;
        setAudioGains({ pad: 0.0 });

        scheduleNextCreak(ctx, delayNode);
        scheduleNextStatic(ctx);
        startMelodyGenerator(ctx, delayNode);

        ctx.resume().then(() => setAudioState(ctx.state));
      } catch (err) {
        console.error(err);
      }
    };

    // Expose function globally for manual button fallback
    window.__initKairosAudio = initAudio;

    document.addEventListener('click', initAudio);
    document.addEventListener('mousedown', initAudio);
    document.addEventListener('keydown', initAudio);
    document.addEventListener('touchstart', initAudio);
    document.addEventListener('wheel', initAudio);

    return () => {
      document.removeEventListener('click', initAudio);
      document.removeEventListener('mousedown', initAudio);
      document.removeEventListener('keydown', initAudio);
      document.removeEventListener('touchstart', initAudio);
      document.removeEventListener('wheel', initAudio);
      delete window.__initKairosAudio;
      if (melodyIntervalRef.current) clearInterval(melodyIntervalRef.current);
      if (creakTimeoutRef.current) clearTimeout(creakTimeoutRef.current);
      if (staticTimeoutRef.current) clearTimeout(staticTimeoutRef.current);
      if (audioCtxRef.current) audioCtxRef.current.close();
    };
  }, []);

  useEffect(() => {
    if (!audioCtxRef.current || audioCtxRef.current.state === 'suspended') return;
    const ctx = audioCtxRef.current;

    if (humGainRef.current) {
      const humVolume = scrollProgress > 0.10 ? 0.15 : 0.08;
      humGainRef.current.gain.linearRampToValueAtTime(humVolume, ctx.currentTime + 0.3);
      setAudioGains({ hum: humVolume });
    }

    if (groanGainRef.current) {
      let groanVolume = 0.0;
      if (scrollProgress >= 0.42 && scrollProgress <= 0.72) {
        const mid = (0.42 + 0.72) / 2;
        const dist = Math.abs(scrollProgress - mid);
        const maxDist = (0.72 - 0.42) / 2;
        groanVolume = 0.15 * (1 - dist / maxDist);
      }
      groanGainRef.current.gain.linearRampToValueAtTime(groanVolume, ctx.currentTime + 0.3);
      setAudioGains({ groan: groanVolume });
    }

    if (groanPannerRef.current) {
      const targetPan = Math.max(-0.8, Math.min(0.8, (cameraPosition[0] - 10) / 12));
      groanPannerRef.current.pan.linearRampToValueAtTime(targetPan, ctx.currentTime + 0.3);
    }

    if (padGainRef.current) {
      let padVolume = 0.0;
      if (scrollProgress >= 0.72) {
        padVolume = 0.18 * ((scrollProgress - 0.72) / (1.0 - 0.72));
      }
      padGainRef.current.gain.linearRampToValueAtTime(padVolume, ctx.currentTime + 0.3);
      setAudioGains({ pad: padVolume });
    }

    if (padPannerRef.current) {
      let targetPan = -0.5;
      if (scrollProgress >= 0.72) {
        targetPan = -0.5 + 0.5 * ((scrollProgress - 0.72) / 0.28);
      }
      padPannerRef.current.pan.linearRampToValueAtTime(targetPan, ctx.currentTime + 0.3);
    }
  }, [scrollProgress, cameraPosition, audioState]);

  return null;
}
