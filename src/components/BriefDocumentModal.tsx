import React, { useRef } from 'react';
import { X, Printer, CheckCircle, Clock, AlertTriangle, FileCheck, Send, ShieldAlert, Download, FileText } from 'lucide-react';
import { Project } from '../types';

interface BriefDocumentModalProps {
  project: Project;
  isOpen: boolean;
  onClose: () => void;
  onUpdateApprovalStatus: (status: 'Pendiente de envío' | 'Enviado' | 'Cambios solicitados' | 'Aprobado') => void;
}

export const BriefDocumentModal: React.FC<BriefDocumentModalProps> = ({
  project,
  isOpen,
  onClose,
  onUpdateApprovalStatus,
}) => {
  const documentRef = useRef<HTMLDivElement>(null);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#0f172a] rounded-3xl max-w-4xl w-full my-6 shadow-2xl border border-slate-800 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header Controls (Dark Navy + Orange CTA) */}
        <div className="bg-[#0a1128] text-white p-4 px-6 flex items-center justify-between border-b border-slate-800/80 shrink-0 no-print">
          <div className="flex items-center space-x-3">
            <span className="font-mono bg-orange-500 text-slate-950 px-2.5 py-0.5 rounded-lg text-xs font-black">
              {project.folio}
            </span>
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-orange-400" />
              <h2 className="text-sm font-bold text-white tracking-wide">Documento PDF para Verificación del Cliente</h2>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-slate-950 font-black rounded-xl text-xs shadow-lg shadow-orange-500/20 transition-all active:scale-95"
            >
              <Download className="w-4 h-4 stroke-[2.5]" />
              <span>Imprimir / Descargar PDF</span>
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Printable Document Sheet (High-Contrast White Paper for Print/PDF Export) */}
        <div className="p-4 sm:p-8 overflow-y-auto bg-slate-900/50">
          <div
            ref={documentRef}
            className="print-area bg-white text-slate-900 p-8 sm:p-10 rounded-2xl shadow-xl space-y-6 font-sans border border-slate-200 text-xs sm:text-sm leading-relaxed max-w-3xl mx-auto"
          >
            {/* Document Header */}
            <div className="border-b-2 border-slate-900 pb-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <span className="text-xs font-black uppercase tracking-widest text-orange-600 block">
                  Productora Audiovisual Corporativa
                </span>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight mt-1">
                  SOLICITUD DE PRODUCCIÓN AUDIOVISUAL
                </h1>
                <p className="text-xs text-slate-600 font-medium mt-1">
                  Documento Oficial de Alcance, Brief Técnico y Confirmación de Entregables
                </p>
              </div>

              <div className="text-right text-xs space-y-1 bg-slate-50 p-3.5 rounded-xl border border-slate-200 shrink-0">
                <div>
                  <span className="text-slate-500">Folio: </span>
                  <span className="font-mono font-bold text-slate-900">{project.folio}</span>
                </div>
                <div>
                  <span className="text-slate-500">Fecha Solicitud: </span>
                  <span className="font-semibold text-slate-800">{project.fechaSolicitud || 'N/A'}</span>
                </div>
                <div>
                  <span className="text-slate-500">Estado Aprobación: </span>
                  <span className="font-bold text-purple-700">
                    {project.aprobacion?.estadoAprobacion || 'Pendiente'}
                  </span>
                </div>
              </div>
            </div>

            {/* Project Overview Block */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 bg-slate-50 p-4 rounded-xl border border-slate-200 text-xs">
              <div>
                <span className="font-bold text-slate-500 uppercase block text-[10px]">Nombre del Proyecto:</span>
                <span className="text-sm font-bold text-slate-900">{project.nombreProyecto}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block text-[10px]">Solicitante / Área:</span>
                <span className="text-sm font-semibold text-slate-800">
                  {project.solicitante || 'Por definir'} ({project.unidadNegocio || 'General'})
                </span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block text-[10px]">Responsable AV:</span>
                <span className="text-sm font-medium text-slate-800">{project.responsableAV}</span>
              </div>
              <div>
                <span className="font-bold text-slate-500 uppercase block text-[10px]">Fecha Entrega Acordada:</span>
                <span className="text-sm font-bold text-emerald-700">
                  {project.planeacionFechas?.fechaFinalAcordada || 'Por definir'}
                </span>
              </div>
            </div>

            {/* Objectives & Audience */}
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 bg-slate-100 p-2 rounded-lg border-l-4 border-orange-500">
                1. OBJETIVO, PÚBLICO Y MENSAJE PRINCIPAL
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="font-bold text-slate-700">Objetivo del Video:</span>
                  <p className="text-slate-700 mt-1 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed">
                    {project.objetivoContexto?.objetivo || 'Sin especificar.'}
                  </p>
                </div>
                <div>
                  <span className="font-bold text-slate-700">Mensaje Principal:</span>
                  <p className="text-slate-700 mt-1 bg-slate-50 p-3 rounded-lg border border-slate-200 leading-relaxed">
                    {project.objetivoContexto?.mensajePrincipal || 'Sin especificar.'}
                  </p>
                </div>
                <div>
                  <span className="font-bold text-slate-700">Público Objetivo:</span>
                  <p className="text-slate-700 mt-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                    {project.objetivoContexto?.publicoObjetivo || 'Sin especificar.'}
                  </p>
                </div>
                <div>
                  <span className="font-bold text-slate-700">Contexto / Evento Relacionado:</span>
                  <p className="text-slate-700 mt-1 bg-slate-50 p-3 rounded-lg border border-slate-200">
                    {project.objetivoContexto?.contexto || 'Sin especificar.'}{' '}
                    {project.objetivoContexto?.eventoRelacionado ? `(${project.objetivoContexto.eventoRelacionado})` : ''}
                  </p>
                </div>
              </div>
            </div>

            {/* Deliverables Table */}
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 bg-slate-100 p-2 rounded-lg border-l-4 border-orange-500">
                2. ENTREGABLES Y FORMATOS ACORDADOS
              </h3>
              <table className="w-full text-left text-xs border-collapse border border-slate-200">
                <thead>
                  <tr className="border-b border-slate-300 bg-slate-100 text-slate-700 font-bold">
                    <th className="p-2.5">Pieza</th>
                    <th className="p-2.5">Tipo</th>
                    <th className="p-2.5">Duración</th>
                    <th className="p-2.5">Relación Aspecto</th>
                    <th className="p-2.5">Canal Publicación</th>
                    <th className="p-2.5">Subtítulos</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {project.entregables.map((del) => (
                    <tr key={del.id}>
                      <td className="p-2.5 font-bold text-slate-900">{del.nombre}</td>
                      <td className="p-2.5 text-slate-700">{del.tipo}</td>
                      <td className="p-2.5 text-slate-700">{del.duracion}</td>
                      <td className="p-2.5 font-mono font-bold text-slate-900">{del.relacionAspecto}</td>
                      <td className="p-2.5 text-slate-700">{del.canal}</td>
                      <td className="p-2.5 text-slate-700">{del.subtitulos ? 'Sí' : 'No'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Production Scope & Logistics */}
            <div className="space-y-3">
              <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 bg-slate-100 p-2 rounded-lg border-l-4 border-orange-500">
                3. ALCANCE DE PRODUCCIÓN, PARTICIPANTES Y LOCACIONES
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                <div className="space-y-1">
                  <span className="font-bold text-slate-700">Personas en Cámara / Entrevistados:</span>
                  <p className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-800">
                    {project.requerimientos?.personasEnCamara || 'Por confirmar.'}
                  </p>
                </div>
                <div className="space-y-1">
                  <span className="font-bold text-slate-700">Locaciones Autorizadas:</span>
                  <p className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-slate-800">
                    {project.requerimientos?.locaciones || 'Por confirmar.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Script & Escaleta Section */}
            {project.guionEscaletaInfo?.requiere && (
              <div className="space-y-3">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 bg-slate-100 p-2 rounded-lg border-l-4 border-orange-500">
                  4. ESTRUCTURA DE GUIÓN / ESCALETA ACORDADA
                </h3>
                <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-2">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2">
                    <div>
                      <span className="font-bold text-slate-700">Tipo de Estructura: </span>
                      <span className="text-slate-900 font-semibold">{project.guionEscaletaInfo.tipoGuion}</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Estado del Guión: </span>
                      <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                        project.guionEscaletaInfo.estado === 'Aprobado' ? 'bg-emerald-100 text-emerald-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {project.guionEscaletaInfo.estado}
                      </span>
                    </div>
                  </div>
                  {project.guionEscaletaInfo.contenidoGuion && (
                    <div>
                      <span className="font-bold text-slate-700 block mb-1">Estructura por Escenas / Diálogos:</span>
                      <pre className="whitespace-pre-wrap font-sans text-slate-800 leading-relaxed bg-white p-3 rounded-lg border border-slate-200 text-xs">
                        {project.guionEscaletaInfo.contenidoGuion}
                      </pre>
                    </div>
                  )}
                  {project.guionEscaletaInfo.observaciones && (
                    <p className="text-slate-600 italic text-[11px]">
                      * Observaciones: {project.guionEscaletaInfo.observaciones}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Pending Tasks for Requestor */}
            {project.pendientes && project.pendientes.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-black uppercase tracking-wider text-slate-900 bg-amber-50 p-2 rounded-lg border-l-4 border-amber-600">
                  5. PENDIENTES Y RESPONSABILIDADES DEL SOLICITANTE
                </h3>
                <ul className="list-disc list-inside space-y-1 text-xs text-slate-800 bg-amber-50/50 p-3.5 rounded-xl border border-amber-200">
                  {project.pendientes.map((p) => (
                    <li key={p.id} className={p.estado === 'Resuelto' ? 'line-through text-slate-400' : 'font-medium'}>
                      {p.descripcion} [{p.estado}]
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* Official Terms & Approval Box */}
            <div className="mt-8 border-2 border-slate-900 rounded-2xl p-6 bg-slate-50 space-y-4">
              <h4 className="text-xs font-black uppercase tracking-wider text-slate-900">
                DECLARACIÓN DE CONFORMIDAD Y APROBACIÓN DE BRIEF
              </h4>
              <p className="text-xs text-slate-800 leading-relaxed italic border-l-2 border-orange-500 pl-3">
                "Al aprobar este brief, el solicitante confirma que el objetivo, alcance, entregables, participantes y fechas descritos corresponden a la solicitud realizada. Cualquier modificación posterior puede afectar el calendario y la fecha de entrega."
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-4 border-t border-slate-200 text-xs">
                <div>
                  <span className="text-slate-500 block">Nombre del Solicitante:</span>
                  <span className="font-bold text-slate-900">{project.solicitante || '______________________'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block">Fecha de Aprobación:</span>
                  <span className="font-bold text-slate-900">
                    {project.aprobacion?.fechaAprobacion || 'Pendiente'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block">Estatus de Aprobación:</span>
                  <span className="font-bold text-purple-700">
                    {project.aprobacion?.estadoAprobacion || 'Pendiente de envío'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Footer Controls */}
        <div className="bg-[#0a1128] p-4 px-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0 no-print">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-300">Cambiar estado de aprobación:</span>
            <button
              onClick={() => onUpdateApprovalStatus('Enviado')}
              className="px-3 py-1.5 bg-purple-950/80 hover:bg-purple-900 text-purple-300 font-bold rounded-lg border border-purple-500/50"
            >
              Marcar Enviado
            </button>
            <button
              onClick={() => onUpdateApprovalStatus('Aprobado')}
              className="px-3 py-1.5 bg-emerald-950/80 hover:bg-emerald-900 text-emerald-300 font-bold rounded-lg border border-emerald-500/50"
            >
              Aprobar Brief
            </button>
            <button
              onClick={() => onUpdateApprovalStatus('Cambios solicitados')}
              className="px-3 py-1.5 bg-amber-950/80 hover:bg-amber-900 text-amber-300 font-bold rounded-lg border border-amber-500/50"
            >
              Solicitar Cambios
            </button>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-orange-500 hover:bg-orange-600 text-slate-950 font-black rounded-xl text-xs flex items-center space-x-1.5"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir Documento</span>
            </button>
            <button
              onClick={onClose}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-slate-300 font-semibold rounded-xl text-xs border border-slate-700"
            >
              Cerrar
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

