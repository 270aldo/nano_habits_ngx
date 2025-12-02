import React from 'react';

interface LabButtonProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent) => void;
  variant?: 'primary' | 'secondary' | 'magic';
  className?: string;
  disabled?: boolean;
}

export const LabButton: React.FC<LabButtonProps> = ({ children, onClick, variant = 'primary', className = '', disabled = false }) => {
  const base = "relative px-8 py-3 font-mono text-sm tracking-widest transition-all duration-300 group overflow-hidden border cursor-pointer select-none flex items-center justify-center gap-2";
  
  const variants = {
    primary: "border-cyan-500/50 text-cyan-400 hover:bg-cyan-500/10 hover:border-cyan-400 hover:text-cyan-300 disabled:opacity-50 disabled:cursor-not-allowed",
    secondary: "border-white/10 text-slate-400 hover:border-white/30 hover:text-white bg-black/40",
    magic: "border-purple-500/50 text-purple-300 hover:bg-purple-500/10 hover:border-purple-400 hover:text-white"
  };

  const triggerHaptic = () => {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(15);
    }
  };

  const handleClick = (e: React.MouseEvent) => {
    triggerHaptic();
    onClick && onClick(e);
  };

  return (
    <button onClick={handleClick} disabled={disabled} className={`${base} ${variants[variant]} ${className}`}>
      <span className="relative z-10 flex items-center justify-center gap-2">{children}</span>
      {/* Corner accents */}
      <div className="absolute top-0 left-0 w-2 h-2 border-t border-l border-current opacity-50" />
      <div className="absolute bottom-0 right-0 w-2 h-2 border-b border-r border-current opacity-50" />
    </button>
  );
};