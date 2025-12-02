import React, { useState } from 'react';
import { Utensils, Move, Brain } from 'lucide-react';
import { UserData } from '../types';
import { LabButton } from './LabButton';

interface TruthLogProps {
  onComplete: (data: UserData) => void;
}

export const TruthLog: React.FC<TruthLogProps> = ({ onComplete }) => {
  const [step, setStep] = useState(0);
  const [formData, setFormData] = useState<UserData>({ 
    sleep: 6, 
    stress: 5, 
    focus: 'disperso', 
    nutrition: 'promedio', 
    activity: 'sedentario' 
  });

  const triggerHaptic = (val: number) => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(val);
  };

  const updateData = <K extends keyof UserData>(key: K, value: UserData[K]) => {
    triggerHaptic(10);
    setFormData({ ...formData, [key]: value });
  };

  const handleNext = () => {
    if (step < 4) setStep(step + 1);
    else onComplete(formData);
  };

  const renderInput = () => {
    switch (step) {
      case 0: // Sleep
        return (
          <div className="w-full py-8">
            <input 
              type="range" min="3" max="10" step="1" 
              value={formData.sleep} 
              onChange={(e) => updateData('sleep', parseInt(e.target.value))} 
              className="w-full" 
            />
            <div className="flex justify-between mt-4 font-mono text-[10px] text-slate-500 uppercase tracking-widest">
              <span>Zombie</span><span>Optimizado</span>
            </div>
          </div>
        );
      case 1: // Stress
        return (
          <div className="w-full py-8">
            <input 
              type="range" min="1" max="10" step="1" 
              value={formData.stress} 
              onChange={(e) => updateData('stress', parseInt(e.target.value))} 
              className="w-full accent-red-500" 
            />
            <div className="flex justify-between mt-4 font-mono text-[10px] text-slate-500 uppercase tracking-widest">
              <span>Zen</span><span className="text-red-400">Burnout</span>
            </div>
          </div>
        );
      case 2: // Nutrition
        return (
          <div className="grid grid-cols-1 gap-2 mt-4">
            {['Procesada/Rápida', 'Promedio', 'Balanceada', 'Bio-Hack/Limpia'].map((opt) => (
              <button 
                key={opt} 
                onClick={() => updateData('nutrition', opt)} 
                className={`p-4 border text-xs font-mono uppercase tracking-widest text-left transition-all ${
                  formData.nutrition === opt ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400' : 'bg-transparent border-slate-800 text-slate-500 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">{opt} {formData.nutrition === opt && <Utensils size={14} />}</div>
              </button>
            ))}
          </div>
        );
      case 3: // Activity
        return (
          <div className="grid grid-cols-1 gap-2 mt-4">
            {['Sedentario (Silla)', 'Moderado (Caminar)', 'Activo (Gym 3x)', 'Atleta (Gym 5x+)'].map((opt) => (
              <button 
                key={opt} 
                onClick={() => updateData('activity', opt)} 
                className={`p-4 border text-xs font-mono uppercase tracking-widest text-left transition-all ${
                  formData.activity === opt ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400' : 'bg-transparent border-slate-800 text-slate-500 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">{opt} {formData.activity === opt && <Move size={14} />}</div>
              </button>
            ))}
          </div>
        );
      case 4: // Focus
        return (
          <div className="grid grid-cols-1 gap-2 mt-4">
            {['Niebla Mental', 'Disperso', 'Funcional', 'Laser Focus'].map((opt) => (
              <button 
                key={opt} 
                onClick={() => updateData('focus', opt)} 
                className={`p-4 border text-xs font-mono uppercase tracking-widest text-left transition-all ${
                  formData.focus === opt ? 'bg-cyan-500/10 border-cyan-500 text-cyan-400' : 'bg-transparent border-slate-800 text-slate-500 hover:border-slate-600'
                }`}
              >
                <div className="flex items-center justify-between">{opt} {formData.focus === opt && <Brain size={14} />}</div>
              </button>
            ))}
          </div>
        );
      default: return null;
    }
  };

  const getStepInfo = () => {
    const titles = ["RECUPERACIÓN NOCTURNA", "CARGA DE ESTRÉS", "COMBUSTIBLE / DIETA", "MOVIMIENTO DIARIO", "CLARIDAD MENTAL"];
    const values = [`${formData.sleep} HORAS`, `NIVEL ${formData.stress}/10`, formData.nutrition.toUpperCase(), formData.activity.toUpperCase(), formData.focus.toUpperCase()];
    return { title: titles[step], val: values[step] };
  };

  const { title, val } = getStepInfo();

  return (
    <div className="max-w-md w-full mx-auto glass-panel p-8 relative animate-in slide-in-from-bottom-8 duration-500 mt-10">
      <div className="absolute top-0 left-0 w-4 h-4 border-t border-l border-cyan-500/50" />
      <div className="absolute top-0 right-0 w-4 h-4 border-t border-r border-cyan-500/50" />
      <div className="absolute bottom-0 left-0 w-4 h-4 border-b border-l border-cyan-500/50" />
      <div className="absolute bottom-0 right-0 w-4 h-4 border-b border-r border-cyan-500/50" />
      
      <div className="mb-8 flex justify-between items-end border-b border-white/10 pb-4">
        <div>
          <p className="text-[10px] font-mono text-cyan-500 mb-1">BIOMARCADOR 0{step + 1}</p>
          <h2 className="text-2xl font-bold text-white tracking-tight">{title}</h2>
        </div>
        <div className="text-right">
          <p className="text-xl font-mono text-white text-right max-w-[100px] leading-tight">{val}</p>
        </div>
      </div>
      
      <div className="min-h-[180px] flex flex-col justify-center">{renderInput()}</div>
      
      <div className="mt-8 pt-4 border-t border-white/10 flex items-center justify-between">
         <div className="flex gap-1">
           {[0,1,2,3,4].map(i => (
             <div key={i} className={`h-1 w-6 transition-colors ${i <= step ? 'bg-cyan-500' : 'bg-slate-800'}`}/>
           ))}
         </div>
         <LabButton onClick={handleNext}>{step < 4 ? 'CONFIRMAR' : 'PROCESAR DATOS'}</LabButton>
      </div>
    </div>
  );
};