import React, { useEffect, useRef, useState } from 'react';
import { Mic, MicOff, X, Activity, AlertCircle } from 'lucide-react';
import { ai } from '../services/geminiService';
import { Modality, LiveServerMessage } from '@google/genai';

// Simple Audio Utils
function decode(base64: string) {
  const binaryString = atob(base64);
  const len = binaryString.length;
  const bytes = new Uint8Array(len);
  for (let i = 0; i < len; i++) {
    bytes[i] = binaryString.charCodeAt(i);
  }
  return bytes;
}

function encode(bytes: Uint8Array) {
  let binary = '';
  const len = bytes.byteLength;
  for (let i = 0; i < len; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

function createBlob(data: Float32Array): { data: string; mimeType: string } {
  const l = data.length;
  const int16 = new Int16Array(l);
  for (let i = 0; i < l; i++) {
    int16[i] = data[i] * 32768;
  }
  return {
    data: encode(new Uint8Array(int16.buffer)),
    mimeType: 'audio/pcm;rate=16000',
  };
}

async function decodeAudioData(data: Uint8Array, ctx: AudioContext, sampleRate: number, numChannels: number): Promise<AudioBuffer> {
    const dataInt16 = new Int16Array(data.buffer);
    const frameCount = dataInt16.length / numChannels;
    const buffer = ctx.createBuffer(numChannels, frameCount, sampleRate);
  
    for (let channel = 0; channel < numChannels; channel++) {
      const channelData = buffer.getChannelData(channel);
      for (let i = 0; i < frameCount; i++) {
        channelData[i] = dataInt16[i * numChannels + channel] / 32768.0;
      }
    }
    return buffer;
}

interface LiveSessionProps {
    onClose: () => void;
}

export const LiveSession: React.FC<LiveSessionProps> = ({ onClose }) => {
    const [connected, setConnected] = useState(false);
    const [isMuted, setIsMuted] = useState(false);
    const [error, setError] = useState<string | null>(null);
    
    // Use a ref for muting to access latest value inside closures
    const isMutedRef = useRef(false);
    
    const outputContextRef = useRef<AudioContext | null>(null);
    const inputContextRef = useRef<AudioContext | null>(null);
    const streamRef = useRef<MediaStream | null>(null);
    const nextStartTimeRef = useRef<number>(0);
    const sourcesRef = useRef<Set<AudioBufferSourceNode>>(new Set());

    useEffect(() => {
        isMutedRef.current = isMuted;
    }, [isMuted]);

    useEffect(() => {
        if (!ai || !(ai as any).live) {
            setError('Live session no disponible en esta versión');
            return;
        }
        let active = true;
        let sessionToClose: any = null;
        
        const init = async () => {
            try {
                // Initialize contexts
                const inputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 16000});
                const outputAudioContext = new (window.AudioContext || (window as any).webkitAudioContext)({sampleRate: 24000});
                
                // Ensure audio context is running (fixes autoplay policy issues)
                if (outputAudioContext.state === 'suspended') {
                    await outputAudioContext.resume();
                }

                inputContextRef.current = inputAudioContext;
                outputContextRef.current = outputAudioContext;

                const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
                streamRef.current = stream;
                
                const sessionPromise = ai.live.connect({
                    model: 'gemini-2.5-flash-native-audio-preview-09-2025',
                    callbacks: {
                        onopen: () => {
                            if (!active) return;
                            setConnected(true);
                            // Setup input stream
                            const source = inputAudioContext.createMediaStreamSource(stream);
                            const scriptProcessor = inputAudioContext.createScriptProcessor(4096, 1, 1);
                            
                            scriptProcessor.onaudioprocess = (e) => {
                                // Check the ref, not the state variable, to avoid closure staleness
                                if (isMutedRef.current) return;
                                
                                const inputData = e.inputBuffer.getChannelData(0);
                                const pcmBlob = createBlob(inputData);
                                sessionPromise.then(session => session.sendRealtimeInput({ media: pcmBlob }));
                            };
                            
                            source.connect(scriptProcessor);
                            scriptProcessor.connect(inputAudioContext.destination);
                        },
                        onmessage: async (message: LiveServerMessage) => {
                             const base64Audio = message.serverContent?.modelTurn?.parts[0]?.inlineData?.data;
                             
                             if (base64Audio && outputAudioContext.state === 'running') {
                                nextStartTimeRef.current = Math.max(nextStartTimeRef.current, outputAudioContext.currentTime);
                                const audioBuffer = await decodeAudioData(
                                    decode(base64Audio),
                                    outputAudioContext,
                                    24000,
                                    1
                                );
                                const source = outputAudioContext.createBufferSource();
                                source.buffer = audioBuffer;
                                source.connect(outputAudioContext.destination);
                                source.addEventListener('ended', () => sourcesRef.current.delete(source));
                                source.start(nextStartTimeRef.current);
                                nextStartTimeRef.current += audioBuffer.duration;
                                sourcesRef.current.add(source);
                             }
                             
                             if (message.serverContent?.interrupted) {
                                 sourcesRef.current.forEach(s => s.stop());
                                 sourcesRef.current.clear();
                                 nextStartTimeRef.current = 0;
                             }
                        },
                        onclose: () => { 
                            if (active) {
                                setConnected(false); 
                                onClose(); 
                            }
                        },
                        onerror: (e) => { 
                            console.error(e); 
                            if (active) setError("Connection Failed");
                        }
                    },
                    config: {
                        responseModalities: [Modality.AUDIO],
                        speechConfig: { voiceConfig: { prebuiltVoiceConfig: { voiceName: 'Kore' } } },
                        systemInstruction: "You are ORACLE, a futuristic bio-optimization AI. Keep responses concise and scientific."
                    }
                });
                
                // Store session for cleanup if needed (though SDK handles most)
                sessionPromise.then(s => { sessionToClose = s; });

            } catch (err) {
                console.error("Live init failed", err);
                if (active) setError("Microphone or API Error");
            }
        };

        init();

        return () => {
            active = false;
            // Cleanup audio resources
            streamRef.current?.getTracks().forEach(t => t.stop());
            inputContextRef.current?.close();
            outputContextRef.current?.close();
            sourcesRef.current.forEach(s => {
                try { s.stop(); } catch(e) {}
            });
            // Try to close session if it exists
            if (sessionToClose) {
                // The SDK might not expose a direct close on the session object easily or it's auto handled, 
                // but checking connection state via flags is key.
            }
        };
    }, []);

    return (
        <div className="absolute inset-0 bg-black/90 z-[100] flex flex-col items-center justify-center backdrop-blur-xl animate-in fade-in">
             <div className="w-64 h-64 rounded-full border border-cyan-500/30 flex items-center justify-center relative">
                 {error ? (
                    <div className="relative z-10 text-center text-red-400">
                        <AlertCircle className="w-16 h-16 mx-auto mb-4" />
                        <p className="font-mono text-xs tracking-widest">{error}</p>
                        <button onClick={onClose} className="mt-4 px-4 py-2 border border-red-500/50 rounded hover:bg-red-500/20">ABORT</button>
                    </div>
                 ) : (
                    <>
                        <div className={`absolute inset-0 bg-cyan-500/10 rounded-full ${connected ? 'animate-ping' : ''}`} />
                        <div className="relative z-10 text-center">
                            <Activity className={`w-16 h-16 mx-auto mb-4 ${connected ? 'text-cyan-400' : 'text-slate-600'}`} />
                            <p className="font-mono text-xs tracking-widest text-cyan-500">
                                {connected ? "LIVE UPLINK ACTIVE" : "ESTABLISHING CONNECTION..."}
                            </p>
                        </div>
                    </>
                 )}
             </div>
             
             {!error && (
                 <div className="mt-12 flex gap-6">
                     <button onClick={() => setIsMuted(!isMuted)} className={`p-4 rounded-full transition-colors ${isMuted ? 'bg-red-500 text-white' : 'bg-slate-800 hover:bg-slate-700 text-white'}`}>
                         {isMuted ? <MicOff /> : <Mic />}
                     </button>
                     <button onClick={onClose} className="p-4 rounded-full bg-red-500/20 hover:bg-red-500/40 text-red-400 transition-colors">
                         <X />
                     </button>
                 </div>
             )}
        </div>
    );
};
