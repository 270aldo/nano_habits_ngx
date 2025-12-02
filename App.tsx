import React, { useState, useEffect, useMemo } from 'react';
import { Aperture } from 'lucide-react';
import { GlobalStyles } from './components/GlobalStyles';
import { HeroSection } from './components/HeroSection';
import { TruthLog } from './components/TruthLog';
import { ProcessingState } from './components/ProcessingState';
import { ResultsView } from './components/ResultsView';
import { AgentWidget } from './components/AgentWidget';
import { BioCard } from './components/BioCard';
import EmailCapture from './components/EmailCapture';
import { UserData, ViewState, ResultData } from './types';
import { getQuickStatus, captureLead, saveResult } from './services/geminiService';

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
  const [userEmail, setUserEmail] = useState<string | null>(null);
  const [resultData, setResultData] = useState<ResultData | null>(null);
  const [isCapturingLead, setIsCapturingLead] = useState(false);
  const [emailError, setEmailError] = useState<string | null>(null);

  // Fallback image if user doesn't upload one
  const defaultImage = "https://picsum.photos/800/1200";

  // Calculate biological ages based on user data
  const bioAges = useMemo(() => {
    if (!userData) return { decay: 37, optimized: 27 };
    const baseAge = 32;
    const penalty = (10 - userData.sleep) * 1.2
      + (userData.stress * 0.5)
      + (userData.nutrition.includes('Procesada') ? 3 : 0);
    return {
      decay: Math.round(baseAge + penalty),
      optimized: baseAge - 5
    };
  }, [userData]);

  useEffect(() => {
     getQuickStatus().then(setSystemStatus);
  }, []);

  // Handle email submission
  const handleEmailSubmit = async (email: string) => {
    setIsCapturingLead(true);
    setEmailError(null);
    try {
      // Capture lead
      const leadRes = await captureLead(email, userData || undefined, bioAnalysis);
      if (!leadRes.success) {
        throw new Error('No se pudo guardar tu email. Intenta nuevamente.');
      }
      setUserEmail(email);

      // Save result for deep linking
      if (userData) {
        const result = await saveResult({
          email,
          userData,
          bioAnalysis,
          bioAgeDecay: bioAges.decay,
          bioAgeOptimized: bioAges.optimized
        });
        if (result.success) {
          setResultData({
            id: result.id,
            email,
            userData,
            bioAnalysis,
            bioAgeDecay: bioAges.decay,
            bioAgeOptimized: bioAges.optimized,
            shareUrl: result.shareUrl
          });
        } else {
          setEmailError('No pudimos crear tu enlace de compartir, pero tu análisis está listo.');
        }
      }

      setView('results');
    } catch (error) {
      console.error('Lead capture failed:', error);
      setEmailError(error instanceof Error ? error.message : 'Error inesperado al guardar tu email');
    } finally {
      setIsCapturingLead(false);
    }
  };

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
               <ProcessingState onFinish={() => setView('emailCapture')} />
             </div>
           )}
           {view === 'emailCapture' && userData && (
             <EmailCapture
               onSubmit={handleEmailSubmit}
               bioAgeDecay={bioAges.decay}
               bioAgeOptimized={bioAges.optimized}
               isLoading={isCapturingLead}
               serverError={emailError}
             />
           )}
           {view === 'results' && userData && (
             <ResultsView
               userData={userData}
               userImage={userImage || defaultImage}
               userImageBase64={userImageBase64}
               userImageMime={userImageMime}
               onOpenChat={() => setShowAgent(true)}
               onOpenBioCard={() => setShowBioCard(true)}
               shareUrl={resultData?.shareUrl}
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
          shareUrl={resultData?.shareUrl}
        />
      )}
    </div>
  );
}
