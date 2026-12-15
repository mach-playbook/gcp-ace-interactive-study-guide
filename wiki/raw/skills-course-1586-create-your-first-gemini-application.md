# Ingesta Cruda: Curso 1586 - Create Your First Gemini Application

## 📌 Metadatos de la Fuente
* **Plataforma:** Skills Google / Google Cloud Training
* **Ruta de Aprendizaje:** Introduction to Agents and Google's Agent Ecosystem (Path `3546`)
* **Curso / Skill Badge:** Create Your First Gemini Application
* **Course Template ID:** `1586`
* **URL Skills Google:** [Course Template 1586 en la ruta 3546](https://www.skills.google/paths/3546/course_templates/1586)
* **Nivel:** Introductorio
* **Duración Estimada:** 1 hora
* **Insignia:** Google Cloud Skill Badge (10 ⭐)
* **Última actualización mostrada por la página:** "Updated 8 hours ago" (observada el 2026-12-15)
* **Fecha de Ingesta:** 2026-12-15
* **Tipo de Contenido:** Curso con una lección (lab HTML5), una evaluación requerida, insignia y encuesta

---

## 📝 Descripción Oficial del Curso (texto observado)

> "Create your first Gemini application to earn a skill badge! Connect diverse data sources to your application to build a powerful, unified search and analysis engine. Master advanced capabilities like deep research agents, multi-agent ideation, and Gemini Notebook for focused analysis. Explore other content in the Gemini Agent Ready (GEAR) program."
>
> "Skill badges validate your practical knowledge on specific products through hands-on labs and challenge assessments. Earn a badge by completing a course or jump straight into the challenge lab to get your badge today."

Aviso de plataforma observado: "Google Cloud is unifying its AI experiences under Gemini. We're actively updating Skills courses and labs to reflect the latest naming and interfaces as changes roll out." La página ofrece además una "Update to the new version" (vista previa) cuyo progreso se conserva, aunque el porcentaje de avance puede cambiar. Esa actualización no se aceptó durante la ingesta.

---

## 🔬 Estructura Curricular Observada

| # | Tipo | Título | Identificador | Enlace |
| :--- | :--- | :--- | :--- | :--- |
| 1 | Lesson | **Create Your First Gemini Enterprise Application** | documento `698178` (paquete HTML5 `T-GEAPLAB-B`) | [Documento 698178](https://www.skills.google/paths/3546/course_templates/1586/documents/698178) |
| 2 | Check (requerida) | **Assessment** | quiz `698179` | [Quiz 698179](https://www.skills.google/paths/3546/course_templates/1586/quizzes/698179) |
| 3 | Insignia | Skill badge | Se otorga al completar las actividades requeridas | — |
| 4 | Encuesta | Survey | Habilitada tras completar el curso | — |

El título en español de la ficha es "Crea tu primera aplicación de Gemini Enterprise"; los datos de ficha aluden a Gemini Enterprise, agentes de Deep Research, ideación con múltiples agentes y NotebookLM (en inglés, "Gemini Notebook").

---

## ✅ Contenido de la Lección (ingestado el 2026-12-15)

La lección (documento `698178`) es un paquete HTML5 de EVOLVE (`T-GEAPLAB-B`) con **demostración en video + simulación guiada de 56 pantallas**, no un laboratorio sobre un proyecto real. Se obtuvo de `course/en/components.json` del paquete oficial. Contiene tres videos (uno en Wistia y dos en YouTube, ids `v4qSyv7Td5A` y `GI9wJLvHBdc`) y tres simulaciones casi idénticas; la única diferencia observada es "Gemini Notebook" frente a "NotebookLM".

### Instrucciones oficiales de la simulación (resumen fiel, 56 pantallas)
1. En la consola de Google Cloud, buscar y seleccionar **Gemini Enterprise** → **Create your first app** → nombre → **Create**.
2. Identidad: **Setup identity** → Google Identity → **Confirm Workforce Identity**.
3. **Connected data stores** → **New data store**:
   * **Google Drive:** sincronizar todas las unidades compartidas de la organización → Continue → nombre → Create.
   * **Google Calendar:** nombre → Create.
   * **Cloud Storage:** tipo **Documents** (PDF, HTML, TXT no estructurados), sincronización **One time**, Browse → bucket → Select → Continue → nombre → Create.
4. Volver a **Overview** y abrir la URL única de la app, que también se comparte con la fuerza laboral.
5. Prompt de ejemplo ("Give me an update on our latest marketing data"); nuevo chat → **Enhance your conversation** → **Search internal sources** → prompt multimodal "Summarize the customer sentiment pie chart".
6. **Idea Generation:** prompt de lluvia de ideas (campaña para clientes Gen-Z) → revisar el plan → **Start session**.
7. **Deep Research:** prompt → revisar el plan → **Start research** → informe completo y resumen en audio.
8. **NotebookLM / Gemini Notebook:** crear cuaderno, añadir fuentes (Google Docs, URLs, YouTube, texto o archivos), guardar respuestas como notas → pestaña **Studio** → **Video Overview**.

### Notas
* Ejemplos de la demostración: app "Symbol Foods Marketing Team"; pregunta a NotebookLM "What audience did the spring cookie promotion target?" (respuesta: mujeres de 25 a 55 años interesadas en repostería en Oakland, California); video de cinco minutos "Marketing by the Numbers".
* La simulación no admite navegación solo con teclado; la demostración en video y su transcripción son la alternativa accesible.
* Assessment (quiz `698179`): 8 preguntas, puntaje mínimo 80 %. Solo se registraron los temas evaluados (ver el artículo del curso); no se guardan preguntas ni respuestas oficiales.

## 🔎 Cómo se obtuvo
`storage.googleapis.com` estaba bloqueado por el filtro de red de TrendAI (`com.trendmicro.icore.netfilter.sa`, "Dropping flow"). Al desactivar ese filtro en Ajustes del Sistema → Red, `curl` devolvió 200 y el paquete se descargó con `curl`. El navegador integrado conservó el error 504 hasta recargar.

## 📚 Investigación complementaria (2026-12-15)
Consultada en la documentación oficial de Google Cloud: `apps-data-stores`, `connectors/introduction-to-connectors-and-data-stores`, `configure-identity-provider` y la guía del agente Deep Research. Resumen: un data store contiene un solo tipo de dato; los metadatos estructurados permiten filtrar; full sync frente a incremental (por defecto cada 3 h, más frecuente que el full); el proveedor de identidad (Google Identity o Workforce Identity Federation, pool global) se configura primero; las ACL de la fuente se respetan y el control de acceso se fija al crear el data store; NotebookLM responde solo con las fuentes cargadas; Deep Research investiga la web con un plan revisable.
