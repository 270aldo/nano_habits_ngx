import React from 'react';

export const GlobalStyles = () => (
  <style>{`
    @keyframes gridMove { 0% { transform: translateY(0); } 100% { transform: translateY(40px); } }
    .grid-bg {
      background-size: 40px 40px;
      background-image: linear-gradient(to right, rgba(6, 182, 212, 0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(6, 182, 212, 0.05) 1px, transparent 1px);
      transform: perspective(500px) rotateX(60deg); 
      animation: gridMove 2s linear infinite;
      transform-origin: top; 
      position: absolute; top: 0; left: -50%; right: -50%; bottom: -50%; z-index: 0;
    }
    .grid-background {
      background-size: 32px 32px;
      background-image: linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px);
    }
    .scan-line {
      position: absolute; width: 100%; height: 2px; background: rgba(6, 182, 212, 0.5);
      box-shadow: 0 0 10px rgba(6, 182, 212, 0.8); animation: scan 3s ease-in-out infinite; z-index: 10;
    }
    @keyframes scan { 0%, 100% { top: 0%; opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { top: 100%; opacity: 0; } }
    
    .glass-panel { 
      background: rgba(10, 10, 10, 0.7); 
      backdrop-filter: blur(16px); 
      -webkit-backdrop-filter: blur(16px); 
      border: 1px solid rgba(255, 255, 255, 0.08); 
    }
    
    /* Range Slider Styling */
    input[type=range] { -webkit-appearance: none; background: transparent; }
    input[type=range]:focus { outline: none; }
    input[type=range]::-webkit-slider-thumb {
      -webkit-appearance: none; height: 16px; width: 6px; background: #06b6d4; border-radius: 1px; cursor: pointer;
      margin-top: -7px; box-shadow: 0 0 10px rgba(6,182,212,0.8);
    }
    input[type=range]::-webkit-slider-runnable-track { width: 100%; height: 2px; background: rgba(255,255,255,0.1); border-radius: 0px; cursor: pointer; }
    
    .glitch-overlay { mix-blend-mode: overlay; background: repeating-linear-gradient(0deg, transparent, transparent 2px, rgba(6, 182, 212, 0.2) 2px, rgba(6, 182, 212, 0.2) 4px); }
    
    @keyframes pulse-ring { 0% { transform: scale(0.8); opacity: 0.5; } 100% { transform: scale(1.3); opacity: 0; } }
    .pulse-ring::before { content: ''; position: absolute; inset: -10px; border-radius: 50%; border: 1px solid #06b6d4; animation: pulse-ring 2s cubic-bezier(0.215, 0.61, 0.355, 1) infinite; }
  `}</style>
);
