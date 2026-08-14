export type ProjectStatus =
  | 'BORRADOR'
  | 'INFORMACIÓN INCOMPLETA'
  | 'LISTO PARA APROBACIÓN'
  | 'PENDIENTE DE APROBACIÓN'
  | 'APROBADO'
  | 'PREPRODUCCIÓN'
  | 'LISTO PARA GRABAR'
  | 'GRABACIÓN'
  | 'EDICIÓN'
  | 'REVISIÓN'
  | 'AJUSTES'
  | 'ENTREGADO';

export const UNIDADES_NEGOCIO = [
  'WMP Mexico Advisors',
  'WMP Tax Accounting and Audit',
  'WMP Digital',
  'WMP Legal',
  'The WMP Club',
  'Acensblue',
  'Centro Alemán Querétaro',
  'Thomas Wagner Mx',
  'Cónsul Honorario de Alemania',
] as const;

export type UnidadNegocio = (typeof UNIDADES_NEGOCIO)[number];

export type InfoConfidence = 'CONFIRMADO' | 'INFERIDO' | 'PENDIENTE';

export interface Deliverable {
  id: string;
  nombre: string;
  tipo: string;
  duracion: string;
  cantidad: number;
  formato: string;
  relacionAspecto: '16:9' | '9:16' | '1:1' | '4:5' | string;
  canal: string;
  adaptaciones?: string;
  idioma: string;
  subtitulos: boolean;
  versiones?: string;
}

export interface GuionEscaletaInfo {
  requiere: boolean;
  tipoGuion: 'Guion Técnico' | 'Guion Literario' | 'Escaleta / Estructura de Escenas' | 'Voz en Off / Teleprompter' | 'Sin Guion' | string;
  estado: 'Pendiente de redactar' | 'En borrador / Elaboración' | 'En revisión por cliente' | 'Aprobado' | 'No requiere' | string;
  contenidoGuion?: string;
  observaciones?: string;
}

export interface ProductionRequirements {
  desarrolloConcepto: boolean;
  guion: boolean;
  escaleta?: boolean;
  storyboard: boolean;
  entrevistas: boolean;
  personasEnCamara: string;
  locaciones: string;
  permisos: boolean;
  disponibilidadParticipantes: boolean;
  equipoEspecial: string;
  materialAudiovisualExistente: string;
  vozEnOff: boolean;
  musica: boolean;
  motionGraphics: boolean;
  animaciones: boolean;
  graficosDatos: boolean;
  logotiposSupers: boolean;
  subtitulosRequeridos: boolean;
  requisitosMarca: string;
  revisionLegal: boolean;
  confidencialidad: boolean;
  otrosRequerimientos: string;
}

export interface PendingTask {
  id: string;
  descripcion: string;
  estado: 'Pendiente' | 'En proceso' | 'Resuelto';
  esBloqueante: boolean;
  categoria?: string;
}

export interface MissingQuestion {
  id: string;
  pregunta: string;
  contexto: string;
  estado: 'Preguntada' | 'Pendiente' | 'No aplica';
}

export type StageName =
  | 'PREPRODUCCIÓN'
  | 'GRABACIÓN'
  | 'EDICIÓN'
  | 'REVISIÓN'
  | 'AJUSTES'
  | 'ENTREGA';

export interface ProductionStage {
  etapa: StageName;
  fechaInicio: string;
  fechaTermino: string;
  diasEstimados: number;
  observaciones: string;
}

export interface TrafficLightIndicator {
  label: string;
  color: 'verde' | 'amarillo' | 'rojo';
  detalle: string;
}

export interface TrafficLight {
  estadoGeneral: 'LISTO PARA PRODUCCIÓN' | 'NO LISTO PARA PRODUCCIÓN';
  indicadores: TrafficLightIndicator[];
  razonesBloqueantes: string[];
}

export interface ApprovalDetails {
  quienDebeAprobar: string;
  estadoAprobacion: 'Pendiente de envío' | 'Enviado' | 'Cambios solicitados' | 'Aprobado';
  fechaEnvio?: string;
  fechaAprobacion?: string;
  comentarios?: string;
  cambiosSolicitados?: string;
}

export interface ReferenceItem {
  id: string;
  titulo: string;
  url: string;
  tipo: 'Enlace' | 'Imagen' | 'Video' | 'Documento' | string;
  descripcion?: string;
}

export interface Project {
  id: string;
  folio: string;
  nombreProyecto: string;
  fechaSolicitud: string;
  solicitante: string;
  unidadNegocio: string;
  responsableAV: string;
  estado: ProjectStatus;
  notasReunion: string;
  miniaturaUrl?: string;
  referencias?: ReferenceItem[];
  
  objetivoContexto: {
    objetivo: string;
    mensajePrincipal: string;
    publicoObjetivo: string;
    contexto: string;
    motivo: string;
    eventoRelacionado?: string;
  };

  entregables: Deliverable[];
  requerimientos: ProductionRequirements;
  guionEscaletaInfo?: GuionEscaletaInfo;
  pendientes: PendingTask[];
  preguntasFaltantes: MissingQuestion[];

  planeacionFechas: {
    fechaSolicitadaCliente: string;
    fechaViableProduccion: string;
    fechaFinalAcordada: string;
    fechaTentativaGrabacion: string;
    fechasGrabacion?: string[];
    fechaPrimerCorte: string;
    fechaRevisionSolicitante: string;
    fechaAjustes: string;
    fechaEntregaFinal: string;
    etapas: ProductionStage[];
  };

  semaforo: TrafficLight;
  aprobacion: ApprovalDetails;
  clasificacionesInfo: Record<string, InfoConfidence>;

  createdAt: string;
  updatedAt: string;
}

export interface CapacityCheckRequest {
  projectId?: string;
  fechaSolicitada: string;
  etapasPropuestas: ProductionStage[];
}

export interface CapacityCheckResponse {
  hasConflict: boolean;
  mensaje: string;
  conflictos: {
    proyectoId: string;
    proyectoNombre: string;
    etapaEnConflicto: StageName;
    periodoConflictivo: string;
  }[];
  fechaAlternativaSugerida?: string;
}
