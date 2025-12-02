import React, { useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { getResult } from '../services/geminiService';
import { LabButton } from '../components/LabButton';
import { Share2, Loader2, AlertTriangle, Check, Link2 } from 'lucide-react';

interface ResultPayload {
  id: string;
  userData: any;
  bioAnalysis?: string;
  bioAgeDecay: number;
  bioAgeOptimized: number;
  createdAt: string;
  imageDecay?: string;
  imageOptimized?: string;
}

export const SharedResult: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const [data, setData] = useState<ResultPayload | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);

  const shareUrl = useMemo(() => (id ? `${window.location.origin}/r/${id}` : window.location.href), [id]);

  useEffect(() => {
    const fetchResult = async () => {
      try {
        if (!id) return;
        const res = await getResult(id);
        if (!res) throw new Error('No se encontró el resultado');
        setData(res);
        document.title = `NGX Labs | Resultado ${id}`;
      } catch (e) {
        setError(e instanceof Error ? e.message : 'No se pudo cargar la proyección');
      } finally {
        setLoading(false);
      }
    };
    fetchResult();
  }, [id]);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch (e) {
      console.error('Copy failed', e);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-slate-200">
        <div className="flex items-center gap-3 text-sm font-mono text-slate-400">
          <Loader2 className="animate-spin" size={18} />
          Sincronizando con ORACLE...
        </div>
      </div>
    );
  }

  if (error || !data) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-black text-slate-200 p-6 text-center">
        <div className="max-w-md space-y-4">
          <AlertTriangle className="w-10 h-10 text-red-400 mx-auto" />
          <p className="text-lg font-semibold">No se pudo cargar el resultado</p>
          <p className="text-slate-500 text-sm">{error}</p>
          <a href="/" className="text-cyan-400 underline">Volver al inicio</a>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-black text-slate-200 flex items-center justify-center p-6">
      <div className="w-full max-w-md glass-panel border border-slate-800 rounded-2xl overflow-hidden shadow-2xl">
        <div className="p-4 border-b border-white/5 flex items-center justify-between">
          <div>
            <p className="text-[10px] font-mono text-cyan-500">RESULT ID</p>
            <p className="text-sm font-mono text-white">{id}</p>
          </div>
          <div className="text-right text-xs text-slate-500">{new Date(data.createdAt).toLocaleString()}</div>
        </div>

        <div className="p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs text-red-400 uppercase">Ruta Actual</p>
              <p className="text-3xl font-bold text-white">{data.bioAgeDecay} años bio</p>
            </div>
            <div className="text-2xl text-slate-600">→</div>
            <div className="text-right">
              <p className="text-xs text-cyan-400 uppercase">Ruta NGX</p>
              <p className="text-3xl font-bold text-white">{data.bioAgeOptimized} años bio</p>
            </div>
          </div>

          {data.bioAnalysis && (
            <div className="p-3 rounded-xl bg-slate-900 border border-slate-800 text-sm text-slate-300">
              {data.bioAnalysis}
            </div>
          )}

          <div className="text-xs text-slate-500">
            Hábitos: sueño {data.userData.sleep}h · estrés {data.userData.stress}/10 · dieta {data.userData.nutrition} · actividad {data.userData.activity} · foco {data.userData.focus}
          </div>

          <LabButton variant="secondary" className="w-full justify-center" onClick={handleCopy}>
            {copied ? <Check size={14} /> : <Share2 size={14} />}
            {copied ? 'Enlace copiado' : 'Copiar enlace'}
          </LabButton>

          <a href="/" className="block text-center text-sm text-cyan-400 underline">Crear mi propia proyección</a>
        </div>
      </div>
    </div>
  );
};

export default SharedResult;
