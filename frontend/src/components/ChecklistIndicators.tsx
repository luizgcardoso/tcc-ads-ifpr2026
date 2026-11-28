import React from 'react';
import { Check } from 'lucide-react';

interface ChecklistIndicatorsProps {
  consultasRealizadas: number;
  totalConsultas?: number;
  visitasRealizadas: number;
  totalVisitas?: number;
}

export const ChecklistIndicators: React.FC<ChecklistIndicatorsProps> = ({
  consultasRealizadas,
  totalConsultas = 7,
  visitasRealizadas,
  totalVisitas = 3,
}) => {
  return (
    <div className="space-y-3 bg-slate-50 dark:bg-slate-900/90 border border-slate-200 dark:border-slate-700/80 rounded-xl p-3.5">
      <div>
        <div className="flex justify-between items-center text-xs mb-1.5">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Consultas Realizadas
          </span>
          <span className="font-bold text-[#168821] dark:text-teal-400">
            {consultasRealizadas} / {totalConsultas}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalConsultas }).map((_, i) => {
            const atingida = i < consultasRealizadas;
            return (
              <div
                key={i}
                className={`flex-1 h-7 rounded-md flex items-center justify-center text-[11px] font-bold border transition-colors ${
                  atingida
                    ? 'bg-[#168821] dark:bg-teal-600 border-emerald-700 dark:border-teal-500 text-white'
                    : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                }`}
                title={`Consulta ${i + 1} ${atingida ? 'Concluída' : 'Pendente'}`}
              >
                {atingida ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : i + 1}
              </div>
            );
          })}
        </div>
      </div>

      <div>
        <div className="flex justify-between items-center text-xs mb-1.5">
          <span className="font-semibold text-slate-700 dark:text-slate-300">
            Visitas de ACS Realizadas
          </span>
          <span className="font-bold text-[#168821] dark:text-teal-400">
            {visitasRealizadas} / {totalVisitas}
          </span>
        </div>
        <div className="flex items-center gap-1.5">
          {Array.from({ length: totalVisitas }).map((_, i) => {
            const atingida = i < visitasRealizadas;
            return (
              <div
                key={i}
                className={`flex-1 h-7 rounded-md flex items-center justify-center text-[11px] font-bold border transition-colors ${
                  atingida
                    ? 'bg-[#168821] dark:bg-teal-600 border-emerald-700 dark:border-teal-500 text-white'
                    : 'bg-white dark:bg-slate-800 border-slate-300 dark:border-slate-700 text-slate-400 dark:text-slate-500'
                }`}
                title={`Visita ${i + 1} ${atingida ? 'Concluída' : 'Pendente'}`}
              >
                {atingida ? <Check className="w-3.5 h-3.5 stroke-[3]" /> : i + 1}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
};
