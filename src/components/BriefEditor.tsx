import React, { useState } from 'react';
import {
  Sparkles,
  Save,
  CheckCircle2,
  AlertCircle,
  HelpCircle,
  Plus,
  Trash2,
  Calendar,
  Clock,
  Video,
  FileText,
  AlertTriangle,
  ChevronDown,
  ChevronUp,
  ShieldCheck,
  Building,
  User,
  Layers,
  Send,
  Info,
  CheckSquare,
  Lock,
  Copy,
} from 'lucide-react';
import {
  Project,
  ProjectStatus,
  Deliverable,
  PendingTask,
  MissingQuestion,
  ProductionStage,
  StageName,
} from '../types';
import { calculateSuggestedSchedule } from '../lib/dateUtils';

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
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisError, setAnalysisError] = useState<string | null>(null);
  const [activeSection, setActiveSection] = useState<string>('todos');
  const [capacityMessage, setCapacityMessage] = useState<string | null>(null);
  const [checkingCapacity, setCheckingCapacity] = useState(false);
  const [copiedReport, setCopiedReport] = useState(false);

  // Helper to generate concise status text for activity report
  const generateActivityReport = (p: Project): string => {
    const grabacionStage = p.planeacionFechas?.etapas?.find((s) => s.etapa === 'GRABACIÓN');
    const edicionStage = p.planeacionFechas?.etapas?.find((s) => s.etapa === 'EDICIÓN');
    const preprodStage = p.planeacionFechas?.etapas?.find((s) => s.etapa === 'PREPRODUCCIÓN');

    const entregaFinal = p.planeacionFechas?.fechaFinalAcordada || 'Por definir';
    const fechaGrabacion = grabacionStage?.fechaInicio || p.planeacionFechas?.fechaTentativaGrabacion || 'Por definir';

    // 1. Determine active work description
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
          trabajoActual = `Preproducción activa: Elaboración y revisión de ${guionInfo.tipoGuion} (Estatus guión: ${guionInfo.estado}).`;
        } else {
          trabajoActual = `Preproducción activa: Logística de rodaje, llamados, scouting y permisos (Inicio preprod: ${preprodStage?.fechaInicio || 'En curso'}).`;
        }
        break;
      case 'LISTO PARA GRABAR':
        trabajoActual = `Preproducción concluida. Equipo de producción preparado para fecha de grabación (${fechaGrabacion}).`;
        break;
      case 'GRABACIÓN':
        trabajoActual = `Grabación / Rodaje activo en locación (Fecha: ${fechaGrabacion}). Captura de entrevistas y B-roll.`;
        break;
      case 'EDICIÓN':
        trabajoActual = `Postproducción / Edición en curso: Montaje del primer corte, diseño sonoro y gráficos (Período edición: ${edicionStage?.fechaInicio || 'Actual'} al ${edicionStage?.fechaTermino || 'Pronto'}).`;
        break;
      case 'REVISIÓN':
        trabajoActual = 'Primer corte enviado. En espera de revisión y comentarios del solicitante / cliente.';
        break;
      case 'AJUSTES':
        trabajoActual = 'Aplicación de ajustes y correcciones solicitadas por el cliente sobre la versión preliminar.';
        break;
      case 'ENTREGADO':
        trabajoActual = 'Proyecto concluido y entregado formalmente al solicitante.';
        break;
      default:
        trabajoActual = `Trabajo actual en etapa: ${p.estado}`;
    }

    // 2. Pending confirmations & blockings
    const pendientesBloqueantes = (p.pendientes || []).filter((item) => item.esBloqueante && item.estado !== 'Resuelto');
    const pendientesGenerales = (p.pendientes || []).filter((item) => !item.esBloqueante && item.estado !== 'Resuelto');
    const preguntasPendientes = (p.preguntasFaltantes || []).filter((item) => item.estado === 'Pendiente');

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
• Requiere Guión / Escaleta: ${guionInfo.requiere ? 'SÍ' : 'NO'}
• Tipo de Estructura: ${guionInfo.tipoGuion || 'N/A'}
• Estado de Avance: ${guionInfo.estado || 'N/A'}
${guionInfo.contenidoGuion ? `• Sinopsis / Resumen de Escenas:\n  "${guionInfo.contenidoGuion.trim().replace(/\n/g, '\n  ')}"` : ''}

❓ PENDIENTES DE CONFIRMAR Y BLOQUEOS:
${pendientesBloqueantes.length > 0 ? pendientesBloqueantes.map((b) => `  ⚠️ [BLOQUEO CRÍTICO] ${b.descripcion}`).join('\n') : ''}
${preguntasPendientes.length > 0 ? preguntasPendientes.map((q) => `  ❓ [POR CONFIRMAR SOLICITANTE] ${q.pregunta}`).join('\n') : ''}
${pendientesGenerales.length > 0 ? pendientesGenerales.map((p) => `  📌 [PENDIENTE GENERAL] ${p.descripcion}`).join('\n') : ''}
${pendientesBloqueantes.length === 0 && preguntasPendientes.length === 0 && pendientesGenerales.length === 0 ? '  ✅ Sin bloqueos ni confirmaciones pendientes.' : ''}

📅 PRÓXIMAS FECHAS CLAVE:
• Fecha Tentativa de Rodaje: ${fechaGrabacion}
• Entrega Final Acordada: ${entregaFinal}
--------------------------------------------------
Thomas Wagner .Mx • Producción Audiovisual`;
  };

  const handleCopyReport = () => {
    const reportText = generateActivityReport(project);
    navigator.clipboard.writeText(reportText);
    setCopiedReport(true);
    setTimeout(() => setCopiedReport(false), 2500);
  };

  // Quick Notes Sample Loader
  const handleLoadSampleNotes = (sampleType: 1 | 2) => {
    let sampleNotes = '';
    if (sampleType === 1) {
      sampleNotes = `Roberto necesita un video para la reunión anual de ventas. Quiere entrevistar al director comercial y probablemente a dos vendedores. Se grabaría en las oficinas de Querétaro. Lo necesitan para el 28 de agosto. Quieren que dure aproximadamente dos minutos y después sacar algunos clips verticales para LinkedIn. Todavía no tienen confirmada la disponibilidad del director.`;
    } else {
      sampleNotes = `Laura Gómez de RH solicita un video para nuevos empleados. Quieren mostrar la cultura de la empresa, recorrido por instalaciones y mensaje de bienvenida del CEO. Se usará en la plataforma de capacitación en línea LMS. Duración aproximada 4 minutos. No saben si el CEO va a requerir teleprompter. Necesitamos grabar a mediados de agosto.`;
    }
    onUpdateProject({
      ...project,
      notasReunion: sampleNotes,
    });
  };

  // Trigger Gemini Analysis
  const handleAnalyzeNotes = async () => {
    if (!project.notasReunion || project.notasReunion.trim().length === 0) {
      setAnalysisError('Por favor escribe o pega notas de la reunión antes de analizar.');
      return;
    }

    setIsAnalyzing(true);
    setAnalysisError(null);

    try {
      const response = await fetch('/api/analyze-notes', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          notes: project.notasReunion,
          currentProject: project,
        }),
      });

      const result = await response.json();

      if (!result.success || !result.data) {
        throw new Error(result.error || 'Error al procesar el análisis de IA.');
      }

      const data = result.data;

      // Merge AI response into project
      const updated: Project = {
        ...project,
        nombreProyecto: data.nombreProyecto || project.nombreProyecto,
        solicitante: data.solicitante && data.solicitante !== 'Por confirmar' ? data.solicitante : project.solicitante,
        unidadNegocio: data.unidadNegocio && data.unidadNegocio !== 'Por confirmar' ? data.unidadNegocio : project.unidadNegocio,
        responsableAV: data.responsableAV || project.responsableAV,
        objetivoContexto: {
          ...project.objetivoContexto,
          ...data.objetivoContexto,
        },
        entregables:
          data.entregables && data.entregables.length > 0
            ? data.entregables.map((d: any, idx: number) => ({
                id: `del-ai-${idx}-${Date.now()}`,
                nombre: d.nombre || `Entregable ${idx + 1}`,
                tipo: d.tipo || 'Video Principal',
                duracion: d.duracion || '2 minutos',
                cantidad: d.cantidad || 1,
                formato: d.formato || 'MP4 1080p',
                relacionAspecto: d.relacionAspecto || '16:9',
                canal: d.canal || 'Digital',
                adaptaciones: d.adaptaciones || '',
                idioma: d.idioma || 'Español',
                subtitulos: Boolean(d.subtitulos),
                versiones: d.versiones || '',
              }))
            : project.entregables,
        requerimientos: {
          ...project.requerimientos,
          ...(data.requerimientos || {}),
        },
        guionEscaletaInfo: data.guionEscaletaInfo
          ? {
              requiere: Boolean(data.guionEscaletaInfo.requiere),
              tipoGuion: data.guionEscaletaInfo.tipoGuion || 'Escaleta / Estructura de Escenas',
              estado: data.guionEscaletaInfo.estado || 'Pendiente de redactar',
              contenidoGuion: data.guionEscaletaInfo.contenidoGuion || '',
              observaciones: data.guionEscaletaInfo.observaciones || '',
            }
          : project.guionEscaletaInfo || {
              requiere: Boolean(data.requerimientos?.guion),
              tipoGuion: data.requerimientos?.guion ? 'Escaleta / Estructura de Escenas' : 'Sin Guion',
              estado: data.requerimientos?.guion ? 'Pendiente de redactar' : 'No requiere',
              contenidoGuion: '',
              observaciones: '',
            },
        pendientes:
          data.pendientes && data.pendientes.length > 0
            ? data.pendientes.map((p: any, idx: number) => ({
                id: `p-ai-${idx}-${Date.now()}`,
                descripcion: p.descripcion,
                estado: p.estado || 'Pendiente',
                esBloqueante: Boolean(p.esBloqueante),
                categoria: p.categoria || 'General',
              }))
            : project.pendientes,
        preguntasFaltantes:
          data.preguntasFaltantes && data.preguntasFaltantes.length > 0
            ? data.preguntasFaltantes.map((q: any, idx: number) => ({
                id: `q-ai-${idx}-${Date.now()}`,
                pregunta: q.pregunta,
                contexto: q.contexto || '',
                estado: q.estado || 'Pendiente',
              }))
            : project.preguntasFaltantes,
        planeacionFechas: {
          ...project.planeacionFechas,
          fechaSolicitadaCliente: data.fechaSolicitadaCliente || project.planeacionFechas.fechaSolicitadaCliente,
        },
        semaforo: data.semaforo || project.semaforo,
        clasificacionesInfo: data.clasificacionesInfo || project.clasificacionesInfo,
        estado: project.estado === 'BORRADOR' ? 'INFORMACIÓN INCOMPLETA' : project.estado,
        updatedAt: new Date().toISOString(),
      };

      onUpdateProject(updated);
    } catch (err: any) {
      console.error('Error analyzing notes:', err);
      setAnalysisError(err.message || 'Error de conexión con el servidor de IA.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Check Calendar Capacity
  const handleCheckCapacity = async () => {
    setCheckingCapacity(true);
    setCapacityMessage(null);

    try {
      const response = await fetch('/api/check-capacity', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          activeProjects,
          newProjectDates: project.planeacionFechas,
          newProjectId: project.id,
        }),
      });

      const resData = await response.json();
      setCapacityMessage(resData.mensaje);

      if (resData.fechaAlternativaSugerida) {
        setCapacityMessage((prev) => `${prev}\n💡 Fecha alternativa propuesta: ${resData.fechaAlternativaSugerida}`);
      }
    } catch (e: any) {
      setCapacityMessage('Error al consultar el calendario de capacidad.');
    } finally {
      setCheckingCapacity(false);
    }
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

  // Update Deliverable
  const handleUpdateDeliverable = (index: number, updatedDel: Deliverable) => {
    const list = [...project.entregables];
    list[index] = updatedDel;
    onUpdateProject({ ...project, entregables: list });
  };

  // Delete Deliverable
  const handleDeleteDeliverable = (index: number) => {
    const list = project.entregables.filter((_, i) => i !== index);
    onUpdateProject({ ...project, entregables: list });
  };

  // Add Pending Task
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

  // Update Pending Task
  const handleUpdatePendingTask = (index: number, updatedTask: PendingTask) => {
    const list = [...project.pendientes];
    list[index] = updatedTask;
    onUpdateProject({ ...project, pendientes: list });
  };

  // Delete Pending Task
  const handleDeletePendingTask = (index: number) => {
    const list = project.pendientes.filter((_, i) => i !== index);
    onUpdateProject({ ...project, pendientes: list });
  };

  // Add Question
  const handleAddQuestion = () => {
    const newQ: MissingQuestion = {
      id: `q-${Date.now()}`,
      pregunta: 'Nueva pregunta para la reunión',
      contexto: 'Falta definir este aspecto con el cliente',
      estado: 'Pendiente',
    };
    onUpdateProject({
      ...project,
      preguntasFaltantes: [...project.preguntasFaltantes, newQ],
    });
  };

  // Update Question
  const handleUpdateQuestion = (index: number, updatedQ: MissingQuestion) => {
    const list = [...project.preguntasFaltantes];
    list[index] = updatedQ;
    onUpdateProject({ ...project, preguntasFaltantes: list });
  };

  // Delete Question
  const handleDeleteQuestion = (index: number) => {
    const list = project.preguntasFaltantes.filter((_, i) => i !== index);
    onUpdateProject({ ...project, preguntasFaltantes: list });
  };

  // Recalculate full schedule automatically according to Thomas Wagner AV agency rules
  const handleRecalculateSchedule = (newGrabacionInicio?: string, newDiasGrabacion?: number) => {
    const grabacionStage = project.planeacionFechas.etapas.find((s) => s.etapa === 'GRABACIÓN');
    const startGrabacion =
      newGrabacionInicio ||
      grabacionStage?.fechaInicio ||
      project.planeacionFechas.fechaTentativaGrabacion ||
      new Date().toISOString().split('T')[0];
    const dias =
      newDiasGrabacion !== undefined
        ? newDiasGrabacion
        : grabacionStage?.diasEstimados || 1;

    const schedule = calculateSuggestedSchedule(project.fechaSolicitud, startGrabacion, dias);

    onUpdateProject({
      ...project,
      planeacionFechas: {
        ...project.planeacionFechas,
        fechaViableProduccion: schedule.fechaViableProduccion,
        fechaFinalAcordada: schedule.fechaFinalAcordada,
        fechaTentativaGrabacion: schedule.fechaTentativaGrabacion,
        fechaPrimerCorte: schedule.fechaPrimerCorte,
        fechaRevisionSolicitante: schedule.fechaRevisionSolicitante,
        fechaAjustes: schedule.fechaAjustes,
        fechaEntregaFinal: schedule.fechaEntregaFinal,
        etapas: schedule.etapas,
      },
    });
  };

  // Update Stage Date (Allows manual edits for any field, or auto-recalculates when Grabación changes)
  const handleUpdateStage = (stageName: StageName, field: keyof ProductionStage, value: any) => {
    // If modifying GRABACIÓN start date or shoot days count, auto-recalculate downstream dates
    if (stageName === 'GRABACIÓN') {
      if (field === 'fechaInicio') {
        handleRecalculateSchedule(value, undefined);
        return;
      }
      if (field === 'diasEstimados') {
        const diasNum = parseInt(value) || 1;
        handleRecalculateSchedule(undefined, diasNum);
        return;
      }
    }

    // Standard manual update for any stage/field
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

  return (
    <div className="space-y-6 pb-16">
      {/* Top Action Header */}
      <div className="bg-[#1e293b] rounded-2xl p-5 shadow-xl border border-slate-800 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="px-3 py-1 bg-[#0f172a] text-blue-400 border border-slate-700 font-mono font-bold rounded-lg text-sm">
            {project.folio}
          </div>
          <div>
            <h1 className="text-xl font-bold text-white">
              {project.nombreProyecto || 'Nuevo Proyecto de Video'}
            </h1>
            <p className="text-xs text-slate-400">
              Solicitante: <span className="font-semibold text-slate-200">{project.solicitante || 'Por definir'}</span> | Área: <span className="font-semibold text-slate-200">{project.unidadNegocio}</span>
            </p>
          </div>
        </div>

        <div className="flex items-center space-x-3">
          {/* Status selector */}
          <div className="flex items-center space-x-2">
            <span className="text-xs text-slate-400 font-semibold uppercase">Estado:</span>
            <select
              value={project.estado}
              onChange={(e) =>
                onUpdateProject({ ...project, estado: e.target.value as ProjectStatus })
              }
              className="bg-[#0f172a] border border-slate-700 rounded-lg text-xs font-bold py-1.5 px-3 text-white focus:ring-2 focus:ring-blue-500 cursor-pointer"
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
            className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-xs shadow-lg shadow-red-600/20 transition-all"
          >
            <FileText className="w-4 h-4" />
            <span>Generar Brief para Aprobación</span>
          </button>
        </div>
      </div>

      {/* Main Split Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* ========================================== */}
        {/* LEFT COLUMN: MEETING NOTES & AI ASSISTANT  */}
        {/* ========================================== */}
        <div className="lg:col-span-5 space-y-6">
          <div className="bg-slate-900 rounded-2xl p-6 shadow-lg border border-slate-800 text-white sticky top-20">
            <div className="flex items-center justify-between mb-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 rounded-lg bg-amber-500/20 text-amber-400 flex items-center justify-center">
                  <Sparkles className="w-4 h-4" />
                </div>
                <h2 className="text-base font-bold tracking-tight text-white">
                  Notas de la Reunión
                </h2>
              </div>
              <span className="text-xs bg-slate-800 text-amber-400 px-2 py-0.5 rounded font-mono border border-slate-700">
                IA Asistente AV
              </span>
            </div>

            <p className="text-xs text-slate-300 mb-3 leading-relaxed">
              Escribe o pega libremente los apuntes durante la conversación con el cliente. La IA interpretará el contexto y armará el brief estructurado.
            </p>

            {/* Quick Sample Load Buttons */}
            <div className="flex items-center space-x-2 mb-3">
              <span className="text-[11px] text-slate-400 font-medium">Ejemplos:</span>
              <button
                type="button"
                onClick={() => handleLoadSampleNotes(1)}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 px-2.5 py-1 rounded-md border border-slate-700 transition-colors"
              >
                Roberto (Ventas)
              </button>
              <button
                type="button"
                onClick={() => handleLoadSampleNotes(2)}
                className="text-xs bg-slate-800 hover:bg-slate-700 text-amber-300 px-2.5 py-1 rounded-md border border-slate-700 transition-colors"
              >
                Laura (RH)
              </button>
            </div>

            {/* Notes Textarea */}
            <div className="relative">
              <textarea
                rows={12}
                value={project.notasReunion}
                onChange={(e) =>
                  onUpdateProject({
                    ...project,
                    notasReunion: e.target.value,
                  })
                }
                placeholder="Escribe aquí las notas libremente durante la reunión..."
                className="w-full bg-slate-950 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-amber-500 font-sans leading-relaxed resize-y"
              />
            </div>

            {/* Error banner if any */}
            {analysisError && (
              <div className="mt-3 p-3 bg-rose-950/80 border border-rose-800 rounded-xl text-rose-200 text-xs flex items-start space-x-2">
                <AlertCircle className="w-4 h-4 text-rose-400 shrink-0 mt-0.5" />
                <span>{analysisError}</span>
              </div>
            )}

            {/* Primary Action Button */}
            <button
              onClick={handleAnalyzeNotes}
              disabled={isAnalyzing}
              className="mt-4 w-full py-3 px-4 bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 hover:from-amber-600 hover:to-amber-700 text-slate-950 font-bold rounded-xl text-sm shadow-lg flex items-center justify-center space-x-2 transition-all transform active:scale-[0.99] disabled:opacity-50"
            >
              {isAnalyzing ? (
                <>
                  <div className="w-4 h-4 border-2 border-slate-950 border-t-transparent rounded-full animate-spin"></div>
                  <span>Interpretando notas con IA...</span>
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4 fill-slate-950" />
                  <span>Analizar notas y completar brief</span>
                </>
              )}
            </button>

            {/* Classification Info Legend */}
            <div className="mt-6 pt-4 border-t border-slate-800 text-xs space-y-2 text-slate-400">
              <span className="font-semibold text-slate-300 block">Diferenciación de Información IA:</span>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
                <span><strong className="text-emerald-300">CONFIRMADO:</strong> Mencionado de forma explícita.</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span>
                <span><strong className="text-amber-300">INFERIDO:</strong> Deducción lógica (por validar).</span>
              </div>
              <div className="flex items-center space-x-2">
                <span className="w-2 h-2 rounded-full bg-slate-400"></span>
                <span><strong className="text-slate-300">PENDIENTE:</strong> No mencionado (requiere pregunta).</span>
              </div>
            </div>

            {/* Mini Estatus Redactado Box for Activity Reports */}
            <div className="mt-6 pt-5 border-t border-slate-800 space-y-3">
              <div className="flex items-center justify-between gap-2">
                <div className="flex items-center space-x-2 text-blue-400 font-bold text-xs uppercase tracking-wider">
                  <FileText className="w-4 h-4 text-blue-400 shrink-0" />
                  <span>Min Estatus (Reporte de Actividades)</span>
                </div>
                <button
                  type="button"
                  onClick={handleCopyReport}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold flex items-center space-x-1.5 transition-all shrink-0 ${
                    copiedReport
                      ? 'bg-emerald-600 text-white'
                      : 'bg-red-600 hover:bg-red-700 text-white shadow-md'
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

              <p className="text-[11px] text-slate-400 leading-relaxed">
                Redacción generada automáticamente lista para copiar y pegar en tu reporte de actividades:
              </p>

              <pre className="p-3 bg-[#0a0f1d] border border-slate-800 rounded-xl text-[11px] text-slate-300 font-mono overflow-x-auto whitespace-pre-wrap leading-relaxed max-h-52 scrollbar-thin">
                {generateActivityReport(project)}
              </pre>
            </div>
          </div>
        </div>

        {/* ========================================== */}
        {/* RIGHT COLUMN: STRUCTURED BRIEF SECTIONS    */}
        {/* ========================================== */}
        <div className="lg:col-span-7 space-y-6">
          {/* SEMÁFORO DE PREPARACIÓN BANNER */}
          <div
            className={`rounded-2xl p-5 border shadow-lg ${
              project.semaforo?.estadoGeneral === 'LISTO PARA PRODUCCIÓN'
                ? 'bg-emerald-950/60 border-emerald-500/40 text-emerald-200'
                : 'bg-amber-950/60 border-amber-500/40 text-amber-200'
            }`}
          >
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center space-x-2">
                <span className="text-xl">
                  {project.semaforo?.estadoGeneral === 'LISTO PARA PRODUCCIÓN' ? '🟢' : '🔴'}
                </span>
                <h3 className="font-bold text-base tracking-tight text-white">
                  SEMÁFORO DE PREPARACIÓN DEL PROYECTO
                </h3>
              </div>
              <span
                className={`text-xs font-bold px-3 py-1 rounded-full uppercase tracking-wider ${
                  project.semaforo?.estadoGeneral === 'LISTO PARA PRODUCCIÓN'
                    ? 'bg-emerald-600 text-white'
                    : 'bg-rose-600 text-white animate-pulse'
                }`}
              >
                {project.semaforo?.estadoGeneral || 'NO LISTO PARA PRODUCCIÓN'}
              </span>
            </div>

            {/* Indicators Grid */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 mt-3">
              {(project.semaforo?.indicadores || []).map((ind, i) => (
                <div
                  key={i}
                  className="bg-[#0f172a] rounded-xl p-2.5 border border-slate-700 flex items-start space-x-2 text-xs"
                >
                  <span className="text-sm">
                    {ind.color === 'verde' ? '🟢' : ind.color === 'amarillo' ? '🟡' : '🔴'}
                  </span>
                  <div>
                    <span className="font-bold text-slate-200">{ind.label}</span>
                    <p className="text-slate-400 mt-0.5">{ind.detalle}</p>
                  </div>
                </div>
              ))}
            </div>

            {/* Blocking reasons if any */}
            {project.semaforo?.razonesBloqueantes && project.semaforo.razonesBloqueantes.length > 0 && (
              <div className="mt-3 p-3 bg-rose-950/80 border border-rose-800 rounded-xl text-xs text-rose-200">
                <span className="font-bold block mb-1">Motivos bloqueantes antes de grabar:</span>
                <ul className="list-disc list-inside space-y-0.5 text-rose-300">
                  {project.semaforo.razonesBloqueantes.map((razon, idx) => (
                    <li key={idx}>{razon}</li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* SECTION TABS OR SCROLLABLE ACCORDION */}
          <div className="bg-[#1e293b] rounded-2xl shadow-xl border border-slate-800 overflow-hidden divide-y divide-slate-800 text-white">
            {/* 1. INFORMACIÓN GENERAL */}
            <div className="p-6">
              <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2 mb-4">
                <span className="w-6 h-6 rounded-md bg-blue-600 text-white flex items-center justify-center text-xs font-black">
                  1
                </span>
                <span>Información General</span>
              </h2>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Folio del Proyecto</label>
                  <input
                    type="text"
                    disabled
                    value={project.folio}
                    className="w-full bg-[#0f172a] border border-slate-700 rounded-lg p-2.5 font-mono text-blue-400 font-bold"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Nombre Provisional del Proyecto</label>
                  <input
                    type="text"
                    value={project.nombreProyecto}
                    onChange={(e) => onUpdateProject({ ...project, nombreProyecto: e.target.value })}
                    className="w-full bg-[#0f172a] border border-slate-700 rounded-lg p-2.5 text-white font-semibold focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Fecha de Solicitud</label>
                  <input
                    type="date"
                    value={project.fechaSolicitud}
                    onChange={(e) => onUpdateProject({ ...project, fechaSolicitud: e.target.value })}
                    className="w-full bg-[#0f172a] border border-slate-700 rounded-lg p-2.5 text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Solicitante</label>
                  <input
                    type="text"
                    value={project.solicitante}
                    onChange={(e) => onUpdateProject({ ...project, solicitante: e.target.value })}
                    placeholder="Nombre de quien solicita"
                    className="w-full bg-[#0f172a] border border-slate-700 rounded-lg p-2.5 text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Unidad de Negocio / Área</label>
                  <input
                    type="text"
                    value={project.unidadNegocio}
                    onChange={(e) => onUpdateProject({ ...project, unidadNegocio: e.target.value })}
                    placeholder="ej. Comercial, RH, Operaciones"
                    className="w-full bg-[#0f172a] border border-slate-700 rounded-lg p-2.5 text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-400 mb-1">Responsable Audiovisual</label>
                  <input
                    type="text"
                    value={project.responsableAV}
                    onChange={(e) => onUpdateProject({ ...project, responsableAV: e.target.value })}
                    placeholder="Productor asignado"
                    className="w-full bg-[#0f172a] border border-slate-700 rounded-lg p-2.5 text-slate-200"
                  />
                </div>
              </div>
            </div>

            {/* 2. OBJETIVO Y CONTEXTO */}
            <div className="p-6">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2 mb-4">
                <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-800 flex items-center justify-center text-xs">
                  2
                </span>
                <span>Objetivo y Contexto</span>
              </h2>

              <div className="space-y-4 text-sm">
                <div>
                  <label className="block text-xs font-semibold text-slate-500 mb-1">Objetivo del Video</label>
                  <textarea
                    rows={2}
                    value={project.objetivoContexto?.objetivo}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        objetivoContexto: { ...project.objetivoContexto, objetivo: e.target.value },
                      })
                    }
                    placeholder="¿Qué se busca lograr con esta pieza?"
                    className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Mensaje Principal</label>
                    <input
                      type="text"
                      value={project.objetivoContexto?.mensajePrincipal}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          objetivoContexto: { ...project.objetivoContexto, mensajePrincipal: e.target.value },
                        })
                      }
                      placeholder="Idea clave a transmitir"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Público Objetivo</label>
                    <input
                      type="text"
                      value={project.objetivoContexto?.publicoObjetivo}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          objetivoContexto: { ...project.objetivoContexto, publicoObjetivo: e.target.value },
                        })
                      }
                      placeholder="A quién va dirigido"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Contexto & Motivo</label>
                    <input
                      type="text"
                      value={project.objetivoContexto?.contexto}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          objetivoContexto: { ...project.objetivoContexto, contexto: e.target.value },
                        })
                      }
                      placeholder="¿Por qué se necesita ahora?"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-500 mb-1">Fecha o Evento Relacionado</label>
                    <input
                      type="text"
                      value={project.objetivoContexto?.eventoRelacionado}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          objetivoContexto: { ...project.objetivoContexto, eventoRelacionado: e.target.value },
                        })
                      }
                      placeholder="ej. Convención Anual de Ventas"
                      className="w-full bg-white border border-slate-300 rounded-lg p-2.5 text-slate-800"
                    />
                  </div>
                </div>
              </div>
            </div>

            {/* 3. ENTREGABLES */}
            <div className="p-6">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-800 flex items-center justify-center text-xs">
                    3
                  </span>
                  <span>Entregables Solicitados</span>
                </h2>
                <button
                  type="button"
                  onClick={handleAddDeliverable}
                  className="flex items-center space-x-1 text-xs font-semibold text-amber-700 bg-amber-50 hover:bg-amber-100 px-3 py-1.5 rounded-lg border border-amber-200 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar Entregable</span>
                </button>
              </div>

              <div className="space-y-4">
                {project.entregables.map((del, idx) => (
                  <div key={del.id} className="p-4 bg-slate-50 rounded-xl border border-slate-200 space-y-3 text-sm">
                    <div className="flex items-center justify-between">
                      <span className="font-bold text-slate-800 text-xs uppercase tracking-wider">
                        Entregable #{idx + 1}
                      </span>
                      {project.entregables.length > 1 && (
                        <button
                          type="button"
                          onClick={() => handleDeleteDeliverable(idx)}
                          className="text-slate-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">Nombre / Tipo</label>
                        <input
                          type="text"
                          value={del.nombre}
                          onChange={(e) => handleUpdateDeliverable(idx, { ...del, nombre: e.target.value })}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                        />
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">Relación de Aspecto</label>
                        <select
                          value={del.relacionAspecto}
                          onChange={(e) => handleUpdateDeliverable(idx, { ...del, relacionAspecto: e.target.value })}
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs font-semibold text-slate-800"
                        >
                          <option value="16:9">16:9 (Horizontal / TV / YT)</option>
                          <option value="9:16">9:16 (Vertical / Reels / LinkedIn)</option>
                          <option value="1:1">1:1 (Cuadrado / Instagram)</option>
                          <option value="4:5">4:5 (Móvil feed)</option>
                        </select>
                      </div>

                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">Duración Estimada</label>
                        <input
                          type="text"
                          value={del.duracion}
                          onChange={(e) => handleUpdateDeliverable(idx, { ...del, duracion: e.target.value })}
                          placeholder="ej. 2 minutos"
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[11px] font-semibold text-slate-500 mb-1">Canales de Publicación</label>
                        <input
                          type="text"
                          value={del.canal}
                          onChange={(e) => handleUpdateDeliverable(idx, { ...del, canal: e.target.value })}
                          placeholder="ej. Pantallas internas, YouTube, LinkedIn"
                          className="w-full bg-white border border-slate-300 rounded-lg p-2 text-xs"
                        />
                      </div>

                      <div className="flex items-center space-x-4 pt-4">
                        <label className="flex items-center space-x-2 text-xs font-medium cursor-pointer">
                          <input
                            type="checkbox"
                            checked={del.subtitulos}
                            onChange={(e) => handleUpdateDeliverable(idx, { ...del, subtitulos: e.target.checked })}
                            className="rounded text-amber-600 focus:ring-amber-500"
                          />
                          <span>Subtítulos requeridos</span>
                        </label>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 4. REQUERIMIENTOS DE PRODUCCIÓN */}
            <div className="p-6">
              <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2 mb-4">
                <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-800 flex items-center justify-center text-xs">
                  4
                </span>
                <span>Requerimientos de Producción</span>
              </h2>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs mb-4">
                {[
                  { key: 'desarrolloConcepto', label: 'Desarrollo de Concepto' },
                  { key: 'guion', label: 'Guion técnico' },
                  { key: 'storyboard', label: 'Storyboard' },
                  { key: 'entrevistas', label: 'Entrevistas a cámara' },
                  { key: 'permisos', label: 'Permisos de locación' },
                  { key: 'disponibilidadParticipantes', label: 'Disponibilidad confirmada' },
                  { key: 'vozEnOff', label: 'Voz en Off (Locución)' },
                  { key: 'musica', label: 'Música con licencia' },
                  { key: 'motionGraphics', label: 'Motion Graphics / VFX' },
                  { key: 'logotiposSupers', label: 'Logotipos & Supers' },
                  { key: 'revisionLegal', label: 'Revisión por Legal' },
                  { key: 'confidencialidad', label: 'Acuerdo Confidencialidad' },
                ].map((req) => (
                  <label
                    key={req.key}
                    className="flex items-center space-x-2 p-2 bg-slate-50 rounded-lg border border-slate-200 cursor-pointer hover:bg-slate-100"
                  >
                    <input
                      type="checkbox"
                      checked={Boolean((project.requerimientos as any)[req.key])}
                      onChange={(e) =>
                        onUpdateProject({
                          ...project,
                          requerimientos: {
                            ...project.requerimientos,
                            [req.key]: e.target.checked,
                          },
                        })
                      }
                      className="rounded text-amber-600 focus:ring-amber-500"
                    />
                    <span className="font-medium text-slate-700">{req.label}</span>
                  </label>
                ))}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-500 mb-1">Personas que aparecerán a cámara</label>
                  <input
                    type="text"
                    value={project.requerimientos?.personasEnCamara}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        requerimientos: { ...project.requerimientos, personasEnCamara: e.target.value },
                      })
                    }
                    placeholder="ej. Director Comercial, Vendedores"
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-500 mb-1">Locaciones propuestas</label>
                  <input
                    type="text"
                    value={project.requerimientos?.locaciones}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        requerimientos: { ...project.requerimientos, locaciones: e.target.value },
                      })
                    }
                    placeholder="ej. Oficinas Querétaro"
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 text-slate-800"
                  />
                </div>
              </div>
            </div>

            {/* 5. GUIÓN Y ESCALETA DE PRODUCCIÓN */}
            <div className="p-6 bg-[#0f172a]/60 border-t border-slate-800">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <div>
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                    <span className="w-6 h-6 rounded-md bg-blue-600 text-white flex items-center justify-center text-xs font-black">
                      5
                    </span>
                    <span>Guión y Escaleta de Producción</span>
                  </h2>
                  <p className="text-xs text-slate-400 mt-0.5">
                    Estructura narrativa, desglose de escenas, voz en off y estado de aprobación del guión.
                  </p>
                </div>

                <div className="flex items-center space-x-2">
                  <button
                    type="button"
                    onClick={() => {
                      onUpdateProject({
                        ...project,
                        guionEscaletaInfo: {
                          requiere: true,
                          tipoGuion: 'Escaleta / Estructura de Escenas',
                          estado: 'En borrador / Elaboración',
                          contenidoGuion: `ESCALETA PROPUESTA PARA VIDEO:
• Bloque 1 (Entrada / 0:00-0:15): Introducción gráfica con logotipo y mensaje de apertura.
• Bloque 2 (Mensaje Principal / 0:15-0:50): Entrevista o voz en off con los puntos clave del objetivo.
• Bloque 3 (Desarrollo B-Roll / 0:50-1:30): Tomas de apoyo de instalaciones, equipo y dinamismo.
• Bloque 4 (Cierre / 1:30-2:00): Conclusión con llamados a la acción y créditos finales.`,
                          observaciones: 'Pendiente confirmar preguntas exactas con el cliente.',
                        },
                      });
                    }}
                    className="px-3 py-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-blue-300 rounded-lg text-xs font-semibold transition-all"
                  >
                    + Cargar Escaleta Base
                  </button>
                </div>
              </div>

              <div className="space-y-4 text-xs">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">¿Requiere Guión / Escaleta?</label>
                    <select
                      value={project.guionEscaletaInfo?.requiere ? 'si' : 'no'}
                      onChange={(e) => {
                        const isReq = e.target.value === 'si';
                        onUpdateProject({
                          ...project,
                          guionEscaletaInfo: {
                            ...project.guionEscaletaInfo,
                            requiere: isReq,
                            tipoGuion: isReq ? project.guionEscaletaInfo?.tipoGuion || 'Escaleta / Estructura de Escenas' : 'Sin Guion',
                            estado: isReq ? project.guionEscaletaInfo?.estado || 'Pendiente de redactar' : 'No requiere',
                          },
                        });
                      }}
                      className="w-full bg-[#0f172a] border border-slate-700 rounded-lg p-2.5 text-white font-bold"
                    >
                      <option value="si">SÍ Requiere Guión / Escaleta</option>
                      <option value="no">NO Requiere Guión</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Tipo de Estructura / Guión</label>
                    <select
                      value={project.guionEscaletaInfo?.tipoGuion || 'Escaleta / Estructura de Escenas'}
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
                      className="w-full bg-[#0f172a] border border-slate-700 rounded-lg p-2.5 text-slate-200"
                    >
                      <option value="Escaleta / Estructura de Escenas">Escaleta / Estructura de Escenas</option>
                      <option value="Guion Técnico">Guion Técnico (Audio / Video)</option>
                      <option value="Guion Literario">Guion Literario</option>
                      <option value="Voz en Off / Teleprompter">Voz en Off / Texto Teleprompter</option>
                      <option value="Sin Guion">Sin Guion / Grabación B-Roll Libre</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-slate-400 font-semibold mb-1">Estatus del Guión</label>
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
                      className={`w-full border rounded-lg p-2.5 font-bold text-xs ${
                        project.guionEscaletaInfo?.estado === 'Aprobado'
                          ? 'bg-emerald-950 text-emerald-300 border-emerald-600'
                          : project.guionEscaletaInfo?.estado === 'En revisión por cliente'
                          ? 'bg-amber-950 text-amber-300 border-amber-600'
                          : 'bg-[#0f172a] text-slate-200 border-slate-700'
                      }`}
                    >
                      <option value="Pendiente de redactar">Pendiente de redactar</option>
                      <option value="En borrador / Elaboración">En borrador / Elaboración</option>
                      <option value="En revisión por cliente">En revisión por cliente</option>
                      <option value="Aprobado">Aprobado por cliente</option>
                      <option value="No requiere">No requiere</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">
                    Estructura / Texto de la Escaleta o Guión
                  </label>
                  <textarea
                    rows={4}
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
                    placeholder="Escribe la escaleta de escenas, guión de locución o bloques del video..."
                    className="w-full bg-[#0f172a] border border-slate-700 rounded-lg p-3 text-slate-200 font-mono text-xs leading-relaxed focus:ring-2 focus:ring-blue-500"
                  />
                </div>

                <div>
                  <label className="block text-slate-400 font-semibold mb-1">
                    Notas y Observaciones de Guión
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
                    placeholder="ej. Pendiente que el cliente autorice las preguntas de la entrevista"
                    className="w-full bg-[#0f172a] border border-slate-700 rounded-lg p-2.5 text-slate-300"
                  />
                </div>
              </div>
            </div>

            {/* 6. PENDIENTES ANTES DE PRODUCCIÓN */}
            <div className="p-6 bg-[#0f172a]/30">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-bold text-white uppercase tracking-wider flex items-center space-x-2">
                    <span className="w-6 h-6 rounded-md bg-blue-600 text-white flex items-center justify-center text-xs font-black">
                      6
                    </span>
                    <span>PENDIENTES ANTES DE PRODUCCIÓN</span>
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Acciones concretas que deben ser resueltas para iniciar grabación sin demoras.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddPendingTask}
                  className="flex items-center space-x-1 text-xs font-semibold text-slate-800 bg-white hover:bg-slate-100 px-3 py-1.5 rounded-lg border border-slate-300 transition-colors shadow-sm"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar Pendiente</span>
                </button>
              </div>

              <div className="space-y-2">
                {project.pendientes.map((task, idx) => (
                  <div
                    key={task.id}
                    className={`p-3 rounded-xl border text-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${
                      task.esBloqueante ? 'bg-amber-50/80 border-amber-300' : 'bg-white border-slate-200'
                    }`}
                  >
                    <div className="flex-1 flex items-center space-x-2">
                      <input
                        type="checkbox"
                        checked={task.esBloqueante}
                        title="Marcar como Bloqueante"
                        onChange={(e) =>
                          handleUpdatePendingTask(idx, { ...task, esBloqueante: e.target.checked })
                        }
                        className="rounded text-rose-600 focus:ring-rose-500"
                      />
                      <input
                        type="text"
                        value={task.descripcion}
                        onChange={(e) =>
                          handleUpdatePendingTask(idx, { ...task, descripcion: e.target.value })
                        }
                        className="w-full bg-transparent border-b border-dashed border-slate-300 focus:border-amber-500 text-slate-800 font-medium py-1"
                      />
                    </div>

                    <div className="flex items-center space-x-3">
                      <select
                        value={task.estado}
                        onChange={(e) =>
                          handleUpdatePendingTask(idx, { ...task, estado: e.target.value as any })
                        }
                        className={`text-xs font-bold px-2.5 py-1 rounded-lg border ${
                          task.estado === 'Resuelto'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : task.estado === 'En proceso'
                            ? 'bg-amber-100 text-amber-800 border-amber-300'
                            : 'bg-rose-100 text-rose-800 border-rose-300'
                        }`}
                      >
                        <option value="Pendiente">Pendiente</option>
                        <option value="En proceso">En proceso</option>
                        <option value="Resuelto">Resuelto</option>
                      </select>

                      <button
                        type="button"
                        onClick={() => handleDeletePendingTask(idx)}
                        className="text-slate-400 hover:text-rose-600 p-1"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 7. ASISTENTE DE PREGUNTAS ("¿QUÉ ME FALTA PREGUNTAR?") */}
            <div className="p-6 bg-amber-50/20">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                    <span className="w-6 h-6 rounded-md bg-amber-500 text-slate-950 flex items-center justify-center text-xs font-extrabold">
                      7
                    </span>
                    <span className="text-amber-900">¿QUÉ ME FALTA PREGUNTAR? (ASISTENTE IA)</span>
                  </h2>
                  <p className="text-xs text-amber-800/80 mt-0.5">
                    Preguntas sugeridas por la IA para resolver omisiones antes de finalizar la junta.
                  </p>
                </div>

                <button
                  type="button"
                  onClick={handleAddQuestion}
                  className="flex items-center space-x-1 text-xs font-semibold text-amber-900 bg-amber-100 hover:bg-amber-200 px-3 py-1.5 rounded-lg border border-amber-300 transition-colors"
                >
                  <Plus className="w-3.5 h-3.5" />
                  <span>Agregar Pregunta</span>
                </button>
              </div>

              <div className="space-y-3">
                {project.preguntasFaltantes.map((q, idx) => (
                  <div
                    key={q.id}
                    className="p-3.5 bg-white rounded-xl border border-amber-200 shadow-sm space-y-2 text-xs"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex-1">
                        <input
                          type="text"
                          value={q.pregunta}
                          onChange={(e) =>
                            handleUpdateQuestion(idx, { ...q, pregunta: e.target.value })
                          }
                          className="w-full font-bold text-slate-900 bg-transparent border-b border-transparent focus:border-amber-500 text-sm"
                        />
                        <p className="text-slate-500 mt-1 italic">{q.contexto}</p>
                      </div>

                      <select
                        value={q.estado}
                        onChange={(e) =>
                          handleUpdateQuestion(idx, { ...q, estado: e.target.value as any })
                        }
                        className={`text-xs font-bold px-2.5 py-1 rounded-lg border cursor-pointer ${
                          q.estado === 'Preguntada'
                            ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                            : q.estado === 'No aplica'
                            ? 'bg-slate-100 text-slate-600 border-slate-300'
                            : 'bg-amber-100 text-amber-900 border-amber-300'
                        }`}
                      >
                        <option value="Pendiente">Pendiente</option>
                        <option value="Preguntada">Preguntada</option>
                        <option value="No aplica">No aplica</option>
                      </select>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 7 & 8. PLANEACIÓN DE PRODUCCIÓN Y FECHAS */}
            <div className="p-6">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                <h2 className="text-sm font-bold text-slate-900 uppercase tracking-wider flex items-center space-x-2">
                  <span className="w-6 h-6 rounded-md bg-amber-100 text-amber-800 flex items-center justify-center text-xs">
                    7
                  </span>
                  <span>Planeación de Etapas y Fechas</span>
                </h2>

                <div className="flex flex-wrap items-center gap-2">
                  <button
                    type="button"
                    onClick={() => handleRecalculateSchedule()}
                    className="flex items-center space-x-1.5 text-xs font-semibold text-royal-700 bg-royal-50 hover:bg-royal-100 px-3 py-1.5 rounded-lg border border-royal-200 transition-colors shadow-sm"
                    title="Recalcular automáticamente basándose en 7 días hábiles a partir de la grabación"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-royal-600" />
                    <span>Recalcular (7 Días Hábiles)</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleCheckCapacity}
                    disabled={checkingCapacity}
                    className="flex items-center space-x-1.5 text-xs font-semibold text-slate-800 bg-slate-100 hover:bg-slate-200 px-3 py-1.5 rounded-lg border border-slate-300 transition-colors"
                  >
                    <Calendar className="w-3.5 h-3.5 text-amber-600" />
                    <span>{checkingCapacity ? 'Verificando...' : 'Verificar Capacidad'}</span>
                  </button>
                </div>
              </div>

              {/* Thomas Wagner Scheduling Rule Notice */}
              <div className="mb-4 p-3 bg-blue-50/70 border border-blue-200 rounded-xl text-xs text-blue-900 flex items-start space-x-2">
                <Info className="w-4 h-4 text-royal-600 shrink-0 mt-0.5" />
                <div className="leading-relaxed">
                  <strong className="font-bold">Cálculo Automático Thomas Wagner .Mx:</strong> El brief se confirma el mismo día. A partir del último día de grabación, la entrega final se programa automáticamente a <strong className="underline decoration-royal-400">7 días hábiles</strong> (excluyendo fines de semana). Puedes editar las fechas de grabación para recalcular todo automáticamente, o modificar cada fecha individualmente.
                </div>
              </div>

              {/* Capacity message alert */}

              {/* Capacity message alert */}
              {capacityMessage && (
                <div className="mb-4 p-3 bg-slate-900 text-amber-300 rounded-xl text-xs whitespace-pre-wrap font-sans border border-slate-800">
                  {capacityMessage}
                </div>
              )}

              {/* Three Dates Comparison */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-6 p-4 bg-slate-50 rounded-xl border border-slate-200 text-xs">
                <div>
                  <label className="block font-bold text-slate-600 mb-1">FECHA SOLICITADA POR CLIENTE</label>
                  <input
                    type="date"
                    value={project.planeacionFechas?.fechaSolicitadaCliente}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        planeacionFechas: {
                          ...project.planeacionFechas,
                          fechaSolicitadaCliente: e.target.value,
                        },
                      })
                    }
                    className="w-full bg-white border border-slate-300 rounded-lg p-2 font-medium"
                  />
                </div>

                <div>
                  <label className="block font-bold text-amber-800 mb-1">FECHA VIABLE PRODUCCIÓN</label>
                  <input
                    type="date"
                    value={project.planeacionFechas?.fechaViableProduccion}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        planeacionFechas: {
                          ...project.planeacionFechas,
                          fechaViableProduccion: e.target.value,
                        },
                      })
                    }
                    className="w-full bg-amber-50 border border-amber-300 rounded-lg p-2 font-bold text-amber-950"
                  />
                </div>

                <div>
                  <label className="block font-bold text-emerald-800 mb-1">FECHA FINAL ACORDADA</label>
                  <input
                    type="date"
                    value={project.planeacionFechas?.fechaFinalAcordada}
                    onChange={(e) =>
                      onUpdateProject({
                        ...project,
                        planeacionFechas: {
                          ...project.planeacionFechas,
                          fechaFinalAcordada: e.target.value,
                        },
                      })
                    }
                    className="w-full bg-emerald-50 border border-emerald-300 rounded-lg p-2 font-bold text-emerald-950"
                  />
                </div>
              </div>

              {/* Stages Table */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-slate-200 text-slate-500 font-bold uppercase bg-slate-50">
                      <th className="p-2">Etapa</th>
                      <th className="p-2">Inicio</th>
                      <th className="p-2">Término</th>
                      <th className="p-2">Días Est.</th>
                      <th className="p-2">Observaciones</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {project.planeacionFechas.etapas.map((stg) => (
                      <tr key={stg.etapa} className="hover:bg-slate-50">
                        <td className="p-2 font-bold text-slate-800">{stg.etapa}</td>
                        <td className="p-2">
                          <input
                            type="date"
                            value={stg.fechaInicio}
                            onChange={(e) => handleUpdateStage(stg.etapa, 'fechaInicio', e.target.value)}
                            className="bg-white border border-slate-300 rounded p-1 text-xs"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="date"
                            value={stg.fechaTermino}
                            onChange={(e) => handleUpdateStage(stg.etapa, 'fechaTermino', e.target.value)}
                            className="bg-white border border-slate-300 rounded p-1 text-xs"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="number"
                            value={stg.diasEstimados}
                            onChange={(e) =>
                              handleUpdateStage(stg.etapa, 'diasEstimados', parseInt(e.target.value) || 1)
                            }
                            className="w-16 bg-white border border-slate-300 rounded p-1 text-xs text-center font-bold"
                          />
                        </td>
                        <td className="p-2">
                          <input
                            type="text"
                            value={stg.observaciones}
                            onChange={(e) => handleUpdateStage(stg.etapa, 'observaciones', e.target.value)}
                            placeholder="Detalle..."
                            className="w-full bg-white border border-slate-300 rounded p-1 text-xs"
                          />
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
