import React, { useState, useMemo } from 'react';
import {
  Search,
  Filter,
  Plus,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Video,
  Scissors,
  FileText,
  Copy,
  Trash2,
  Play,
  Image as ImageIcon,
  Sliders,
  Clapperboard,
  Film,
  Building2,
  Calendar,
  X,
  Upload,
} from 'lucide-react';
import { Project, ProjectStatus, UNIDADES_NEGOCIO } from '../types';

interface DashboardProps {
  projects: Project[];
  onSelectProject: (project: Project) => void;
  onNewProject: () => void;
  onDuplicateProject: (project: Project) => void;
  onDeleteProject: (projectId: string) => void;
  onOpenApprovalDoc: (project: Project) => void;
  onUpdateProject?: (project: Project) => void;
}

const PRESET_THUMBNAILS = [
  { label: 'Set de Grabación', url: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80' },
  { label: 'Edición de Video', url: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80' },
  { label: 'Cámara & Rodaje', url: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=800&q=80' },
  { label: 'Estudio Audiovisual', url: 'https://images.unsplash.com/photo-1590602847861-f357a9332bbc?auto=format&fit=crop&w=800&q=80' },
  { label: 'Producción Wagner', url: 'https://images.unsplash.com/photo-1485846234645-a62644f84728?auto=format&fit=crop&w=800&q=80' },
];

export const Dashboard: React.FC<DashboardProps> = ({
  projects,
  onSelectProject,
  onNewProject,
  onDuplicateProject,
  onDeleteProject,
  onOpenApprovalDoc,
  onUpdateProject,
}) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedStatus, setSelectedStatus] = useState<string>('TODOS');
  const [selectedUnit, setSelectedUnit] = useState<string>('TODOS');
  const [editingImageProject, setEditingImageProject] = useState<Project | null>(null);
  const [customImageUrl, setCustomImageUrl] = useState('');

  // Metrics computation
  const metrics = useMemo(() => {
    const active = projects.filter((p) => p.estado !== 'ENTREGADO');
    const inEditing = projects.filter((p) => p.estado === 'EDICIÓN' || p.estado === 'REVISIÓN' || p.estado === 'AJUSTES');
    const pending = projects.filter((p) => p.estado === 'PENDIENTE DE APROBACIÓN' || p.estado === 'INFORMACIÓN INCOMPLETA');
    const ready = projects.filter((p) => p.estado === 'APROBADO' || p.estado === 'LISTO PARA GRABAR');

    return {
      activos: active.length,
      edicion: inEditing.length,
      pendientes: pending.length,
      listos: ready.length,
    };
  }, [projects]);

  // Filtered projects
  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesSearch =
        p.nombreProyecto.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.folio.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.solicitante.toLowerCase().includes(searchTerm.toLowerCase()) ||
        p.unidadNegocio.toLowerCase().includes(searchTerm.toLowerCase());

      const matchesStatus = selectedStatus === 'TODOS' || p.estado === selectedStatus;
      const matchesUnit = selectedUnit === 'TODOS' || p.unidadNegocio === selectedUnit;
      return matchesSearch && matchesStatus && matchesUnit;
    });
  }, [projects, searchTerm, selectedStatus, selectedUnit]);

  const getStatusBadge = (status: ProjectStatus) => {
    const styles: Record<ProjectStatus, { bg: string; text: string; border: string }> = {
      BORRADOR: { bg: 'bg-slate-100', text: 'text-slate-700', border: 'border-slate-300' },
      'INFORMACIÓN INCOMPLETA': { bg: 'bg-amber-100', text: 'text-amber-900', border: 'border-amber-300' },
      'LISTO PARA APROBACIÓN': { bg: 'bg-blue-100', text: 'text-[#004bce]', border: 'border-blue-300' },
      'PENDIENTE DE APROBACIÓN': { bg: 'bg-purple-100', text: 'text-purple-900', border: 'border-purple-300' },
      APROBADO: { bg: 'bg-emerald-100', text: 'text-emerald-900', border: 'border-emerald-300' },
      PREPRODUCCIÓN: { bg: 'bg-[#faf8f3]', text: 'text-[#004bce]', border: 'border-blue-300' },
      'LISTO PARA GRABAR': { bg: 'bg-teal-100', text: 'text-teal-900', border: 'border-teal-300' },
      GRABACIÓN: { bg: 'bg-red-100', text: 'text-[#dc2626]', border: 'border-red-300' },
      EDICIÓN: { bg: 'bg-amber-100', text: 'text-amber-900', border: 'border-amber-300' },
      REVISIÓN: { bg: 'bg-purple-100', text: 'text-purple-900', border: 'border-purple-300' },
      AJUSTES: { bg: 'bg-cyan-100', text: 'text-cyan-900', border: 'border-cyan-300' },
      ENTREGADO: { bg: 'bg-slate-100', text: 'text-slate-600', border: 'border-slate-300' },
    };

    const style = styles[status] || styles['BORRADOR'];

    return (
      <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-bold border shadow-sm ${style.bg} ${style.text} ${style.border}`}>
        {status === 'GRABACIÓN' && <Video className="w-3 h-3 mr-1.5 animate-pulse text-[#dc2626]" />}
        {status === 'EDICIÓN' && <Scissors className="w-3 h-3 mr-1.5 text-amber-700" />}
        {status === 'APROBADO' && <CheckCircle2 className="w-3 h-3 mr-1.5 text-emerald-600" />}
        <span>{status}</span>
      </span>
    );
  };

  const handleSaveThumbnail = (url: string) => {
    if (!editingImageProject || !onUpdateProject) return;
    const updated: Project = {
      ...editingImageProject,
      miniaturaUrl: url,
      updatedAt: new Date().toISOString(),
    };
    onUpdateProject(updated);
    setEditingImageProject(null);
    setCustomImageUrl('');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (event) => {
      if (event.target?.result) {
        handleSaveThumbnail(event.target.result as string);
      }
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-8 pb-16">
      {/* Top Banner (Thomas Wagner .Mx Eye-Care Dark Theme) */}
      <div className="bg-[#1e293b] rounded-3xl p-6 sm:p-8 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div>
          <div className="flex items-center space-x-2 text-blue-400 text-xs font-bold uppercase tracking-widest mb-1">
            <Clapperboard className="w-4 h-4 text-blue-400" />
            <span className="text-blue-400">Thomas Wagner</span>
            <span className="text-red-500 font-extrabold">.Mx</span>
            <span className="text-slate-400">• Producción Audiovisual</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black text-white tracking-tight">
            Panel de Proyectos
          </h1>
          <p className="text-slate-300 text-sm mt-1 max-w-xl leading-relaxed">
            Gestión centralizada de briefs, estado de producción, aprobaciones e imágenes de proyectos.
          </p>
        </div>

        <button
          onClick={onNewProject}
          className="inline-flex items-center justify-center space-x-2 px-6 py-3.5 bg-red-600 hover:bg-red-700 text-white font-black rounded-2xl text-sm shadow-lg shadow-red-600/20 transition-all transform hover:scale-105 active:scale-95 shrink-0"
        >
          <Plus className="w-5 h-5 stroke-[3]" />
          <span>NUEVO PROYECTO</span>
        </button>
      </div>

      {/* Metrics Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#1e293b] rounded-2xl p-5 border border-slate-800 shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Activos</span>
            <span className="text-3xl font-black text-white tracking-tight mt-1 block">{metrics.activos}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-blue-950/80 border border-blue-500/30 flex items-center justify-center text-blue-400">
            <Film className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-[#1e293b] rounded-2xl p-5 border border-slate-800 shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">En Edición</span>
            <span className="text-3xl font-black text-blue-400 tracking-tight mt-1 block">{metrics.edicion}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-amber-950/50 border border-amber-500/30 flex items-center justify-center text-amber-400">
            <Scissors className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-[#1e293b] rounded-2xl p-5 border border-slate-800 shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Por Aprobar</span>
            <span className="text-3xl font-black text-purple-400 tracking-tight mt-1 block">{metrics.pendientes}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-purple-950/50 border border-purple-500/30 flex items-center justify-center text-purple-400">
            <FileText className="w-6 h-6" />
          </div>
        </div>

        <div className="bg-[#1e293b] rounded-2xl p-5 border border-slate-800 shadow-md flex items-center justify-between">
          <div>
            <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">Listos / Aprobados</span>
            <span className="text-3xl font-black text-emerald-400 tracking-tight mt-1 block">{metrics.listos}</span>
          </div>
          <div className="w-12 h-12 rounded-xl bg-emerald-950/50 border border-emerald-500/30 flex items-center justify-center text-emerald-400">
            <CheckCircle2 className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Search & Filter Bar */}
      <div className="bg-[#1e293b] rounded-2xl p-4 border border-slate-800 shadow-md flex flex-col sm:flex-row items-center justify-between gap-4">
        {/* Search */}
        <div className="relative w-full sm:w-96">
          <Search className="w-5 h-5 absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Buscar por título, folio o solicitante..."
            className="w-full pl-12 pr-4 py-2.5 bg-[#0f172a] border border-slate-700 rounded-xl text-sm font-medium text-slate-100 placeholder-slate-500 focus:outline-none focus:border-blue-500 transition-colors"
          />
        </div>

        {/* Filter Dropdowns */}
        <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto">
          <div className="flex items-center space-x-1.5 w-full sm:w-auto">
            <Filter className="w-4 h-4 text-blue-400 shrink-0" />
            <select
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full sm:w-auto px-3.5 py-2.5 bg-[#0f172a] border border-slate-700 rounded-xl text-xs font-bold text-slate-200 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="TODOS">Todos los estados</option>
              <option value="BORRADOR">Borrador</option>
              <option value="INFORMACIÓN INCOMPLETA">Información Incompleta</option>
              <option value="PENDIENTE DE APROBACIÓN">Pendiente de Aprobación</option>
              <option value="APROBADO">Aprobado</option>
              <option value="PREPRODUCCIÓN">Preproducción</option>
              <option value="GRABACIÓN">Grabación</option>
              <option value="EDICIÓN">Edición</option>
              <option value="REVISIÓN">Revisión</option>
              <option value="ENTREGADO">Entregado</option>
            </select>
          </div>

          <div className="flex items-center space-x-1.5 w-full sm:w-auto">
            <Building2 className="w-4 h-4 text-slate-400 shrink-0" />
            <select
              value={selectedUnit}
              onChange={(e) => setSelectedUnit(e.target.value)}
              className="w-full sm:w-auto px-3.5 py-2.5 bg-[#0f172a] border border-slate-700 rounded-xl text-xs font-bold text-slate-200 focus:outline-none focus:border-blue-500 cursor-pointer"
            >
              <option value="TODOS">Todas las unidades</option>
              {UNIDADES_NEGOCIO.map((unit) => (
                <option key={unit} value={unit}>
                  {unit}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* PROJECT CARDS GRID */}
      {filteredProjects.length === 0 ? (
        <div className="bg-[#1e293b] rounded-3xl p-12 border border-slate-800 text-center shadow-md">
          <Film className="w-16 h-16 text-slate-600 mx-auto mb-4" />
          <h3 className="text-xl font-bold text-slate-200 tracking-tight">No hay proyectos que coincidan</h3>
          <p className="text-slate-400 text-sm mt-2 max-w-md mx-auto">
            Intente cambiar el término de búsqueda o cree un nuevo proyecto.
          </p>
          <button
            onClick={onNewProject}
            className="mt-6 inline-flex items-center space-x-2 px-6 py-3 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-sm shadow-md"
          >
            <Plus className="w-5 h-5 stroke-[3]" />
            <span>Crear Proyecto</span>
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((p) => {
            const hasBloqueo = p.pendientes?.some((pend) => pend.esBloqueante && pend.estado !== 'Resuelto');
            const defaultThumbnail = 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80';
            const thumbnailUrl = p.miniaturaUrl || defaultThumbnail;

            return (
              <div
                key={p.id}
                className="bg-[#1e293b] rounded-3xl border border-slate-800 shadow-xl overflow-hidden hover:shadow-2xl hover:border-blue-500/50 transition-all duration-300 group flex flex-col justify-between"
              >
                {/* Thumbnail Image Header */}
                <div className="relative h-48 w-full overflow-hidden bg-slate-950">
                  <img
                    src={thumbnailUrl}
                    alt={p.nombreProyecto}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-90 group-hover:opacity-100"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src = defaultThumbnail;
                    }}
                  />

                  {/* Dark Overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#1e293b] via-transparent to-black/50" />

                  {/* Top Bar on Image: Folio & Edit Thumbnail Button */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between">
                    <span className="font-mono text-xs font-black px-2.5 py-1 bg-slate-900/90 text-white rounded-lg border border-slate-700 shadow-md">
                      {p.folio}
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setEditingImageProject(p);
                      }}
                      title="Cambiar miniatura del proyecto (Manual)"
                      className="p-1.5 bg-slate-900/90 hover:bg-blue-600 text-slate-200 hover:text-white rounded-lg backdrop-blur-md transition-colors border border-slate-700 shadow-md flex items-center space-x-1 text-[11px] font-bold px-2"
                    >
                      <ImageIcon className="w-3.5 h-3.5" />
                      <span className="hidden sm:inline">Miniatura</span>
                    </button>
                  </div>

                  {/* Play Hover Button */}
                  <div
                    onClick={() => onSelectProject(p)}
                    className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer"
                  >
                    <div className="w-12 h-12 rounded-full bg-blue-600 text-white flex items-center justify-center shadow-xl transform group-hover:scale-110 transition-transform">
                      <Play className="w-6 h-6 fill-white ml-0.5" />
                    </div>
                  </div>

                  {/* Bottom Image Overlay: Status Badge */}
                  <div className="absolute bottom-3 left-3">
                    {getStatusBadge(p.estado)}
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-6 space-y-4 flex-1 flex flex-col justify-between">
                  <div>
                    {/* Project Title */}
                    <h3
                      onClick={() => onSelectProject(p)}
                      className="text-lg font-black text-white group-hover:text-blue-400 transition-colors leading-snug cursor-pointer line-clamp-2"
                    >
                      {p.nombreProyecto || 'Sin título'}
                    </h3>

                    {/* Solicitante & Área */}
                    <div className="mt-3 flex items-center space-x-2 text-xs font-semibold text-slate-300">
                      <Building2 className="w-3.5 h-3.5 text-blue-400 shrink-0" />
                      <span className="truncate">
                        {p.solicitante ? `${p.solicitante} (${p.unidadNegocio})` : p.unidadNegocio}
                      </span>
                    </div>

                    {/* Date & Active Work */}
                    <div className="mt-1.5 flex items-center space-x-2 text-xs font-semibold text-slate-300">
                      <Calendar className="w-3.5 h-3.5 text-red-400 shrink-0" />
                      <span>
                        Entrega Final: <strong className="text-white">{p.planeacionFechas?.fechaFinalAcordada || 'Por definir'}</strong>
                      </span>
                    </div>

                    {/* Guión / Escaleta Badge */}
                    {p.guionEscaletaInfo?.requiere && (
                      <div className="mt-2.5 flex items-center justify-between px-2.5 py-1.5 bg-[#0f172a] rounded-xl border border-slate-800 text-[11px]">
                        <span className="text-slate-400 font-medium truncate">📜 {p.guionEscaletaInfo.tipoGuion || 'Guión'}:</span>
                        <span className={`font-bold px-2 py-0.5 rounded text-[10px] ${
                          p.guionEscaletaInfo.estado === 'Aprobado'
                            ? 'bg-emerald-950 text-emerald-300 border border-emerald-800'
                            : 'bg-amber-950 text-amber-300 border border-amber-800'
                        }`}>
                          {p.guionEscaletaInfo.estado}
                        </span>
                      </div>
                    )}

                    {/* Blockade alert if any */}
                    {hasBloqueo && (
                      <div className="mt-3 bg-amber-950/60 border border-amber-500/40 p-2.5 rounded-xl text-xs text-amber-300 flex items-center space-x-2">
                        <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                        <span className="font-semibold truncate">Requiere atención / Datos pendientes</span>
                      </div>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="pt-4 border-t border-slate-800 space-y-2">
                    <button
                      onClick={() => onSelectProject(p)}
                      className="w-full py-2.5 px-4 bg-blue-600 hover:bg-blue-700 text-white font-extrabold rounded-xl text-xs uppercase tracking-wider flex items-center justify-center space-x-2 shadow-md transition-all active:scale-95"
                    >
                      <Sliders className="w-4 h-4" />
                      <span>Abrir Brief de Producción</span>
                    </button>

                    <div className="flex items-center space-x-2">
                      <button
                        onClick={() => onOpenApprovalDoc(p)}
                        className="flex-1 py-2 px-3 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-xl text-xs font-bold border border-slate-700 flex items-center justify-center space-x-1.5 transition-colors"
                        title="Ver e Imprimir Documento PDF para Cliente"
                      >
                        <FileText className="w-3.5 h-3.5 text-red-400" />
                        <span>PDF Cliente</span>
                      </button>

                      <button
                        onClick={() => onDuplicateProject(p)}
                        className="p-2 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
                        title="Duplicar Proyecto"
                      >
                        <Copy className="w-4 h-4" />
                      </button>

                      <button
                        onClick={() => onDeleteProject(p.id)}
                        className="p-2 bg-slate-800 hover:bg-red-950 hover:text-red-400 text-slate-400 rounded-xl text-xs font-semibold border border-slate-700 transition-colors"
                        title="Eliminar Proyecto"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Manual Thumbnail Change Modal */}
      {editingImageProject && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-[#1e293b] border border-slate-800 rounded-3xl max-w-md w-full p-6 shadow-2xl space-y-5 text-slate-100">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center space-x-2 text-blue-400 font-extrabold text-sm">
                <ImageIcon className="w-5 h-5" />
                <span>Cambiar Miniatura Manualmente</span>
              </div>
              <button
                onClick={() => setEditingImageProject(null)}
                className="text-slate-400 hover:text-white p-1 rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              Celina, elige la miniatura visual para el proyecto: <strong className="text-white">{editingImageProject.nombreProyecto}</strong>.
            </p>

            {/* Presets Grid */}
            <div className="space-y-2">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Seleccionar Miniatura Rápida:
              </span>
              <div className="grid grid-cols-2 gap-2">
                {PRESET_THUMBNAILS.map((preset, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleSaveThumbnail(preset.url)}
                    className="p-2 bg-[#0f172a] hover:bg-slate-800 hover:border-blue-500 rounded-xl border border-slate-700 flex items-center space-x-2 text-left group transition-all"
                  >
                    <img src={preset.url} alt="" className="w-8 h-8 rounded-lg object-cover shrink-0" />
                    <span className="text-xs font-bold text-slate-300 group-hover:text-blue-400 truncate">
                      {preset.label}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            {/* Local Image File Upload Option */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                Subir Imagen Local desde tu Equipo:
              </span>
              <label className="flex items-center justify-center space-x-2 p-3 bg-[#0f172a] hover:bg-slate-800 border border-dashed border-slate-700 rounded-xl cursor-pointer text-xs font-bold text-blue-400 hover:text-blue-300">
                <Upload className="w-4 h-4" />
                <span>Seleccionar archivo de imagen (JPG, PNG)</span>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
              </label>
            </div>

            {/* Custom URL Input */}
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                O Pegar URL de Imagen Personalizada:
              </span>
              <div className="flex space-x-2">
                <input
                  type="text"
                  value={customImageUrl}
                  onChange={(e) => setCustomImageUrl(e.target.value)}
                  placeholder="https://..."
                  className="flex-1 px-3 py-2 bg-[#0f172a] border border-slate-700 rounded-xl text-xs text-white focus:outline-none focus:border-blue-500"
                />
                <button
                  onClick={() => customImageUrl && handleSaveThumbnail(customImageUrl)}
                  className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-bold rounded-xl text-xs shrink-0"
                >
                  Guardar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};


