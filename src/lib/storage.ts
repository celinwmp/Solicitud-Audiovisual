import { Project, UNIDADES_NEGOCIO } from '../types';
import { INITIAL_MOCK_PROJECTS } from '../data/mockProjects';
import { calculateSuggestedSchedule } from './dateUtils';
import {
  db,
  PROJECTS_COLLECTION,
  collection,
  doc,
  getDocs,
  setDoc,
  deleteDoc,
  onSnapshot,
} from './firebase';

const STORAGE_KEY = 'productora_av_projects_v1';

export function getStoredProjects(): Project[] {
  try {
    const data = localStorage.getItem(STORAGE_KEY);
    if (!data) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(INITIAL_MOCK_PROJECTS));
      return INITIAL_MOCK_PROJECTS;
    }
    return JSON.parse(data);
  } catch (e) {
    console.error('Error reading projects from localStorage:', e);
    return INITIAL_MOCK_PROJECTS;
  }
}

export function saveStoredProjects(projects: Project[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(projects));
  } catch (e) {
    console.error('Error saving projects to localStorage:', e);
  }
}

// Synchronize individual project to Firestore
export async function syncProjectToFirestore(project: Project): Promise<void> {
  try {
    await setDoc(doc(db, PROJECTS_COLLECTION, project.id), project, { merge: true });
  } catch (e) {
    console.warn('Firestore sync failed, project saved locally:', e);
  }
}

// Delete project from Firestore
export async function removeProjectFromFirestore(projectId: string): Promise<void> {
  try {
    await deleteDoc(doc(db, PROJECTS_COLLECTION, projectId));
  } catch (e) {
    console.warn('Firestore delete failed:', e);
  }
}

// Real-time Firestore Subscription with auto-seed and offline fallback
export function subscribeToProjectsFirestore(
  onProjectsUpdate: (projects: Project[]) => void,
  onError?: (err: any) => void
) {
  try {
    const colRef = collection(db, PROJECTS_COLLECTION);

    const unsubscribe = onSnapshot(
      colRef,
      async (snapshot) => {
        if (snapshot.empty) {
          // Database is empty - Seed initial mock data to Firestore
          console.log('Firestore is empty. Seeding initial projects...');
          for (const proj of INITIAL_MOCK_PROJECTS) {
            await setDoc(doc(db, PROJECTS_COLLECTION, proj.id), proj);
          }
          saveStoredProjects(INITIAL_MOCK_PROJECTS);
          onProjectsUpdate(INITIAL_MOCK_PROJECTS);
        } else {
          const remoteProjects: Project[] = [];
          snapshot.forEach((docSnap) => {
            remoteProjects.push(docSnap.data() as Project);
          });
          // Sort by createdAt descending
          remoteProjects.sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
          saveStoredProjects(remoteProjects);
          onProjectsUpdate(remoteProjects);
        }
      },
      (err) => {
        console.warn('Firestore onSnapshot error, falling back to local storage:', err);
        const local = getStoredProjects();
        onProjectsUpdate(local);
        if (onError) onError(err);
      }
    );

    return unsubscribe;
  } catch (e) {
    console.warn('Error setting up Firestore listener:', e);
    const local = getStoredProjects();
    onProjectsUpdate(local);
    return () => {};
  }
}

export function generateFolio(existingProjects: Project[]): string {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  const dateStr = `${year}${month}${day}`;

  if (!existingProjects || existingProjects.length === 0) {
    return `PAV-${dateStr}-001`;
  }

  let maxNum = 0;
  existingProjects.forEach((p) => {
    if (!p.folio) return;
    const matches = p.folio.match(/\d+/g);
    if (matches && matches.length > 0) {
      const lastNumberStr = matches[matches.length - 1];
      const val = parseInt(lastNumberStr, 10);
      if (!isNaN(val) && val < 10000) {
        if (val > maxNum) maxNum = val;
      }
    }
  });

  const nextNum = maxNum + 1;
  const numStr = nextNum.toString().padStart(3, '0');
  return `PAV-${dateStr}-${numStr}`;
}

export function createNewProject(folio: string): Project {
  const today = new Date().toISOString().split('T')[0];
  const initialSchedule = calculateSuggestedSchedule(today, undefined, 1);
  return {
    id: `proj-${Date.now()}`,
    folio,
    nombreProyecto: 'Nuevo Proyecto de Video',
    fechaSolicitud: today,
    solicitante: '',
    unidadNegocio: UNIDADES_NEGOCIO[0],
    responsableAV: 'Por asignar',
    estado: 'BORRADOR',
    notasReunion: '',
    objetivoContexto: {
      objetivo: '',
      mensajePrincipal: '',
      publicoObjetivo: '',
      contexto: '',
      motivo: '',
      eventoRelacionado: '',
    },
    entregables: [
      {
        id: `del-${Date.now()}`,
        nombre: 'Video Principal',
        tipo: 'Video Principal',
        duracion: '2 minutos',
        cantidad: 1,
        formato: 'MP4 1080p',
        relacionAspecto: '16:9',
        canal: 'YouTube / Pantallas Internas',
        idioma: 'Español',
        subtitulos: true,
      },
    ],
    requerimientos: {
      desarrolloConcepto: true,
      guion: true,
      escaleta: true,
      storyboard: false,
      entrevistas: false,
      personasEnCamara: '',
      locaciones: '',
      permisos: false,
      disponibilidadParticipantes: false,
      equipoEspecial: '',
      materialAudiovisualExistente: '',
      vozEnOff: false,
      musica: true,
      motionGraphics: false,
      animaciones: false,
      graficosDatos: false,
      logotiposSupers: true,
      subtitulosRequeridos: true,
      requisitosMarca: 'Manual de Identidad',
      revisionLegal: false,
      confidencialidad: false,
      otrosRequerimientos: '',
    },
    guionEscaletaInfo: {
      requiere: true,
      tipoGuion: 'Escaleta / Estructura de Escenas',
      estado: 'Pendiente de redactar',
      contenidoGuion: '',
      observaciones: '',
    },
    pendientes: [],
    preguntasFaltantes: [],
    planeacionFechas: {
      fechasGrabacion: [initialSchedule.fechaTentativaGrabacion],
      fechaSolicitadaCliente: today,
      fechaViableProduccion: initialSchedule.fechaViableProduccion,
      fechaFinalAcordada: initialSchedule.fechaFinalAcordada,
      fechaTentativaGrabacion: initialSchedule.fechaTentativaGrabacion,
      fechaPrimerCorte: initialSchedule.fechaPrimerCorte,
      fechaRevisionSolicitante: initialSchedule.fechaRevisionSolicitante,
      fechaAjustes: initialSchedule.fechaAjustes,
      fechaEntregaFinal: initialSchedule.fechaEntregaFinal,
      etapas: initialSchedule.etapas,
    },
    semaforo: {
      estadoGeneral: 'NO LISTO PARA PRODUCCIÓN',
      indicadores: [
        { label: 'Objetivo y Contexto', color: 'amarillo', detalle: 'Información inicial por completar' },
        { label: 'Entregables', color: 'verde', detalle: 'Formato estándar asignado' },
        { label: 'Participantes y Locación', color: 'rojo', detalle: 'Sin definir' },
      ],
      razonesBloqueantes: ['Completar notas de reunión y analizar con IA.'],
    },
    aprobacion: {
      quienDebeAprobar: '',
      estadoAprobacion: 'Pendiente de envío',
    },
    clasificacionesInfo: {},
    miniaturaUrl: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
}
