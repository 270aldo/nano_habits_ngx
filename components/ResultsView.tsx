import React, { useState, useMemo } from 'react';
import { Aperture, Fingerprint, MessageSquare, Sparkles, Image as ImageIcon, Wand2, Loader2 } from 'lucide-react';
import { LabButton } from './LabButton';
import ShareButtons from './ShareButtons';
import { UserData } from '../types';
import { generateFutureSelf, editUserImage } from '../services/geminiService';
import { generateComparisonPrompt, getEditPromptForDecay, getEditPromptForOptimized } from '../prompts/futureSelf';

interface ResultsViewProps {
  userData: UserData;
  userImage: string;
  userImageBase64: string | null;
  userImageMime: string;
  onOpenChat: () => void;
  onOpenBioCard: () => void;
  shareUrl?: string;
}

export const ResultsView: React.FC<ResultsViewProps> = ({ userData, userImage, userImageBase64, userImageMime, onOpenChat, onOpenBioCard, shareUrl }) => {
  const [sliderVal, setSliderVal] = useState(50);
  const [generatedImage, setGeneratedImage] = useState<string | null>(null);

  // Calculate biological ages
  const bioAges = useMemo(() => {
    const baseAge = 32;
    const penalty = (10 - userData.sleep) * 1.2
      + (userData.stress * 0.5)
      + (userData.nutrition.includes('Procesada') ? 3 : 0);
    return {
      decay: Math.round(baseAge + penalty),
      optimized: baseAge - 5
    };
  }, [userData]);
  const [isGenerating, setIsGenerating] = useState(false);
  const [prompt, setPrompt] = useState("");
  const [mode, setMode] = useState<'view' | 'generate' | 'edit'>('view');
  
  // Image Gen Settings
  const [aspectRatio, setAspectRatio] = useState("1:1");
  const [size, setSize] = useState("1K");

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      setSliderVal(parseInt(e.target.value));
      if (Math.random() > 0.8 && typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(5);
  };

  const handleGenerate = async () => {
      if (!prompt) return;
      setIsGenerating(true);
      
      if (mode === 'generate') {
          const res = await generateFutureSelf(prompt, size, aspectRatio);
          if (res) setGeneratedImage(res);
      } else {
          // If we have a generated image, use it as source (it's a Data URL, likely PNG from generation). 
          // If not, use the original user upload (as raw base64).
          
          let source = "";
          let mime = "image/jpeg";

          if (generatedImage) {
              source = generatedImage; // This is a data URL
              mime = "image/png"; // Generated images are usually PNG
          } else if (userImageBase64) {
              source = userImageBase64;
              mime = userImageMime;
          }
          
          if (source) {
              const res = await editUserImage(source, prompt, mime);
              if (res) setGeneratedImage(res);
          } else {
              console.error("No source image available for editing");
          }
      }
      setIsGenerating(false);
  };

  const activeImage = generatedImage || userImage;

  return (
    <div className="flex flex-col h-full animate-in fade-in duration-1000 bg-black relative">
       {/* Top Bar */}
       <div className="absolute top-0 left-0 w-full z-20 p-4 md:p-6 pt-10 flex justify-between items-start pointer-events-none">
          <div className="glass-panel px-4 py-2 flex items-center gap-3 rounded-none border-t-0 pointer-events-auto">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-pulse" />
            <div className="text-[10px] font-mono text-slate-300"><span className="block opacity-50">SUBJECT ID</span>NGX-User-01</div>
          </div>
          
          <div className="flex gap-2 pointer-events-auto">
             <button onClick={() => setMode('view')} className={`p-2 bg-black/50 border ${mode === 'view' ? 'border-cyan-500 text-cyan-400' : 'border-white/10 text-slate-500'}`}><Aperture size={16}/></button>
             <button onClick={() => setMode('generate')} className={`p-2 bg-black/50 border ${mode === 'generate' ? 'border-cyan-500 text-cyan-400' : 'border-white/10 text-slate-500'}`}><ImageIcon size={16}/></button>
             <button onClick={() => setMode('edit')} className={`p-2 bg-black/50 border ${mode === 'edit' ? 'border-cyan-500 text-cyan-400' : 'border-white/10 text-slate-500'}`}><Wand2 size={16}/></button>
          </div>
       </div>

      {/* Main Visualizer Area */}
      <div className="relative flex-1 bg-black overflow-hidden select-none">
        
        {mode === 'view' ? (
            <>
                {/* Layer 1: Decaying Self */}
                <div 
                  className="absolute inset-0 bg-cover bg-center" 
                  style={{ backgroundImage: `url(${activeImage})`, filter: 'sepia(20%) saturate(70%) contrast(110%) brightness(90%)' }} 
                />
                <div className="absolute bottom-24 left-8 max-w-[200px] pointer-events-none hidden md:block">
                  <h2 className="text-5xl font-bold text-white/10 absolute -top-10 -left-4">A</h2>
                  <div className="text-xs font-mono text-red-400 mb-2 border-b border-red-900/50 pb-1">INERCIA</div>
                  <p className="text-slate-400 text-xs leading-relaxed">Efectos acumulativos.</p>
                </div>

                {/* Layer 2: Optimized Self (Clipped) */}
                <div 
                  className="absolute inset-0 bg-cover bg-center" 
                  style={{ 
                    backgroundImage: `url(${activeImage})`, 
                    clipPath: `inset(0 0 0 ${sliderVal}%)`, 
                    filter: 'saturate(115%) contrast(105%) brightness(108%)' 
                  }} 
                >
                    <div className="absolute inset-0 bg-cyan-500/5 pointer-events-none" />
                    <div 
                      className="absolute bottom-24 right-8 max-w-[200px] text-right pointer-events-none hidden md:block" 
                      style={{ opacity: sliderVal < 60 ? 1 : 0.2 }}
                    >
                      <h2 className="text-5xl font-bold text-white/10 absolute -top-10 -right-4">B</h2>
                      <div className="text-xs font-mono text-cyan-400 mb-2 border-b border-cyan-900/50 pb-1">OPTIMIZACIÓN</div>
                      <p className="text-cyan-100/80 text-xs leading-relaxed">Máxima expresión genética.</p>
                    </div>
                </div>
                
                {/* Slider Handle */}
                <div className="absolute top-0 bottom-0 w-px bg-cyan-500 z-20" style={{ left: `${sliderVal}%` }}>
                  <div className="absolute top-0 bottom-0 -left-[1px] w-[3px] bg-cyan-400/50 blur-[2px]" />
                  <div className="absolute top-1/2 -translate-y-1/2 -translate-x-1/2 w-12 h-12 flex items-center justify-center">
                    <div className="w-8 h-8 bg-black/80 backdrop-blur border border-cyan-500 flex items-center justify-center rotate-45 hover:scale-110 transition-transform shadow-[0_0_20px_rgba(6,182,212,0.4)]">
                      <Aperture size={14} className="text-cyan-400 -rotate-45" />
                    </div>
                  </div>
                </div>
                
                <input 
                  type="range" min="0" max="100" 
                  value={sliderVal} 
                  onChange={handleSliderChange} 
                  className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30" 
                />
            </>
        ) : (
            <div className="absolute inset-0 flex items-center justify-center p-8 bg-black/90">
                <div className="max-w-md w-full glass-panel p-6 flex flex-col gap-4">
                    <h3 className="text-lg font-mono text-cyan-400 border-b border-white/10 pb-2 mb-2">
                        {mode === 'generate' ? "GENERATE FUTURE SELF" : "EDIT VISUALIZATION"}
                    </h3>
                    
                    {mode !== 'view' && (
                        <div className="flex flex-wrap gap-2 text-xs font-mono text-slate-400">
                            <button
                              type="button"
                              className="px-3 py-1 border border-slate-700 rounded hover:border-cyan-500 hover:text-cyan-300 transition-colors"
                              onClick={() => {
                                if (mode === 'generate') {
                                  setPrompt(generateComparisonPrompt(userData));
                                } else {
                                  setPrompt(getEditPromptForDecay(userData));
                                }
                              }}
                            >
                              Ruta actual
                            </button>
                            <button
                              type="button"
                              className="px-3 py-1 border border-slate-700 rounded hover:border-cyan-500 hover:text-cyan-300 transition-colors"
                              onClick={() => {
                                if (mode === 'generate') {
                                  setPrompt(generateComparisonPrompt(userData));
                                } else {
                                  setPrompt(getEditPromptForOptimized(userData));
                                }
                              }}
                            >
                              Ruta NGX
                            </button>
                        </div>
                    )}

                    {activeImage && mode === 'edit' && (
                        <div className="relative h-48 w-full bg-slate-900 rounded overflow-hidden">
                             <img src={activeImage} className="w-full h-full object-contain" />
                        </div>
                    )}

                    <textarea 
                        value={prompt}
                        onChange={(e) => setPrompt(e.target.value)}
                        placeholder={mode === 'generate' ? "Describe your ideal future environment and self..." : "Describe changes (e.g., 'Add neon bio-circuitry', 'Make the background a forest')..."}
                        className="w-full bg-black/50 border border-white/10 p-3 text-sm font-mono text-white focus:border-cyan-500 outline-none h-24"
                    />
                    
                    {mode === 'generate' && (
                        <div className="flex gap-2">
                            <select value={aspectRatio} onChange={(e) => setAspectRatio(e.target.value)} className="bg-black border border-white/10 text-xs p-2 text-slate-300 font-mono">
                                <option value="1:1">1:1 (Square)</option>
                                <option value="16:9">16:9 (Landscape)</option>
                                <option value="9:16">9:16 (Portrait)</option>
                                <option value="3:4">3:4</option>
                                <option value="4:3">4:3</option>
                            </select>
                            <select value={size} onChange={(e) => setSize(e.target.value)} className="bg-black border border-white/10 text-xs p-2 text-slate-300 font-mono">
                                <option value="1K">1K RES</option>
                                <option value="2K">2K RES</option>
                                <option value="4K">4K RES</option>
                            </select>
                        </div>
                    )}

                    <button 
                        onClick={handleGenerate}
                        disabled={isGenerating || !prompt}
                        className="bg-cyan-600 hover:bg-cyan-500 disabled:opacity-50 text-white font-mono text-xs py-3 tracking-widest flex items-center justify-center gap-2"
                    >
                        {isGenerating ? <Loader2 className="animate-spin" size={14}/> : <Sparkles size={14}/>}
                        {isGenerating ? "PROCESSING..." : "EXECUTE"}
                    </button>
                    
                    {generatedImage && (
                        <button onClick={() => setMode('view')} className="text-xs text-center text-slate-500 hover:text-white mt-2 font-mono">
                            RETURN TO COMPARISON
                        </button>
                    )}
                </div>
            </div>
        )}
      </div>
      
      {/* Footer Controls */}
      <div className="p-6 bg-black border-t border-white/10 flex flex-col md:flex-row gap-4 justify-between items-center relative z-20">
         <div className="flex gap-2 w-full md:w-auto">
           <LabButton onClick={onOpenBioCard} variant="secondary" className="flex-1 md:flex-none">
             <Fingerprint size={16} /> BIO-CARD
           </LabButton>
           <ShareButtons
             shareUrl={shareUrl}
             bioAgeDecay={bioAges.decay}
             bioAgeOptimized={bioAges.optimized}
           />
         </div>
         <LabButton onClick={onOpenChat} className="w-full md:w-auto animate-bounce-slow" variant="magic">
           <MessageSquare size={16} /> ORACLE CHAT <Sparkles size={12} className="ml-1"/>
         </LabButton>
      </div>
    </div>
  );
};
