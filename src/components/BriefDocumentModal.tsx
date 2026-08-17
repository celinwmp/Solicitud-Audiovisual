import React, { useRef, useState } from 'react';
import { X, Printer, Download, FileText, Check, Loader2, Clapperboard, Layers } from 'lucide-react';
import { Project } from '../types';
import { ScriptRenderer } from './ScriptRenderer';
import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';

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
  const page1Ref = useRef<HTMLDivElement>(null);
  const page2Ref = useRef<HTMLDivElement>(null);
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  if (!isOpen) return null;

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    if (!page1Ref.current) return;
    setIsGeneratingPdf(true);
    try {
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();

      // Render Page 1 (Brief Operativo, Entregables y Fechas)
      const canvas1 = await html2canvas(page1Ref.current, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff',
      });
      const imgData1 = canvas1.toDataURL('image/png');
      pdf.addImage(imgData1, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');

      // Render Page 2 and subsequent script pages if needed
      if (page2Ref.current) {
        const canvas2 = await html2canvas(page2Ref.current, {
          scale: 2,
          useCORS: true,
          logging: false,
          backgroundColor: '#ffffff',
        });
        const imgData2 = canvas2.toDataURL('image/png');

        // Calculate if page 2 height exceeds standard A4 ratio
        const contentHeightMm = (canvas2.height * pdfWidth) / canvas2.width;

        if (contentHeightMm <= pdfHeight + 2) {
          // Fits within exactly 1 page
          pdf.addPage();
          pdf.addImage(imgData2, 'PNG', 0, 0, pdfWidth, pdfHeight, undefined, 'FAST');
        } else {
          // Script is longer than 1 page: paginate cleanly
          let heightLeft = contentHeightMm;
          let position = 0;

          pdf.addPage();
          pdf.addImage(imgData2, 'PNG', 0, position, pdfWidth, contentHeightMm, undefined, 'FAST');
          heightLeft -= pdfHeight;

          while (heightLeft > 0) {
            position -= pdfHeight;
            pdf.addPage();
            pdf.addImage(imgData2, 'PNG', 0, position, pdfWidth, contentHeightMm, undefined, 'FAST');
            heightLeft -= pdfHeight;
          }
        }
      }

      pdf.save(`Brief_${project.folio || 'Proyecto'}_ThomasWagnerMx.pdf`);
    } catch (err) {
      console.error('Error generando PDF:', err);
      alert('Ocurrió un error al generar el PDF. Puedes utilizar el botón de Imprimir/Guardar PDF alternativo.');
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  // Helper recording dates
  const fechasRodaje = project.planeacionFechas?.fechasGrabacion && project.planeacionFechas.fechasGrabacion.length > 0
    ? project.planeacionFechas.fechasGrabacion
    : [project.planeacionFechas?.fechaTentativaGrabacion || 'Por definir'];

  const ultimoDiaRodaje = fechasRodaje[fechasRodaje.length - 1] || 'Por definir';

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/90 backdrop-blur-md flex items-center justify-center p-2 sm:p-4 overflow-y-auto">
      <div className="bg-[#0f172a] rounded-3xl max-w-4xl w-full my-4 shadow-2xl border border-slate-800 overflow-hidden flex flex-col max-h-[96vh]">
        {/* Modal Header Controls */}
        <div className="bg-[#0a1128] text-white p-4 px-6 flex items-center justify-between border-b border-slate-800 shrink-0 no-print">
          <div className="flex items-center space-x-3">
            <span className="font-mono bg-[#d91424] text-white px-2.5 py-0.5 rounded-lg text-xs font-black">
              {project.folio}
            </span>
            <div className="flex items-center space-x-2">
              <FileText className="w-4 h-4 text-[#0052cc]" />
              <h2 className="text-sm font-bold text-white tracking-wide">
                Reporte PDF Oficial (2 Páginas: Brief + Guión) - Thomas Wagner .Mx
              </h2>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handleDownloadPDF}
              disabled={isGeneratingPdf}
              className="flex items-center space-x-2 px-4 py-2 bg-[#0052cc] hover:bg-blue-600 text-white font-bold rounded-xl text-xs shadow-lg transition-all active:scale-95 disabled:opacity-50"
            >
              {isGeneratingPdf ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Generando PDF 2 Páginas...</span>
                </>
              ) : (
                <>
                  <Download className="w-4 h-4" />
                  <span>Descargar PDF (2 Páginas)</span>
                </>
              )}
            </button>
            <button
              onClick={onClose}
              className="text-slate-400 hover:text-white p-1.5 rounded-xl hover:bg-slate-800 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Scrollable Container with standard 2-page document canvas */}
        <div className="p-4 sm:p-6 overflow-y-auto bg-slate-900/60 flex flex-col items-center space-y-6 print-container">
          
          {/* ======================================================== */}
          {/* HOJA 1: BRIEF OPERATIVO, OBJETIVOS, ENTREGABLES Y FECHAS */}
          {/* ======================================================== */}
          <div className="w-full max-w-[794px] flex flex-col items-center print-page-wrapper">
            <div className="w-full flex items-center justify-between px-2 mb-1.5 text-xs text-slate-400 font-semibold no-print">
              <span className="flex items-center space-x-1">
                <FileText className="w-3.5 h-3.5 text-[#0052cc]" />
                <span className="text-slate-200 font-bold">HOJA 1:</span> Brief de Producción, Alcance y Cronograma
              </span>
              <span className="bg-slate-800 px-2 py-0.5 rounded text-[10px] text-slate-300">Página 1 de 2</span>
            </div>

            <div
              ref={page1Ref}
              className="print-area bg-white text-slate-900 p-6 sm:p-7 w-[794px] min-h-[1050px] shadow-2xl space-y-3 font-sans border border-slate-200 text-xs leading-normal flex flex-col justify-between shrink-0"
              style={{ boxSizing: 'border-box' }}
            >
              {/* 1. BRAND HEADER MATCHING THOMAS WAGNER .MX IMAGE */}
              <div className="border-b-2 border-[#d91424] pb-2 flex items-center justify-between">
                {/* Logo Side */}
                <div className="flex flex-col">
                  <div className="text-3xl font-black tracking-tight leading-none font-sans">
                    <span className="text-[#0052cc]">Thomas</span>
                    <span className="text-[#0052cc] ml-1.5">Wagner</span>
                    <span className="text-[#d91424]">.Mx</span>
                  </div>
                  <span className="text-[11px] font-bold text-[#0052cc] tracking-wide mt-0.5">
                    Business Development Agency
                  </span>
                  <span className="mt-1 px-2.5 py-0.5 bg-[#d91424] text-white text-[9px] font-bold rounded-full w-fit">
                    www.thomaswagner.mx
                  </span>
                </div>

                {/* Red Divider Line */}
                <div className="w-[2px] h-14 bg-[#d91424] mx-4" />

                {/* Producer Info Side */}
                <div className="text-right text-[11px] leading-snug text-slate-800 font-sans space-y-0.5">
                  <div className="text-sm font-black text-[#0052cc]">Celina Ibarra</div>
                  <div className="text-[11px] font-bold text-[#0052cc]">Audiovisual Creative Producer</div>
                  <div className="text-slate-700 font-medium text-[10px]">✉ ibarra@thomaswagner.mx</div>
                  <div className="text-slate-600 font-medium text-[9.5px]">
                    📍 Level Tower B - 2. Floor, Av. Antea 1130, Querétaro, Mx
                  </div>
                  <div className="text-slate-800 font-bold text-[10px]">📞 +52 442 383 8408</div>
                </div>
              </div>

              {/* 2. TITLE & PROJECT META BANNER */}
              <div className="bg-[#0052cc]/5 border border-[#0052cc]/20 rounded-xl p-2.5 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[9.5px] font-black uppercase text-[#0052cc] tracking-widest block">
                    BRIEF OFICIAL DE PRODUCCIÓN AUDIOVISUAL
                  </span>
                  <h1 className="text-sm font-black text-slate-900 tracking-tight">
                    PROYECTO: {project.nombreProyecto || 'Sin título'}
                  </h1>
                </div>

                <div className="text-right space-y-0.5 text-[10px]">
                  <div>
                    <span className="text-slate-500 font-semibold">Folio:</span>{' '}
                    <span className="font-mono font-black text-[#0052cc]">{project.folio}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 font-semibold">Fecha:</span>{' '}
                    <span className="font-semibold text-slate-800">{project.fechaSolicitud || 'Hoy'}</span>
                  </div>
                </div>
              </div>

              {/* 3. GENERAL PROJECT INFO */}
              <div className="grid grid-cols-3 gap-2 bg-slate-50 p-2 rounded-xl border border-slate-200 text-[10.5px]">
                <div>
                  <span className="font-bold text-[#0052cc] block">Solicitante:</span>
                  <span className="font-semibold text-slate-800 truncate block">{project.solicitante || 'Por definir'}</span>
                </div>
                <div>
                  <span className="font-bold text-[#0052cc] block">Unidad de Negocio:</span>
                  <span className="font-semibold text-slate-800 truncate block">{project.unidadNegocio || 'General'}</span>
                </div>
                <div>
                  <span className="font-bold text-[#0052cc] block">Productor AV:</span>
                  <span className="font-semibold text-slate-800 truncate block">{project.responsableAV || 'Celina Ibarra'}</span>
                </div>
              </div>

              {/* 4. OBJECTIVES & AUDIENCE */}
              <div className="space-y-1">
                <h3 className="text-[10.5px] font-black uppercase tracking-wider text-white bg-[#0052cc] px-2.5 py-0.5 rounded-md flex items-center justify-between">
                  <span>1. OBJETIVO, PÚBLICO Y MENSAJE</span>
                  <span className="text-[9.5px] text-blue-100 font-normal">Propósito de la pieza</span>
                </h3>
                <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex flex-col">
                    <span className="font-bold text-[#0052cc] block text-[9.5px] mb-0.5">Objetivo del Video:</span>
                    <p className="text-slate-800 leading-relaxed text-[10.5px]">
                      {project.objetivoContexto?.objetivo || 'Por definir.'}
                    </p>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex flex-col justify-between space-y-1.5">
                    <div>
                      <span className="font-bold text-[#0052cc] block text-[9.5px] mb-0.5">Mensaje Principal:</span>
                      <p className="text-slate-800 leading-relaxed text-[10.5px]">
                        {project.objetivoContexto?.mensajePrincipal || 'Por definir.'}
                      </p>
                    </div>
                    <div className="pt-1.5 border-t border-slate-200">
                      <span className="font-bold text-[#0052cc] block text-[9.5px] mb-0.5">Público Objetivo:</span>
                      <p className="text-slate-800 leading-relaxed text-[10.5px]">
                        {project.objetivoContexto?.publicoObjetivo || 'Por definir.'}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* 5. DELIVERABLES TABLE */}
              <div className="space-y-1">
                <h3 className="text-[10.5px] font-black uppercase tracking-wider text-white bg-[#0052cc] px-2.5 py-0.5 rounded-md">
                  2. ENTREGABLES Y FORMATOS ACORDADOS
                </h3>
                <table className="w-full text-left text-[10.5px] border-collapse border border-slate-200">
                  <thead>
                    <tr className="bg-slate-100 text-[#0052cc] font-bold border-b border-slate-200 text-[10px]">
                      <th className="p-1">Pieza / Nombre</th>
                      <th className="p-1">Tipo</th>
                      <th className="p-1">Duración</th>
                      <th className="p-1">Formato</th>
                      <th className="p-1">Canal</th>
                      <th className="p-1">Subtítulos</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-200">
                    {project.entregables.map((del) => (
                      <tr key={del.id}>
                        <td className="p-1 font-bold text-slate-900">{del.nombre}</td>
                        <td className="p-1 text-slate-700">{del.tipo}</td>
                        <td className="p-1 text-slate-700">{del.duracion}</td>
                        <td className="p-1 font-mono font-bold text-slate-800">{del.relacionAspecto}</td>
                        <td className="p-1 text-slate-700">{del.canal}</td>
                        <td className="p-1 text-slate-700">{del.subtitulos ? 'Sí' : 'No'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* 6. RECORDING DATES & FINAL DELIVERY */}
              <div className="space-y-1">
                <h3 className="text-[10.5px] font-black uppercase tracking-wider text-white bg-[#0052cc] px-2.5 py-0.5 rounded-md">
                  3. FECHAS DE RODAJE Y ENTREGA FINAL
                </h3>
                <div className="grid grid-cols-2 gap-2 text-[10.5px]">
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                    <span className="font-bold text-[#0052cc] block text-[9.5px] mb-0.5">Días de Grabación ({fechasRodaje.length}):</span>
                    <ul className="list-disc list-inside text-slate-800 space-y-0.5 mt-0.5 font-semibold text-[10px]">
                      {fechasRodaje.map((fecha, idx) => (
                        <li key={idx}>
                          Día {idx + 1}: <span className="font-mono text-slate-900">{fecha}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                  <div className="bg-slate-50 p-2.5 rounded-lg border border-slate-200 flex flex-col justify-between">
                    <div>
                      <span className="font-bold text-[#0052cc] block text-[9.5px]">Último Día de Rodaje:</span>
                      <span className="font-mono font-bold text-slate-900 text-[11px]">{ultimoDiaRodaje}</span>
                    </div>
                    <div className="pt-1.5 border-t border-slate-200">
                      <span className="font-bold text-[#d91424] block text-[9.5px]">Fecha Final de Entrega (+7 días hábiles):</span>
                      <span className="font-mono font-black text-xs text-[#0052cc]">
                        {project.planeacionFechas?.fechaFinalAcordada || project.planeacionFechas?.fechaEntregaFinal || 'Por definir'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 7. REFERENCIAS Y MATERIALES (Si existen) */}
              {project.referencias && project.referencias.length > 0 && (
                <div className="space-y-1">
                  <h3 className="text-[10.5px] font-black uppercase tracking-wider text-white bg-[#0052cc] px-2.5 py-0.5 rounded-md">
                    4. REFERENCIAS VISUALES Y MATERIALES
                  </h3>
                  <div className="bg-slate-50 p-2 rounded-lg border border-slate-200 text-[9.5px] space-y-0.5">
                    {project.referencias.map((refItem) => (
                      <div key={refItem.id} className="flex items-center justify-between border-b border-slate-200 last:border-b-0 pb-0.5">
                        <div className="truncate pr-2">
                          <span className="font-bold text-slate-900">{refItem.titulo}: </span>
                          <span className="text-slate-600 truncate">{refItem.descripcion || refItem.url}</span>
                        </div>
                        <span className="font-mono text-[8.5px] text-[#0052cc] font-bold bg-blue-50 px-1 py-0.2 rounded shrink-0">
                          {refItem.tipo}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* SCRIPT ATTACHMENT NOTICE */}
              <div className="bg-blue-50/80 border border-blue-200 rounded-lg p-2 flex items-center justify-between text-[10.5px]">
                <div className="flex items-center space-x-2">
                  <Clapperboard className="w-3.5 h-3.5 text-[#0052cc]" />
                  <span className="font-bold text-[#0052cc]">
                    Guión y Escaleta Técnica:
                  </span>
                  <span className="text-slate-700">
                    Anexo completo en la <strong className="text-slate-900">Hoja 2</strong> de este reporte oficial.
                  </span>
                </div>
                <span className="font-mono font-bold text-[10px] bg-white text-[#0052cc] px-1.5 py-0.5 rounded border border-blue-200">
                  Ver Hoja 2 →
                </span>
              </div>

              {/* 8. APPROVAL DECLARATION */}
              <div className="border-2 border-[#0052cc] rounded-xl p-2.5 bg-slate-50/80 space-y-1 mt-auto">
                <h4 className="text-[9.5px] font-black uppercase text-[#0052cc] tracking-wider">
                  DECLARACIÓN Y APROBACIÓN CONFORME DEL SOLICITANTE
                </h4>
                <p className="text-[9.5px] text-slate-700 italic leading-tight">
                  "Al firmar o confirmar este brief, el solicitante valida los objetivos, entregables, guión y cronograma aquí acordados. Thomas Wagner .Mx tomará como base este alcance para la ejecución."
                </p>

                <div className="grid grid-cols-3 gap-2 pt-1.5 border-t border-slate-200 text-[9.5px]">
                  <div>
                    <span className="text-slate-500 block">Solicitante:</span>
                    <span className="font-bold text-slate-900 truncate block">{project.solicitante || '_____________'}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Estatus Aprobación:</span>
                    <span className="font-bold text-[#0052cc]">
                      {project.aprobacion?.estadoAprobacion || 'Pendiente de envío'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block">Productora:</span>
                    <span className="font-bold text-[#d91424]">Thomas Wagner .Mx</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* ======================================================== */}
          {/* HOJA 2: GUIÓN AUDIOVISUAL, ESCALETA Y DIÁLOGOS TÉCNICOS  */}
          {/* ======================================================== */}
          <div className="w-full max-w-[794px] flex flex-col items-center print-page-wrapper">
            <div className="w-full flex items-center justify-between px-2 mb-1.5 text-xs text-slate-400 font-semibold no-print">
              <span className="flex items-center space-x-1">
                <Clapperboard className="w-3.5 h-3.5 text-[#0052cc]" />
                <span className="text-slate-200 font-bold">HOJA 2:</span> Guión Audiovisual y Escaleta de Producción
              </span>
              <span className="bg-slate-800 px-2 py-0.5 rounded text-[10px] text-slate-300">Página 2 de 2</span>
            </div>

            <div
              ref={page2Ref}
              className="print-area bg-white text-slate-900 p-6 sm:p-7 w-[794px] min-h-[1123px] shadow-2xl space-y-3 font-sans border border-slate-200 text-xs leading-normal flex flex-col justify-between shrink-0"
              style={{ boxSizing: 'border-box' }}
            >
              {/* Header Mini Hoja 2 */}
              <div className="border-b-2 border-[#0052cc] pb-2 flex items-center justify-between">
                <div>
                  <div className="text-2xl font-black tracking-tight font-sans">
                    <span className="text-[#0052cc]">Thomas</span>
                    <span className="text-[#0052cc] ml-1">Wagner</span>
                    <span className="text-[#d91424]">.Mx</span>
                  </div>
                  <span className="text-[10px] font-bold text-slate-500 tracking-wide">
                    Anexo Técnico de Producción - Guión & Diálogos
                  </span>
                </div>

                <div className="text-right text-[10px] text-slate-600">
                  <div className="font-bold text-slate-900">{project.nombreProyecto}</div>
                  <div>Folio: <strong className="font-mono text-[#0052cc]">{project.folio}</strong> | Anexo Guión</div>
                </div>
              </div>

              {/* Script Title Banner */}
              <div className="bg-[#0052cc] text-white p-2 px-3 rounded-lg flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Clapperboard className="w-4 h-4 text-white" />
                  <span className="font-black text-xs uppercase tracking-wider">
                    GUIÓN TÉCNICO AUDIOVISUAL & ESCALETA DE CONTENIDOS
                  </span>
                </div>
                <span className="text-[10px] font-bold bg-white/20 px-2 py-0.5 rounded-full">
                  Estatus: {project.guionEscaletaInfo?.estado || 'En revisión'}
                </span>
              </div>

              {/* Full Script Body - Expanding to take full page space */}
              <div className="flex-1">
                <ScriptRenderer
                  guionInfo={project.guionEscaletaInfo}
                  personasEnCamara={project.requerimientos?.personasEnCamara}
                  isPrintVersion={true}
                />
              </div>

              {/* Guion Footer Signatures / Validation */}
              <div className="border-t border-slate-200 pt-2 flex items-center justify-between text-[9.5px] text-slate-600 mt-auto">
                <div>
                  <span>Proyecto: <strong>{project.nombreProyecto}</strong></span>
                  <span className="mx-2">•</span>
                  <span>Unidad: <strong>{project.unidadNegocio}</strong></span>
                </div>
                <div className="text-right font-medium">
                  Documento emitido por <strong className="text-[#0052cc]">Thomas Wagner .Mx</strong> para revisión y ajustes de contenido.
                </div>
              </div>
            </div>
          </div>

        </div>

        {/* Modal Footer Controls */}
        <div className="bg-[#0a1128] p-4 px-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 shrink-0 no-print">
          <div className="flex flex-wrap items-center gap-2 text-xs">
            <span className="font-semibold text-slate-300">Estado de aprobación:</span>
            <button
              onClick={() => onUpdateApprovalStatus('Enviado')}
              className="px-3 py-1.5 bg-blue-950 hover:bg-blue-900 text-blue-300 font-bold rounded-lg border border-blue-600/50"
            >
              Marcar Enviado
            </button>
            <button
              onClick={() => onUpdateApprovalStatus('Aprobado')}
              className="px-3 py-1.5 bg-emerald-950 hover:bg-emerald-900 text-emerald-300 font-bold rounded-lg border border-emerald-600/50"
            >
              Aprobar Brief
            </button>
            <button
              onClick={() => onUpdateApprovalStatus('Cambios solicitados')}
              className="px-3 py-1.5 bg-amber-950 hover:bg-amber-900 text-amber-300 font-bold rounded-lg border border-amber-600/50"
            >
              Solicitar Cambios
            </button>
          </div>

          <div className="flex items-center space-x-3">
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-slate-800 hover:bg-slate-700 text-white font-bold rounded-xl text-xs flex items-center space-x-1.5 border border-slate-700"
            >
              <Printer className="w-4 h-4" />
              <span>Imprimir / PDF</span>
            </button>
            <button
              onClick={handleDownloadPDF}
              disabled={isGeneratingPdf}
              className="px-4 py-2 bg-[#0052cc] hover:bg-blue-600 text-white font-black rounded-xl text-xs flex items-center space-x-1.5 shadow-lg"
            >
              <Download className="w-4 h-4" />
              <span>Descargar PDF (2 Páginas)</span>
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


