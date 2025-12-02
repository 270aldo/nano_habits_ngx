import React, { useState, useEffect } from 'react';
import { Aperture } from 'lucide-react';
import { GlobalStyles } from './components/GlobalStyles';
import { HeroSection } from './components/HeroSection';
import { TruthLog } from './components/TruthLog';
import { ProcessingState } from './components/ProcessingState';
import { ResultsView } from './components/ResultsView';
import { AgentWidget } from './components/AgentWidget';
import { BioCard } from './components/BioCard';
import { UserData, ViewState } from './types';
import { getQuickStatus } from './services/geminiService';

export default function App() {
  const [view, setView] = useState<ViewState>('hero');
  const [userData, setUserData] = useState<UserData | null>(null);
  const [userImage, setUserImage] = useState<string | null>(null);
  const [userImageBase64, setUserImageBase64] = useState<string | null>(null);
  const [userImageMime, setUserImageMime] = useState<string>('image/jpeg');
  const [bioAnalysis, setBioAnalysis] = useState<string | undefined>(undefined);
  const [showAgent, setShowAgent] = useState(false);
  const [showBioCard, setShowBioCard] = useState(false);
  const [systemStatus, setSystemStatus] = useState("SYSTEM ONLINE");
  
  // Fallback image if user doesn't upload one
  const defaultImage = "https://picsum.photos/800/1200";

  useEffect(() => {
     getQuickStatus().then(setSystemStatus);
  }, []);

  return (
    <div className="w-full h-screen bg-black text-slate-200 font-sans overflow-hidden relative selection:bg-cyan-500/30 selection:text-cyan-200">
      <GlobalStyles />
      
      {/* Background Ambience */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none perspective-[500px]">
        <div className="grid-bg opacity-40" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black" />
      </div>
      
      {/* Noise Texture */}
      <div className="absolute inset-0 opacity-[0.03] pointer-events-none" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=\'0 0 200 200\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cfilter id=\'noiseFilter\'%3E%3CfeTurbulence type=\'fractalNoise\' baseFrequency=\'0.85\' numOctaves=\'3\' stitchTiles=\'stitch\'/%3E%3C/filter%3E%3Crect width=\'100%25\' height=\'100%25\' filter=\'url(%23noiseFilter)\'/%3E%3C/svg%3E")' }} />
      
      <div className="relative z-10 w-full h-full flex flex-col">
        <header className="px-6 py-4 mt-6 flex justify-between items-center border-b border-white/5 bg-black/50 backdrop-blur-sm z-50">
           <div className="flex items-center gap-2 text-xs font-mono tracking-widest text-slate-300">
             <Aperture size={14} className="text-cyan-500" /> NGX_LABS
           </div>
           <div className="flex items-center gap-4 text-[10px] font-mono text-slate-600">
             <span className="hidden sm:inline">{systemStatus}</span>
             <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
           </div>
        </header>
        
        <main className="flex-1 relative flex flex-col">
           {view === 'hero' && (
             <HeroSection 
                onStart={() => setView('truthLog')} 
                onImageUpload={(img, base64, mime, analysis) => {
                    setUserImage(img);
                    setUserImageBase64(base64);
                    setUserImageMime(mime);
                    setBioAnalysis(analysis);
                }} 
             />
           )}
           {view === 'truthLog' && (
             <div className="flex-1 flex items-center justify-center p-4">
               <TruthLog onComplete={(data) => { setUserData(data); setView('processing'); }} />
             </div>
           )}
           {view === 'processing' && (
             <div className="flex-1 flex items-center justify-center p-4">
               <ProcessingState onFinish={() => setView('results')} />
             </div>
           )}
           {view === 'results' && userData && (
             <ResultsView 
               userData={userData} 
               userImage={userImage || defaultImage} 
               userImageBase64={userImageBase64}
               userImageMime={userImageMime}
               onOpenChat={() => setShowAgent(true)} 
               onOpenBioCard={() => setShowBioCard(true)} 
             />
           )}
        </main>
      </div>
      
      {showAgent && userData && (
        <AgentWidget 
            userData={userData} 
            bioAnalysis={bioAnalysis} 
            onClose={() => setShowAgent(false)} 
        />
      )}
      
      {showBioCard && userData && (
        <BioCard 
          userData={userData} 
          userImage={userImage || defaultImage} 
          onClose={() => setShowBioCard(false)} 
        />
      )}
    </div>
  );
}