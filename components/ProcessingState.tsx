import React, { useState, useEffect } from 'react';

interface ProcessingStateProps {
  onFinish: () => void;
}

export const ProcessingState: React.FC<ProcessingStateProps> = ({ onFinish }) => {
  const [logs, setLogs] = useState<string[]>([]);

  useEffect(() => {
    const sequence = [ 
      "ESTABLISHING SECURE LINK...", 
      "UPLOADING BIOMETRICS TO GEMINI CORE...", 
      "ANALYZING MICRO-EXPRESSIONS...", 
      "CALCULATING CORTISOL IMPACT (YEAR 1-3)...", 
      "SIMULATING OXIDATIVE STRESS (YEAR 3-5)...", 
      "PROJECTING EPIGENETIC DECAY (PATH A)...", 
      "OPTIMIZING MITOCHONDRIAL OUTPUT (PATH B)...", 
      "RENDERING FUTURE SELF..." 
    ];
    let delay = 0;
    
    const timeouts: number[] = [];

    sequence.forEach((text, i) => {
      delay += Math.random() * 600 + 400;
      const t = window.setTimeout(() => {
        setLogs(prev => [...prev, text]);
        if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(5);
        if (i === sequence.length - 1) {
          const endTimeout = window.setTimeout(onFinish, 1200);
          timeouts.push(endTimeout);
        }
      }, delay);
      timeouts.push(t);
    });

    return () => {
      timeouts.forEach(clearTimeout);
    };
  }, [onFinish]);

  return (
    <div className="w-full max-w-lg mx-auto glass-panel p-1 min-h-[300px] flex flex-col font-mono relative overflow-hidden mt-10">
       <div className="absolute inset-0 bg-gradient-to-b from-transparent via-cyan-500/5 to-transparent h-[20%] animate-[scan_2s_linear_infinite] pointer-events-none" />
       <div className="bg-black/80 flex-1 p-6 flex flex-col-reverse overflow-hidden">
          {logs.map((log, i) => (
            <div key={i} className="text-xs mb-3 flex gap-4 text-slate-300">
              <span className="text-slate-600 opacity-50">{`00:${i < 10 ? '0'+i : i}:45`}</span>
              <span className={i === logs.length -1 ? "text-cyan-400 animate-pulse" : ""}>{`> ${log}`}</span>
            </div>
          ))}
       </div>
    </div>
  );
};
