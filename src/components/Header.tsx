import React from 'react';
import { Calendar, LayoutGrid, Plus, Sliders, Clapperboard, Video } from 'lucide-react';
import { Project } from '../types';

interface HeaderProps {
  activeTab: 'dashboard' | 'editor' | 'calendar';
  setActiveTab: (tab: 'dashboard' | 'editor' | 'calendar') => void;
  activeProject: Project | null;
  onNewProject: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  activeTab,
  setActiveTab,
  activeProject,
  onNewProject,
}) => {
  return (
    <header className="sticky top-0 z-30 bg-[#0f172a]/95 backdrop-blur-md border-b border-slate-800 text-slate-100 shadow-lg">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Thomas Wagner .Mx Brand Logo */}
          <div className="flex items-center space-x-3 cursor-pointer group" onClick={() => setActiveTab('dashboard')}>
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-blue-600 to-indigo-600 flex items-center justify-center text-white shadow-md shadow-blue-500/20 group-hover:scale-105 transition-transform">
              <Clapperboard className="w-5 h-5 stroke-[2.5]" />
            </div>
            <div>
              <div className="flex items-center space-x-1">
                <span className="font-black text-lg tracking-tight text-blue-400">Thomas Wagner</span>
                <span className="font-black text-lg tracking-tight text-red-500">.Mx</span>
              </div>
              <p className="text-[11px] text-slate-400 font-medium hidden sm:block">
                Business Development Agency • Producción Audiovisual
              </p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <nav className="flex items-center space-x-1 sm:space-x-2">
            <button
              onClick={() => setActiveTab('dashboard')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'dashboard'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
              <span className="hidden md:inline">Proyectos</span>
            </button>

            <button
              onClick={() => setActiveTab('editor')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'editor'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Sliders className="w-4 h-4" />
              <span>
                {activeProject ? (
                  <span className="flex items-center space-x-1">
                    <span className="hidden sm:inline">Brief:</span>
                    <span className="font-bold underline underline-offset-2 truncate max-w-[120px]">
                      {activeProject.folio}
                    </span>
                  </span>
                ) : (
                  'Editor de Brief'
                )}
              </span>
            </button>

            <button
              onClick={() => setActiveTab('calendar')}
              className={`flex items-center space-x-2 px-3.5 py-2 rounded-xl text-sm font-bold transition-all ${
                activeTab === 'calendar'
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/30'
                  : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span className="hidden md:inline">Carga de Trabajo</span>
            </button>
          </nav>

          {/* New Project CTA in Thomas Wagner Red */}
          <div className="flex items-center space-x-3">
            <button
              onClick={onNewProject}
              className="flex items-center space-x-2 px-4 py-2 bg-red-600 hover:bg-red-700 text-white font-bold rounded-xl text-sm shadow-md shadow-red-600/20 transition-all transform hover:scale-[1.02] active:scale-95"
            >
              <Plus className="w-4 h-4 stroke-[3]" />
              <span className="hidden sm:inline">Nuevo Proyecto</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};


