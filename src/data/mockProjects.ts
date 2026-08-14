import { Project } from '../types';

export const INITIAL_MOCK_PROJECTS: Project[] = [
  {
    id: 'proj-1',
    folio: 'PAV-20260801-001',
    nombreProyecto: 'Video Anual de Ventas y Resultados 2026',
    fechaSolicitud: '2026-08-01',
    solicitante: 'Roberto Sánchez',
    unidadNegocio: 'WMP Mexico Advisors',
    responsableAV: 'Mariana López',
    estado: 'EDICIÓN',
    notasReunion: `Roberto necesita un video para la reunión anual de ventas. Quiere entrevistar al director comercial y probablemente a dos vendedores destacados. Se grabaría en las oficinas de Querétaro. Lo necesitan para el 28 de agosto. Quieren que dure aproximadamente dos minutos y después sacar algunos clips verticales para LinkedIn. Todavía no tienen confirmada la disponibilidad del director.`,
    objetivoContexto: {
      objetivo: 'Presentar los logros y metas alcanzadas durante el año fiscal en la Convención Anual de Ventas.',
      mensajePrincipal: 'El equipo superó el objetivo anual en un 18% gracias a la colaboración estratégica.',
      publicoObjetivo: 'Equipo comercial interno, ejecutivos y líderes regionales.',
      contexto: 'Apertura de la sesión plenaria de la convención de ventas.',
      motivo: 'Motivar a la fuerza de ventas e inaugurar el evento corporativo.',
      eventoRelacionado: 'Convención Anual de Ventas (28 de Agosto)',
    },
    entregables: [
      {
        id: 'del-1',
        nombre: 'Video Principal Convención',
        tipo: 'Video Principal',
        duracion: '2 minutos',
        cantidad: 1,
        formato: 'MP4 1080p',
        relacionAspecto: '16:9',
        canal: 'Pantallas Plenaria / YouTube Interno',
        adaptaciones: 'Versión con subtítulos integrados',
        idioma: 'Español',
        subtitulos: true,
        versiones: 'Corte completo',
      },
      {
        id: 'del-2',
        nombre: 'Clips Destacados Vendedores',
        tipo: 'Clip Derivado',
        duracion: '30 segundos c/u',
        cantidad: 3,
        formato: 'MP4 1080p',
        relacionAspecto: '9:16',
        canal: 'LinkedIn / WhatsApp Corporativo',
        adaptaciones: 'Formato vertical optimizado para móviles',
        idioma: 'Español',
        subtitulos: true,
        versiones: 'Clips individuales',
      },
    ],
    requerimientos: {
      desarrolloConcepto: true,
      guion: true,
      escaleta: true,
      storyboard: false,
      entrevistas: true,
      personasEnCamara: 'Director Comercial y 2 Vendedores Destacados',
      locaciones: 'Oficinas Querétaro (Sala de Juntas Principal y Terraza)',
      permisos: false,
      disponibilidadParticipantes: false,
      equipoEspecial: 'Kit de iluminación 3 puntos y micrófonos lavalier inalámbricos',
      materialAudiovisualExistente: 'B-roll de la convención anterior y fotos de eventos',
      vozEnOff: true,
      musica: true,
      motionGraphics: true,
      animaciones: false,
      graficosDatos: true,
      logotiposSupers: true,
      subtitulosRequeridos: true,
      requisitosMarca: 'Guía de estilo de marca v2.4 (Logos en blanco sobre azul corporativo)',
      revisionLegal: false,
      confidencialidad: true,
      otrosRequerimientos: 'Entregar material crudo grabado como respaldo',
    },
    guionEscaletaInfo: {
      requiere: true,
      tipoGuion: 'Guion Técnico',
      estado: 'Aprobado por cliente',
      contenidoGuion: `ESCENA 1: INT. OFICINAS QUERÉTARO - DÍA
VIDEO: Plano general dinámico con dolly hacia el lobby. Animación de logotipo institucional e infografía con cifra destacada (+18% sobre meta anual).
AUDIO: Música corporativa rítmica en crescendo. VOZ EN OFF: "2026 ha sido un año de hitos históricos para Thomas Wagner y nuestros clientes."

ESCENA 2: DESPACHO DIRECCIÓN COMERCIAL
VIDEO: Plano medio del Director Comercial sentado frente a ventanal, dirigiéndose a cámara con actitud empática y firme.
AUDIO: DIRECTOR: "Quiero agradecer especialmente al equipo comercial y consultores. Este resultado refleja el compromiso y la confianza de cada cliente."

ESCENA 3: SALA DE JUNTAS Y ESPACIOS ABIERTOS
VIDEO: B-roll cinemático en cámara lenta: consultores revisando contratos, firmas de proyectos y apretones de manos con clientes internacionales.
AUDIO: VOZ EN OFF: "Cada asesoría, cada auditoría y cada estrategia sumaron para consolidar nuestro liderazgo en México."

ESCENA 4: ÁREA DE INNOVACIÓN Y TECNOLOGÍA
VIDEO: Testimoniales breves de dos asesores comerciales senior en planos medios con iluminación de 3 puntos.
AUDIO: ASESOR 1: "Superar la meta nos demuestra que el trabajo multidisciplinario marca la diferencia." ASESOR 2: "Listos para los retos que vienen en 2027."

ESCENA 5: CIERRE CON LOGO Y LLAMADO A LA ACCIÓN
VIDEO: Gráfico animado con cortinilla en azul y rojo corporativo, isotipo Thomas Wagner .Mx y leyenda: "Juntos construyendo el futuro".
AUDIO: Remate musical con golpe sonoro de marca y desvanecimiento a negro.`,
      observaciones: 'Teleprompter configurado para entrevista de Director Comercial.',
    },
    pendientes: [
      {
        id: 'p-1',
        descripcion: 'Confirmar fecha exacta de disponibilidad del Director Comercial',
        estado: 'En proceso',
        esBloqueante: true,
        categoria: 'Disponibilidad',
      },
      {
        id: 'p-2',
        descripcion: 'Solicitar autorización de acceso para equipo de filmación en Oficinas Querétaro',
        estado: 'Pendiente',
        esBloqueante: true,
        categoria: 'Permisos',
      },
      {
        id: 'p-3',
        descripcion: 'Recibir datos de ventas definitivos para gráficos e infografía',
        estado: 'Resuelto',
        esBloqueante: false,
        categoria: 'Datos',
      },
    ],
    preguntasFaltantes: [
      {
        id: 'q-1',
        pregunta: '¿La fecha limite del 28 de agosto es inamovible por la sesión en vivo?',
        contexto: 'Determina si existe flexibilidad en la fecha final de entrega.',
        estado: 'Preguntada',
      },
      {
        id: 'q-2',
        pregunta: '¿Los clips para LinkedIn requieren aprobación previa del equipo de Comunicación Institucional?',
        contexto: 'Evita demoras en la publicación externa.',
        estado: 'Pendiente',
      },
    ],
    planeacionFechas: {
      fechaSolicitadaCliente: '2026-08-28',
      fechaViableProduccion: '2026-08-26',
      fechaFinalAcordada: '2026-08-26',
      fechaTentativaGrabacion: '2026-08-15',
      fechaPrimerCorte: '2026-08-20',
      fechaRevisionSolicitante: '2026-08-22',
      fechaAjustes: '2026-08-24',
      fechaEntregaFinal: '2026-08-26',
      etapas: [
        {
          etapa: 'PREPRODUCCIÓN',
          fechaInicio: '2026-08-03',
          fechaTermino: '2026-08-12',
          diasEstimados: 8,
          observaciones: 'Elaboración de guion y logística de viaje a Querétaro.',
        },
        {
          etapa: 'GRABACIÓN',
          fechaInicio: '2026-08-15',
          fechaTermino: '2026-08-16',
          diasEstimados: 2,
          observaciones: 'Rodaje en locación Querétaro.',
        },
        {
          etapa: 'EDICIÓN',
          fechaInicio: '2026-08-17',
          fechaTermino: '2026-08-20',
          diasEstimados: 4,
          observaciones: 'Edición de corte A, mezcla de audio y colorización.',
        },
        {
          etapa: 'REVISIÓN',
          fechaInicio: '2026-08-21',
          fechaTermino: '2026-08-22',
          diasEstimados: 2,
          observaciones: 'Feedback de Roberto Sánchez.',
        },
        {
          etapa: 'AJUSTES',
          fechaInicio: '2026-08-23',
          fechaTermino: '2026-08-24',
          diasEstimados: 2,
          observaciones: 'Ajustes finales de titulación y gráficos.',
        },
        {
          etapa: 'ENTREGA',
          fechaInicio: '2026-08-25',
          fechaTermino: '2026-08-26',
          diasEstimados: 1,
          observaciones: 'Entrega de archivos máster y clips verticales.',
        },
      ],
    },
    semaforo: {
      estadoGeneral: 'NO LISTO PARA PRODUCCIÓN',
      indicadores: [
        { label: 'Objetivo y Mensaje', color: 'verde', detalle: 'Mensaje clave definido claramente.' },
        { label: 'Entregables y Formatos', color: 'verde', detalle: 'Especificaciones 16:9 y 9:16 listas.' },
        { label: 'Disponibilidad de Participantes', color: 'amarillo', detalle: 'Director comercial pendiente de confirmar agenda.' },
        { label: 'Permisos de Locación', color: 'rojo', detalle: 'Oficinas Querétaro sin autorización formal de acceso.' },
      ],
      razonesBloqueantes: [
        'Falta confirmación de agenda del Director Comercial.',
        'Sin permiso de ingreso para el equipo de filmación en oficinas Querétaro.',
      ],
    },
    aprobacion: {
      quienDebeAprobar: 'Roberto Sánchez (Director Comercial)',
      estadoAprobacion: 'Cambios solicitados',
      fechaEnvio: '2026-08-05',
      comentarios: 'Solicitó agregar 1 clip adicional para TikTok/Reels.',
    },
    clasificacionesInfo: {
      objetivo: 'CONFIRMADO',
      locaciones: 'INFERIDO',
      disponibilidad: 'PENDIENTE',
    },
    miniaturaUrl: 'https://images.unsplash.com/photo-1574717024653-61fd2cf4d44d?auto=format&fit=crop&w=800&q=80',
    createdAt: '2026-08-01T10:00:00Z',
    updatedAt: '2026-08-05T16:30:00Z',
  },
  {
    id: 'proj-2',
    folio: 'PAV-20260804-002',
    nombreProyecto: 'Video de Onboarding e Inducción Institucional',
    fechaSolicitud: '2026-08-04',
    solicitante: 'Laura Gómez',
    unidadNegocio: 'WMP Digital',
    responsableAV: 'Carlos Daniel',
    estado: 'PENDIENTE DE APROBACIÓN',
    notasReunion: `Laura Gómez de RH solicita un video para nuevos empleados. Quieren mostrar la cultura de la empresa, recorrido por instalaciones y mensaje de bienvenida del CEO. Se usará en la plataforma de capacitación en línea. Duración 4 minutos.`,
    objetivoContexto: {
      objetivo: 'Bienvenida e inducción de nuevos colaboradores para transmitir valores de empresa.',
      mensajePrincipal: 'Somos una comunidad enfocada en la innovación y el crecimiento humano.',
      publicoObjetivo: 'Nuevos empleados de todas las áreas.',
      contexto: 'Módulo 1 de la plataforma LMS corporativa.',
      motivo: 'Estandarizar el proceso de inducción y reducir el tiempo de adaptación.',
      eventoRelacionado: 'Lanzamiento del Portal LMS (Setiembre 2026)',
    },
    entregables: [
      {
        id: 'del-201',
        nombre: 'Video Onboarding Completo',
        tipo: 'Video Principal',
        duracion: '4 minutos',
        cantidad: 1,
        formato: 'MP4 1080p',
        relacionAspecto: '16:9',
        canal: 'LMS Interno / Portal de Empleados',
        adaptaciones: 'Subtítulos en español e inglés',
        idioma: 'Español',
        subtitulos: true,
        versiones: 'Versión HD',
      },
    ],
    requerimientos: {
      desarrolloConcepto: true,
      guion: true,
      storyboard: true,
      entrevistas: true,
      personasEnCamara: 'CEO y 3 colaboradores de distintas áreas',
      locaciones: 'Sede Central (Lobby, Cafetería, Labs)',
      permisos: true,
      disponibilidadParticipantes: true,
      equipoEspecial: 'Estabilizador Gimbal para recorrido por instalaciones',
      materialAudiovisualExistente: 'Logos animados y animaciones corporativas',
      vozEnOff: true,
      musica: true,
      motionGraphics: true,
      animaciones: true,
      graficosDatos: false,
      logotiposSupers: true,
      subtitulosRequeridos: true,
      requisitosMarca: 'Paleta Institucional',
      revisionLegal: false,
      confidencialidad: false,
      otrosRequerimientos: '',
    },
    guionEscaletaInfo: {
      requiere: true,
      tipoGuion: 'Guion Técnico',
      estado: 'En revisión por cliente',
      contenidoGuion: `ESCENA 1: BIENVENIDA INSTITUCIONAL (LOBBY CORPORATIVO)
VIDEO: Toma en steadycam entrando al lobby. El CEO camina hacia la cámara con vestimenta smart casual y sonríe.
AUDIO: CEO: "Bienvenido a la familia WMP. Hoy inicias una etapa de crecimiento, retos y aprendizaje continuo donde tu talento será el motor de grandes proyectos."

ESCENA 2: NUESTRA CULTURA Y VALORES (ESPACIOS COLABORATIVOS)
VIDEO: Tomas ágiles de equipos multidisciplinarios trabajando en pizarras interactivas, café y áreas de innovación.
AUDIO: VOZ EN OFF: "Nuestra cultura se basa en la excelencia técnica, la transparencia y el espíritu de colaboración internacional."

ESCENA 3: HERRAMIENTAS Y ACOMPAÑAMIENTO (OFICINAS Y LABS)
VIDEO: Dos colaboradores jóvenes muestran la plataforma digital y el plan de mentoría asignado a cada nuevo integrante.
AUDIO: COLABORADOR 1: "Desde tu primer día cuentas con un mentor y todas las herramientas para triunfar."

ESCENA 4: CIERRE Y PRIMEROS PASOS
VIDEO: Animación de logotipo de WMP Digital con badges de accesos a la plataforma de inducción y código QR.
AUDIO: VOZ EN OFF: "Ingresa a tu portal LMS y da inicio a tu plan de inducción. ¡Mucho éxito en este nuevo camino!"`,
      observaciones: 'Requiere teleprompter para el mensaje del CEO y subtítulos sincronizados en inglés y español.',
    },
    pendientes: [
      {
        id: 'p-201',
        descripcion: 'Aprobar el guion técnico por parte de Laura Gómez',
        estado: 'En proceso',
        esBloqueante: true,
        categoria: 'Aprobaciones',
      },
    ],
    preguntasFaltantes: [
      {
        id: 'q-201',
        pregunta: '¿El CEO requiere teleprompter para el mensaje de bienvenida?',
        contexto: 'Asegura la fluidez de la grabación del mensaje directo.',
        estado: 'Preguntada',
      },
    ],
    planeacionFechas: {
      fechaSolicitadaCliente: '2026-09-01',
      fechaViableProduccion: '2026-08-30',
      fechaFinalAcordada: '2026-08-30',
      fechaTentativaGrabacion: '2026-08-18',
      fechaPrimerCorte: '2026-08-24',
      fechaRevisionSolicitante: '2026-08-26',
      fechaAjustes: '2026-08-28',
      fechaEntregaFinal: '2026-08-30',
      etapas: [
        { etapa: 'PREPRODUCCIÓN', fechaInicio: '2026-08-05', fechaTermino: '2026-08-16', diasEstimados: 8, observaciones: 'Elaboración de guion e inspección de locación.' },
        { etapa: 'GRABACIÓN', fechaInicio: '2026-08-18', fechaTermino: '2026-08-19', diasEstimados: 2, observaciones: 'Grabación de recorrido y mensaje del CEO.' },
        { etapa: 'EDICIÓN', fechaInicio: '2026-08-20', fechaTermino: '2026-08-24', diasEstimados: 4, observaciones: 'Ensamble de voz off y clips b-roll.' },
        { etapa: 'REVISIÓN', fechaInicio: '2026-08-25', fechaTermino: '2026-08-26', diasEstimados: 2, observaciones: 'Revisión con equipo RH.' },
        { etapa: 'AJUSTES', fechaInicio: '2026-08-27', fechaTermino: '2026-08-28', diasEstimados: 2, observaciones: 'Ajustes menores de audio.' },
        { etapa: 'ENTREGA', fechaInicio: '2026-08-29', fechaTermino: '2026-08-30', diasEstimados: 1, observaciones: 'Carga final a LMS.' },
      ],
    },
    semaforo: {
      estadoGeneral: 'LISTO PARA PRODUCCIÓN',
      indicadores: [
        { label: 'Objetivo y Formatos', color: 'verde', detalle: 'LMS compatible 16:9.' },
        { label: 'Participantes y Locación', color: 'verde', detalle: 'Fechas reservadas con el CEO.' },
        { label: 'Aprobación de Guion', color: 'amarillo', detalle: 'Última revisión en progreso.' },
      ],
      razonesBloqueantes: [],
    },
    aprobacion: {
      quienDebeAprobar: 'Laura Gómez (RH)',
      estadoAprobacion: 'Enviado',
      fechaEnvio: '2026-08-08',
    },
    clasificacionesInfo: {
      objetivo: 'CONFIRMADO',
      entregables: 'CONFIRMADO',
    },
    miniaturaUrl: 'https://images.unsplash.com/photo-1517245386807-bb43f82c33c4?auto=format&fit=crop&w=800&q=80',
    createdAt: '2026-08-04T11:00:00Z',
    updatedAt: '2026-08-08T09:15:00Z',
  },
  {
    id: 'proj-3',
    folio: 'PAV-20260806-003',
    nombreProyecto: 'Cápsulas de Seguridad e Higiene Planta Querétaro',
    fechaSolicitud: '2026-08-06',
    solicitante: 'Carlos Mendoza',
    unidadNegocio: 'Thomas Wagner Mx',
    responsableAV: 'Mariana López',
    estado: 'PREPRODUCCIÓN',
    notasReunion: `Carlos solicita 5 video cápsulas de 1 minuto para pantallas en planta sobre equipo de protección personal, manejo de cargas y rutas de evacuación. Se requiere actor de doblaje y supers animados.`,
    objetivoContexto: {
      objetivo: 'Reforzar la cultura de seguridad industrial y cumplir con la normativa STPS.',
      mensajePrincipal: 'La seguridad personal es la máxima prioridad en cada proceso operativo.',
      publicoObjetivo: 'Operadores de planta y visitantes.',
      contexto: 'Pantallas de información en comedores y pasillos de planta.',
      motivo: 'Auditoría anual de certificación EHS.',
      eventoRelacionado: 'Auditoría STPS (Septiembre)',
    },
    entregables: [
      {
        id: 'del-301',
        nombre: 'Cápsula 1: Equipo de Protección Personal',
        tipo: 'Cápsula',
        duracion: '1 minuto',
        cantidad: 1,
        formato: 'MP4 1080p',
        relacionAspecto: '16:9',
        canal: 'Pantallas de Planta',
        idioma: 'Español',
        subtitulos: true,
      },
      {
        id: 'del-302',
        nombre: 'Cápsula 2: Manejo de Cargas',
        tipo: 'Cápsula',
        duracion: '1 minuto',
        cantidad: 1,
        formato: 'MP4 1080p',
        relacionAspecto: '16:9',
        canal: 'Pantallas de Planta',
        idioma: 'Español',
        subtitulos: true,
      },
    ],
    requerimientos: {
      desarrolloConcepto: false,
      guion: true,
      storyboard: false,
      entrevistas: false,
      personasEnCamara: 'Técnico de seguridad con EPP completo',
      locaciones: 'Planta Industrial Querétaro',
      permisos: true,
      disponibilidadParticipantes: true,
      equipoEspecial: 'Chalecos reflectantes para el crew',
      materialAudiovisualExistente: '',
      vozEnOff: true,
      musica: true,
      motionGraphics: true,
      animaciones: true,
      graficosDatos: true,
      logotiposSupers: true,
      subtitulosRequeridos: true,
      requisitosMarca: 'Estándar EHS',
      revisionLegal: true,
      confidencialidad: true,
      otrosRequerimientos: '',
    },
    guionEscaletaInfo: {
      requiere: true,
      tipoGuion: 'Guion Técnico',
      estado: 'En borrador / Elaboración',
      contenidoGuion: `ESCENA 1: ACCESO A PLANTA Y REQUISITOS OBLIGATORIOS (EPP)
VIDEO: Primer plano de técnico colocándose casco de seguridad con barboquejo, lentes de protección y botas con casquillo.
AUDIO: VOZ EN OFF: "Tu seguridad comienza antes de cruzar la línea amarilla. Todo el personal y visitantes deben portar su EPP obligatorio en todo momento."

ESCENA 2: DEMOSTRACIÓN DE POSTURAS ERGONÓMICAS Y MANEJO DE CARGAS
VIDEO: Demostración en split screen: postura correcta (flexionando rodillas y espalda recta) vs postura incorrecta (marcada con X roja).
AUDIO: VOZ EN OFF: "Al levantar cargas superiores a 15 kg, dobla siempre las rodillas manteniendo la carga pegada al cuerpo. Solicita apoyo para objetos voluminosos."

ESCENA 3: RUTAS DE EVACUACIÓN Y PUNTOS DE REUNIÓN
VIDEO: Gráfico 3D superpuesto sobre toma de la nave industrial señalando luces de emergencia y ruta hacia el punto de reunión exterior.
AUDIO: VOZ EN OFF: "Identifica la salida de emergencia más cercana a tu estación de trabajo. La prevención salva vidas."`,
      observaciones: 'Actor de doblaje institucional y supers con normas oficiales STPS.',
    },
    pendientes: [],
    preguntasFaltantes: [],
    planeacionFechas: {
      fechaSolicitadaCliente: '2026-09-15',
      fechaViableProduccion: '2026-09-10',
      fechaFinalAcordada: '2026-09-10',
      fechaTentativaGrabacion: '2026-08-25',
      fechaPrimerCorte: '2026-09-01',
      fechaRevisionSolicitante: '2026-09-04',
      fechaAjustes: '2026-09-07',
      fechaEntregaFinal: '2026-09-10',
      etapas: [
        { etapa: 'PREPRODUCCIÓN', fechaInicio: '2026-08-10', fechaTermino: '2026-08-22', diasEstimados: 10, observaciones: 'Redacción de guiones normativos.' },
        { etapa: 'GRABACIÓN', fechaInicio: '2026-08-25', fechaTermino: '2026-08-26', diasEstimados: 2, observaciones: 'Rodaje en planta.' },
        { etapa: 'EDICIÓN', fechaInicio: '2026-08-27', fechaTermino: '2026-09-01', diasEstimados: 5, observaciones: 'Edición y locución profesional.' },
        { etapa: 'REVISIÓN', fechaInicio: '2026-09-02', fechaTermino: '2026-09-04', diasEstimados: 2, observaciones: 'Validación por Comité EHS.' },
        { etapa: 'AJUSTES', fechaInicio: '2026-09-05', fechaTermino: '2026-09-07', diasEstimados: 2, observaciones: 'Ajustes normativos.' },
        { etapa: 'ENTREGA', fechaInicio: '2026-09-08', fechaTermino: '2026-09-10', diasEstimados: 2, observaciones: 'Entrega final de cápsulas.' },
      ],
    },
    semaforo: {
      estadoGeneral: 'LISTO PARA PRODUCCIÓN',
      indicadores: [
        { label: 'Guion Normativo', color: 'verde', detalle: 'Aprobado por EHS' },
        { label: 'Permisos de Planta', color: 'verde', detalle: 'Acceso autorizado' },
      ],
      razonesBloqueantes: [],
    },
    aprobacion: {
      quienDebeAprobar: 'Carlos Mendoza (EHS)',
      estadoAprobacion: 'Aprobado',
      fechaEnvio: '2026-08-07',
      fechaAprobacion: '2026-08-09',
    },
    clasificacionesInfo: {},
    miniaturaUrl: 'https://images.unsplash.com/photo-1536240478700-b869070f9279?auto=format&fit=crop&w=800&q=80',
    createdAt: '2026-08-06T14:20:00Z',
    updatedAt: '2026-08-09T18:00:00Z',
  },
];
