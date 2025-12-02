import React from 'react';
import { X, Share2, Download, AlertTriangle, Zap, Fingerprint } from 'lucide-react';
import { UserData } from '../types';

interface BioCardProps {
  userData: UserData;
  userImage: string;
  onClose: () => void;
  shareUrl?: string;
}

export const BioCard: React.FC<BioCardProps> = ({ userData, userImage, onClose, shareUrl }) => {
    const baseAge = 32; // Assuming a base age for simulation
    const penalty = (10 - userData.sleep) * 1.2 + (userData.stress * 0.5) + (userData.nutrition.includes('Procesada') ? 3 : 0);
    const optimized = baseAge - 5;
    const decay = Math.round(baseAge + penalty);

    return (
        <div className="fixed inset-0 z-[60] flex items-center justify-center bg-black/90 backdrop-blur-md p-4 animate-in fade-in duration-300">
            <div className="relative max-w-sm w-full bg-slate-950 border border-slate-800 rounded-2xl overflow-hidden shadow-2xl flex flex-col">
                <button onClick={onClose} className="absolute top-2 right-2 z-20 p-2 bg-black/50 rounded-full text-white hover:bg-red-500/50 transition-colors"><X size={16} /></button>
                
                <div className="relative aspect-[9/16] w-full bg-black select-none group">
                    <div className="absolute inset-0 flex flex-col">
                        <div className="h-1/2 relative overflow-hidden">
                            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${userImage})`, filter: 'sepia(20%) saturate(70%) contrast(110%) brightness(90%)' }} />
                            <div className="absolute inset-0 bg-black/20" />
                            <div className="absolute top-4 left-4 p-2 border-l-2 border-red-500">
                              <span className="text-[10px] font-mono text-red-400 block tracking-widest">RUTA ACTUAL</span>
                              <span className="text-2xl font-bold text-white">EDAD BIO: {decay}</span>
                            </div>
                        </div>
                        <div className="h-1/2 relative overflow-hidden">
                            <div className="absolute inset-0 bg-cover bg-center" style={{ backgroundImage: `url(${userImage})`, filter: 'saturate(115%) contrast(105%) brightness(108%)' }} />
                            <div className="absolute inset-0 bg-cyan-500/10 mix-blend-overlay" />
                            <div className="absolute bottom-16 right-4 text-right p-2 border-r-2 border-cyan-400">
                              <span className="text-[10px] font-mono text-cyan-400 block tracking-widest">RUTA NGX</span>
                              <span className="text-2xl font-bold text-white">EDAD BIO: {optimized}</span>
                            </div>
                        </div>
                    </div>
                    
                    <div className="absolute top-1/2 left-0 w-full h-12 -translate-y-1/2 bg-black/80 backdrop-blur-sm flex items-center justify-between px-6 border-y border-white/10 z-10">
                         <div className="flex items-center gap-2"><AlertTriangle size={14} className="text-red-500" /><span className="text-xs font-mono text-slate-400">RIESGO: ALTO</span></div>
                         <div className="w-px h-full bg-white/10" />
                         <div className="flex items-center gap-2"><Zap size={14} className="text-cyan-400" /><span className="text-xs font-mono text-white">POTENCIAL: 98%</span></div>
                    </div>
                    
                    <div className="absolute bottom-0 w-full p-4 flex justify-between items-end">
                        <div>
                          <div className="text-[10px] text-slate-500 font-mono mb-1">ANALYZED BY</div>
                          <div className="text-sm font-bold text-white tracking-widest flex items-center gap-1">NANO_HABITS <span className="w-1.5 h-1.5 bg-cyan-500 rounded-full animate-pulse"/></div>
                        </div>
                        <Fingerprint className="text-white/20 w-8 h-8" />
                    </div>
                    <div className="absolute inset-0 glitch-overlay pointer-events-none opacity-50" />
                </div>
                
                <div className="p-4 bg-slate-900 border-t border-slate-800 flex gap-3">
                    <button 
                      className="flex-1 bg-cyan-600 hover:bg-cyan-500 text-white py-3 rounded-lg font-bold text-sm flex items-center justify-center gap-2 transition-colors disabled:opacity-50" 
                      disabled={!shareUrl}
                      onClick={async () => {
                        if (!shareUrl) return;
                        try {
                          if (navigator.share) {
                            await navigator.share({ title: 'NANO_HABITS', url: `${window.location.origin}${shareUrl}` });
                          } else {
                            await navigator.clipboard.writeText(`${window.location.origin}${shareUrl}`);
                          }
                        } catch (e) {
                          console.error('Share failed', e);
                        }
                      }}
                    >
                      <Share2 size={16} /> {shareUrl ? 'COMPARTIR' : 'ENLACE PENDIENTE'}
                    </button>
                    <button 
                      className="px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-lg flex items-center justify-center transition-colors"
                      onClick={() => {
                        const link = document.createElement('a');
                        link.href = userImage;
                        link.download = 'bio-card.jpg';
                        link.click();
                      }}
                    >
                      <Download size={18} />
                    </button>
                </div>
            </div>
        </div>
    );
};
