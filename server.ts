import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = 3000;

app.use(express.json({ limit: '10mb' }));

// Initialize Gemini API
const getGenAI = () => {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    console.warn('GEMINI_API_KEY non set in environment');
  }
  return new GoogleGenAI({
    apiKey: apiKey || '',
    httpOptions: {
      headers: {
        'User-Agent': 'aistudio-build',
      },
    },
  });
};

// API Endpoint: Analyze Meeting Notes with Gemini
app.post('/api/analyze-notes', async (req, res) => {
  try {
    const { notes, currentProject } = req.body;

    if (!notes || typeof notes !== 'string' || notes.trim().length === 0) {
      return res.status(400).json({ error: 'Las notas de la reunión no pueden estar vacías.' });
    }

    const ai = getGenAI();

    const systemInstruction = `
Eres un asistente experto en producción audiovisual y project management para una productora de video.
Tu objetivo es analizar las notas sin estructura tomadas durante una reunión con un cliente/solicitante interno y extraer o actualizar la información del brief de producción.

REGLA CRÍTICA DE ORO:
1. NUNCA inventes información.
2. Si algo NO está mencionado explícitamente en las notas, clasifícalo como "Por confirmar" o agregalo a la lista de pendientes/preguntas por hacer.
3. Clasifica la información clave en:
   - "CONFIRMADO": Mencionada explícitamente sin ambigüedades.
   - "INFERIDO": Deducción lógica directa de las notas pero sin confirmación final.
   - "PENDIENTE": No se menciona o falta definir.
4. Genera preguntas relevantes y específicas en "¿QUÉ ME FALTA PREGUNTAR?" contextualizadas a las omisiones del proyecto.
5. Genera "PENDIENTES ANTES DE PRODUCCIÓN" concretos y accionables (por ejemplo: "Confirmar disponibilidad de participantes", "Aprobar locación", "Validar revisión de Legal").
6. Evalúa el Semáforo del proyecto:
   - "LISTO PARA PRODUCCIÓN" si no hay bloqueantes críticos en rojo.
   - "NO LISTO PARA PRODUCCIÓN" si faltan fechas, aprobaciones, guion o participantes clave.
   - Colores:
     * VERDE: Confirmado o resuelto.
     * AMARILLO: Información parcial o en proceso que no bloquea completamente.
     * ROJO: Información faltante crítica que bloquea producción (ej. locación sin permiso, fecha requerida pero sin confirmación de participantes).

Responde ÚNICAMENTE en JSON válido con la siguiente estructura. Todos los campos de texto deben estar en ESPAÑOL.
`;

    const prompt = `
NOTAS DE LA REUNIÓN:
"""
${notes}
"""

PROYECTO ACTUAL (si existe):
${currentProject ? JSON.stringify(currentProject) : 'Ninguno (nuevo proyecto)'}

Genera un JSON con este formato exacto:
{
  "nombreProyecto": "Nombre provisional descriptivo",
  "solicitante": "Nombre de la persona solicitante o 'Por confirmar'",
  "unidadNegocio": "Área o unidad de negocio o 'Por confirmar'",
  "responsableAV": "Nombre del responsable audiovisual asignado si se menciona o 'Por asignar'",
  "objetivoContexto": {
    "objetivo": "Objetivo principal del video",
    "mensajePrincipal": "Mensaje clave a transmitir",
    "publicoObjetivo": "Público objetivo",
    "contexto": "Contexto general de la solicitud",
    "motivo": "Motivo por el cual se necesita el video",
    "eventoRelacionado": "Fecha o evento relacionado si aplica"
  },
  "entregables": [
    {
      "nombre": "Video principal / Clip vertical 1 / etc.",
      "tipo": "Video Principal / Clip Derivado / Teaser",
      "duracion": "ej. 2 minutos, 30 segundos",
      "cantidad": 1,
      "formato": "MP4 1080p",
      "relacionAspecto": "16:9 / 9:16 / 1:1",
      "canal": "YouTube / LinkedIn / Pantallas Internas",
      "adaptaciones": "ej. Subtítulos para redes",
      "idioma": "Español",
      "subtitulos": true,
      "versiones": "ej. Versión corta sin locución"
    }
  ],
  "requerimientos": {
    "desarrolloConcepto": true/false,
    "guion": true/false,
    "escaleta": true/false,
    "storyboard": true/false,
    "entrevistas": true/false,
    "personasEnCamara": "Nombres o roles de los que aparecerán en cámara",
    "locaciones": "Locación propuesta o 'Por confirmar'",
    "permisos": true/false,
    "disponibilidadParticipantes": true/false,
    "equipoEspecial": "Detalles si aplica o 'Estándar'",
    "materialAudiovisualExistente": "Material previo si aplica o 'Ninguno'",
    "vozEnOff": true/false,
    "musica": true/false,
    "motionGraphics": true/false,
    "animaciones": true/false,
    "graficosDatos": true/false,
    "logotiposSupers": true/false,
    "subtitulosRequeridos": true/false,
    "requisitosMarca": "Lineamientos de marca o 'Manual de identidad estándar'",
    "revisionLegal": true/false,
    "confidencialidad": true/false,
    "otrosRequerimientos": "Otros requerimientos si los hay"
  },
  "guionEscaletaInfo": {
    "requiere": true/false,
    "tipoGuion": "Guion Técnico / Guion Literario / Escaleta / Estructura de Escenas / Voz en Off / Teleprompter / Sin Guion",
    "estado": "Pendiente de redactar / En borrador / Elaboración / En revisión por cliente / Aprobado / No requiere",
    "contenidoGuion": "Estructura borrador propuesta de escenas o bloques basada en las notas (ej. Escena 1, Escena 2...)",
    "observaciones": "Puntos clave de contenido o guion pendientes de validar"
  },
  "pendientes": [
    {
      "descripcion": "Acción concreta pendiente",
      "estado": "Pendiente",
      "esBloqueante": true/false,
      "categoria": "Permisos / Aprobaciones / Disponibilidad / Datos"
    }
  ],
  "preguntasFaltantes": [
    {
      "pregunta": "¿Pregunta específica que falta responder?",
      "contexto": "Explicación de por qué esta pregunta es necesaria para el proyecto",
      "estado": "Pendiente"
    }
  ],
  "estimacionProduccion": {
    "preproduccionDias": 3,
    "grabacionDias": 1,
    "edicionDias": 4,
    "revisionDias": 2,
    "ajustesDias": 2,
    "observaciones": "Sugerencias de tiempos de producción basadas en complejidad"
  },
  "fechaSolicitadaCliente": "YYYY-MM-DD extraída si se menciona en notas o vacía",
  "semaforo": {
    "estadoGeneral": "LISTO PARA PRODUCCIÓN" | "NO LISTO PARA PRODUCCIÓN",
    "indicadores": [
      {
        "label": "Objetivo definido",
        "color": "verde",
        "detalle": "Explicación breve"
      },
      {
        "label": "Participantes",
        "color": "amarillo",
        "detalle": "Disponibilidad por confirmar"
      },
      {
        "label": "Locación",
        "color": "rojo",
        "detalle": "Sin permiso de grabación"
      }
    ],
    "razonesBloqueantes": [
      "Razón 1 por la cual está bloqueado"
    ]
  },
  "clasificacionesInfo": {
    "objetivo": "CONFIRMADO",
    "fechaEntrega": "INFERIDO",
    "locacion": "PENDIENTE"
  }
}
`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.6-flash',
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
      },
    });

    const responseText = response.text || '';
    const parsedData = JSON.parse(responseText);

    return res.json({ success: true, data: parsedData });
  } catch (error: any) {
    console.error('Error in /api/analyze-notes:', error);
    return res.status(500).json({
      success: false,
      error: error.message || 'Error al analizar las notas con IA.',
    });
  }
});

// API Endpoint: Check Calendar Capacity & Conflicts
app.post('/api/check-capacity', async (req, res) => {
  try {
    const { activeProjects, newProjectDates, newProjectId } = req.body;

    if (!newProjectDates || !newProjectDates.etapas) {
      return res.status(400).json({ error: 'Datos de fechas del proyecto requeridos.' });
    }

    const conflicts: any[] = [];

    // Filter projects that have overlapping active stages
    const otherProjects = (activeProjects || []).filter((p: any) => p.id !== newProjectId && p.estado !== 'ENTREGADO');

    for (const newStage of newProjectDates.etapas) {
      if (!newStage.fechaInicio || !newStage.fechaTermino) continue;

      const newStart = new Date(newStage.fechaInicio).getTime();
      const newEnd = new Date(newStage.fechaTermino).getTime();

      for (const p of otherProjects) {
        if (!p.planeacionFechas || !p.planeacionFechas.etapas) continue;

        for (const existingStage of p.planeacionFechas.etapas) {
          if (!existingStage.fechaInicio || !existingStage.fechaTermino) continue;

          // Check same critical stage overlap like Grabación or Edición
          if (existingStage.etapa === newStage.etapa && (newStage.etapa === 'GRABACIÓN' || newStage.etapa === 'EDICIÓN')) {
            const exStart = new Date(existingStage.fechaInicio).getTime();
            const exEnd = new Date(existingStage.fechaTermino).getTime();

            // Overlap condition
            if (newStart <= exEnd && newEnd >= exStart) {
              conflicts.push({
                proyectoId: p.id,
                proyectoNombre: p.nombreProyecto || p.folio,
                etapaEnConflicto: newStage.etapa,
                periodoConflictivo: `${existingStage.fechaInicio} a ${existingStage.fechaTermino}`,
              });
            }
          }
        }
      }
    }

    const hasConflict = conflicts.length > 0;
    let mensaje = 'No hay conflictos de capacidad detectados en el calendario de producción.';
    let fechaAlternativaSugerida = undefined;

    if (hasConflict) {
      const conflictList = conflicts
        .map((c) => `• ${c.etapaEnConflicto} coincide con "${c.proyectoNombre}" (${c.periodoConflictivo})`)
        .join('\n');
      mensaje = `⚠️ Conflicto de capacidad detectado:\n${conflictList}\n\nSe recomienda ajustar las fechas de la etapa afectada para evitar sobrecargar al equipo de producción.`;
      
      // Calculate alternative date suggestion (+3 to 5 business days after conflict)
      const lastConflictEnd = Math.max(
        ...conflicts.map((c) => {
          const parts = c.periodoConflictivo.split(' a ');
          return new Date(parts[1] || parts[0]).getTime();
        })
      );
      if (!isNaN(lastConflictEnd)) {
        const altDate = new Date(lastConflictEnd + 2 * 86400000); // 2 days after
        fechaAlternativaSugerida = altDate.toISOString().split('T')[0];
      }
    }

    return res.json({
      hasConflict,
      mensaje,
      conflicts,
      fechaAlternativaSugerida,
    });
  } catch (error: any) {
    console.error('Error in /api/check-capacity:', error);
    return res.status(500).json({ error: error.message || 'Error al verificar capacidad.' });
  }
});

// Vite Middleware & Static Production Serving
async function startServer() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*all', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
