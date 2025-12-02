import React, { useState, useCallback } from 'react';
import { Aperture, Sparkles, Loader2, RefreshCw, Download, Zap, AlertTriangle } from 'lucide-react';
import { LabButton } from './LabButton';
import { UserData } from '../types';
import { editUserImage } from '../services/geminiService';
import { getEditPromptForDecay, getEditPromptForOptimized } from '../prompts/futureSelf';

interface FutureComparatorProps {
  userData: UserData;
  userImage: string;
  userImageBase64: string | null;
  userImageMime: string;
}

type GenerationState = 'idle' | 'generating-decay' | 'generating-optimized' | 'complete' | 'error';

export const FutureComparator: React.FC<FutureComparatorProps> = ({
  userData,
  userImage,
  userImageBase64,
  userImageMime
}) => {
  const [sliderVal, setSliderVal] = useState(50);
  const [decayImage, setDecayImage] = useState<string | null>(null);
  const [optimizedImage, setOptimizedImage] = useState<string | null>(null);
  const [generationState, setGenerationState] = useState<GenerationState>('idle');
  const [error, setError] = useState<string | null>(null);

  const handleSliderChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSliderVal(parseInt(e.target.value));
    if (Math.random() > 0.8 && navigator.vibrate) navigator.vibrate(5);
  };

  const generateFutureImages = useCallback(async () => {
    if (!userImageBase64) {
      setError('No image available for transformation');
      return;
    }

    setError(null);
    setGenerationState('generating-decay');

    try {
      // Generate decay version
      const decayPrompt = getEditPromptForDecay(userData);
      const decayResult = await editUserImage(userImageBase64, decayPrompt, userImageMime);

      if (decayResult) {
        setDecayImage(decayResult);
      }

      setGenerationState('generating-optimized');

      // Generate optimized version
      const optimizedPrompt = getEditPromptForOptimized(userData);
      const optimizedResult = await editUserImage(userImageBase64, optimizedPrompt, userImageMime);

      if (optimizedResult) {
        setOptimizedImage(optimizedResult);
      }

      setGenerationState('complete');

      if (navigator.vibrate) navigator.vibrate([50, 30, 50]);
    } catch (err) {
      console.error('Generation error:', err);
      setError('Failed to generate future projections');
      setGenerationState('error');
    }
  }, [userData, userImageBase64, userImageMime]);

  const handleDownload = (imageType: 'decay' | 'optimized') => {
    const image = imageType === 'decay' ? decayImage : optimizedImage;
    if (!image) return;

    const link = document.createElement('a');
    link.href = image;
    link.download = `nano-habits-${imageType}-${Date.now()}.png`;
    link.click();

    if (navigator.vibrate) navigator.vibrate(20);
  };

  const displayDecay = decayImage || userImage;
  const displayOptimized = optimizedImage || userImage;

  const isGenerating = generationState === 'generating-decay' || generationState === 'generating-optimized';

  return (
    <div className="relative w-full h-full bg-black overflow-hidden select-none">
      {/* Generation Overlay */}
      {isGenerating && (
        <div className="absolute inset-0 z-50 bg-black/80 backdrop-blur-sm flex flex-col items-center justify-center">
          <div className="flex flex-col items-center gap-4 p-6 text-center">
            <div className="relative">
              <Loader2 className="w-12 h-12 text-cyan-400 animate-spin" />
              <div className="absolute inset-0 w-12 h-12 border-2 border-cyan-500/30 rounded-full animate-ping" />
            </div>
            <div className="space-y-2">
              <p className="text-cyan-400 font-mono text-sm tracking-wider">
                {generationState === 'generating-decay' ? 'ANALYZING CURRENT PATH...' : 'PROJECTING OPTIMIZED FUTURE...'}
              </p>
              <p className="text-slate-500 text-xs">
                {generationState === 'generating-decay'
                  ? 'Calculating biological markers from your habits'
                  : 'Visualizing bio-optimized version'}
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-40 bg-red-900/80 border border-red-500/50 rounded-lg px-4 py-2 flex items-center gap-2 text-sm">
          <AlertTriangle className="w-4 h-4 text-red-400" />
          <span className="text-red-200">{error}</span>
        </div>
      )}

      {/* Generate Button (when not yet generated) */}
      {generationState === 'idle' && (
        <div className="absolute inset-0 z-30 flex items-center justify-center bg-black/60">
          <div className="text-center space-y-6 p-6 max-w-md">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/30">
              <Zap className="w-4 h-4 text-cyan-400" />
              <span className="text-cyan-400 text-sm font-medium">FUTURE PROJECTION</span>
            </div>
            <h2 className="text-2xl font-bold text-white">
              Ver Tu Yo del Futuro
            </h2>
            <p className="text-slate-400 text-sm">
              Genera una proyecci\u00f3n visual de c\u00f3mo te ver\u00e1s en 5 a\u00f1os seg\u00fan tus h\u00e1bitos actuales vs. optimizados.
            </p>
            <LabButton onClick={generateFutureImages} variant="primary" className="px-8 py-4">
              <Sparkles className="w-5 h-5" />
              <span>GENERAR PROYECCI\u00d3N</span>
            </LabButton>
          </div>
        </div>
      )}

      {/* Comparison View */}
      <>
        {/* Layer 1: Decay Self */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${displayDecay})`,
            filter: decayImage ? 'none' : 'sepia(20%) saturate(70%) contrast(110%) brightness(90%)'
          }}
        />

        {/* Decay Label */}
        <div className="absolute bottom-24 left-4 md:left-8 max-w-[180px] md:max-w-[200px] pointer-events-none z-10">
          <h2 className="text-4xl md:text-5xl font-bold text-white/10 absolute -top-8 md:-top-10 -left-2 md:-left-4">A</h2>
          <div className="text-xs font-mono text-red-400 mb-1 md:mb-2 border-b border-red-900/50 pb-1 flex items-center gap-2">
            <AlertTriangle className="w-3 h-3" />
            RUTA ACTUAL
          </div>
          <p className="text-slate-400 text-xs leading-relaxed hidden md:block">
            Si contin\u00faas con tus h\u00e1bitos actuales durante 5 a\u00f1os.
          </p>
        </div>

        {/* Layer 2: Optimized Self (Clipped) */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{
            backgroundImage: `url(${displayOptimized})`,
            clipPath: `inset(0 0 0 ${sliderVal}%)`,
            filter: optimizedImage ? 'none' : 'saturate(115%) contrast(105%) brightness(108%)'
          }}
        >
          <div className="absolute inset-0 bg-cyan-500/5 pointer-events-none" />

          {/* Optimized Label */}
          <div
            className="absolute bottom-24 right-4 md:right-8 max-w-[180px] md:max-w-[200px] text-right pointer-events-none"
            style={{ opacity: sliderVal < 60 ? 1 : 0.2 }}
          >
            <h2 className="text-4xl md:text-5xl font-bold text-white/10 absolute -top-8 md:-top-10 -right-2 md:-right-4">B</h2>
            <div className="text-xs font-mono text-cyan-400 mb-1 md:mb-2 border-b border-cyan-900/50 pb-1 flex items-center justify-end gap-2">
              RUTA NGX
              <Sparkles className="w-3 h-3" />
            </div>
            <p className="text-cyan-100/80 text-xs leading-relaxed hidden md:block">
              Siguiendo el protocolo de bio-optimizaci\u00f3n.
            </p>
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

        {/* Invisible Slider Input */}
        <input
          type="range"
          min="0"
          max="100"
          value={sliderVal}
          onChange={handleSliderChange}
          className="absolute inset-0 w-full h-full opacity-0 cursor-ew-resize z-30"
        />
      </>

      {/* Action Buttons (when complete) */}
      {generationState === 'complete' && (
        <div className="absolute top-4 right-4 z-40 flex gap-2">
          <button
            onClick={() => generateFutureImages()}
            className="p-2 bg-black/70 hover:bg-black/90 border border-slate-700 hover:border-cyan-500/50 rounded-lg transition-all"
            title="Regenerar"
          >
            <RefreshCw className="w-4 h-4 text-slate-400 hover:text-cyan-400" />
          </button>
          <button
            onClick={() => handleDownload('decay')}
            className="p-2 bg-black/70 hover:bg-black/90 border border-slate-700 hover:border-red-500/50 rounded-lg transition-all"
            title="Descargar versi\u00f3n actual"
          >
            <Download className="w-4 h-4 text-slate-400 hover:text-red-400" />
          </button>
          <button
            onClick={() => handleDownload('optimized')}
            className="p-2 bg-black/70 hover:bg-black/90 border border-slate-700 hover:border-cyan-500/50 rounded-lg transition-all"
            title="Descargar versi\u00f3n optimizada"
          >
            <Download className="w-4 h-4 text-slate-400 hover:text-cyan-400" />
          </button>
        </div>
      )}

      {/* Status Indicator */}
      {generationState === 'complete' && (
        <div className="absolute top-4 left-4 z-40 flex items-center gap-2 px-3 py-1.5 bg-emerald-500/20 border border-emerald-500/30 rounded-full">
          <div className="w-2 h-2 bg-emerald-400 rounded-full animate-pulse" />
          <span className="text-emerald-400 text-xs font-mono">AI GENERATED</span>
        </div>
      )}
    </div>
  );
};

export default FutureComparator;
