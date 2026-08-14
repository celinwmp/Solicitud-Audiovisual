import React, { useState } from 'react';
import {
  Save,
  CheckCircle2,
  AlertCircle,
  Plus,
  Trash2,
  Calendar,
  FileText,
  Info,
  CheckSquare,
  Copy,
  Clock,
  Sparkles,
  Link as LinkIcon,
  Image as ImageIcon,
  ExternalLink,
  Camera,
  Clapperboard,
  Film,
  Mic,
  Eye,
  Edit3,
} from 'lucide-react';
import {
  Project,
  ProjectStatus,
  Deliverable,
  PendingTask,
  MissingQuestion,
  ProductionStage,
  StageName,
  ReferenceItem,
  UNIDADES_NEGOCIO,
} from '../types';
import { calculateSuggestedSchedule } from '../lib/dateUtils';
import { ScriptRenderer } from './ScriptRenderer';

interface BriefEditorProps {
  project: Project;
  onUpdateProject: (updatedProject: Project) => void;
  onGenerateApprovalDoc: (project: Project) => void;
  activeProjects: Project[];
}

export const BriefEditor: React.FC<BriefEditorProps> = ({
  project,
  onUpdateProject,
  onGenerateApprovalDoc,
  activeProjects,
}) => {
  const [saveSuccessMessage, setSaveSuccessMessage] = useState<string | null>(null);
  const [copiedReport, setCopiedReport] = useState(false);
  const [showScriptPreview, setShowScriptPreview] = useState(false);

  // High-contrast input class string matching Thomas Wagner .Mx brand
  const inputClass =
    'w-full bg-white text-slate-900 border border-slate-300 rounded-lg p-2.5 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#0052cc] focus:border-[#0052cc] transition-all shadow-sm';
  const selectClass =
    'w-full bg-white text-slate-900 border border-slate-300 rounded-lg p-2.5 text-xs font-bold focus:outline-none focus:ring-2 focus:ring-[#0052cc] focus:border-[#0052cc] transition-all cursor-pointer shadow-sm';
  const textareaClass =
    'w-full bg-white text-slate-900 border border-slate-300 rounded-lg p-3 text-xs font-medium focus:outline-none focus:ring-2 focus:ring-[#0052cc] focus:border-[#0052cc] transition-all leading-relaxed shadow-sm';

  // Explicit Save Handler
  const handleSave = () => {
    onUpdateProject({
      ...project,
      updatedAt: new Date().toISOString(),
    });
    setSaveSuccessMessage('¡Cambios guardados exitosamente en la base de datos!');
    setTimeout(() => {
      setSaveSuccessMessage(null);
    }, 3500);
  };

  // Helper to generate concise status text for activity report
  const generateActivityReport = (p: Project): string => {
    const grabacionStage = p.planeacionFechas?.etapas?.find((s) => s.etapa === 'GRABACIÓN');
    const edicionStage = p.planeacionFechas?.etapas?.find((s) => s.etapa === 'EDICIÓN');
    const preprodStage = p.planeacionFechas?.etapas?.find((s) => s.etapa === 'PREPRODUCCIÓN');

    const entregaFinal = p.planeacionFechas?.fechaFinalAcordada || p.planeacionFechas?.fechaEntregaFinal || 'Por definir';
    const fechasRodaje = p.planeacionFechas?.fechasGrabacion && p.planeacionFechas.fechasGrabacion.length > 0
      ? p.planeacionFechas.fechasGrabacion
      : [p.planeacionFechas?.fechaTentativaGrabacion || 'Por definir'];

    let trabajoActual = '';
    const guionInfo = p.guionEscaletaInfo || {
      requiere: p.requerimientos?.guion || false,
      tipoGuion: p.requerimientos?.guion ? 'Escaleta / Estructura de Escenas' : 'Sin Guion',
      estado: p.requerimientos?.guion ? 'Pendiente de redactar' : 'No requiere',
      contenidoGuion: '',
    };

    switch (p.estado) {
      case 'BORRADOR':
        trabajoActual = 'Recopilación de información inicial y estructuración del Brief de video.';
        break;
      case 'INFORMACIÓN INCOMPLETA':
        trabajoActual = 'En espera de aclaración de preguntas y datos faltantes del solicitante.';
        break;
      case 'LISTO PARA APROBACIÓN':
      case 'PENDIENTE DE APROBACIÓN':
        trabajoActual = 'En revisión y espera de aprobación formal del Brief por parte del solicitante.';
        break;
      case 'APROBADO':
      case 'PREPRODUCCIÓN':
        if (guionInfo.requiere && guionInfo.estado !== 'Aprobado') {
          trabajoActual = `Preproducción activa: Elaboración de ${guionInfo.tipoGuion} (Estatus guión: ${guionInfo.estado}).`;
        } else {
          trabajoActual = `Preproducción activa: Logística de rodaje, llamados y permisos (Inicio: ${preprodStage?.fechaInicio || 'En curso'}).`;
        }
        break;
      case 'LISTO PARA GRABAR':
        trabajoActual = `Preproducción concluida. Equipo listo para grabación (${fechasRodaje.join(', ')}).`;
        break;
      case 'GRABACIÓN':
        trabajoActual = `Grabación / Rodaje activo en locación (Fechas: ${fechasRodaje.join(', ')}). Captura de entrevistas y B-roll.`;
        break;
      case 'EDICIÓN':
        trabajoActual = `Postproducción / Edición en curso: Montaje del primer corte (Período edición: ${edicionStage?.fechaInicio || 'Actual'} al ${edicionStage?.fechaTermino || 'Pronto'}).`;
        break;
      case 'REVISIÓN':
        trabajoActual = 'Primer corte enviado. En espera de revisión del cliente.';
        break;
      case 'AJUSTES':
        trabajoActual = 'Aplicación de ajustes solicitados por el cliente.';
        break;
      case 'ENTREGADO':
        trabajoActual = 'Proyecto concluido y entregado formalmente al solicitante.';
        break;
      default:
        trabajoActual = `Trabajo actual en etapa: ${p.estado}`;
    }

    const pendientesBloqueantes = (p.pendientes || []).filter((item) => item.esBloqueante && item.estado !== 'Resuelto');
    const pendientesGenerales = (p.pendientes || []).filter((item) => !item.esBloqueante && item.estado !== 'Resuelto');

    return `📋 REPORTE DE ACTIVIDADES - PRODUCCIÓN AUDIOVISUAL
--------------------------------------------------
• Agencia: Thomas Wagner .Mx
• Productora: Celina Ibarra
• Proyecto: ${p.nombreProyecto || 'Sin título'}
• Folio: ${p.folio}
• Solicitante: ${p.solicitante || 'Por confirmar'} (${p.unidadNegocio || 'General'})
• Estatus General: ${p.estado}

🔨 TRABAJO ACTUALMENTE EN CURSO:
• ${trabajoActual}

📜 ESTATUS DE GUIÓN / ESCALETA:
• Requiere Guión: ${guionInfo.requiere ? 'SÍ' : 'NO'} | Tipo: ${guionInfo.tipoGuion || 'N/A'} | Estatus: ${guionInfo.estado || 'N/A'}

❓ PENDIENTES DE CONFIRMAR:
${pendientesBloqueantes.length > 0 ? pendientesBloqueantes.map((b) => `  ⚠️ [BLOQUEO CRÍTICO] ${b.descripcion}`).join('\n') : ''}
${pendientesGenerales.length > 0 ? pendientesGenerales.map((p) => `  📌 [PENDIENTE] ${p.descripcion}`).join('\n') : ''}
${pendientesBloqueantes.length === 0 && pendientesGenerales.length === 0 ? '  ✅ Sin bloqueos pendientes.' : ''}

📅 FECHAS CLAVE:
• Días de Rodaje: ${fechasRodaje.join(', ')}
• Fecha de Entrega Final: ${entregaFinal}
--------------------------------------------------
Thomas Wagner .Mx • Producción Audiovisual`;
  };

  const handleCopyReport = () => {
    const reportText = generateActivityReport(project);
    navigator.clipboard.writeText(reportText);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2500);
  };

  // Multiple Recording Days Handlers
  const fechasRodajeActuales =
    project.planeacionFechas?.fechasGrabacion && project.planeacionFechas.fechasGrabacion.length > 0
      ? project.planeacionFechas.fechasGrabacion
      : [project.planeacionFechas?.fechaTentativaGrabacion || new Date().toISOString().split('T')[0]];

  const handleAddRecordingDay = () => {
    const lastDate = fechasRodajeActuales[fechasRodajeActuales.length - 1];
    let nextDate = new Date().toISOString().split('T')[0];
    if (lastDate) {
      const d = new Date(lastDate + 'T00:00:00');
      d.setDate(d.getDate() + 1);
      const y = d.getFullYear();
      const m = String(d.getMonth() + 1).padStart(2, '0');
      const dayStr = String(d.getDate()).padStart(2, '0');
      nextDate = `${y}-${m}-${dayStr}`;
    }
    const newList = [...fechasRodajeActuales, nextDate];
    updateRecordingDaysList(newList);
  };

  const handleUpdateRecordingDay = (index: number, newDate: string) => {
    const newList = [...fechasRodajeActuales];
    newList[index] = newDate;
    updateRecordingDaysList(newList);
  };

  const handleDeleteRecordingDay = (index: number) => {
    if (fechasRodajeActuales.length <= 1) return;
    const newList = fechasRodajeActuales.filter((_, i) => i !== index);
    updateRecordingDaysList(newList);
  };

  const updateRecordingDaysList = (fechas: string[]) => {
    // Sort dates chronologically
    const sorted = [...fechas].filter(Boolean).sort();
    if (sorted.length === 0) {
      sorted.push(new Date().toISOString().split('T')[0]);
    }
    const primerDia = sorted[0];
    const ultimoDia = sorted[sorted.length - 1];
    const numDias = sorted.length;

    // Recalculate schedule where delivery date is exactly 7 business days after the LAST recording day
    const schedule = calculateSuggestedSchedule(project.fechaSolicitud, primerDia, numDias, ultimoDia);

    onUpdateProject({
      ...project,
      planeacionFechas: {
        ...project.planeacionFechas,
        fechasGrabacion: sorted,
        fechaTentativaGrabacion: primerDia,
        fechaViableProduccion: schedule.fechaViableProduccion,
        fechaFinalAcordada: schedule.fechaFinalAcordada,
        fechaPrimerCorte: schedule.fechaPrimerCorte,
        fechaRevisionSolicitante: schedule.fechaRevisionSolicitante,
        fechaAjustes: schedule.fechaAjustes,
        fechaEntregaFinal: schedule.fechaEntregaFinal,
        etapas: schedule.etapas,
      },
    });
  };

  // Add Deliverable
  const handleAddDeliverable = () => {
    const newDel: Deliverable = {
      id: `del-${Date.now()}`,
      nombre: `Entregable ${project.entregables.length + 1}`,
      tipo: 'Clip Derivado',
      duracion: '30 segundos',
      cantidad: 1,
      formato: 'MP4 1080p',
      relacionAspecto: '9:16',
      canal: 'LinkedIn / Redes',
      idioma: 'Español',
      subtitulos: true,
    };
    onUpdateProject({
      ...project,
      entregables: [...project.entregables, newDel],
    });
  };

  const handleUpdateDeliverable = (index: number, updatedDel: Deliverable) => {
    const list = [...project.entregables];
    list[index] = updatedDel;
    onUpdateProject({ ...project, entregables: list });
  };

  const handleDeleteDeliverable = (index: number) => {
    const list = project.entregables.filter((_, i) => i !== index);
    onUpdateProject({ ...project, entregables: list });
  };

  // Pending Task Handlers
  const handleAddPendingTask = () => {
    const newTask: PendingTask = {
      id: `p-${Date.now()}`,
      descripcion: 'Nueva acción pendiente',
      estado: 'Pendiente',
      esBloqueante: false,
      categoria: 'General',
    };
    onUpdateProject({
      ...project,
      pendientes: [...project.pendientes, newTask],
    });
  };

  const handleUpdatePendingTask = (index: number, updatedTask: PendingTask) => {
    const list = [...project.pendientes];
    list[index] = updatedTask;
    onUpdateProject({ ...project, pendientes: list });
  };

  const handleDeletePendingTask = (index: number) => {
    const list = project.pendientes.filter((_, i) => i !== index);
    onUpdateProject({ ...project, pendientes: list });
  };

  // Stage Manual Edits
  const handleUpdateStage = (stageName: StageName, field: keyof ProductionStage, value: any) => {
    const etapas = project.planeacionFechas.etapas.map((stg) => {
      if (stg.etapa === stageName) {
        return { ...stg, [field]: value };
      }
      return stg;
    });
    onUpdateProject({
      ...project,
      planeacionFechas: {
        ...project.planeacionFechas,
        etapas,
      },
    });
  };

  // Reference Handlers
  const handleAddReference = () => {
    const newRef: ReferenceItem = {
      id: `ref-${Date.now()}`,
      titulo: 'Ejemplo / Inspiración',
      url: '',
      tipo: 'Imagen',
      descripcion: '',
    };
    onUpdateProject({
      ...project,
      referencias: [...(project.referencias || []), newRef],
    });
  };

  const handleUpdateReference = (index: number, updatedRef: ReferenceItem) => {
    const list = [...(project.referencias || [])];
    list[index] = updatedRef;
    onUpdateProject({ ...project, referencias: list });
  };

  const handleDeleteReference = (index: number) => {
    const list = (project.referencias || []).filter((_, i) => i !== index);
    onUpdateProject({ ...project, referencias: list });
  };

  return (
    <div className="space-y-6 pb-24">
      {/* Top Header Bar */}
      <div className="bg-[#1e293b] rounded-2xl p-5 shadow-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="px-3 py-1 bg-[#d91424] text-white font-mono font-black rounded-lg text-sm shadow">
            {project.folio}
          </div>
          <div>
            <h1 className="text-xl font-black text-white tracking-tight">
              {project.nombreProyecto || 'Nuevo Proyecto de Video'}
            </h1>
            <p className="text-xs text-slate-400">
              Solicitante: <span className="font-semibold text-white">{project.solicitante || 'Por definir'}</span> | Área: <span className="font-semibold text-white">{project.unidadNegocio}</span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          {/* Status selector */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-bold uppercase">Estado:</span>
            <select
              value={project.estado}
              onChange={(e) =>
                onUpdateProject({ ...project, estado: e.target.value as ProjectStatus })
              }
              className="bg-[#0f172a] border border-slate-700 rounded-lg text-xs font-bold py-2 px-3 text-white focus:ring-2 focus:ring-[#0052cc] cursor-pointer"
            >
              <option value="BORRADOR">BORRADOR</option>
              <option value="INFORMACIÓN INCOMPLETA">INFORMACIÓN INCOMPLETA</option>
              <option value="LISTO PARA APROBACIÓN">LISTO PARA APROBACIÓN</option>
              <option value="PENDIENTE DE APROBACIÓN">PENDIENTE DE APROBACIÓN</option>
              <option value="APROBADO">APROBADO</option>
              <option value="PREPRODUCCIÓN">PREPRODUCCIÓN</option>
              <option value="LISTO PARA GRABAR">LISTO PARA GRABAR</option>
              <option value="GRABACIÓN">GRABACIÓN</option>
              <option value="EDICIÓN">EDICIÓN</option>
              <option value="REVISIÓN">REVISIÓN</option>
              <option value="AJUSTES">AJUSTES</option>
              <option value="ENTREGADO">ENTREGADO</option>
            </select>
          </div>

          <button
            onClick={() => onGenerateApprovalDoc(project)}
            className="flex items-center space-x-2 px-4 py-2 bg-[#0052cc] hover:bg-blue-600 text-white font-bold rounded-xl text-xs shadow-lg transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>Ver / Exportar PDF</span>
          </button>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* LEFT COLUMN: NOTES & STATUS REPORT */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-[#1e293b] rounded-2xl p-6 shadow-xl border border-slate-800 text-white sticky top-20">
            <div className="flex items-center justify-between mb-3 border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2">
                <FileText className="w-5 h-5 text-[#0052cc]" />
                <h2 className="text-base font-black text-white">Notas de Reunión & Minuta</h2>
              </div>
              <span className="text-xs bg-[#0f172a] text-blue-300 px-2.5 py-0.5 rounded font-mono font-bold border border-slate-700">
                Thomas Wagner .Mx
              </span>
            </div>

            <p className="text-xs text-slate-300 mb-3 leading-relaxed">
              Registra los apuntes de la junta con el cliente para tenerlos de referencia al completar el brief.
            </p>

            <textarea
              rows={10}
              value={project.notasReunion}
              onChange={(e) =>
                onUpdateProject({
                  ...project,
                  notasReunion: e.target.value,
                })
              }
              placeholder="Escribe aquí las notas libremente durante la reunión..."
              className="w-full bg-[#0f172a] border border-slate-700 rounded-xl p-3 text-xs text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-[#0052cc] font-sans leading-relaxed resize-y"
            />

            {/* Activity Report Box */}
            <div className="mt-6 pt-5 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2 text-[#0052cc] font-bold text-xs uppercase tracking-wider">
                  <FileText className="w-4 h-4 text-[#0052cc] shrink-0" />
                  <span className="text-blue-300 font-bold">Reporte de Estatus Rápido</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyReport}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all shrink-0 ${
                    copiedReport
                      ? 'bg-emerald-600 text-white'
                      : 'bg-[#d91424] hover:bg-red-700 text-white shadow-md'
                  }`}
                >
                  {copiedReport ? (
                    <>
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>¡Copiado!</span>
                    </>
                  ) : (
                    <>
                      <Copy className="w-3.5 h-3.5" />
                      <span>Copiar Estatus</span>
                    </>
                  )}
                </button>
              </div>

              <pre className="p-3 bg-[#0f172a] border border-slate-800 rounded-xl text-[11px] text-slate-200 font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-56 scrollbar-thin">
                {generateActivityReport(project)}
              </pre>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: BRIEF SECTIONS WITH HIGH-CONTRAST INPUTS */}
        <div className="lg:col-span-7 space-y-6">
          {/* Main Card */}
          <div className="bg-[#1e293b] rounded-2xl shadow-xl border border-slate-800 overflow-hidden divide-y divide-slate-800 text-slate-900">
            {/* 1. INFORMACIÓN GENERAL */}
            <div className="p-6 bg-slate-50">
              <h2 className="text-sm font-black text-[#0052cc] uppercase tracking-wider flex items-center space-x-2 mb-4">
                <span className="w-6 h-6 rounded-md bg-[#0052cc] text-white flex items-center justify-center text-xs font-black">
                  1
                </span>
                <span>Información General del Proyecto</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Folio del Proyecto</label>
                  <input
                    type="text"
                    value={project.folio}
                    onChange={(e) => onUpdateProject({ ...project, folio: e.target.value })}
                    placeholder="ej. PAV-20260811-001"
                    className="w-full bg-white text-[#d91424] font-mono font-black border border-slate-300 rounded-lg p-2.5 text-xs focus:ring-2 focus:ring-[#0052cc] focus:border-[#0052cc]"
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Nombre del Proyecto</label>
                  <input
                    type="text"
                    value={project.nombreProyecto}
                    onChange={(e) => onUpdateProject({ ...project, nombreProyecto: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Fecha de Solicitud</label>
                  <input
                    type="date"
                    value={project.fechaSolicitud}
                    onChange={(e) => onUpdateProject({ ...project, fechaSolicitud: e.target.value })}
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Solicitante</label>
                  <input
                    type="text"
                    value={project.solicitante}
                    onChange={(e) => onUpdateProject({ ...project, solicitante: e.target.value })}
                    placeholder="Nombre del solicitante"
                    className={inputClass}
                  />
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Unidad de Negocio</label>
                  <select
                    value={project.unidadNegocio || UNIDADES_NEGOCIO[0]}
                    onChange={(e) => onUpdateProject({ ...project, unidadNegocio: e.target.value })}
                    className={selectClass}
                  >
                    {UNIDADES_NEGOCIO.map((unidad) => (
                      <option key={unidad} value={unidad}>
                        {unidad}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-slate-700 font-bold mb-1">Productor Audiovisual</label>
                  <input
                    type="text"
                    value={project.responsableAV}
                    onChange={(e) => onUpdateProject({ ...project, responsableAV: e.target.value })}
                    placeholder="Celina Ibarra"
                    className={inputClass}
                  />
                </div>

                {/* Miniatura / Cover Image Editor */}
                <div className="sm:col-span-2 pt-2 border-t border-slate-200">
                  <label className="block text-slate-700 font-bold mb-1">Miniatura / Imagen de Portada del Proyecto</label>
                  <div className="flex flex-col sm:flex-row items-center gap-3">
                    {project.miniaturaUrl ? (
                      <img
                        src={project.miniaturaUrl}
                        alt="Miniatura"
                        className="w-20 h-14 rounded-lg object-cover border border-slate-300 shadow-sm shrink-0 bg-slate-200"
                        onError={(e) => {
                          (e.target as HTMLElement).style.display = 'none';
                        }}
                      />
                    ) : (
                      <div className="w-20 h-14 rounded-lg bg-slate-200 flex items-center justify-center text-slate-400 shrink-0">
                        <Camera className="w-6 h-6" />
                      </div>
                    )}
                    <div className="flex-1 w-full space-y-1.5">
                      <input
                        type="url"
                        value={project.miniaturaUrl || ''}
                        onChange={(e) => onUpdateProject({ ...project, miniaturaUrl: e.target.value })}
                        placeholder="URL de imagen (https://images.unsplash.com/...)"
                        className={inputClass}
                      />
                      <div className="flex flex-wrap items-center gap-1.5 text-[10px]">
                        <span className="text-slate-500 font-bold">Imágenes Rápidas:</span>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProject({
                              ...project,
                              miniaturaUrl:
                                'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80',
                            })
                          }
                          className="px-2 py-0.5 bg-slate-200 hover:bg-slate-300 rounded text-slate-800 font-bold"
                        >
                          🎬 Rodaje
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProject({
                              ...project,
                              miniaturaUrl:
                                'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
                            })
                          }
                          className="px-2 py-0.5 bg-slate-200 hover:bg-slate-300 rounded text-slate-800 font-bold"
                        >
                          🏢 Corporativo
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProject({
                              ...project,
                              miniaturaUrl:
                                'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=800&q=80',
                            })
                          }
                          className="px-2 py-0.5 bg-slate-200 hover:bg-slate-300 rounded text-slate-800 font-bold"
                        >
                          🏭 Industrial
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            onUpdateProject({
                              ...project,
                              miniaturaUrl:
                                'https://images.unsplash.com/photo-1492691527719-9d1e07e534b4?auto=format&fit=crop&w=800&q=80',
                            })
                          }
                          className="px-2 py-0.5 bg-slate-200 hover:bg-slate-300 rounded text-slate-800 font-bold"
                        >
                          🎥 Cámara
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* 2. OBJETIVO Y CONTEXTO */}
            <div className="p-6 bg-slate-50">
              <h2 className="text-sm font-black text-[#0052cc] uppercase tracking-wider flex items-center space-x-2 mb-4">
                <span className="w-6 h-6 rounded-md bg-[#0052cc] text-white flex items-center justify-center text-xs font-black">
                  2
                </span>
                <span>Objetivo, Mensaje y Público</span>
              </h2>

              <div className="space-y-4 text-xs">
                <div>
                  <label className="block text-slate-700 font-bold mb-1">Objetivo del Video</label>
                  <textarea
                    rows={2}
                    value={project.objetivoContexto?.objetivo || ''}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        objetivoContexto: { ...project.objetivoContexto, objetivo: e.target.value },
                      })
                    }
                    placeholder="¿Qué se busca lograr con este video?"
                    className={textareaClass}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Mensaje Principal</label>
                    <input
                      type="text"
                      value={project.objetivoContexto?.mensajePrincipal || ''}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          objetivoContexto: { ...project.objetivoContexto, mensajePrincipal: e.target.value },
                        })
                      }
                      placeholder="Idea clave a transmitir"
                      className={inputClass}
                    />
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Público Objetivo</label>
                    <input
                      type="text"
                      value={project.objetivoContexto?.publicoObjetivo || ''}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          objetivoContexto: { ...project.objetivoContexto, publicoObjetivo: e.target.value },
                        })
                      }
                      placeholder="A quién va dirigido"
                      className={inputClass}
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 3. ENTREGABLES */}
            <div className="p-6 bg-slate-50">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-black text-[#0052cc] uppercase tracking-wider flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-md bg-[#0052cc] text-white flex items-center justify-center text-xs font-black">
                    3
                  </span>
                  <span>Entregables Solicitados</span>
                </h2>
                <button
                  type="button"
                  onClick={handleAddDeliverable}
                  className="flex items-center space-x-1 text-xs font-bold text-white bg-[#0052cc] hover:bg-blue-600 px-3 py-1.5 rounded-lg shadow transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Agregar Entregable</span>
                </button>
              </div>

              <div className="space-y-4">
                {project.entregables.map((del, idx) => (
                  <div key={del.id} className="p-4 bg-white rounded-xl border border-slate-300 shadow-sm space-y-3 text-xs">
                    <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                      <span className="font-black text-[#0052cc] uppercase tracking-wider">
                        Entregable #{idx + 1}
                      </span>
                      {project.entregables.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteDeliverable(idx)}
                          className="text-slate-400 hover:text-red-600 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-slate-700 font-bold mb-1">Nombre / Título</label>
                        <input
                          type="text"
                          value={del.nombre}
                          onChange={(e) => handleUpdateDeliverable(idx, { ...del, nombre: e.target.value })}
                          className={inputClass}
                        />
                      </div>

                      <div>
                        <label className="block text-slate-700 font-bold mb-1">Relación de Aspecto</label>
                        <select
                          value={del.relacionAspecto}
                          onChange={(e) => handleUpdateDeliverable(idx, { ...del, relacionAspecto: e.target.value })}
                          className={selectClass}
                        >
                          <option value="16:9">16:9 (Horizontal / TV / YouTube)</option>
                          <option value="9:16">9:16 (Vertical / Reels / TikTok)</option>
                          <option value="1:1">1:1 (Cuadrado / Feed)</option>
                          <option value="4:5">4:5 (Móvil)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-bold mb-1">Duración Estimada</label>
                        <input
                          type="text"
                          value={del.duracion}
                          onChange={(e) => handleUpdateDeliverable(idx, { ...del, duracion: e.target.value })}
                          placeholder="ej. 2 minutos"
                          className={inputClass}
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-slate-200">
                      <div className="sm:col-span-2">
                        <label className="block text-slate-700 font-bold mb-1">Canal / Medio de Difusión</label>
                        <input
                          type="text"
                          value={del.canal || ''}
                          onChange={(e) => handleUpdateDeliverable(idx, { ...del, canal: e.target.value })}
                          placeholder="ej. YouTube, LinkedIn, Evento Plenaria, Pantallas Internas, Instagram Reels"
                          className={inputClass}
                        />
                      </div>

                      <div className="flex items-center pt-5 sm:pt-6">
                        <label className="flex items-center space-x-2 cursor-pointer font-bold text-slate-800">
                          <input
                            type="checkbox"
                            checked={del.subtitulos}
                            onChange={(e) => handleUpdateDeliverable(idx, { ...del, subtitulos: e.target.checked })}
                            className="rounded text-[#0052cc] focus:ring-[#0052cc] w-4 h-4 cursor-pointer"
                          />
                          <span>Requiere Subtítulos</span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. GUIÓN Y ESCALETA */}
            <div className="p-6 bg-slate-50">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h2 className="text-sm font-black text-[#0052cc] uppercase tracking-wider flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-md bg-[#0052cc] text-white flex items-center justify-center text-xs font-black">
                    4
                  </span>
                  <span>Estructura de Guión / Escaleta Audiovisual</span>
                </h2>

                <div className="flex items-center space-x-1.5 bg-slate-200 p-1 rounded-xl">
                  <button
                    type="button"
                    onClick={() => setShowScriptPreview(false)}
                    className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      !showScriptPreview
                        ? 'bg-white text-[#0052cc] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Edit3 className="w-3.5 h-3.5" />
                    <span>Editor de Texto</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowScriptPreview(true)}
                    className={`flex items-center space-x-1.5 px-3 py-1 rounded-lg text-xs font-bold transition-all ${
                      showScriptPreview
                        ? 'bg-white text-[#0052cc] shadow-sm'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Vista Previa Guión</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">¿Requiere Guión?</label>
                    <select
                      value={project.guionEscaletaInfo?.requiere ? 'si' : 'no'}
                      onChange={(e) => {
                        const isReq = e.target.value === 'si';
                        onUpdateProject({
                          ...project,
                          guionEscaletaInfo: {
                            ...project.guionEscaletaInfo,
                            requiere: isReq,
                            tipoGuion: isReq ? project.guionEscaletaInfo?.tipoGuion || 'Guion Técnico' : 'Sin Guion',
                            estado: isReq ? project.guionEscaletaInfo?.estado || 'Pendiente de redactar' : 'No requiere',
                          },
                        });
                      }}
                      className={selectClass}
                    >
                      <option value="si">SÍ Requiere Guión</option>
                      <option value="no">NO Requiere Guión</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Tipo de Estructura</label>
                    <select
                      value={project.guionEscaletaInfo?.tipoGuion || 'Guion Técnico'}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          guionEscaletaInfo: {
                            ...project.guionEscaletaInfo,
                            requiere: true,
                            tipoGuion: e.target.value,
                          },
                        })
                      }
                      className={selectClass}
                    >
                      <option value="Guion Técnico">Guion Técnico (Bicolumna Video/Audio)</option>
                      <option value="Escaleta / Estructura de Escenas">Escaleta / Estructura de Escenas</option>
                      <option value="Guion Literario">Guion Literario</option>
                      <option value="Voz en Off / Teleprompter">Voz en Off / Teleprompter</option>
                      <option value="Sin Guion">Sin Guion / Grabación Libre</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-700 font-bold mb-1">Estado del Guión</label>
                    <select
                      value={project.guionEscaletaInfo?.estado || 'Pendiente de redactar'}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          guionEscaletaInfo: {
                            ...project.guionEscaletaInfo,
                            requiere: true,
                            estado: e.target.value,
                          },
                        })
                      }
                      className={selectClass}
                    >
                      <option value="Pendiente de redactar">Pendiente de redactar</option>
                      <option value="En borrador / Elaboración">En borrador / Elaboración</option>
                      <option value="En revisión por cliente">En revisión por cliente</option>
                      <option value="Aprobado por cliente">Aprobado por cliente</option>
                      <option value="No requiere">No requiere</option>
                    </select>
                  </div>
                </div>

                {/* Script Templates Quick Action */}
                {!showScriptPreview && (
                  <div className="flex flex-wrap items-center gap-2 p-2.5 bg-blue-50/70 border border-blue-200 rounded-xl">
                    <span className="text-[11px] font-bold text-[#0052cc] flex items-center space-x-1 mr-1">
                      <Sparkles className="w-3.5 h-3.5" />
                      <span>Insertar Plantilla Rápida:</span>
                    </span>

                    <button
                      type="button"
                      onClick={() => {
                        const template = `ESCENA 1: INT. OFICINA CORPORATIVA - DÍA
VIDEO: Toma abierta del vocero saludando y animación de logotipo en pantalla.
AUDIO: Música corporativa en bajo volumen. VOZ EN OFF: "Bienvenidos al nuevo periodo de innovación..."

ESCENA 2: ÁREA DE PRODUCCIÓN Y REUNIONES
VIDEO: B-roll dinámico con estabilizador mostrando al equipo trabajando en equipo.
AUDIO: DIÁLOGO: "El compromiso de cada área hace posible alcanzar nuestros objetivos."

ESCENA 3: CIERRE INSTITUCIONAL
VIDEO: Gráfico final con llamado a la acción y datos de contacto de Thomas Wagner .Mx.
AUDIO: Remate musical con sonido de marca.`;
                        onUpdateProject({
                          ...project,
                          guionEscaletaInfo: {
                            ...project.guionEscaletaInfo,
                            requiere: true,
                            tipoGuion: 'Guion Técnico',
                            contenidoGuion: template,
                          },
                        });
                      }}
                      className="px-2.5 py-1 bg-white hover:bg-blue-100 text-[#0052cc] font-bold rounded-lg border border-blue-300 text-[11px] transition-colors"
                    >
                      🎬 Guion Técnico Bicolumna
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const template = `ESCALETA DE ESCENAS:
• Escena 1: Introducción con logotipo institucional y gráficos clave.
• Escena 2: Mensaje central y palabras del Director.
• Escena 3: Recorrido dinámico por instalaciones y testimoniales de colaboradores.
• Escena 4: Cierre con llamados a la acción para la convención anual.`;
                        onUpdateProject({
                          ...project,
                          guionEscaletaInfo: {
                            ...project.guionEscaletaInfo,
                            requiere: true,
                            tipoGuion: 'Escaleta / Estructura de Escenas',
                            contenidoGuion: template,
                          },
                        });
                      }}
                      className="px-2.5 py-1 bg-white hover:bg-blue-100 text-[#0052cc] font-bold rounded-lg border border-blue-300 text-[11px] transition-colors"
                    >
                      📋 Escaleta de Escenas
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        const template = `[LOCUCIÓN / VOZ EN OFF PRINCIPAL]
"Bienvenidos a una nueva etapa. En Thomas Wagner impulsamos cada proyecto con precisión y excelencia técnica. A través de este módulo conocerás nuestras directrices fundamentales y el equipo que te acompañará."`;
                        onUpdateProject({
                          ...project,
                          guionEscaletaInfo: {
                            ...project.guionEscaletaInfo,
                            requiere: true,
                            tipoGuion: 'Voz en Off / Teleprompter',
                            contenidoGuion: template,
                          },
                        });
                      }}
                      className="px-2.5 py-1 bg-white hover:bg-blue-100 text-[#0052cc] font-bold rounded-lg border border-blue-300 text-[11px] transition-colors"
                    >
                      🎙️ Teleprompter / Locución
                    </button>
                  </div>
                )}

                {/* Content Editor or Live Preview */}
                {showScriptPreview ? (
                  <div className="p-4 bg-white border border-slate-300 rounded-xl shadow-sm space-y-2">
                    <div className="flex items-center justify-between pb-2 border-b border-slate-200">
                      <span className="font-bold text-[#0052cc] text-xs">
                        Vista previa del formato en el reporte oficial PDF:
                      </span>
                      <button
                        type="button"
                        onClick={() => setShowScriptPreview(false)}
                        className="text-xs text-blue-600 hover:underline font-bold"
                      >
                        Volver a editar texto
                      </button>
                    </div>
                    <ScriptRenderer
                      guionInfo={project.guionEscaletaInfo}
                      personasEnCamara={project.requerimientos?.personasEnCamara}
                    />
                  </div>
                ) : (
                  <div>
                    <label className="block text-slate-700 font-bold mb-1">
                      Contenido Completo del Guión / Diálogos / Escaleta
                    </label>
                    <textarea
                      rows={8}
                      value={project.guionEscaletaInfo?.contenidoGuion || ''}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          guionEscaletaInfo: {
                            ...project.guionEscaletaInfo,
                            requiere: true,
                            contenidoGuion: e.target.value,
                          },
                        })
                      }
                      placeholder={`Escribe el guión con formato profesional. Ejemplo:\nESCENA 1: INT. LOBBY - DÍA\nVIDEO: Toma general con dolly.\nAUDIO: VOZ EN OFF: "Bienvenidos a Thomas Wagner..."`}
                      className={`${textareaClass} font-mono text-[11px]`}
                    />
                    <span className="text-[10px] text-slate-500 italic block mt-1">
                      💡 Tip de formato: Usa <strong>VIDEO:</strong> y <strong>AUDIO:</strong> o <strong>VOZ EN OFF:</strong> para generar automáticamente la tabla bicolumna en el reporte PDF.
                    </span>
                  </div>
                )}

                <div>
                  <label className="block text-slate-700 font-bold mb-1">
                    Observaciones Técnicas del Guión (Teleprompter, subtítulos, actores)
                  </label>
                  <input
                    type="text"
                    value={project.guionEscaletaInfo?.observaciones || ''}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        guionEscaletaInfo: {
                          ...project.guionEscaletaInfo,
                          requiere: true,
                          observaciones: e.target.value,
                        },
                      })
                    }
                    placeholder="ej. Teleprompter para el CEO, subtítulos sincronizados, actor de doblaje."
                    className={inputClass}
                  />
                </div>
              </div>
            </div>

            {/* 5. MULTIPLE RECORDING DAYS & AUTOMATED TIMELINE */}
            <div className="p-6 bg-slate-50">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-sm font-black text-[#0052cc] uppercase tracking-wider flex items-center space-x-2">
                    <span className="w-6 h-6 rounded-md bg-[#0052cc] text-white flex items-center justify-center text-xs font-black">
                      5
                    </span>
                    <span>Fechas de Rodaje y Cronograma Automático</span>
                  </h2>
                  <p className="text-xs text-slate-600 font-medium mt-0.5">
                    Agrega todos los días que se requerirán para grabar. La fecha final de entrega se calculará tomando de referencia el último día de grabación.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddRecordingDay}
                  className="px-3.5 py-2 bg-[#d91424] hover:bg-red-700 text-white font-black rounded-lg text-xs shadow transition-all shrink-0 flex items-center space-x-1"
                >
                  <Plus className="w-4 h-4" />
                  <span>+ Agregar Día de Grabación</span>
                </button>
              </div>

              {/* Explanatory callout for automatically assigned stages */}
              <div className="mb-4 p-3.5 bg-blue-50 border border-blue-200 rounded-xl text-xs text-slate-800 space-y-1.5 shadow-sm">
                <div className="flex items-center space-x-2 text-[#0052cc] font-bold">
                  <Info className="w-4 h-4 text-[#0052cc] shrink-0" />
                  <span>💡 Regla de Fecha Final de Entrega (7 Días Hábiles)</span>
                </div>
                <p className="text-slate-700 leading-relaxed text-[11px]">
                  Si agregas <strong>uno o más días de rodaje</strong>, el sistema toma automáticamente la <strong>última fecha de grabación programada</strong> como referencia y calcula la fecha de entrega final <strong>exactamente 7 días hábiles después</strong>, ajustando las etapas intermedias de Edición, Revisión y Ajustes.
                </p>
              </div>

              {/* RECORDING DAYS DYNAMIC LIST */}
              <div className="space-y-2 mb-6 bg-white p-4 rounded-xl border border-slate-300 shadow-sm">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-slate-800 text-xs">
                    Días de Grabación Programados ({fechasRodajeActuales.length} día{fechasRodajeActuales.length > 1 ? 's' : ''}):
                  </span>
                  {fechasRodajeActuales.length > 1 && (
                    <span className="text-[10px] font-bold px-2 py-0.5 bg-blue-100 text-[#0052cc] rounded-full border border-blue-200">
                      Rodaje Multi-día
                    </span>
                  )}
                </div>
                {fechasRodajeActuales.map((fecha, idx) => (
                  <div key={idx} className="flex items-center space-x-3 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="font-bold text-[#0052cc] text-xs w-20 shrink-0">
                      Día #{idx + 1}:
                    </span>
                    <input
                      type="date"
                      value={fecha}
                      onChange={(e) => handleUpdateRecordingDay(idx, e.target.value)}
                      className={inputClass}
                    />
                    {fechasRodajeActuales.length > 1 && (
                      <button
                        type="button"
                        onClick={() => handleDeleteRecordingDay(idx)}
                        className="text-slate-400 hover:text-red-600 p-1.5 rounded-md hover:bg-slate-200 transition-colors shrink-0"
                        title="Eliminar este día de grabación"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                ))}

                {/* Key result calculation highlight */}
                <div className="mt-3 pt-3 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div>
                    <span className="text-slate-600 font-semibold block text-[10px]">Último Día de Rodaje:</span>
                    <span className="font-mono font-bold text-slate-900 text-sm">
                      {fechasRodajeActuales[fechasRodajeActuales.length - 1]}
                    </span>
                  </div>

                  <div className="text-right">
                    <span className="text-[#d91424] font-bold block text-[10px]">
                      Fecha Final de Entrega (+7 días hábiles):
                    </span>
                    <span className="font-mono font-black text-base text-[#0052cc]">
                      {project.planeacionFechas?.fechaFinalAcordada || project.planeacionFechas?.fechaEntregaFinal}
                    </span>
                  </div>
                </div>
              </div>

              {/* STAGES BREAKDOWN TABLE */}
              <div className="space-y-2">
                <span className="font-bold text-slate-800 text-xs block">
                  Desglose de Etapas (Calculadas Automáticamente):
                </span>
                <div className="overflow-x-auto rounded-xl border border-slate-300">
                  <table className="w-full text-left text-xs border-collapse bg-white">
                    <thead>
                      <tr className="bg-slate-100 text-[#0052cc] font-black border-b border-slate-300">
                        <th className="p-2.5">Etapa</th>
                        <th className="p-2.5">Fecha Inicio</th>
                        <th className="p-2.5">Fecha Término</th>
                        <th className="p-2.5">Días Est.</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {project.planeacionFechas.etapas.map((stg) => (
                        <tr key={stg.etapa} className="hover:bg-slate-50 font-semibold">
                          <td className="p-2.5 font-bold text-slate-900">{stg.etapa}</td>
                          <td className="p-2.5">
                            <input
                              type="date"
                              value={stg.fechaInicio}
                              onChange={(e) => handleUpdateStage(stg.etapa, 'fechaInicio', e.target.value)}
                              className="bg-slate-50 border border-slate-300 rounded p-1.5 text-xs text-slate-900 font-medium"
                            />
                          </td>
                          <td className="p-2.5">
                            <input
                              type="date"
                              value={stg.fechaTermino}
                              onChange={(e) => handleUpdateStage(stg.etapa, 'fechaTermino', e.target.value)}
                              className="bg-slate-50 border border-slate-300 rounded p-1.5 text-xs text-slate-900 font-medium"
                            />
                          </td>
                          <td className="p-2.5">
                            <input
                              type="number"
                              value={stg.diasEstimados}
                              onChange={(e) =>
                                handleUpdateStage(stg.etapa, 'diasEstimados', parseInt(e.target.value) || 1)
                              }
                              className="w-16 bg-slate-50 border border-slate-300 rounded p-1.5 text-xs text-center font-bold text-slate-900"
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>

            {/* 6. PENDIENTES ANTES DE PRODUCCIÓN */}
            <div className="p-6 bg-slate-50">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-black text-[#0052cc] uppercase tracking-wider flex items-center space-x-2">
                    <span className="w-6 h-6 rounded-md bg-[#0052cc] text-white flex items-center justify-center text-xs font-black">
                      6
                    </span>
                    <span>Acciones y Pendientes de Confirmación</span>
                  </h2>
                </div>

                <button
                  type="button"
                  onClick={handleAddPendingTask}
                  className="flex items-center space-x-1 text-xs font-bold text-white bg-[#0052cc] hover:bg-blue-600 px-3 py-1.5 rounded-lg shadow transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Agregar Pendiente</span>
                </button>
              </div>

              <div className="space-y-2">
                {project.pendientes.map((task, idx) => (
                  <div
                    key={task.id}
                    className="p-3 bg-white rounded-xl border border-slate-300 shadow-sm text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                  >
                    <div className="flex-1 flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={task.esBloqueante}
                        title="Marcar como Bloqueante"
                        onChange={(e) =>
                          handleUpdatePendingTask(idx, { ...task, esBloqueante: e.target.checked })
                        }
                        className="rounded text-red-600 focus:ring-red-500 w-4 h-4 cursor-pointer"
                      />
                      <input
                        type="text"
                        value={task.descripcion}
                        onChange={(e) =>
                          handleUpdatePendingTask(idx, { ...task, descripcion: e.target.value })
                        }
                        className={inputClass}
                      />
                    </div>

                    <div className="flex items-center space-x-2">
                      <select
                        value={task.estado}
                        onChange={(e) =>
                          handleUpdatePendingTask(idx, { ...task, estado: e.target.value as any })
                        }
                        className={selectClass}
                      >
                        <option value="Pendiente">Pendiente</option>
                        <option value="En proceso">En proceso</option>
                        <option value="Resuelto">Resuelto</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleDeletePendingTask(idx)}
                        className="text-slate-400 hover:text-red-600 p-1.5"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 7. REFERENCIAS VISUALES E INSPIRACIÓN */}
            <div className="p-6 bg-slate-50">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-black text-[#0052cc] uppercase tracking-wider flex items-center space-x-2">
                    <span className="w-6 h-6 rounded-md bg-[#0052cc] text-white flex items-center justify-center text-xs font-black">
                      7
                    </span>
                    <span>Referencias Visuales, Links e Imágenes de Inspiración</span>
                  </h2>
                  <p className="text-xs text-slate-600 font-medium mt-0.5">
                    Adjunta enlaces, videos o imágenes para que la productora comprenda exactamente la expectativa visual.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddReference}
                  className="flex items-center space-x-1 text-xs font-bold text-white bg-[#0052cc] hover:bg-blue-600 px-3 py-1.5 rounded-lg shadow transition-colors shrink-0"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>+ Agregar Referencia</span>
                </button>
              </div>

              {(!project.referencias || project.referencias.length === 0) ? (
                <div className="p-6 border-2 border-dashed border-slate-300 rounded-xl text-center text-xs text-slate-500 space-y-2">
                  <p>Aún no se han añadido referencias visuales o imágenes de inspiración.</p>
                  <button
                    type="button"
                    onClick={handleAddReference}
                    className="px-3 py-1.5 bg-[#0052cc] text-white font-bold rounded-lg text-xs hover:bg-blue-600 transition-colors inline-flex items-center space-x-1"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Agregar Primera Referencia</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-4">
                  {project.referencias.map((refItem, idx) => (
                    <div key={refItem.id} className="p-4 bg-white rounded-xl border border-slate-300 shadow-sm space-y-3 text-xs">
                      <div className="flex items-center justify-between border-b border-slate-200 pb-2">
                        <span className="font-black text-[#0052cc] uppercase tracking-wider">
                          Referencia / Inspiración #{idx + 1}
                        </span>
                        <button
                          type="button"
                          onClick={() => handleDeleteReference(idx)}
                          className="text-slate-400 hover:text-red-600 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>

                      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <div>
                          <label className="block text-slate-700 font-bold mb-1">Título / Concepto</label>
                          <input
                            type="text"
                            value={refItem.titulo}
                            onChange={(e) => handleUpdateReference(idx, { ...refItem, titulo: e.target.value })}
                            placeholder="ej. Estilo de Iluminación o Video de Ejemplo"
                            className={inputClass}
                          />
                        </div>

                        <div>
                          <label className="block text-slate-700 font-bold mb-1">Tipo de Material</label>
                          <select
                            value={refItem.tipo}
                            onChange={(e) => handleUpdateReference(idx, { ...refItem, tipo: e.target.value })}
                            className={selectClass}
                          >
                            <option value="Imagen">Imagen / Moodboard</option>
                            <option value="Enlace">Enlace Web / Link</option>
                            <option value="Video">Video de Referencia (YouTube / Vimeo)</option>
                            <option value="Documento">Documento / Guía</option>
                          </select>
                        </div>

                        <div>
                          <label className="block text-slate-700 font-bold mb-1">URL / Enlace o Imagen</label>
                          <input
                            type="url"
                            value={refItem.url}
                            onChange={(e) => handleUpdateReference(idx, { ...refItem, url: e.target.value })}
                            placeholder="https://..."
                            className={inputClass}
                          />
                        </div>
                      </div>

                      <div>
                        <label className="block text-slate-700 font-bold mb-1">Notas / Expectativa del Cliente</label>
                        <input
                          type="text"
                          value={refItem.descripcion || ''}
                          onChange={(e) => handleUpdateReference(idx, { ...refItem, descripcion: e.target.value })}
                          placeholder="¿Qué le gusta al cliente de este ejemplo? (ritmo, colores, estilo de encuadre...)"
                          className={inputClass}
                        />
                      </div>

                      {refItem.url && (
                        <div className="pt-2 border-t border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2">
                          {refItem.tipo === 'Imagen' ? (
                            <div className="flex items-center space-x-3">
                              <img
                                src={refItem.url}
                                alt={refItem.titulo}
                                className="h-16 w-24 object-cover rounded-lg border border-slate-300 shadow-sm bg-slate-100"
                                onError={(e) => { (e.target as HTMLElement).style.display = 'none'; }}
                              />
                              <span className="text-[11px] text-slate-600 font-semibold">Vista previa de imagen</span>
                            </div>
                          ) : (
                            <span className="text-[11px] font-mono text-slate-600 truncate max-w-md">{refItem.url}</span>
                          )}

                          <a
                            href={refItem.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1 bg-slate-100 hover:bg-slate-200 text-[#0052cc] font-bold rounded-lg text-xs flex items-center space-x-1 border border-slate-300 transition-colors shrink-0"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                            <span>Abrir Enlace Externo</span>
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* PROMINENT SAVE BUTTON AT THE BOTTOM OF BRIEF */}
          <div className="bg-[#1e293b] p-6 rounded-2xl shadow-xl border border-slate-800 space-y-4">
            {saveSuccessMessage && (
              <div className="p-4 bg-emerald-950 border border-emerald-500 rounded-xl text-emerald-200 text-sm font-bold flex items-center space-x-3 animate-fade-in shadow-lg">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                <span>{saveSuccessMessage}</span>
              </div>
            )}

            <button
              type="button"
              onClick={handleSave}
              className="w-full py-4 px-6 bg-emerald-600 hover:bg-emerald-500 text-white font-black text-base rounded-2xl shadow-2xl shadow-emerald-600/30 flex items-center justify-center space-x-3 transition-all transform active:scale-[0.99] cursor-pointer"
            >
              <Save className="w-6 h-6 stroke-[2.5]" />
              <span>GUARDAR CAMBIOS EN EL PROYECTO</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
