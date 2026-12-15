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
| 1 | Lesson: *Create Your First Gemini Enterprise Application* | Documento `698178` (paquete HTML5 `T-GEAPLAB-B`): video + simulación |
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

## ⏳ 6. Pendiente para Completar el Curso

* Aprobar el **Assessment** (quiz `698179`) con 80 % o más: es el único requisito que falta para el Skill Badge.
* Completar la **Encuesta** de feedback (opcional, no requerida para la insignia).
* Confirmar si la "Update to the new version" cambia la estructura del curso.

## 🔗 7. Enlaces

* [Curso en Skills Google](https://www.skills.google/paths/3546/course_templates/1586)
* [Programa GEAR](https://developers.google.com/program/gear)
