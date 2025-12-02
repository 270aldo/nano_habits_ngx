import React, { useState, useEffect, useRef } from 'react';
import { Volume2, VolumeX, Minimize2, Sparkles, ArrowRight, ShieldCheck, Loader2, Globe, Brain, Mic } from 'lucide-react';
import { UserData, Message } from '../types';
import { chatWithOracle, generateDeepProtocol, searchBioTrends } from '../services/geminiService';
import { LiveSession } from './LiveSession';

interface AgentWidgetProps {
  userData: UserData;
  onClose: () => void;
  bioAnalysis?: string;
}

export const AgentWidget: React.FC<AgentWidgetProps> = ({ userData, onClose, bioAnalysis }) => {
  const [messages, setMessages] = useState<Message[]>([
    { role: 'agent', text: 'Conectando con el Núcleo ORACLE (Gemini 3.0)...', type: 'status' }
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(false);
  const [searchMode, setSearchMode] = useState(false);
  const [liveMode, setLiveMode] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const speakText = (text: string) => {
    if (!voiceEnabled || typeof window === 'undefined') return;
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.pitch = 0.8;
    utterance.rate = 1.1;
    utterance.volume = 0.8;
    const voices = window.speechSynthesis.getVoices();
    const esVoice = voices.find(v => v.lang.includes('es'));
    if (esVoice) utterance.voice = esVoice;
    window.speechSynthesis.speak(utterance);
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, isTyping]);

  useEffect(() => {
    if (bioAnalysis) {
        setMessages(prev => [...prev, { role: 'agent', text: `Bio-Scan Complete: ${bioAnalysis}` }]);
    }
  }, [bioAnalysis]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setIsTyping(true);
    
    let replyText = "";
    let sources: any[] = [];

    if (searchMode) {
        const res = await searchBioTrends(userMsg);
        replyText = res.text;
        sources = res.sources || [];
    } else {
        // Pass full message history structure to service
        const res = await chatWithOracle(messages, userMsg);
        replyText = res.text;
    }
    
    setIsTyping(false);
    
    // Process sources for display
    let sourceText = "";
    if (sources.length > 0) {
        sourceText = "\n\nSOURCES:\n" + sources.map(s => {
           if (s.web?.uri) return `• [${s.web.title}](${s.web.uri})`;
           return "";
        }).join('\n');
    }

    setMessages(prev => [...prev, { 
        role: 'agent', 
        text: replyText + sourceText, 
        action: !searchMode && replyText.toLowerCase().includes("protocolo") 
    }]);
    
    speakText(replyText);
  };

  const handleGenerateDeepProtocol = async () => {
      setMessages(prev => [...prev, { role: 'user', text: "INITIATE DEEP PROTOCOL GENERATION (THINKING MODE)" }]);
      setIsTyping(true);
      // Use Thinking Mode
      const p = await generateDeepProtocol(userData);
      setIsTyping(false);
      setMessages(prev => [...prev, { role: 'agent', text: p, type: 'protocol' }]);
  };

  if (liveMode) {
      return <LiveSession onClose={() => setLiveMode(false)} />;
  }

  return (
    <div className="fixed bottom-0 right-0 md:bottom-8 md:right-8 w-full md:w-[400px] z-50 animate-in slide-in-from-bottom-20 duration-500">
       <div className="glass-panel border-cyan-500/20 shadow-[0_0_50px_rgba(0,0,0,0.8)] overflow-hidden flex flex-col h-[600px] md:rounded-lg">
          <div className="bg-black/40 p-3 border-b border-white/5 flex justify-between items-center backdrop-blur-md">
             <div className="flex items-center gap-3">
                <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                <span className="text-xs font-mono tracking-widest text-emerald-400 flex items-center gap-2">ORACLE_AI 3.0 <Sparkles size={10}/></span>
             </div>
             <div className="flex gap-2">
                 <button 
                    onClick={() => setLiveMode(true)} 
                    disabled={typeof navigator === 'undefined' || !navigator.mediaDevices}
                    className={`p-1.5 rounded-md ${(typeof navigator === 'undefined' || !navigator.mediaDevices) ? 'text-slate-600 cursor-not-allowed' : 'text-red-400 hover:bg-red-500/20'}`}
                    title="Start Live Voice Session (próximamente)"
                 >
                    <Mic size={14} />
                 </button>
                 <button onClick={() => setVoiceEnabled(!voiceEnabled)} className={`p-1.5 rounded-md transition-colors ${voiceEnabled ? 'bg-cyan-500/20 text-cyan-400' : 'text-slate-600 hover:text-slate-400'}`}>
                    {voiceEnabled ? <Volume2 size={14}/> : <VolumeX size={14}/>}
                 </button>
                 <button onClick={onClose} className="text-slate-500 hover:text-white"><Minimize2 size={14}/></button>
             </div>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gradient-to-b from-black/80 to-black/90">
             {messages.map((m, i) => (
                m.type === 'status' ? (
                  <div key={i} className="text-center py-2">
                    <span className="text-[10px] font-mono text-cyan-900 bg-cyan-500/10 px-2 py-1 rounded border border-cyan-900/30">{m.text}</span>
                  </div>
                ) : (
                  <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                    <div className={`max-w-[90%] p-3 text-sm font-light ${m.role === 'user' ? 'bg-cyan-900/20 border border-cyan-500/30 text-cyan-100 rounded-lg rounded-tr-none' : m.type === 'protocol' ? 'bg-emerald-900/20 border border-emerald-500/30 text-emerald-100 rounded-lg' : 'bg-white/5 border border-white/10 text-slate-200 rounded-lg rounded-tl-none'}`}>
                        {m.type === 'protocol' ? (
                            <div className="font-mono text-xs whitespace-pre-line">
                                <strong className="block mb-2 text-emerald-400 flex items-center gap-2"><Brain size={12}/> /// DEEP THINKING PROTOCOL ///</strong>
                                {m.text}
                            </div>
                        ) : (
                            <div className="whitespace-pre-wrap">{m.text}</div>
                        )}
                        
                        {m.action && !m.type && (
                            <button onClick={handleGenerateDeepProtocol} className="mt-3 w-full border border-emerald-500/50 bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 py-2 text-xs font-mono tracking-wide flex items-center justify-center gap-2 transition-colors">
                                <ShieldCheck size={12} /> GENERATE DEEP PROTOCOL
                            </button>
                        )}
                    </div>
                  </div>
                )
             ))}
             {isTyping && <div className="text-xs text-slate-600 font-mono animate-pulse ml-2 flex items-center gap-2"><Loader2 size={10} className="animate-spin"/> ORACLE PROCESSING...</div>}
             <div ref={messagesEndRef} />
          </div>
          <div className="p-3 bg-black border-t border-white/10 flex flex-col gap-2">
             <div className="flex gap-2">
                 <button 
                    onClick={() => setSearchMode(!searchMode)}
                    className={`px-3 py-1 text-[10px] font-mono border rounded flex items-center gap-1 ${searchMode ? 'border-cyan-500 text-cyan-400 bg-cyan-500/10' : 'border-slate-800 text-slate-500'}`}
                 >
                    <Globe size={10} /> SEARCH GROUNDING
                 </button>
             </div>
             <div className="flex gap-2">
                <input 
                    value={input} 
                    onChange={(e) => setInput(e.target.value)} 
                    onKeyDown={(e) => e.key === 'Enter' && handleSend()} 
                    placeholder={searchMode ? "Query Bio-Database..." : "Consult Oracle..."}
                    className="flex-1 bg-white/5 border border-white/10 px-3 py-2 text-sm text-white focus:outline-none focus:border-cyan-500/50 transition-colors placeholder:text-slate-700 font-mono" 
                />
                <button onClick={handleSend} className="bg-cyan-900/30 border border-cyan-500/30 text-cyan-400 w-10 flex items-center justify-center hover:bg-cyan-500/20 hover:text-white transition-colors">
                <ArrowRight size={16} />
                </button>
             </div>
          </div>
       </div>
    </div>
  );
};
