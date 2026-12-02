/* ============================================================
   flujo-OPS · Datos del análisis — núcleo
   Procedimiento analizado: GCOP-P-010 v007 (13/06/2024) ANI
   ============================================================ */
window.OPS = window.OPS || {};

OPS.meta = {
  entidad: "Agencia Nacional de Infraestructura — ANI",
  proceso: "Gestión de la Contratación Pública",
  codigo: "GCOP-P-010",
  versionAnalizada: "Versión 007 · 13/06/2024",
  titulo: "Contratación directa de prestación de servicios profesionales y de apoyo a la gestión",
  responsable: "Coordinador del G.I.T. de Contratación",
  objetivo:
    "Definir y establecer el procedimiento interno de la Agencia Nacional de Infraestructura para el trámite de los contratos de prestación de servicios profesionales y de apoyo a la gestión.",
  alcanceActual:
    "Inicia con la verificación de que la necesidad está incluida en el Plan Anual de Adquisiciones y finaliza con la solicitud de creación del expediente electrónico y la entrega de la carpeta física al archivo del G.I.T. de Contratación, cuando exista.",
  alcanceNuevo:
    "Inicia con la validación de la necesidad y la disponibilidad presupuestal en el PAA y finaliza con el acta de inicio suscrita, el contrato registrado en SIGEP y el expediente único indexado, con alertas de supervisión programadas.",
  fechaAnalisis: "Diciembre de 2026",
  versionPropuesta: "Propuesta 1.0 · documento de trabajo",
  smlmv2026: 1750905
};

/* Metodología aplicada */
OPS.metodo = [
  {
    n: "01",
    titulo: "Descomposición y valor agregado",
    texto:
      "Se desagregaron las 32 actividades y 6 decisiones del procedimiento vigente y se clasificó cada una según su aporte: valor para el ciudadano o el contratista, valor exclusivo de control, o ausencia de valor."
  },
  {
    n: "02",
    titulo: "Análisis de flujo",
    texto:
      "Se identificaron reprocesos, cuellos de botella, handoffs entre dependencias, esperas, duplicidades documentales y controles redundantes, con su efecto en días de ciclo y horas-hombre."
  },
  {
    n: "03",
    titulo: "Filtro normativo",
    texto:
      "Cada actividad se contrastó con la ley y el reglamento aplicables para separar lo que es obligatorio de lo que es práctica interna. Lo obligatorio se conserva; lo demás se rediseña o se elimina."
  },
  {
    n: "04",
    titulo: "Rediseño de la secuencia",
    texto:
      "Se aplicaron cinco reglas: un solo filtro de entrada, un solo expediente, decisión por excepción, paralelismo legalmente posible y automatización de lo repetible."
  },
  {
    n: "05",
    titulo: "Verificación de cobertura y riesgo",
    texto:
      "Se comprobó que cada requisito legal tiene al menos una actividad responsable en la nueva secuencia y se evaluaron los riesgos de implementación con sus mitigaciones."
  }
];

/* Reglas de diseño */
OPS.reglas = [
  {
    n: 1,
    titulo: "Un solo filtro de entrada",
    texto:
      "El área de origen radica una vez. Un validador de completitud impide que el expediente avance incompleto, de modo que el trámite no consume turno ni reinicia el reloj."
  },
  {
    n: 2,
    titulo: "Un solo expediente digital",
    texto:
      "El expediente electrónico es la única fuente de verdad: se crea al radicar, se indexa al cerrar y se consulta desde todas las plataformas. Se elimina la carpeta física y el registro paralelo."
  },
  {
    n: 3,
    titulo: "Decisión por excepción",
    texto:
      "Las instancias de aprobación actúan solo cuando el riesgo lo justifica. El Comité de Contratación deja de ser un paso ordinario y opera con umbrales y criterios objetivos."
  },
  {
    n: 4,
    titulo: "Paralelismo legalmente posible",
    texto:
      "Lo que la norma no exige en serie se ejecuta en simultáneo: publicación en SECOP, suscripción, garantías, ARL, registro presupuestal y registro en SIGEP."
  },
  {
    n: 5,
    titulo: "Automatización de lo repetible",
    texto:
      "Numeración, creación de expediente, registro entre plataformas, cálculo de vencimientos y alertas se automatizan. La persona se concentra en el análisis jurídico y de idoneidad."
  }
];

/* Fases del procedimiento vigente */
OPS.asisFases = [
  { id: "F1", nombre: "Habilitación en SIGEP", rango: "Actividades 1 a 8" },
  { id: "F2", nombre: "Radicación y revisión", rango: "Actividades 9 a 14" },
  { id: "F3", nombre: "Comité y expediente", rango: "Actividades 15 a 19" },
  { id: "F4", nombre: "SECOP y garantías", rango: "Actividades 20 a 25" },
  { id: "F5", nombre: "Inicio y archivo", rango: "Actividades 26 a 32" }
];

/* Tipos de hallazgo */
OPS.tagDefs = {
  reproceso: { label: "Reproceso", color: "#A8432C" },
  cuello: { label: "Cuello de botella", color: "#8A5A00" },
  duplicidad: { label: "Duplicidad", color: "#3C5C88" },
  control: { label: "Control redundante", color: "#6B4F8A" },
  espera: { label: "Espera / handoff", color: "#4A6B58" },
  riesgo: { label: "Riesgo de control", color: "#A33245" }
};

/* ============================================================
   AS-IS · 32 actividades del GCOP-P-010 v007
   d = días hábiles de ejecución · q = espera media entre áreas
   h = horas-hombre internas estimadas
   ============================================================ */
OPS.asis = [
  { n: 1, fase: "F1", act: "Solicitar por correo la creación de usuario en SIGEP", resp: "Enlace de la vicepresidencia u oficina", sys: "Correo electrónico", d: 0.25, q: 0.5, h: 0.5, tags: ["espera"], nota: "El trámite empieza con una gestión administrativa de cuentas, no con la necesidad." },
  { n: 2, fase: "F1", act: "Crear usuario en SIGEP e informar por correo", resp: "Colaborador del G.I.T. de Contratación", sys: "SIGEP · Correo", d: 0.5, q: 0.25, h: 0.5, tags: ["duplicidad"], nota: "El G.I.T. administra cuentas de terceros; la plataforma permite autogestión del candidato." },
  { n: 3, fase: "F1", act: "Solicitar la revisión y aprobación de la hoja de vida en SIGEP", resp: "Enlace de la vicepresidencia u oficina", sys: "Correo electrónico", d: 0.25, q: 0.25, h: 0.5, tags: ["duplicidad"], nota: "Segunda comunicación para un mismo documento." },
  { n: 4, fase: "F1", act: "Revisar la hoja de vida en SIGEP contra los soportes", resp: "Colaborador del G.I.T. de Contratación", sys: "SIGEP", d: 1, q: 0.5, h: 2, tags: ["duplicidad"], nota: "La revisión se repite luego dentro del estudio previo." },
  { n: 5, fase: "F1", act: "Solicitar a la persona candidata actualizar su hoja de vida", resp: "Enlace de la vicepresidencia u oficina", sys: "Correo electrónico", d: 1, q: 0.5, h: 0.5, tags: ["espera"], nota: "La corrección depende de un tercero y no tiene plazo propio." },
  { n: 6, fase: "F1", act: "Informar la solicitud de ajuste a la vicepresidencia u oficina", resp: "Profesional del G.I.T. de Contratación", sys: "Correo electrónico", d: 0.25, q: 0.25, h: 0.5, tags: ["duplicidad"], nota: "Cuarta comunicación del mismo ciclo de hoja de vida." },
  { n: 7, fase: "F1", act: "Solicitar al Coordinador la aprobación de la hoja de vida", resp: "Profesional de apoyo del G.I.T.", sys: "Correo electrónico", d: 0.25, q: 0.25, h: 0.5, tags: ["control"], nota: "Escalamiento interno para una verificación documental." },
  { n: 8, fase: "F1", act: "Aprobar la hoja de vida y remitir la aprobación por correo", resp: "Coordinador del G.I.T. de Contratación", sys: "Correo electrónico", d: 0.5, q: 0.25, h: 1, tags: ["control"], nota: "Tercer acto sobre el mismo documento: revisar, solicitar y aprobar." },
  { n: 9, fase: "F2", act: "Radicar la solicitud de contratación (GCOP-F-039) con estudio previo y anexos", resp: "Coordinador del G.I.T., gerente u oficina asesora", sys: "Sistema de Gestión Documental", d: 0.5, q: 0.5, h: 3, tags: [], nota: "El estudio previo se radica como paquete documental, no como dato estructurado." },
  { n: 10, fase: "F2", act: "Asignar la solicitud al profesional responsable", resp: "Coordinador del G.I.T. de Contratación", sys: "Sistema de Gestión Documental", d: 0.25, q: 0.5, h: 0.5, tags: ["espera"], nota: "Asignación manual; depende de disponibilidad del coordinador." },
  { n: 11, fase: "F2", act: "Revisar el estudio previo y los anexos (aspectos jurídicos)", resp: "Profesional asignado del G.I.T.", sys: "Sistema de Gestión Documental", d: 5, q: 0.5, h: 8, tags: ["cuello"], nota: "Plazo interno de hasta cinco días hábiles; en la práctica es el principal cuello de botella." },
  { n: 12, fase: "F2", act: "Solicitar por correo los ajustes o la información pendiente", resp: "Profesional asignado del G.I.T.", sys: "Correo electrónico", d: 0.5, q: 0.5, h: 1, tags: ["reproceso"], nota: "Observaciones fuera del expediente: no quedan trazadas en el sistema." },
  { n: 13, fase: "F2", act: "Radicar los ajustes mediante memorando (plazo de cinco días)", resp: "Coordinador del G.I.T., gerente u oficina asesora", sys: "SGD · Memorando GADF-F-030", d: 5, q: 0.5, h: 2, tags: ["reproceso", "cuello"], nota: "El memorando reemplaza un cargue al expediente y consume el plazo completo." },
  { n: 14, fase: "F2", act: "Comunicar la devolución de la solicitud con las razones", resp: "Profesional asignado del G.I.T.", sys: "Sistema de Gestión Documental", d: 0.5, q: 0.25, h: 1, tags: ["reproceso"], nota: "La devolución reinicia el trámite desde la radicación." },
  { n: 15, fase: "F3", act: "Diligenciar la herramienta de numeración de procesos y contratos", resp: "Profesional asignado del G.I.T.", sys: "Herramienta de numeración", d: 0.25, q: 0.25, h: 0.5, tags: [], nota: "Consecutivo digitado en una herramienta separada del SGD." },
  { n: 16, fase: "F3", act: "Crear el expediente contractual en el SGD e incorporar los datos", resp: "Colaborador del G.I.T. de Contratación", sys: "SGD · Herramienta de numeración", d: 0.5, q: 0.5, h: 1, tags: ["duplicidad"], nota: "Primer toque del expediente; se repetirá en las actividades 31 y 32." },
  { n: 17, fase: "F3", act: "Solicitar la convocatoria del Comité de Contratación", resp: "Vicepresidente del área", sys: "Correo electrónico", d: 0.5, q: 2, h: 1, tags: ["cuello"], nota: "Convocatoria manual sujeta al calendario del Comité." },
  { n: 18, fase: "F3", act: "Devolver la solicitud si el Comité no recomienda continuar", resp: "Profesional del G.I.T. de Contratación", sys: "Sistema de Gestión Documental", d: 0.25, q: 0.25, h: 0.5, tags: ["control"], nota: "Ruta de salida sin indicadores ni causa raíz." },
  { n: 19, fase: "F3", act: "Recomendar la continuidad del proceso (sesión del Comité)", resp: "Comité de Contratación", sys: "Sesión · Acta", d: 1, q: 3, h: 2, tags: ["cuello", "espera"], nota: "Espera de agenda de 3 a 5 días; instancia consultiva que se aplica a todos los casos." },
  { n: 20, fase: "F4", act: "Crear el proceso en SECOP II (contratación directa sin oferta) y publicar", resp: "Profesional asignado del G.I.T.", sys: "SECOP II", d: 1, q: 0.5, h: 4, tags: ["duplicidad"], nota: "Los mismos datos del expediente se vuelven a digitar en SECOP." },
  { n: 21, fase: "F4", act: "Revisar y aprobar el contrato en SECOP (revisión jurídica)", resp: "Coordinador del G.I.T. / ordenador del gasto / contratista", sys: "SECOP II", d: 1, q: 0.5, h: 2, tags: ["espera"], nota: "Aprobación en plataforma entendida como perfeccionamiento." },
  { n: 22, fase: "F4", act: "Cargar en SECOP las garantías expedidas por la aseguradora", resp: "Contratista", sys: "SECOP II", d: 2, q: 1, h: 0, tags: ["espera"], nota: "Depende de la aseguradora; no se gestiona en paralelo con la suscripción." },
  { n: 23, fase: "F4", act: "Revisar las garantías cargadas en SECOP", resp: "Profesional asignado del G.I.T.", sys: "SECOP II", d: 0.5, q: 0.5, h: 1, tags: ["duplicidad"], nota: "Segundo toque de la misma garantía." },
  { n: 24, fase: "F4", act: "Informar por correo los ajustes a las garantías", resp: "Profesional asignado del G.I.T.", sys: "Correo electrónico", d: 0.5, q: 1, h: 1, tags: ["reproceso"], nota: "Ciclo de subsanación que agrega hasta dos días." },
  { n: 25, fase: "F4", act: "Aprobar las garantías", resp: "Coordinador del G.I.T. de Contratación", sys: "SECOP II", d: 0.5, q: 1, h: 1, tags: ["control"], nota: "Tercer acto sobre la garantía, con firma separada del contrato." },
  { n: 26, fase: "F5", act: "Verificar requisitos y suscribir el acta de inicio", resp: "Supervisor del contrato y contratista", sys: "GCOP-F-040", d: 1, q: 2, h: 1.5, tags: ["espera", "cuello"], nota: "Póliza, ARL, registro presupuestal e inducción se verifican en serie." },
  { n: 27, fase: "F5", act: "Ingresar fechas de inicio y terminación en SECOP e iniciar ejecución", resp: "Supervisor del contrato", sys: "SECOP II", d: 0.25, q: 0.5, h: 0.5, tags: ["duplicidad"], nota: "Nueva digitación manual de datos ya conocidos." },
  { n: 28, fase: "F5", act: "Cargar el certificado de afiliación a la ARL en SECOP", resp: "Supervisor del contrato", sys: "SECOP II · ARL", d: 0.25, q: 0.5, h: 0.5, tags: ["duplicidad"], nota: "El certificado ya se verificó en el acta de inicio." },
  { n: 29, fase: "F5", act: "Cargar el acta de inicio suscrita en SECOP", resp: "Supervisor del contrato", sys: "SECOP II", d: 0.25, q: 0.5, h: 0.5, tags: ["duplicidad"], nota: "Tercer toque del mismo acto." },
  { n: 30, fase: "F5", act: "Registrar el contrato en SIGEP y cargar la constancia en el expediente", resp: "Colaborador del G.I.T. de Contratación", sys: "SIGEP · Expediente", d: 0.5, q: 0.5, h: 1, tags: ["duplicidad"], nota: "Cuarta plataforma con los mismos datos del contrato." },
  { n: 31, fase: "F5", act: "Remitir el expediente al archivo de gestión del G.I.T.", resp: "Profesional asignado del G.I.T.", sys: "SGD · Archivo", d: 0.5, q: 1, h: 1, tags: ["reproceso"], nota: "Remisión interna que duplica el expediente electrónico." },
  { n: 32, fase: "F5", act: "Incluir documentos de respaldo en el expediente electrónico y en la herramienta", resp: "Colaborador de archivo del G.I.T.", sys: "SGD · Herramienta informática", d: 1, q: 1, h: 2, tags: ["reproceso", "duplicidad"], nota: "Tercer toque del expediente; los faltantes se descubren al final del trámite." }
];

/* Decisiones del procedimiento vigente */
OPS.asisDecisiones = [
  { n: "D1", texto: "¿La persona cuenta con la hoja de vida actualizada en SIGEP?", fase: "F1", efecto: "Retorna a la actividad 5" },
  { n: "D2", texto: "¿La información es correcta y coincide con los soportes?", fase: "F1", efecto: "Retorna a la actividad 6" },
  { n: "D3", texto: "¿Se requieren ajustes o información complementaria?", fase: "F2", efecto: "Abre el ciclo 12–13–14" },
  { n: "D4", texto: "¿Se allegaron los documentos y se hicieron los ajustes en plazo?", fase: "F2", efecto: "Devuelve la solicitud" },
  { n: "D5", texto: "¿Es susceptible de presentar al Comité de Contratación?", fase: "F3", efecto: "Activa la convocatoria" },
  { n: "D6", texto: "¿El Comité recomienda continuar con el proceso?", fase: "F3", efecto: "Continúa o devuelve" }
];

/* Hallazgos principales */
OPS.problems = [
  {
    id: "H1",
    tipo: "duplicidad",
    titulo: "La hoja de vida se revisa dos veces y se aprueba en tres actos",
    acts: "Actividades 1–8",
    detalle:
      "Crear usuario, solicitar revisión, revisar, pedir actualización, informar, solicitar aprobación y aprobar: siete pasos y cinco comunicaciones para un documento que después se vuelve a examinar dentro del estudio previo.",
    impacto: "≈ 4,8 días entre trabajo y espera · 6,0 h-hombre por contrato",
    solucion: "Carga única por el candidato + validación dentro del concepto integral (A02–A03)."
  },
  {
    id: "H2",
    tipo: "reproceso",
    titulo: "Un expediente incompleto devuelve el trámite al punto de partida",
    acts: "Actividades 12–14",
    detalle:
      "Las observaciones se envían por correo, el área responde con memorando en un plazo de cinco días y, si no lo hace, la solicitud se devuelve. El reloj se reinicia y nadie mide la causa raíz.",
    impacto: "≈ 5,2 días de espera por cada ajuste · 3,0 h-hombre",
    solucion: "Validador de completitud y devolución única dentro del expediente, con reloj detenido (D01)."
  },
  {
    id: "H3",
    tipo: "cuello",
    titulo: "El Comité de Contratación opera como paso ordinario",
    acts: "Actividades 17–19",
    detalle:
      "La convocatoria es manual y la sesión depende de agenda. La normativa no exige que todo contrato de prestación de servicios pase por el Comité: es una decisión interna que puede parametrizarse por umbral y excepción.",
    impacto: "≈ 3,7 días de espera por contrato · 3,0 h-hombre",
    solucion: "Comité por excepción con umbral y causales objetivas; aprobación por matriz de delegación (D02–A04)."
  },
  {
    id: "H4",
    tipo: "reproceso",
    titulo: "El expediente se crea, se remite y se completa por separado",
    acts: "Actividades 16, 31 y 32",
    detalle:
      "Tres toques del mismo expediente, más una carpeta física residual. Los documentos faltantes se detectan al final, cuando el contrato ya está perfeccionado.",
    impacto: "≈ 2,3 días y 4,0 h-hombre · riesgo de expediente incompleto",
    solucion: "Expediente único digital que nace al radicar y se indexa automáticamente (A02, A05, A11)."
  },
  {
    id: "H5",
    tipo: "duplicidad",
    titulo: "Las garantías se tramitan en cinco toques",
    acts: "Actividades 22–25 y 32",
    detalle:
      "Cargar, revisar, informar ajustes, aprobar y volver a incorporar copia. En contratación directa las garantías no son obligatorias: su exigencia debe justificarse en los estudios previos (Decreto 1082 de 2015, art. 2.2.1.2.1.4.5).",
    impacto: "≈ 4,2 días entre trabajo y espera · 3,0 h-hombre",
    solucion: "Decisión de garantías en el estudio previo y, si se exigen, un solo acto de suscripción y aprobación (A07)."
  },
  {
    id: "H6",
    tipo: "espera",
    titulo: "Los requisitos de ejecución se verifican en serie",
    acts: "Actividades 26–29",
    detalle:
      "Póliza, ARL, registro presupuestal e inducción en seguridad y salud en el trabajo se revisan uno tras otro. El acta de inicio espera al último eslabón aunque los demás estén listos.",
    impacto: "≈ 5,5 días entre trabajo y espera · 3,5 h-hombre",
    solucion: "Tablero de requisitos en paralelo con semáforo; el acta se habilita cuando todo está en verde (A08–A09)."
  },
  {
    id: "H7",
    tipo: "duplicidad",
    titulo: "Los mismos datos se digitan en cuatro sistemas",
    acts: "Actividades 15, 16, 20, 27 y 30",
    detalle:
      "SECOP II, el Sistema de Gestión Documental, SIGEP y la herramienta de numeración se alimentan manualmente con el mismo objeto, valor, plazo y supervisor.",
    impacto: "≈ 1,7 días y 4,0 h-hombre · riesgo de inconsistencia",
    solucion: "Dato único y registro automático entre plataformas (A05 y A10)."
  },
  {
    id: "H8",
    tipo: "riesgo",
    titulo: "El procedimiento termina antes de que empiece la ejecución",
    acts: "Actividades 26–32",
    detalle:
      "El flujo cierra con el archivo del expediente. No hay alertas de vencimiento, renovación de garantías, informes del supervisor ni evaluación de desempeño.",
    impacto: "Riesgo de incumplimiento y de observaciones de control",
    solucion: "A12: programación de hitos y alertas de supervisión como parte del cierre del trámite."
  }
];
