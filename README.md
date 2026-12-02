# flujo-OPS · Rediseño del procedimiento de contratación de prestación de servicios (ANI)

Aplicación HTML interactiva de análisis de procesos sobre el procedimiento **GCOP-P-010 v007** de la
Agencia Nacional de Infraestructura: contratación directa de prestación de servicios profesionales y de
apoyo a la gestión.

El análisis descompone el procedimiento vigente, identifica reprocesos, cuellos de botella y duplicidades,
y propone una secuencia optimizada que conserva todos los controles legales.

## Cómo abrirla

No requiere instalación ni servidor: abra `index.html` en cualquier navegador moderno.

```bash
# alternativa con servidor local
python3 -m http.server 8000
# luego abra http://localhost:8000
```

## Contenido

| Sección | Qué contiene |
| --- | --- |
| **Resumen** | Objetivo, alcance vigente y propuesto, indicadores del rediseño y cinco reglas de diseño |
| **Diagnóstico** | Metodología, las 32 actividades clasificadas por desperdicio, tiempos por fase, cinco cuellos de botella y ocho hallazgos con impacto y solución |
| **Flujograma** | Diagrama de flujo por ejecutor (símbolos, compuertas y desvíos) más la vista de carriles con retícula de días hábiles, ruta crítica y tabla de secuencia. El diagrama se descarga en SVG y PNG |
| **Detalle** | Diagrama interactivo comparado: 32 actividades vigentes frente a 13 propuestas, con ficha de responsable, sistema, tiempo, control y norma |
| **Propuesta** | Reglas duras, decisiones por excepción, trazabilidad AS-IS → TO-BE, matriz de cobertura normativa, palancas de ahorro y rutas especiales (modificación, suspensión, terminación, liquidación) |
| **Simulador** | Variables de volumen, completitud, umbral del Comité, integración y supervisión, con cálculo del ciclo y del ahorro anual |
| **Implementación** | Plan de adopción en 24 semanas, indicadores, riesgos y normativa aplicada |
| **Documento** | Versión imprimible en PDF con resumen ejecutivo, diagnóstico, propuesta, flujograma, tabla de secuencia, cobertura normativa, riesgos y recomendaciones |

## Estructura

```
index.html          Estructura y contenido editorial de las siete secciones
assets/styles.css   Sistema visual (tipografía editorial, diseño responsive e impresión)
assets/data-core.js Marco del análisis, metodología y las 32 actividades del procedimiento vigente
assets/flowchart.js Render SVG del diagrama de flujo (lo usan la app y el generador)
assets/flowchart-data.js Geometría, textos y saltos de línea del diagrama (medidos en Inter)
assets/diagrama-flujo.png / .jpg / .svg Diagrama de flujo listo para descargar o imprimir (5 080 × 2 468 px)
assets/GCOP-P-010-propuesta.bpmn Modelo BPMN 2.0 con carriles, compuertas y compuerta inclusiva; se importa en Bizagi Modeler
assets/data-tobe.js Propuesta de 13 actividades, carriles y ventanas de tiempo del flujograma,
                    trazabilidad, cobertura normativa, riesgos y plan
assets/app.js       Motor de la aplicación: navegación, filtros, diagramas, simulador y documento
```

Los datos están separados de la interfaz: para ajustar tiempos, responsables o normas basta con editar
`assets/data-core.js` y `assets/data-tobe.js`. Las métricas de cabecera se recalculan a partir de esos datos.

## Base normativa

Ley 80 de 1993 · Ley 1150 de 2007 · Ley 1474 de 2011 · Ley 1712 de 2014 · Ley 2195 de 2022 ·
Decreto 19 de 2012 · Decreto 1068 de 2015 · Decreto 1072 de 2015 · Decreto 1082 de 2015 ·
Ley 594 de 2000 y Acuerdo AGN 02 de 2024 · Manual de Contratación ANI.

## Nota

Documento de trabajo para discusión interna. No sustituye el acto administrativo de adopción ni el concepto
jurídico correspondiente. Los tiempos del escenario actual son estimaciones de ingeniería de procesos
derivadas de la descripción de cada actividad del procedimiento y deben validarse con los registros de la
entidad.
