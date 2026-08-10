import React, { useState } from 'react';
import { Calendar, AlertTriangle, ChevronRight, CheckCircle, Clock } from 'lucide-react';
import { Project, StageName, ProjectStatus } from '../types';

interface ProductionCalendarProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
}

const STAGE_ORDER: StageName[] = [
  'PREPRODUCCIÓN',
  'GRABACIÓN',
  'EDICIÓN',
  'REVISIÓN',
  'AJUSTES',
  'ENTREGA',
];

// Helper to determine stage index based on ProjectStatus
function getActiveStageIndex(status: ProjectStatus): number {
  switch (status) {
    case 'BORRADOR':
    case 'INFORMACIÓN INCOMPLETA':
    case 'LISTO PARA APROBACIÓN':
    case 'PENDIENTE DE APROBACIÓN':
      return -1; // Not started
    case 'APROBADO':
    case 'PREPRODUCCIÓN':
      return 0; // Preproducción
    case 'LISTO PARA GRABAR':
    case 'GRABACIÓN':
      return 1; // Grabación
    case 'EDICIÓN':
      return 2; // Edición
    case 'REVISIÓN':
      return 3; // Revisión
    case 'AJUSTES':
      return 4; // Ajustes
    case 'ENTREGADO':
      return 5; // Entrega
    default:
      return 0;
  }
}

export const ProductionCalendar: React.FC<ProductionCalendarProps> = ({
  projects,
  onSelectProject,
}) => {
  const [selectedMonth, setSelectedMonth] = useState<string>('2026-08');

  // Filter active projects that have valid stage dates
  const activeProjects = projects.filter((p) => p.estado !== 'ENTREGADO');

  // Detect stage overlaps across projects for August/September
  const detectConflicts = () => {
    const conflicts: { p1: Project; p2: Project; stage: StageName; dateRange: string }[] = [];

    for (let i = 0; i < activeProjects.length; i++) {
      for (let j = i + 1; j < activeProjects.length; j++) {
        const p1 = activeProjects[i];
        const p2 = activeProjects[j];

        if (!p1.planeacionFechas?.etapas || !p2.planeacionFechas?.etapas) continue;

        for (const stg1 of p1.planeacionFechas.etapas) {
          for (const stg2 of p2.planeacionFechas.etapas) {
            if (stg1.etapa === stg2.etapa && (stg1.etapa === 'GRABACIÓN' || stg1.etapa === 'EDICIÓN')) {
              if (!stg1.fechaInicio || !stg1.fechaTermino || !stg2.fechaInicio || !stg2.fechaTermino) continue;

              const s1 = new Date(stg1.fechaInicio).getTime();
              const e1 = new Date(stg1.fechaTermino).getTime();
              const s2 = new Date(stg2.fechaInicio).getTime();
              const e2 = new Date(stg2.fechaTermino).getTime();

              if (s1 <= e2 && e1 >= s2) {
                conflicts.push({
                  p1,
                  p2,
                  stage: stg1.etapa,
                  dateRange: `${stg1.fechaInicio} a ${stg1.fechaTermino}`,
                });
              }
            }
          }
        }
      }
    }
    return conflicts;
  };

  const detectedConflicts = detectConflicts();

  return (
    <div className="space-y-6 pb-16">
      {/* Top Banner (Thomas Wagner .Mx Eye-Care Dark Theme) */}
      <div className="bg-[#1e293b] rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center space-x-2 text-blue-400 text-xs font-bold uppercase tracking-widest mb-1">
            <Calendar className="w-4 h-4 text-blue-400" />
            <span>Control de Cronograma y Carga de Trabajo</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight">
            Carga de Trabajo por Proyecto
          </h1>
          <p className="text-slate-300 text-sm mt-1 max-w-xl leading-relaxed">
            Progreso secuencial unificado. Los bloques se van coloreando gradualmente en azul corporativo a medida que el proyecto avanza.
          </p>
        </div>

        <div className="flex items-center space-x-2 text-xs bg-[#0f172a] p-2.5 rounded-2xl border border-slate-700">
          <span className="font-bold text-slate-300">Periodo:</span>
          <select
            value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value)}
            className="bg-[#1e293b] border border-slate-600 rounded-xl px-3 py-1.5 font-bold text-white focus:outline-none focus:border-blue-500"
          >
            <option value="2026-08">Agosto 2026</option>
            <option value="2026-09">Septiembre 2026</option>
          </select>
        </div>
      </div>

      {/* Alert for Conflicts */}
      {detectedConflicts.length > 0 && (
        <div className="bg-red-950/70 border-2 border-red-500/50 rounded-2xl p-5 text-red-200 shadow-lg">
          <div className="flex items-center space-x-2 text-red-400 font-bold text-sm mb-1">
            <AlertTriangle className="w-5 h-5 shrink-0 text-red-400" />
            <span>Aviso de Sobreposición de Fechas en Rodaje o Edición</span>
          </div>
          <p className="text-xs text-slate-300 mb-3">
            Hay dos o más proyectos programados al mismo tiempo. Puede ajustar las fechas de grabación haciendo clic en el proyecto.
          </p>
          <div className="space-y-2 text-xs">
            {detectedConflicts.map((c, idx) => (
              <div key={idx} className="bg-[#0f172a] p-3 rounded-xl border border-red-500/30 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <span className="font-black text-red-400 uppercase mr-2">[{c.stage}]</span>
                  <strong className="text-white">"{c.p1.nombreProyecto}"</strong> y <strong className="text-white">"{c.p2.nombreProyecto}"</strong>
                  <span className="text-slate-400 block text-[11px] mt-0.5">Fechas: {c.dateRange}</span>
                </div>
                <button
                  onClick={() => onSelectProject(c.p1)}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white font-bold rounded-lg text-xs self-start sm:self-auto"
                >
                  Ajustar Fechas
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Timeline Rows with Unified Progression */}
      <div className="bg-[#1e293b] rounded-3xl p-6 border border-slate-800 shadow-xl space-y-6">
        <div className="flex items-center justify-between border-b border-slate-800 pb-4">
          <h2 className="text-sm font-black text-white uppercase tracking-wider">
            Proyectos Activos y su Progreso por Etapas
          </h2>
          {/* Progression Legend */}
          <div className="hidden md:flex items-center space-x-4 text-xs">
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded bg-blue-600" />
              <span className="text-slate-300 font-medium">Completada</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded bg-blue-950/80 border-2 border-blue-400" />
              <span className="text-slate-300 font-medium">En Proceso</span>
            </div>
            <div className="flex items-center space-x-1.5">
              <span className="w-3 h-3 rounded bg-[#0f172a] border border-slate-700" />
              <span className="text-slate-500 font-medium">Pendiente</span>
            </div>
          </div>
        </div>

        {activeProjects.length === 0 ? (
          <p className="text-xs text-slate-400 text-center py-8">
            No hay proyectos activos registrados.
          </p>
        ) : (
          <div className="space-y-6">
            {activeProjects.map((p) => {
              const currentStageIndex = getActiveStageIndex(p.estado);

              return (
                <div key={p.id} className="p-5 bg-[#0f172a] rounded-2xl border border-slate-800 space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div>
                      <div className="flex items-center space-x-2">
                        <span className="font-mono font-bold text-xs bg-slate-800 text-white px-2.5 py-0.5 rounded-lg border border-slate-700">
                          {p.folio}
                        </span>
                        <h3 className="font-black text-white text-base">{p.nombreProyecto}</h3>
                      </div>
                      <span className="text-xs text-slate-400 font-medium mt-1 block">
                        Solicitante: <strong className="text-slate-200">{p.solicitante || 'N/A'}</strong> ({p.unidadNegocio}) | Entrega Final Acordada: <strong className="text-blue-400 font-bold">{p.planeacionFechas?.fechaFinalAcordada || 'Por definir'}</strong>
                      </span>
                    </div>

                    <button
                      onClick={() => onSelectProject(p)}
                      className="flex items-center space-x-1.5 px-4 py-2 bg-[#1e293b] border border-slate-700 hover:border-blue-500 text-slate-200 hover:text-white rounded-xl text-xs font-bold transition-all shadow-sm shrink-0"
                    >
                      <span>Ver / Editar Brief</span>
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>

                  {/* Progressive Progression Bar */}
                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5">
                    {STAGE_ORDER.map((stageName, idx) => {
                      const stageInfo = p.planeacionFechas?.etapas?.find((s) => s.etapa === stageName);
                      const isCompleted = idx < currentStageIndex;
                      const isActive = idx === currentStageIndex;

                      let styleClass = 'bg-[#1e293b] text-slate-500 border-slate-800';
                      if (isCompleted) {
                        styleClass = 'bg-blue-600 text-white border-blue-500 shadow-sm';
                      } else if (isActive) {
                        styleClass = 'bg-blue-950/90 text-blue-300 border-2 border-blue-400 font-black shadow-md';
                      }

                      return (
                        <div
                          key={stageName}
                          className={`p-3 rounded-xl border text-xs flex flex-col justify-between transition-all ${styleClass}`}
                        >
                          <div>
                            <div className="flex items-center justify-between">
                              <span className="text-[10px] font-black uppercase tracking-wider block">
                                {idx + 1}. {stageName}
                              </span>
                              {isCompleted && <CheckCircle className="w-3.5 h-3.5 text-blue-200 shrink-0" />}
                              {isActive && <Clock className="w-3.5 h-3.5 text-blue-400 animate-pulse shrink-0" />}
                            </div>
                            <span className="font-bold text-xs block mt-1">
                              {stageInfo ? `${stageInfo.diasEstimados} día${stageInfo.diasEstimados > 1 ? 's' : ''}` : '-'}
                            </span>
                          </div>

                          <span className={`text-[10px] block mt-2 pt-1 border-t ${isCompleted ? 'border-blue-400/40 text-blue-100' : isActive ? 'border-blue-500/40 text-blue-300' : 'border-slate-800 text-slate-500'}`}>
                            {stageInfo?.fechaInicio ? `${stageInfo.fechaInicio.slice(5)} al ${stageInfo.fechaTermino.slice(5)}` : 'Pendiente'}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

