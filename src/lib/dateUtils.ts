// Helper functions to handle business days (días hábiles) and automatic suggested dates

/**
 * Add N business days (skipping Saturdays and Sundays) to a starting date string (YYYY-MM-DD).
 */
export function addBusinessDays(startDateStr: string, daysToAdd: number): string {
  if (!startDateStr) return '';
  const date = new Date(startDateStr + 'T00:00:00');
  let added = 0;

  while (added < daysToAdd) {
    date.setDate(date.getDate() + 1);
    const dayOfWeek = date.getDay();
    // 0 = Sunday, 6 = Saturday
    if (dayOfWeek !== 0 && dayOfWeek !== 6) {
      added++;
    }
  }

  return date.toISOString().split('T')[0];
}

/**
 * Add calendar days to a date string YYYY-MM-DD
 */
export function addDays(dateStr: string, days: number): string {
  if (!dateStr) return '';
  const d = new Date(dateStr + 'T00:00:00');
  d.setDate(d.getDate() + days);
  return d.toISOString().split('T')[0];
}

/**
 * Generate automatically calculated recommended dates according to Thomas Wagner AV agency logic:
 * - Brief enviado/solicitud: hoy (0 días)
 * - Preproducción: 2 días hábiles tras brief
 * - Grabación inicio: tras preproducción (o fecha asignada)
 * - Grabación término: según último día de rodaje seleccionado (o número de días de rodaje)
 * - Entrega final: EXACTAMENTE 7 DÍAS HÁBILES después del ÚLTIMO día de grabación.
 */
export function calculateSuggestedSchedule(
  fechaSolicitudInput?: string,
  fechaInicioGrabacionInput?: string,
  diasGrabacion: number = 1,
  fechaFinGrabacionInput?: string
) {
  const hoyStr = new Date().toISOString().split('T')[0];
  const fechaSolicitud = fechaSolicitudInput || hoyStr;

  // Preproducción dura 2 días hábiles tras solicitud
  const fechaInicioPreprod = fechaSolicitud;
  const fechaFinPreprod = addBusinessDays(fechaInicioPreprod, 2);

  // Inicio de Grabación (si no se proporciona, inicia al terminar preprod)
  const fechaInicioGrabacion = fechaInicioGrabacionInput || addBusinessDays(fechaFinPreprod, 1);
  
  // Último día de grabación:
  // Si se proporciona fechaFinGrabacionInput (ej. cuando hay múltiples días de rodaje), se toma esa fecha exacta.
  // De lo contrario, se calcula sumando (diasGrabacion - 1) días calendario.
  const fechaFinGrabacion =
    fechaFinGrabacionInput ||
    (diasGrabacion > 1 ? addDays(fechaInicioGrabacion, diasGrabacion - 1) : fechaInicioGrabacion);

  // REGLA CLAVE THOMAS WAGNER:
  // A partir del ÚLTIMO día de grabación (sea 1 día o varios), se cuentan exactamente 7 DÍAS HÁBILES para la entrega final
  const fechaPrimerCorte = addBusinessDays(fechaFinGrabacion, 3); // Corte borrador a los 3 días hábiles
  const fechaRevisionSolicitante = addBusinessDays(fechaPrimerCorte, 2); // 2 días para revisión cliente
  const fechaEntregaFinal = addBusinessDays(fechaFinGrabacion, 7); // 7 DÍAS HÁBILES EXACTOS desde el último día de rodaje

  const etapas = [
    {
      etapa: 'PREPRODUCCIÓN' as const,
      fechaInicio: fechaInicioPreprod,
      fechaTermino: fechaFinPreprod,
      diasEstimados: 2,
      observaciones: 'Guion, storyboard, permisos de locación y logística.',
    },
    {
      etapa: 'GRABACIÓN' as const,
      fechaInicio: fechaInicioGrabacion,
      fechaTermino: fechaFinGrabacion,
      diasEstimados: diasGrabacion,
      observaciones: `Rodaje programado en locación (${diasGrabacion} día${diasGrabacion > 1 ? 's' : ''} de grabación).`,
    },
    {
      etapa: 'EDICIÓN' as const,
      fechaInicio: addBusinessDays(fechaFinGrabacion, 1),
      fechaTermino: fechaPrimerCorte,
      diasEstimados: 3,
      observaciones: 'Montaje de video, corrección de color y mezcla de audio.',
    },
    {
      etapa: 'REVISIÓN' as const,
      fechaInicio: addBusinessDays(fechaPrimerCorte, 1),
      fechaTermino: fechaRevisionSolicitante,
      diasEstimados: 2,
      observaciones: 'Envío de versión borrador al cliente para retroalimentación.',
    },
    {
      etapa: 'AJUSTES' as const,
      fechaInicio: addBusinessDays(fechaRevisionSolicitante, 1),
      fechaTermino: fechaEntregaFinal,
      diasEstimados: 2,
      observaciones: 'Incorporación de cambios y exportación en alta resolución.',
    },
    {
      etapa: 'ENTREGA' as const,
      fechaInicio: fechaEntregaFinal,
      fechaTermino: fechaEntregaFinal,
      diasEstimados: 1,
      observaciones: 'Entrega de render final y másters solicitados.',
    },
  ];

  return {
    fechaSolicitadaCliente: fechaSolicitud,
    fechaViableProduccion: fechaEntregaFinal,
    fechaFinalAcordada: fechaEntregaFinal,
    fechaTentativaGrabacion: fechaInicioGrabacion,
    fechaFinGrabacion,
    fechaPrimerCorte,
    fechaRevisionSolicitante,
    fechaAjustes: addBusinessDays(fechaRevisionSolicitante, 1),
    fechaEntregaFinal,
    etapas,
  };
}
