import React from 'react';

export type NivelRisco = 'BAIXO' | 'MEDIO' | 'ALTO';

interface RiskProgressBarProps {
  nivel?: NivelRisco;
  rotuloCustomizado?: string;
  className?: string;
}

export const RiskProgressBar: React.FC<RiskProgressBarProps> = ({
  nivel = 'BAIXO',
  rotuloCustomizado,
  className = '',
}) => {
  const config = {
    BAIXO: {
      texto: rotuloCustomizado || 'Baixo Risco',
      corBarra: 'bg-teal-500',
      corFundo: 'bg-teal-50 border border-teal-300 dark:bg-teal-950/40 dark:border-teal-800/60',
    },
    MEDIO: {
      texto: rotuloCustomizado || 'Risco Habitual / Médio',
      corBarra: 'bg-amber-500',
      corFundo: 'bg-amber-50 border border-amber-300 dark:bg-amber-950/40 dark:border-amber-800/60',
    },
    ALTO: {
      texto: rotuloCustomizado || 'Alto Risco',
      corBarra: 'bg-red-500',
      corFundo: 'bg-red-50 border border-red-300 dark:bg-red-950/40 dark:border-red-800/60',
    },
  }[nivel];

  return (
    <div className={`space-y-1 ${className}`}>
      <div className="flex justify-between items-center text-[11px] font-semibold text-slate-600 dark:text-slate-400">
        <span className="uppercase tracking-wider">Classificação de Risco</span>
        <span className="text-slate-900 dark:text-white font-bold">{config.texto}</span>
      </div>

      <div
        className={`relative h-6 rounded-lg overflow-hidden flex items-center justify-center p-0.5 ${config.corFundo}`}
      >
        <div
          className={`absolute left-0 top-0 bottom-0 ${config.corBarra} opacity-90 rounded-md transition-all duration-500`}
          style={{ width: nivel === 'BAIXO' ? '100%' : nivel === 'MEDIO' ? '65%' : '100%' }}
        />
        <span className="relative z-10 text-xs font-black tracking-wide text-slate-950 uppercase">
          {config.texto}
        </span>
      </div>
    </div>
  );
};
