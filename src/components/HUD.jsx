import React from 'react';
import { useStation } from '../store/useStation';

const BUILD_ID = Date.now();

export function HUD() {
  const scrollProgress = useStation((state) => state.scrollProgress);
  const currentSceneLabel = useStation((state) => state.currentSceneLabel);
  const activatedTerminals = useStation((state) => state.activatedTerminals);
  const cameraPosition = useStation((state) => state.cameraPosition) || [0, 0, 0];
  const lookAtPoint = useStation((state) => state.lookAtPoint) || [0, 0, 0];

  return (
    <div className="absolute inset-0 pointer-events-none z-10 font-sans text-xs flex flex-col justify-between p-6 crt-overlay">
      {/* Top Section */}
      <div className="flex justify-between items-start pointer-events-auto w-full">
        <div className="bg-space-dark/80 border border-terminal-green/30 p-4 rounded backdrop-blur-sm max-w-sm">
          <div className="text-terminal-green text-sm font-bold tracking-wider mb-2 animate-pulse flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-terminal-green inline-block"></span>
            SYSTEM STATUS: ONLINE
          </div>
          <div className="text-gray-400 space-y-1 text-[11px] font-semibold tracking-wide">
            <p>VESSEL: <span className="font-mono text-gray-300">SALVAGE_DRONE_07</span></p>
            <p>TARGET: <span className="text-gray-300">KAIROS-9 RESEARCH STATION</span></p>
            <p className="text-terminal-amber">CONNECTION: INTERMITTENT (ANALOG_BURST)</p>
          </div>
        </div>

        {/* Dynamic Build Identifier to prevent caching issues */}
        <div className="bg-space-dark/95 border border-terminal-pink/50 px-4 py-2 rounded text-terminal-pink text-[10px] font-bold font-mono tracking-widest backdrop-blur-sm select-none">
          SYSTEM_VER: {BUILD_ID}
        </div>

        <div className="bg-space-dark/80 border border-terminal-green/30 p-4 rounded backdrop-blur-sm text-right">
          <div className="text-gray-400 text-[10px] font-bold tracking-wider uppercase mb-1">Active Region</div>
          <div className="text-terminal-green text-lg font-bold tracking-widest text-shadow-green uppercase">
            {currentSceneLabel}
          </div>
        </div>
      </div>

      {/* Center Prompt (Instruction to Scroll) */}
      {scrollProgress === 0 && (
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

        {/* Telemetry data with LIVE camera coordinates and target */}
        <div className="bg-space-dark/80 border border-terminal-green/30 p-4 rounded backdrop-blur-sm text-right space-y-1">
          <div className="text-gray-500 text-[10px] uppercase font-bold tracking-wider mb-2">Live Telemetry Data</div>
          <div className="text-gray-400 text-[11px] font-semibold">
            DRONE_XYZ: <span className="text-terminal-green font-mono">[{cameraPosition[0].toFixed(2)}, {cameraPosition[1].toFixed(2)}, {cameraPosition[2].toFixed(2)}]</span>
          </div>
          <div className="text-gray-400 text-[11px] font-semibold">
            LOOKAT: <span className="text-terminal-green font-mono">[{lookAtPoint[0].toFixed(2)}, {lookAtPoint[1].toFixed(2)}, {lookAtPoint[2].toFixed(2)}]</span>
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
