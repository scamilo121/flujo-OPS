/* ============================================================
   flujo-OPS · Datos del análisis — propuesta TO-BE
   ============================================================ */
window.OPS = window.OPS || {};

/* Reglas duras del rediseño: límites que no se pueden violar */
OPS.reglasDuras = [
  { id: "R1", texto: "Modalidad", regla: "Contratación directa siempre, sin importar la cuantía (Ley 1150 de 2007, art. 2.4 lit. h; D.1082/2015 art. 2.2.1.2.1.4.9)." },
  { id: "R2", texto: "Acto de justificación", regla: "No se requiere acto administrativo de justificación para prestación de servicios (D.1082/2015 art. 2.2.1.2.1.4.1)." },
  { id: "R3", texto: "Garantías", regla: "En directa no son obligatorias; la decisión y su motivo deben constar en el estudio previo (D.1082/2015 art. 2.2.1.2.1.4.5). Si se exigen, aplica la Sección 3 del D.1082/2015." },
  { id: "R4", texto: "Ejecución", regla: "No hay ejecución sin garantía aprobada (si se exigió), registro presupuestal y paz y salvo de seguridad social (Ley 80/1993 art. 41 mod. L.1150/2007 art. 23)." },
  { id: "R5", texto: "Publicidad", regla: "Los documentos del proceso se publican en SECOP dentro de los tres (3) días siguientes a su expedición (D.1082/2015 art. 2.2.1.1.1.7.1)." },
  { id: "R6", texto: "Hoja de vida", regla: "El contratista registra su hoja de vida en SIGEP al celebrar el contrato y la entidad reporta el contrato (Decreto 019/2012 art. 227; Ley 1712/2014)." },
  { id: "R7", texto: "Seguridad y salud", regla: "Inducción en SG-SST previa al inicio de labores (D.1072/2015 art. 2.2.4.6.11, par. 2) y afiliación a ARL con cobertura desde el día siguiente." },
  { id: "R8", texto: "Planeación", regla: "Necesidad incluida en el PAA y certificado de disponibilidad presupuestal previo al compromiso (Ley 1474/2011 art. 74; D.1082/2015 art. 2.2.1.1.1.4.1; Ley 38/1989 art. 71 y D.111/1996, normas orgánicas de presupuesto)." },
  { id: "R9", texto: "Continuidad", regla: "No se puede contratar con objeto igual a un contrato vigente sin autorización expresa del jefe de la entidad (D.1068/2015 art. 2.8.4.4.5). La remuneración tiene topes (art. 2.8.4.4.6)." },
  { id: "R10", texto: "Archivo", regla: "Expediente electrónico único conforme a la Ley 594/2000 y Acuerdo 02/2024 del AGN; la carpeta física deja de ser requisito." }
];

/* ============================================================
   TO-BE · 13 actividades + 4 decisiones
   dur = duración de trabajo (días hábiles)
   wait = espera esperada con el rediseño
   h = horas-hombre internas
   paralelo = corre en paralelo con la actividad indicada
   ============================================================ */
OPS.tobe = [
  {
    n: "A01", fase: "P1", lane: "L1", colabora: ["L2"], ini: 0, fin: 0.75, act: "Radicar la solicitud estructurada en el módulo de contratación",
    resp: "Coordinador del G.I.T., gerente u oficina asesora de origen",
    sys: "Módulo de solicitudes · GCOP-F-039",
    dur: 0.5, wait: 0.25, h: 2.0, paralelo: [],
    reglas: ["R8", "R9"],
    entrada: "Necesidad identificada y priorizada en el PAA, con certificado de disponibilidad presupuestal.",
    salida: "Solicitud con estudio previo completo, identificador único y sello de radicación.",
    control: "Validador automático de completitud: 100 % de campos y anexos obligatorios antes de habilitar el envío.",
    aporta: "valor",
    nota: "Reemplaza las actividades 1 a 9 y la actividad 15: un solo radicado, sin cadena de correos ni hoja de vida previa."
  },
  {
    n: "A02", fase: "P1", lane: "L8", colabora: ["L8"], ini: 0.75, fin: 1.25, act: "Validar la completitud y crear el expediente único digital",
    resp: "Sistema (motor de validación) · visto bueno del Coordinador",
    sys: "Módulo de solicitudes · SGD",
    dur: 0.25, wait: 0.25, h: 0.5, paralelo: [],
    reglas: ["R10"],
    entrada: "Solicitud radicada.",
    salida: "Expediente electrónico abierto, numeración asignada y asignación al responsable.",
    control: "Checklist precargado: si falta un requisito, el sistema devuelve al área de origen con reloj detenido y causa raíz registrada.",
    aporta: "control",
    nota: "Elimina las actividades 10, 15 y 16. El expediente nace con el radicado, no al final del trámite."
  },
  {
    n: "A03", fase: "P2", lane: "L2", colabora: ["L3"], ini: 1.25, fin: 4.25, act: "Emitir el concepto integral de legalidad, idoneidad y riesgo",
    resp: "Profesional jurídico asignado del G.I.T. de Contratación",
    sys: "Expediente electrónico",
    dur: 2, wait: 1.0, h: 6.0, paralelo: [],
    reglas: ["R1", "R2", "R3", "R9"],
    entrada: "Expediente con estudio previo, hoja de vida y soportes.",
    salida: "Concepto con semáforo: viable, viable con ajustes u objetado.",
    control: "Lista de verificación legal en un solo acto: causal, idoneidad, incompatibilidades, objeto único, garantías y disponibilidad.",
    aporta: "valor",
    nota: "Sustituye las actividades 11, 12, 13 y 14 y las decisiones D3–D4. Un solo pronunciamiento sustituye el ciclo de correos y memorandos."
  },
  {
    n: "A04", fase: "P2", lane: "L2", colabora: ["L1"], ini: 4.25, fin: 5.75, act: "Convocar la subsanación y cerrar observaciones del concepto",
    resp: "Profesional jurídico asignado",
    sys: "Módulo de solicitudes · Notificación electrónica",
    dur: 0.5, wait: 1.0, h: 1.0, paralelo: [],
    reglas: ["R4", "R8"],
    entrada: "Concepto con observaciones subsanables.",
    salida: "Expediente completo y concepto en firme.",
    control: "Una sola oportunidad de subsanación de tres (3) días, notificada por el expediente; el reloj del trámite se suspende mientras el área de origen responde.",
    aporta: "control",
    nota: "Recoge el efecto útil de las actividades 12 y 13 —subsanar— sin el ciclo de correos y memorandos: una sola comunicación, un solo plazo y registro automático de la causa."
  },
  {
    n: "C1", fase: "P3", act: "Sesionar el Comité de Contratación (solo ruta de excepción)",
    resp: "Comité de Contratación",
    sys: "Sesión virtual · Acta",
    lane: "L9", colabora: [], ini: 6.0, fin: 7.5,
    dur: 0.5, wait: 1.0, h: 2.0, paralelo: [], condicional: true,
    reglas: ["R1", "R9"],
    entrada: "Caso que supera el umbral o requiere excepción (decisión H2).",
    salida: "Recomendación del Comité registrada en acta y en el expediente.",
    control: "Quórum y recomendación motivada; solo se activa en la ruta de excepción, no en todos los contratos.",
    aporta: "control",
    nota: "Es la misma instancia que en el procedimiento vigente operaba como paso ordinario (actividades 17 a 19). Aquí solo se ejecuta cuando la decisión H2 la activa."
  },
  {
    n: "A05", fase: "P3", lane: "L3", colabora: ["L3"], ini: 5.75, fin: 6.75, act: "Decidir la aprobación del proceso por matriz de competencias",
    resp: "Ordenador del gasto · Comité de Contratación solo por excepción",
    sys: "Módulo de aprobaciones",
    dur: 0.5, wait: 0.5, h: 0.5, paralelo: [],
    reglas: ["R1", "R9"],
    entrada: "Concepto integral viable.",
    salida: "Autorización de continuidad firmada electrónicamente.",
    control: "Umbrales objetivos: el Comité interviene solo si se supera el umbral de valor, hay excepción a la unicidad de objeto o el concepto es no viable con salvedades.",
    aporta: "control",
    nota: "Reemplaza las actividades 17, 18 y 19 y las decisiones D5–D6. El Comité deja de ser paso ordinario."
  },
  {
    n: "A06", fase: "P3", lane: "L2", colabora: ["L2"], ini: 6.75, fin: 7.75, act: "Crear el proceso en SECOP II desde el expediente (carga automática)",
    resp: "Profesional del G.I.T. · validación del Coordinador",
    sys: "SECOP II",
    dur: 0.5, wait: 0.5, h: 1.0, paralelo: [],
    reglas: ["R1", "R5"],
    entrada: "Autorización y datos estructurados del expediente.",
    salida: "Proceso publicado en SECOP II con los documentos del proceso.",
    control: "Publicación dentro de los tres días siguientes a la expedición y conciliación automática de datos entre expediente y plataforma.",
    aporta: "control",
    nota: "Sustituye la actividad 20. La digitación se reduce a validar el prellenado."
  },
  {
    n: "A07", fase: "P4", lane: "L3", colabora: ["L4", "L5"], ini: 7.75, fin: 9.25, act: "Suscribir el contrato y el acta de inicio en un solo acto",
    resp: "Ordenador del gasto y contratista; refrendo del supervisor",
    sys: "SECOP II · Firma electrónica",
    dur: 0.5, wait: 1.0, h: 1.5, paralelo: ["A08", "A09"], grupo: "g1",
    reglas: ["R4", "R5"],
    entrada: "Proceso publicado y minuta preaprobada.",
    salida: "Contrato y acta de inicio perfeccionados y suscritos.",
    control: "Firma electrónica con estampa de tiempo; el acta queda condicionada al semáforo de requisitos en verde.",
    aporta: "valor",
    nota: "Fusiona las actividades 21 y 26. La suscripción se adelanta mientras se gestionan las garantías."
  },
  {
    n: "A08", fase: "P4", lane: "L4", colabora: ["L5"], ini: 7.75, fin: 9.25, act: "Verificar y aprobar las garantías en un solo acto",
    resp: "Coordinador del G.I.T. de Contratación",
    sys: "SECOP II · Consulta de garantías en línea",
    dur: 0.5, wait: 1.0, h: 1.0, paralelo: ["A07", "A09"], grupo: "g1",
    reglas: ["R3", "R4"],
    entrada: "Garantías cargadas por el contratista (solo si el estudio previo las exigió).",
    salida: "Garantía aprobada o constancia de no exigibilidad.",
    control: "Revisión con semáforo en un solo cargue y consulta en línea de autenticidad; la aprobación habilita la ejecución.",
    aporta: "control",
    nota: "Sustituye las actividades 22 a 25. Un ciclo de subsanación como máximo, dentro del SECOP."
  },
  {
    n: "A09", fase: "P4", lane: "L6", colabora: ["L5"], ini: 7.75, fin: 9.25, act: "Completar los requisitos de ejecución en paralelo",
    resp: "Supervisor del contrato · contratista · G.I.T. Administrativa y Financiera",
    sys: "SECOP II · ARL · SIGEP · SIIF",
    dur: 0.5, wait: 1.0, h: 1.5, paralelo: ["A07", "A08"], grupo: "g1",
    reglas: ["R4", "R6", "R7"],
    entrada: "Contrato suscrito.",
    salida: "Registro presupuestal expedido, ARL afiliada, inducción SG-SST realizada e informe de supervisión designado.",
    control: "Tablero de requisitos con semáforo: el sistema no habilita la ejecución hasta que los cuatro estén en verde.",
    aporta: "control",
    nota: "Sustituye las actividades 27, 28 y 29. Lo que la norma no exige en serie se ejecuta en simultáneo."
  },
  {
    n: "A10", fase: "P4", lane: "L6", colabora: ["L6"], ini: 9.25, fin: 9.75, act: "Habilitar la ejecución con acta de inicio electrónica",
    resp: "Supervisor del contrato",
    sys: "SECOP II",
    dur: 0.25, wait: 0.25, h: 0.5, paralelo: [],
    reglas: ["R4", "R5", "R7"],
    entrada: "Semáforo de requisitos en verde.",
    salida: "Ejecución habilitada y fechas registradas.",
    control: "Bloqueo automático si falta un requisito; la fecha del acta fija el inicio real, no una fecha estimada.",
    aporta: "valor",
    nota: "Concreta la habilitación de la ejecución que la actividad 26 verificaba de forma serial y que la actividad 27 registraba a mano."
  },
  {
    n: "A11", fase: "P5", lane: "L8", colabora: ["L2"], ini: 9.75, fin: 10.5, act: "Registrar el contrato y sincronizar SECOP, SIGEP y SGD",
    resp: "Sistema · validación del G.I.T.",
    sys: "SECOP II · SIGEP · SGD",
    dur: 0.25, wait: 0.5, h: 0.5, paralelo: ["A12", "A13"], grupo: "g2",
    reglas: ["R5", "R6", "R10"],
    entrada: "Contrato suscrito y acta de inicio.",
    salida: "Datos conciliados en las tres plataformas y constancia en el expediente.",
    control: "Conciliación automática de objeto, valor, plazo y supervisor; alerta si un dato diverge.",
    aporta: "control",
    nota: "Sustituye la actividad 30 y el registro derivado de la 20. Deja de ser una tarea de digitación."
  },
  {
    n: "A12", fase: "P5", lane: "L7", colabora: [], ini: 9.75, fin: 10.25, act: "Indexar el expediente y cerrar el trámite",
    resp: "Colaborador de archivo · sistema de indexación",
    sys: "SGD",
    dur: 0.25, wait: 0.25, h: 0.5, paralelo: ["A11", "A13"], grupo: "g2",
    reglas: ["R10"],
    entrada: "Expediente con todos los documentos del ciclo.",
    salida: "Expediente cerrado, indexado y consultable.",
    control: "Índice electrónico de archivo (Acuerdo 02/2024 del AGN) y control de faltantes antes del cierre.",
    aporta: "control",
    nota: "Reemplaza las actividades 31 y 32 y elimina la carpeta física como requisito de cierre."
  },
  {
    n: "A13", fase: "P5", lane: "L6", colabora: [], ini: 9.75, fin: 10.25, act: "Programar hitos y alertas de supervisión",
    resp: "Supervisor · sistema de alertas",
    sys: "SECOP II · Calendario de supervisión",
    dur: 0.25, wait: 0.25, h: 0.5, paralelo: ["A11", "A12"], grupo: "g2",
    reglas: ["R4", "R7"],
    entrada: "Contrato en ejecución.",
    salida: "Calendario con alertas de vencimiento, informes, renovación de garantías y evaluación de desempeño.",
    control: "Alerta automática a 30, 15 y 5 días de cada hito; causa raíz si un informe se vence.",
    aporta: "valor",
    nota: "Actividad nueva que cierra el riesgo de la actividad 32: el procedimiento ya no termina antes de que empiece la ejecución."
  }
];

OPS.tobeDecisiones = [
  { n: "H1", texto: "¿La solicitud está completa y soportada?", fase: "P1", si: "Avanza a A03", no: "Devolución única con reloj detenido y causa raíz" },
  { n: "H2", texto: "¿El caso supera el umbral o requiere excepción del Comité?", fase: "P3", si: "Comité de Contratación (sesión virtual, 2 días)", no: "Aprobación por matriz de competencias en A05" },
  { n: "H3", texto: "¿El estudio previo exige garantías?", fase: "P4", si: "A08 obligatorio antes de ejecutar", no: "Se deja constancia de no exigibilidad y se pasa a A10" },
  { n: "H4", texto: "¿Los cuatro requisitos están en verde?", fase: "P4", si: "A10 habilita la ejecución", no: "Bloqueo automático y alerta al responsable" }
];

/* Mapa de trazabilidad AS-IS → TO-BE */
OPS.mapping = [
  { is: [1, 2, 3, 4, 5, 6, 7, 8, 9, 15], to: "A01", accion: "Fusionar", razon: "La hoja de vida deja de ser un trámite previo: se exige dentro del estudio previo y se valida en el concepto. Un solo radicado." },
  { is: [10, 16], to: "A02", accion: "Automatizar", razon: "Asignación y apertura del expediente las ejecuta el sistema al radicar, con validador de completitud." },
  { is: [11], to: "A03", accion: "Conservar", razon: "La revisión jurídica se mantiene, pero con plazo de dos días y lista de verificación única." },
  { is: [12, 13], to: "A04", accion: "Rediseñar", razon: "La subsanación se conserva con una sola comunicación en el expediente y un plazo de tres días; se elimina el memorando GADF-F-030." },
  { is: [14], to: "A04", accion: "Rediseñar", razon: "La devolución queda integrada a la decisión de subsanación, con causa raíz registrada para medirla." },
  { is: [17, 18, 19], to: "A05", accion: "Rediseñar", razon: "El Comité pasa de paso ordinario a instancia por excepción con umbrales objetivos; la aprobación ordinaria la hace el ordenador del gasto." },
  { is: [20], to: "A06", accion: "Automatizar", razon: "Prellenado desde el expediente y solo validación humana antes de publicar." },
  { is: [21, 26], to: "A07", accion: "Fusionar", razon: "Suscripción del contrato y acta de inicio en un mismo acto electrónico, mientras corren las garantías y los requisitos." },
  { is: [22, 23, 24, 25], to: "A08", accion: "Fusionar", razon: "Un solo cargue, una sola revisión y una sola aprobación, solo si el estudio previo exigió garantías." },
  { is: [27, 28, 29], to: "A09", accion: "Paralelizar", razon: "Registro presupuestal, ARL e inducción SG-SST en simultáneo, con tablero de semáforo y bloqueo automático." },
  { is: [], to: "A10", accion: "Conservar", razon: "La habilitación de la ejecución se mantiene como control legal del artículo 41 de la Ley 80 de 1993, ahora automática." },
  { is: [30], to: "A11", accion: "Automatizar", razon: "Sincronización entre SECOP, SIGEP y SGD sin digitación duplicada ni constancias manuales." },
  { is: [31, 32], to: "A12", accion: "Eliminar", razon: "El cierre del expediente es electrónico e indexado; se elimina la remisión física y la doble incorporación de documentos." },
  { is: [], to: "A13", accion: "Agregar", razon: "Actividad nueva: programa hitos y alertas de supervisión, obligaciones del artículo 84 de la Ley 1474 de 2011." }
];

/* Cuellos de botella del estado actual */
OPS.cuellos = [
  { nombre: "Revisión jurídica del estudio previo (act. 11)", dias: 5.5, tipo: "Capacidad", causa: "Un solo profesional revisa todo el paquete documental, sin filtro previo de completitud.", accion: "Validador de completitud + concepto único de 2 días (A02–A03)." },
  { nombre: "Ciclo de ajustes y memorando (act. 12–13)", dias: 5.2, tipo: "Reproceso", causa: "Observaciones por correo y respuesta por memorando con plazo de 5 días.", accion: "Observaciones dentro del expediente y un solo ciclo (A03)." },
  { nombre: "Convocatoria y sesión del Comité (act. 17–19)", dias: 3.7, tipo: "Política interna", causa: "Toda solicitud se somete al Comité sin umbral ni criterio de excepción.", accion: "Comité por excepción con umbral objetivo (A04)." },
  { nombre: "Disponibilidad de garantías (act. 22–24)", dias: 3.0, tipo: "Tercero", causa: "La aseguradora expide después de la suscripción y el ciclo de ajuste es secuencial.", accion: "Gestión anticipada y decisión de garantías en el estudio previo (A07)." },
  { nombre: "Requisitos de ejecución en serie (act. 26–29)", dias: 3.0, tipo: "Diseño del flujo", causa: "Cuatro verificaciones secuenciales que podrían correr en paralelo.", accion: "Tablero de semáforo en paralelo (A08–A09)." }
];

/* Métricas comparadas */
OPS.metricas = {
  asis: {
    actividades: 32,
    decisiones: 6,
    handoffs: 26,
    dias: 49.5,
    diasMin: 44,
    diasTrabajo: 27.5,
    horas: 42.5,
    devoluciones: 0.35,
    sistemas: 5,
    toquesExpediente: 3,
    firmas: 6,
    contactoCorreo: 9
  },
  tobe: {
    actividades: 12,
    decisiones: 4,
    handoffs: 12,
    dias: 10.5,
    diasMin: 8,
    diasTrabajo: 6.25,
    horas: 19,
    devoluciones: 0.05,
    sistemas: 3,
    toquesExpediente: 1,
    firmas: 2,
    contactoCorreo: 1
  }
};

/* Cobertura normativa: cada requisito con su actividad responsable */
OPS.cobertura = [
  { req: "Necesidad incluida en el PAA", norma: "Ley 1474/2011 art. 74 · D.1082/2015 art. 2.2.1.1.1.4.1", act: "A01", verifica: "Campo obligatorio con número de línea del PAA." },
  { req: "Causal de contratación directa", norma: "Ley 1150/2007 art. 2.4 lit. h", act: "A03", verifica: "Concepto integral: objeto profesional o de apoyo a la gestión." },
  { req: "Idoneidad y experiencia del contratista", norma: "D.1082/2015 art. 2.2.1.2.1.4.9", act: "A03", verifica: "Constancia escrita de idoneidad; no se requieren varias ofertas." },
  { req: "Inexistencia de personal de planta suficiente", norma: "D.1068/2015 art. 2.8.4.4.5", act: "A03", verifica: "Justificación en el estudio previo y certificación del jefe de área." },
  { req: "No duplicidad de objeto vigente", norma: "D.1068/2015 art. 2.8.4.4.5", act: "A01 / A03", verifica: "Consulta automática al inventario de contratos vigentes." },
  { req: "Inhabilidades e incompatibilidades", norma: "Ley 80/1993 art. 8 · Ley 1474/2011 arts. 1 a 4", act: "A03", verifica: "Consulta automática a SIGEP, SECOP y boletines." },
  { req: "Reglas fiscales de honorarios", norma: "D.1068/2015 art. 2.8.4.4.6", act: "A03", verifica: "Tope de remuneración del jefe de la entidad comparado en línea." },
  { req: "Decisiones de garantías en el estudio previo", norma: "D.1082/2015 art. 2.2.1.2.1.4.5", act: "A03 / A08", verifica: "Motivo de exigencia o de no exigencia registrado." },
  { req: "Publicidad en SECOP", norma: "D.1082/2015 art. 2.2.1.1.1.7.1", act: "A06 / A11", verifica: "Fecha de publicación vs. fecha de expedición (≤ 3 días)." },
  { req: "Aprobación de garantías como requisito de ejecución", norma: "Ley 80/1993 art. 41 mod. L.1150/2007", act: "A08", verifica: "Semáforo del requisito antes de habilitar A10." },
  { req: "Registro presupuestal", norma: "Ley 38/1989 art. 71 · D.111/1996", act: "A09", verifica: "Número de RP conciliado con el contrato antes de habilitar la ejecución." },
  { req: "Afiliación a ARL e inducción SG-SST", norma: "D.1072/2015 art. 2.2.4.6.11 par. 2", act: "A09", verifica: "Certificado de afiliación y constancia de inducción en el semáforo." },
  { req: "Hoja de vida del contratista en SIGEP", norma: "Decreto 019/2012 art. 227", act: "A11", verifica: "Validación de registro antes de la sincronización." },
  { req: "Supervisión e interventoría", norma: "Ley 1474/2011 arts. 83 y 84", act: "A01 / A13", verifica: "Designación del supervisor en el estudio previo y calendario de informes programado." },
  { req: "Expediente y archivo electrónico", norma: "Ley 594/2000 · Acuerdo AGN 02/2024", act: "A12", verifica: "Índice electrónico y control de faltantes." }
];

/* Subprocesos especiales que el procedimiento debe seguir cubriendo */
OPS.rutas = [
  { nombre: "Modificación del contrato", cuando: "Adición, prórroga, cesión o cambio de supervisor.", regla: "Ley 80/1993 art. 40 par. (adición ≤ 50 % del valor inicial) · Ley 1474/2011 art. 85 cuando aplique.", ruta: "Solicitud del supervisor → concepto jurídico → suscripción de la modificación → ampliación de garantías → publicación en SECOP ≤ 3 días.", dias: 6 },
  { nombre: "Suspensión y reinicio", cuando: "Circunstancias no imputables al contratista.", regla: "Ley 80/1993 art. 40 · D.1082/2015 (garantías vigentes durante la suspensión).", ruta: "Acta de suspensión → ajuste de garantías → acta de reinicio → actualización del SECOP.", dias: 4 },
  { nombre: "Terminación anticipada", cuando: "Mutuo acuerdo, incumplimiento o causas legales.", regla: "Ley 80/1993 arts. 17 y 18 · Ley 1474/2011 art. 86.", ruta: "Informe del supervisor → concepto jurídico → acto de terminación → liquidación → cierre del expediente.", dias: 8 },
  { nombre: "Liquidación", cuando: "Fin del plazo de ejecución.", regla: "Ley 80/1993 art. 60 · Ley 1150/2007 art. 11.", ruta: "Informe final del supervisor → acta de liquidación → paz y salvo → cierre y transferencia al archivo.", dias: 5 }
];

/* Riesgos de la implementación */
OPS.riesgos = [
  { riesgo: "Interpretar el rediseño como supresión de controles legales", prob: "Media", imp: "Alta", mit: "Matriz de cobertura normativa y revisión de la Oficina Jurídica antes de adoptar la versión." },
  { riesgo: "Resistencia de las áreas al radicado estructurado", prob: "Alta", imp: "Media", mit: "Formulario precargado, capacitación de 2 horas y acompañamiento durante el primer mes." },
  { riesgo: "Dependencia de la integración entre SECOP, SIGEP y SGD", prob: "Media", imp: "Alta", mit: "API o RPA de respaldo, conciliación manual semanal y plan de contingencia documentado." },
  { riesgo: "Firma electrónica no disponible para todos los firmantes", prob: "Media", imp: "Media", mit: "Certificados de firma contratados y alternativa de firma manuscrita escaneada con estampa de tiempo." },
  { riesgo: "Parámetros del validador mal calibrados", prob: "Media", imp: "Media", mit: "Prueba piloto con 10 contratos, revisión de reglas y ajuste antes del despliegue." },
  { riesgo: "Pérdida de trazabilidad al eliminar el correo como soporte", prob: "Baja", imp: "Alta", mit: "Toda comunicación se registra en el expediente; el correo deja de ser prueba principal." },
  { riesgo: "Comité por excepción mal delimitado", prob: "Media", imp: "Alta", mit: "Umbral y causales aprobados por resolución, con revisión anual y reporte de casos excepcionales." }
];

/* Plan de implementación */
OPS.implementacion = [
  { f: "Fase 0 · Preparación (semana 1–2)", t: "Diagnóstico validado, acuerdo con la Oficina Jurídica y aprobación del alcance.", e: "Documento de diagnóstico firmado." },
  { f: "Fase 1 · Diseño y parametrización (semana 3–6)", t: "Formulario estructurado, validador de completitud, umbrales del Comité y tablero de requisitos.", e: "Prototipo funcional y reglas documentadas." },
  { f: "Fase 2 · Piloto controlado (semana 7–10)", t: "10 contratos reales en paralelo con el procedimiento vigente; medición de tiempos y errores.", e: "Informe de piloto con desviaciones." },
  { f: "Fase 3 · Ajuste y adopción (semana 11–14)", t: "Corrección de reglas, capacitación de las áreas, actualización del manual y de los formatos GCOP.", e: "Resolución de adopción y version 008 del GCOP-P-010." },
  { f: "Fase 4 · Despliegue y seguimiento (semana 15–24)", t: "Operación plena, tablero de indicadores y revisión mensual con la Oficina de Control Interno.", e: "Informe de beneficios y plan de mejora." }
];

/* Indicadores de seguimiento */
OPS.indicadores = [
  { kpi: "Tiempo de ciclo (radicación → acta de inicio)", meta: "≤ 15 días hábiles", fuente: "Expediente electrónico", frecuencia: "Mensual" },
  { kpi: "Tasa de devoluciones por expediente incompleto", meta: "≤ 5 %", fuente: "Validador de completitud", frecuencia: "Mensual" },
  { kpi: "Actividades con valor agregado", meta: "≥ 60 %", fuente: "Matriz de valor agregado", frecuencia: "Trimestral" },
  { kpi: "Casos que pasan por el Comité", meta: "≤ 15 %", fuente: "Actas del Comité", frecuencia: "Trimestral" },
  { kpi: "Publicaciones en SECOP dentro de 3 días", meta: "100 %", fuente: "SECOP II", frecuencia: "Mensual" },
  { kpi: "Contratos con todos los requisitos en verde al inicio", meta: "100 %", fuente: "Tablero de requisitos", frecuencia: "Mensual" }
];

/* Normativa citada */
OPS.normativa = [
  { norma: "Constitución Política de Colombia", art: "Arts. 209, 267 y 333", uso: "Principios de la función administrativa, control fiscal y libertad económica." },
  { norma: "Ley 80 de 1993", art: "Arts. 8, 32.3, 40, 41 y 60", uso: "Definición del contrato, inhabilidades, tope de adiciones, requisitos de ejecución y liquidación." },
  { norma: "Ley 1150 de 2007", art: "Art. 2.4 lit. h · arts. 7 y 23", uso: "Causal de contratación directa, garantías y requisitos de ejecución." },
  { norma: "Ley 1474 de 2011", art: "Arts. 74, 83, 84 y 85", uso: "PAA, supervisión e interventoría y continuidad de la interventoría." },
  { norma: "Ley 1712 de 2014", art: "Art. 9", uso: "Transparencia y publicidad de la información contractual." },
  { norma: "Decreto 19 de 2012", art: "Art. 227", uso: "Reporte de la hoja de vida y del contrato en SIGEP." },
  { norma: "Decreto 1068 de 2015", art: "Art. 2.8.4.4.5 y 2.8.4.4.6", uso: "Condiciones para contratar prestación de servicios y tope de honorarios." },
  { norma: "Decreto 1072 de 2015", art: "Art. 2.2.4.6.11", uso: "Inducción y capacitación en seguridad y salud en el trabajo." },
  { norma: "Decreto 1082 de 2015", art: "Arts. 2.2.1.1.1.4.1, 2.2.1.1.1.7.1, 2.2.1.1.2.1.1, 2.2.1.2.1.4.1, 2.2.1.2.1.4.5, 2.2.1.2.1.4.9 y 2.2.1.2.3.1.1", uso: "PAA, publicidad, estudios previos, acto de justificación, garantías y contratación directa." },
  { norma: "Ley 594 de 2000 · Acuerdo AGN 02 de 2024", art: "—", uso: "Gestión documental, expediente electrónico e índice de archivo." },
  { norma: "Ley 2195 de 2022", art: "Art. 53", uso: "Uso obligatorio del SECOP II para la gestión contractual." },
  { norma: "Manual de Contratación ANI · GCOP-P-010 v007", art: "—", uso: "Procedimiento interno objeto del rediseño." }
];


/* ============================================================
   FLUJOGRAMA · carriles (ejecutores) y bandas (fases)
   ============================================================ */
OPS.carriles = [
  { id: "L1", nombre: "Área de origen", sub: "Vicepresidencia u oficina ANI", color: "#7A5C2E" },
  { id: "L2", nombre: "G.I.T. Contratación", sub: "Profesional jurídico asignado", color: "#183349" },
  { id: "L3", nombre: "Ordenación del gasto", sub: "Ordenador del gasto · Comité por excepción", color: "#A5662B" },
  { id: "L4", nombre: "Coordinación del G.I.T.", sub: "Aprobación de garantías y refrendo", color: "#8A5A1E" },
  { id: "L5", nombre: "Contratista", sub: "Participa como colaborador", color: "#4A6B58" },
  { id: "L6", nombre: "Supervisión del contrato", sub: "Supervisor designado", color: "#3D6A4D" },
  { id: "L7", nombre: "Archivo y gestión documental", sub: "Indexación y cierre del expediente", color: "#6A4E88" },
  { id: "L8", nombre: "Sistema · plataformas", sub: "SECOP II · SIGEP · SGD", color: "#3A5B85" },
  { id: "L9", nombre: "Comité de Contratación", sub: "Instancia colegiada de excepción", color: "#8A5A1E" }
];

OPS.flujoBandas = [
  { id: "P1", rows: [ [ { n: "A01", lane: "L1" }, { n: "A02", lane: "L6" } ] ] },
  { id: "P2", rows: [ [ { n: "A03", lane: "L2" } ], [ { n: "A04", lane: "L2" } ] ] },
  { id: "P3", rows: [ [ { d: "H2", lane: "L2" }, { n: "A05", lane: "L3" } ], [ { n: "C1", lane: "L9" } ], [ { n: "A06", lane: "L2" } ] ] },
  { id: "P4", rows: [ [ { d: "H3", lane: "L2" }, { n: "A07", lane: "L3" }, { n: "A09", lane: "L5" } ], [ { n: "A08", lane: "L3" } ], [ { n: "A10", lane: "L5" } ] ] },
  { id: "P5", rows: [ [ { n: "A11", lane: "L6" }, { n: "A13", lane: "L5" } ], [ { n: "A12", lane: "L6" } ] ] }
];

/* Compuertas de decisión que se dibujan como rombo */
OPS.decisionesDiagrama = {
  H2: {
    pregunta: "¿Requiere Comité?",
    tipo: "Decisión",
    ini: 5.75, fin: 6.75,
    regla: "Se activa solo si el valor supera el umbral aprobado, si hay excepción a la unicidad de objeto o si el concepto trae salvedades.",
    cuando: "Al cerrar el concepto integral (A03) y antes de decidir la aprobación (A05).",
    si: "Entra en la ruta de excepción: sesiona el Comité (C1) y su recomendación pasa a A05.",
    no: "Aprobación directa por matriz de competencias en A05, sin sesión."
  },
  H3: {
    pregunta: "¿Exige garantías?",
    tipo: "Decisión",
    ini: 5.75, fin: 7.75,
    regla: "En contratación directa las garantías no son obligatorias; la decisión y su motivo constan en el estudio previo (D.1082/2015, art. 2.2.1.2.1.4.5).",
    cuando: "En el estudio previo, antes de publicar el proceso en SECOP (A06).",
    si: "A08 se vuelve obligatoria y bloquea la ejecución hasta la aprobación (Ley 80/1993, art. 41).",
    no: "Se deja constancia de no exigibilidad y se pasa directamente a A10."
  }
};

OPS.cicloTotal = 10.5;
