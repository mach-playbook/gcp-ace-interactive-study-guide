---
title: Create Your First Gemini Application (Course ID: 1586)
type: course
tags: [gemini, gemini-enterprise, skill-badge, skills-google, agents, deep-research, notebooklm]
created: 2026-12-15
updated: 2026-12-15
status: stable
---

# 📘 Curso: Create Your First Gemini Application (Course ID: 1586)

Guía del Skill Badge **Create Your First Gemini Application** de Google Skills, dentro de la ruta *Introduction to Agents and Google's Agent Ecosystem* (Path `3546`). Fuente cruda: [skills-course-1586-create-your-first-gemini-application.md](../raw/skills-course-1586-create-your-first-gemini-application.md).

> La lección es una **demostración en video más una simulación de 56 pantallas**, no un laboratorio con proyecto real. No hay comandos `gcloud`. La evaluación (quiz `698179`) aún no está ingestada.

---

## 🧭 1. Resumen Curricular

* **Nivel / Duración / Puntos:** Introductorio, 1 hora, 10 ⭐.
* **Objetivo:** crear una app de Gemini Enterprise, conectar tres almacenes de datos y probar el asistente, Idea Generation, Deep Research y NotebookLM.
* **Relación con ACE:** pertenece al programa Gemini Agent Ready (GEAR); complementa, no sustituye, los dominios del examen ACE.

## 🛠️ 2. Estructura del Curso

| # | Actividad | Detalle |
| :--- | :--- | :--- |
| 1 | Lesson: *Create Your First Gemini Enterprise Application* | Documento `698178` (paquete HTML5 `T-GEAPLAB-B`): video oficial (`https://www.youtube.com/watch?v=_Ol1uUa6QQ8`, canal `Qwiklabs-Courses`) + simulación de 56 pantallas + transcripción |
| 2 | Check requerido: *Assessment* | Quiz `698179` |
| 3 | Skill badge | Se otorga al completar las actividades requeridas |
| 4 | Survey | Habilitada tras terminar el curso |

## 🧪 3. Flujo Oficial de la Simulación

1. **Crear la app:** consola → Gemini Enterprise → *Create your first app* → nombre → *Create*.
2. **Identidad (primero):** *Setup identity* → Google Identity → *Confirm Workforce Identity*.
3. **Conectar almacenes** (*Connected data stores* → *New data store*):

   | Almacén | Opciones clave |
   | :--- | :--- |
   | Google Drive | Sincronizar todas las unidades compartidas de la organización |
   | Google Calendar | Nombre del conector y *Create* |
   | Cloud Storage | Tipo **Documents** (PDF, HTML, TXT), sincronización **One time**, *Browse* al bucket |

4. **Abrir la app** desde la URL única en *Overview*; es la misma que se comparte con la fuerza laboral.
5. **Asistente:** prompt de ejemplo; en un chat nuevo, *Enhance your conversation* → *Search internal sources* con un prompt multimodal sobre un gráfico circular.
6. **Idea Generation:** equipo de agentes que planifican, generan y evalúan ideas; revisar el plan y pulsar *Start session*.
7. **Deep Research:** revisar el plan y pulsar *Start research*; resulta un informe y un resumen en audio.
8. **NotebookLM (Gemini Notebook):** crear cuaderno, añadir fuentes (Docs, URLs, YouTube, texto, archivos), guardar notas y usar *Studio* → *Video Overview*.

## ⚠️ 4. Trampas de Estudio

* Configurar la identidad **antes** de conectar los almacenes.
* Para importar PDF/HTML/TXT una sola vez desde Cloud Storage: **Documents + One time**.
* Idea Generation y Deep Research muestran un plan que debe revisarse antes de iniciar.
* "Gemini Notebook" en la simulación equivale a **NotebookLM** en la demostración.

## 🎯 5. Temas Evaluados en el Assessment (quiz 698179)

Nota: 8 preguntas, puntaje mínimo 80 % (se requieren al menos 7 aciertos). No se ingestan preguntas ni respuestas oficiales; solo los conceptos que cubre:

* Importación con metadatos estructurados (precio, stock) para filtrar resultados: tipo de datos "Documents with Metadata".
* Analizar archivos de imagen subidos directamente al asistente de IA.
* Frecuencia de sincronización de un bucket de Cloud Storage que cambia cada semana (única vs. periódica vs. streaming).
* Gemini Notebook: trabaja con un conjunto cerrado de fuentes (resúmenes, video overview).
* Gemini Notebook responde con grounding estricto: solo con el contenido de las fuentes cargadas.
* Deep Research: investigación sobre muchos sitios externos con informe extenso.
* Orden de configuración inicial: identidad primero, luego almacenes y sincronización.
* Permisos de Drive: el acceso respeta los permisos existentes en la fuente.

## 🔬 5.1 Investigación por Concepto

Fuentes: documentación oficial de Gemini Enterprise ([apps y data stores](https://docs.cloud.google.com/gemini/enterprise/docs/apps-data-stores), [conectores y sincronización](https://docs.cloud.google.com/gemini/enterprise/docs/connectors/introduction-to-connectors-and-data-stores), [proveedor de identidad](https://docs.cloud.google.com/gemini/enterprise/docs/configure-identity-provider)) y la guía del agente Deep Research.

### Tipos de datos y data stores
* App = lo que ven los usuarios (búsqueda, acciones, agentes); data store = datos ingeridos. Relación muchos a muchos; varios data stores en una app = *blended search*.
* Un data store contiene **un solo tipo** de dato: no estructurado (HTML, PDF con texto embebido, TXT; PPTX/DOCX en Preview), estructurado (filas o JSON; esquema autodetectado u opcional) o de terceros (Jira, Salesforce, Confluence, SharePoint, Slack; un data store por entidad).
* Los **metadatos estructurados** son lo que permite filtrar y facetar por campos (precio, stock). Sin ellos solo hay búsqueda semántica sobre el texto del documento.
* Las imágenes y gráficos subidos directamente al asistente se analizan en la conversación; no hace falta convertirlos en un data store.

### Sincronización
* **One time**: carga única, no se actualiza sola. **Periódica**: programada. **Streaming**: continua.
* En conectores: *full sync* reemplaza todo (incluye borrados e identidades); *incremental* solo altas y cambios, por defecto cada 3 horas, y debe ser más frecuente que el full (si coinciden, el incremental se pausa).
* Frecuencias de entidades: 3 h, 6 h, 12 h, 1, 3, 5 o 7 días; identidades desde 30 min.
* Regla práctica: datos que cambian de forma recurrente (por ejemplo reportes semanales) → sincronización recurrente; archivos estáticos → una vez.

### Identidad y permisos
* El proveedor de identidad se configura **antes** de usar la app: Google Identity o Workforce Identity Federation (Entra ID, Okta). El pool de la fuerza laboral vive en la ubicación `global`.
* Gemini Enterprise respeta las **ACL** de la fuente y nunca amplía permisos: cada usuario solo ve lo que ya podía ver. El control de acceso se elige al crear el data store y no se puede activar ni desactivar después.

### NotebookLM (Gemini Notebook)
* Grounding estricto con RAG: responde solo con las fuentes del cuaderno y cita cada afirmación; no navega la web ni consulta otras fuentes si algo no está.
* Ideal para un conjunto cerrado de archivos: resúmenes, mapas mentales y Video Overview desde la pestaña Studio.

### Deep Research e Idea Generation
* Deep Research redacta un plan revisable, consulta muchos sitios externos (y opcionalmente datos internos) y entrega un informe largo con citas y resumen en audio. Es la opción para investigación amplia sobre la web.
* Idea Generation usa un equipo de agentes que planifican, generan y evalúan ideas; también muestra un plan antes de iniciar.

### Elección rápida de herramienta
| Necesidad | Herramienta |
| :--- | :--- |
| Buscar en datos internos conectados | Búsqueda general sobre data stores |
| Trabajar solo con mis archivos | NotebookLM |
| Informe sobre fuentes externas | Deep Research |
| Generar ideas o campañas | Idea Generation |

## ⏳ 6. Pendiente para Completar el Curso

* Aprobar el **Assessment** (quiz `698179`) con 80 % o más: es el único requisito que falta para el Skill Badge.
* Completar la **Encuesta** de feedback (opcional, no requerida para la insignia).
* Confirmar si la "Update to the new version" cambia la estructura del curso (actualmente la plataforma muestra el banner informativo *"Google Cloud is unifying its AI experiences under Gemini"*).
* Cobertura interactiva en la guía: el curso `gcp-course-1586` incluye el video oficial `_Ol1uUa6QQ8` y 9 preguntas de práctica propia que cubren los conceptos del Assessment sin copiar literales oficiales.

## 🔗 7. Enlaces

* [Curso en Skills Google](https://www.skills.google/paths/3546/course_templates/1586)
* [Programa GEAR](https://developers.google.com/program/gear)
