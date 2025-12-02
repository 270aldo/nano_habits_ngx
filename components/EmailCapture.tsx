import React, { useState } from 'react';
import { Mail, Lock, Sparkles, ArrowRight, Loader2, AlertCircle } from 'lucide-react';
import { LabButton } from './LabButton';

interface EmailCaptureProps {
  onSubmit: (email: string) => void;
  onSkip?: () => void;
  bioAgeDecay: number;
  bioAgeOptimized: number;
  isLoading?: boolean;
  serverError?: string | null;
}

const EmailCapture: React.FC<EmailCaptureProps> = ({
  onSubmit,
  onSkip,
  bioAgeDecay,
  bioAgeOptimized,
  isLoading = false,
  serverError = null
}) => {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [focused, setFocused] = useState(false);

  const ageDifference = bioAgeDecay - bioAgeOptimized;

  const validateEmail = (email: string): boolean => {
    const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return regex.test(email);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (!email.trim()) {
      setError('Ingresa tu email para continuar');
      return;
    }

    if (!validateEmail(email)) {
      setError('Email inv\u00e1lido. Verifica el formato.');
      return;
    }

    if (navigator.vibrate) navigator.vibrate(30);
    onSubmit(email.toLowerCase().trim());
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-6 animate-in fade-in duration-700">
      {/* Background Effects */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-b from-black via-slate-950 to-black" />
        <div className="absolute inset-0 opacity-20">
          <div className="grid-background" />
        </div>
      </div>

      {/* Main Card */}
      <div className="w-full max-w-md">
        {/* Teaser Stats */}
        <div className="mb-8 text-center">
          <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cyan-500/10 border border-cyan-500/30 mb-6">
            <Sparkles className="w-4 h-4 text-cyan-400" />
            <span className="text-cyan-400 text-sm font-medium">AN\u00c1LISIS COMPLETADO</span>
          </div>

          <h1 className="text-3xl font-bold text-white mb-3">
            Tu Proyecci\u00f3n Est\u00e1 Lista
          </h1>

          {/* Age Preview (Blurred) */}
          <div className="relative mt-6 p-6 rounded-2xl bg-slate-900/50 border border-slate-700/50 overflow-hidden">
            {/* Blur Overlay */}
            <div className="absolute inset-0 backdrop-blur-md bg-black/30 z-10 flex items-center justify-center">
              <Lock className="w-8 h-8 text-slate-500" />
            </div>

            {/* Blurred Content */}
            <div className="flex justify-between items-center opacity-50">
              <div className="text-left">
                <p className="text-xs text-red-400 uppercase tracking-wider">Ruta Actual</p>
                <p className="text-4xl font-bold text-red-400 blur-sm">{bioAgeDecay}</p>
                <p className="text-xs text-slate-500">a\u00f1os bio</p>
              </div>
              <div className="text-2xl text-slate-600">→</div>
              <div className="text-right">
                <p className="text-xs text-cyan-400 uppercase tracking-wider">Ruta NGX</p>
                <p className="text-4xl font-bold text-cyan-400 blur-sm">{bioAgeOptimized}</p>
                <p className="text-xs text-slate-500">a\u00f1os bio</p>
              </div>
            </div>
          </div>

          <p className="mt-4 text-slate-400 text-sm">
            Podr\u00edas ganar <span className="text-cyan-400 font-bold">{ageDifference} a\u00f1os</span> de edad biol\u00f3gica
          </p>
        </div>

        {/* Email Form */}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="relative">
            <div className={`
              relative rounded-xl overflow-hidden transition-all duration-300
              ${focused ? 'ring-2 ring-cyan-500/50' : ''}
              ${error ? 'ring-2 ring-red-500/50' : ''}
            `}>
              <div className="absolute inset-y-0 left-0 flex items-center pl-4 pointer-events-none">
                <Mail className={`w-5 h-5 ${error ? 'text-red-400' : 'text-slate-500'}`} />
              </div>
              <input
                type="email"
                value={email}
                onChange={(e) => {
                  setEmail(e.target.value);
                  if (error) setError('');
                }}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
                placeholder="tu@email.com"
                disabled={isLoading}
                className={`
                  w-full bg-slate-900/80 border border-slate-700/50
                  text-white placeholder:text-slate-500
                  py-4 pl-12 pr-4 rounded-xl
                  focus:outline-none focus:border-cyan-500/50
                  disabled:opacity-50 disabled:cursor-not-allowed
                  transition-all duration-300
                `}
              />
            </div>

            {/* Error Message */}
            {error && (
              <div className="flex items-center gap-2 mt-2 text-red-400 text-sm animate-in slide-in-from-top-2">
                <AlertCircle className="w-4 h-4" />
                <span>{error}</span>
              </div>
            )}
          </div>

        <LabButton
          variant="primary"
          className="w-full py-4 text-lg"
          disabled={isLoading}
          onClick={handleSubmit}
          >
            {isLoading ? (
              <>
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>PROCESANDO...</span>
              </>
            ) : (
              <>
                <span>VER MI PROYECCI\u00d3N</span>
                <ArrowRight className="w-5 h-5" />
              </>
            )}
          </LabButton>
        </form>

        {/* Server-side error */}
        {(serverError || error) && (
          <div className="mt-4 flex items-center gap-2 text-red-400 text-sm">
            <AlertCircle className="w-4 h-4" />
            <span>{serverError || error}</span>
          </div>
        )}

        {/* Trust Indicators */}
        <div className="mt-6 flex flex-col items-center gap-3 text-center">
          <div className="flex items-center gap-2 text-slate-500 text-xs">
            <Lock className="w-3 h-3" />
            <span>Tus datos est\u00e1n seguros. Sin spam.</span>
          </div>

          {/* Social Proof */}
          <p className="text-slate-600 text-xs">
            +2,847 personas ya descubrieron su edad biol\u00f3gica
          </p>
        </div>

        {/* Skip Option (optional) */}
        {onSkip && (
          <button
            onClick={onSkip}
            className="mt-6 w-full text-center text-slate-600 hover:text-slate-400 text-sm transition-colors"
          >
            Quiz\u00e1s luego →
          </button>
        )}
      </div>

      {/* Footer Branding */}
      <div className="fixed bottom-4 left-0 right-0 text-center">
        <p className="text-slate-700 text-xs tracking-widest">NGX LABS // NANO_HABITS</p>
      </div>
    </div>
  );
};

export default EmailCapture;
