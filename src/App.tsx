import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { Dashboard } from './components/Dashboard';
import { BriefEditor } from './components/BriefEditor';
import { ProductionCalendar } from './components/ProductionCalendar';
import { BriefDocumentModal } from './components/BriefDocumentModal';
import { Project } from './types';
import {
  getStoredProjects,
  saveStoredProjects,
  generateFolio,
  createNewProject,
  subscribeToProjectsFirestore,
  syncProjectToFirestore,
  removeProjectFromFirestore,
} from './lib/storage';

export default function App() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeTab, setActiveTab] = useState<'dashboard' | 'editor' | 'calendar'>('dashboard');
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [isApprovalModalOpen, setIsApprovalModalOpen] = useState(false);

  // Initialize and subscribe to Firestore on mount
  useEffect(() => {
    // Load local cache immediately for zero-wait rendering
    const loadedLocal = getStoredProjects();
    setProjects(loadedLocal);
    if (loadedLocal.length > 0 && !activeProjectId) {
      setActiveProjectId(loadedLocal[0].id);
    }

    // Connect real-time Firestore listener
    const unsubscribe = subscribeToProjectsFirestore((updatedProjects) => {
      setProjects(updatedProjects);
      setActiveProjectId((prevId) => {
        if (!prevId && updatedProjects.length > 0) return updatedProjects[0].id;
        if (prevId && !updatedProjects.some((p) => p.id === prevId)) return updatedProjects[0]?.id || null;
        return prevId;
      });
    });

    return () => unsubscribe();
  }, []);

  // Active project reference
  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || null;

  // Handle select project
  const handleSelectProject = (project: Project) => {
    setActiveProjectId(project.id);
    setActiveTab('editor');
  };

  // Handle create new project
  const handleNewProject = () => {
    const folio = generateFolio(projects);
    const newProj = createNewProject(folio);
    const updatedList = [newProj, ...projects];
    setProjects(updatedList);
    saveStoredProjects(updatedList);
    syncProjectToFirestore(newProj);
    setActiveProjectId(newProj.id);
    setActiveTab('editor');
  };

  // Handle update project
  const handleUpdateProject = (updatedProject: Project) => {
    const updatedWithTimestamp = {
      ...updatedProject,
      updatedAt: new Date().toISOString(),
    };
    const updatedList = projects.map((p) => (p.id === updatedProject.id ? updatedWithTimestamp : p));
    setProjects(updatedList);
    saveStoredProjects(updatedList);
    syncProjectToFirestore(updatedWithTimestamp);
  };

  // Handle duplicate project
  const handleDuplicateProject = (projectToDup: Project) => {
    const newFolio = generateFolio(projects);
    const duplicated: Project = {
      ...projectToDup,
      id: `proj-${Date.now()}`,
      folio: newFolio,
      nombreProyecto: `${projectToDup.nombreProyecto} (Copia)`,
      estado: 'BORRADOR',
      fechaSolicitud: new Date().toISOString().split('T')[0],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    const updatedList = [duplicated, ...projects];
    setProjects(updatedList);
    saveStoredProjects(updatedList);
    syncProjectToFirestore(duplicated);
    setActiveProjectId(duplicated.id);
    setActiveTab('editor');
  };

  // Handle delete project
  const handleDeleteProject = (projectId: string) => {
    if (window.confirm('¿Está seguro de eliminar este proyecto de la lista?')) {
      const updatedList = projects.filter((p) => p.id !== projectId);
      setProjects(updatedList);
      saveStoredProjects(updatedList);
      removeProjectFromFirestore(projectId);
      if (activeProjectId === projectId) {
        setActiveProjectId(updatedList[0]?.id || null);
      }
    }
  };

  // Handle open approval doc
  const handleOpenApprovalDoc = (project: Project) => {
    setActiveProjectId(project.id);
    setIsApprovalModalOpen(true);
  };

  // Handle update approval status in modal
  const handleUpdateApprovalStatus = (
    status: 'Pendiente de envío' | 'Enviado' | 'Cambios solicitados' | 'Aprobado'
  ) => {
    if (!activeProject) return;

    let newProjectStatus = activeProject.estado;
    if (status === 'Enviado') newProjectStatus = 'PENDIENTE DE APROBACIÓN';
    if (status === 'Aprobado') newProjectStatus = 'APROBADO';
    if (status === 'Cambios solicitados') newProjectStatus = 'INFORMACIÓN INCOMPLETA';

    const updated: Project = {
      ...activeProject,
      estado: newProjectStatus,
      aprobacion: {
        ...activeProject.aprobacion,
        estadoAprobacion: status,
        fechaAprobacion: status === 'Aprobado' ? new Date().toISOString().split('T')[0] : activeProject.aprobacion?.fechaAprobacion,
      },
      updatedAt: new Date().toISOString(),
    };

    handleUpdateProject(updated);
  };

  return (
    <div className="min-h-screen bg-[#0b1329] text-slate-100 font-sans antialiased selection:bg-orange-500 selection:text-slate-950">
      <Header
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        activeProject={activeProject}
        onNewProject={handleNewProject}
      />

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6">
        {activeTab === 'dashboard' && (
          <Dashboard
            projects={projects}
            onSelectProject={handleSelectProject}
            onNewProject={handleNewProject}
            onDuplicateProject={handleDuplicateProject}
            onDeleteProject={handleDeleteProject}
            onOpenApprovalDoc={handleOpenApprovalDoc}
            onUpdateProject={handleUpdateProject}
          />
        )}

        {activeTab === 'editor' && activeProject && (
          <BriefEditor
            project={activeProject}
            onUpdateProject={handleUpdateProject}
            onGenerateApprovalDoc={() => setIsApprovalModalOpen(true)}
            activeProjects={projects}
          />
        )}

        {activeTab === 'calendar' && (
          <ProductionCalendar
            projects={projects}
            onSelectProject={handleSelectProject}
          />
        )}
      </main>

      {/* Approval Document Modal */}
      {activeProject && (
        <BriefDocumentModal
          project={activeProject}
          isOpen={isApprovalModalOpen}
          onClose={() => setIsApprovalModalOpen(false)}
          onUpdateApprovalStatus={handleUpdateApprovalStatus}
        />
      )}
    </div>
  );
}
