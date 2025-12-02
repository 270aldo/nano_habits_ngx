import React, { useRef, useState } from 'react';
import { UploadCloud, Loader2 } from 'lucide-react';
import { analyzeUserImage } from '../services/geminiService';

interface HeroSectionProps {
  onStart: () => void;
  onImageUpload: (url: string, base64: string, mimeType: string, analysis?: string) => void;
}

export const HeroSection: React.FC<HeroSectionProps> = ({ onStart, onImageUpload }) => {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [analyzing, setAnalyzing] = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate([50, 50, 50]);
      
      const url = URL.createObjectURL(file);
      setAnalyzing(true);
      const mimeType = file.type;

      const compressToBase64 = (file: File): Promise<string> => {
        return new Promise((resolve, reject) => {
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const maxSize = 1024;
            let { width, height } = img;
            if (width > height) {
              if (width > maxSize) {
                height *= maxSize / width;
                width = maxSize;
              }
            } else {
              if (height > maxSize) {
                width *= maxSize / height;
                height = maxSize;
              }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            if (!ctx) return reject('No context');
            ctx.drawImage(img, 0, 0, width, height);
            const dataUrl = canvas.toDataURL(mimeType, 0.85);
            resolve(dataUrl.split(',')[1]);
          };
          img.onerror = reject;
          img.src = url;
        });
      };

      try {
        const base64 = await compressToBase64(file);
        // Analyze immediately
        const analysis = await analyzeUserImage(base64, mimeType);
        
        setAnalyzing(false);
        onImageUpload(url, base64, mimeType, analysis);
        onStart();
      } catch (err) {
        console.error('Image processing failed', err);
        setAnalyzing(false);
      }
    }
  };

  return (
    <div className="flex flex-col items-center justify-center h-full text-center px-6 relative z-10 pt-10">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-cyan-500/5 rounded-full blur-[120px] pointer-events-none" />
      
      <div 
        className="mb-12 relative group cursor-pointer pulse-ring" 
        onClick={() => !analyzing && fileInputRef.current?.click()}
      >
        <div className="relative w-40 h-40 border border-dashed border-cyan-500/30 rounded-full flex items-center justify-center group-hover:border-cyan-500/80 group-hover:bg-cyan-900/10 transition-all duration-500 bg-black/50 backdrop-blur-sm overflow-hidden">
          <div className="scan-line group-hover:block hidden" />
          {analyzing ? (
             <Loader2 className="w-10 h-10 text-cyan-400 animate-spin" />
          ) : (
             <UploadCloud className="w-10 h-10 text-cyan-400 opacity-80 group-hover:opacity-100 transition-opacity" />
          )}
        </div>
        <div className="mt-6 flex flex-col gap-1">
          <span className="text-[10px] text-cyan-500 font-mono tracking-[0.3em]">
             {analyzing ? "ANALYZING BIOMETRICS..." : "INITIATE PROTOCOL"}
          </span>
          <span className="text-xs text-slate-500 font-mono group-hover:text-cyan-400 transition-colors">
            {analyzing ? "PLEASE WAIT" : "CLICK TO UPLOAD FACE_ID"}
          </span>
        </div>
      </div>
      
      <input 
        type="file" 
        ref={fileInputRef} 
        onChange={handleFileChange} 
        accept="image/*" 
        className="hidden" 
      />
      
      <h1 className="text-5xl md:text-7xl font-bold text-white mb-6 tracking-tight leading-tight">
        NANO_<span className="font-thin text-transparent bg-clip-text bg-gradient-to-r from-cyan-400 to-white">HABITS</span>
      </h1>
      <p className="text-slate-400 max-w-md mb-8 text-sm md:text-base font-light leading-relaxed tracking-wide">
        El espejo miente. Tus datos no.<br/>Visualiza el impacto biológico de tus hábitos en 5 años.
      </p>
      <div className="flex items-center gap-2 text-[10px] font-mono text-slate-600 border border-slate-800 rounded-full px-4 py-1">
         <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"/> SYSTEM ONLINE: GEMINI-3 PRO READY
      </div>
    </div>
  );
};
