# 🤖 Directrices Operativas para Agentes de IA (AGENTS.md)

Este documento define el protocolo de actuación obligatorio y estricto para cualquier agente de inteligencia artificial (incluyendo asistentes de codificación, agentes autónomos y subagentes) que interactúe con este repositorio.

---

## 1. 🧠 Descubrimiento de Código y Auto-Indexación en Codebase Memory (`codebase-memory`)

Este proyecto utiliza el servidor MCP **`codebase-memory`** para mantener un grafo de conocimiento semántico (LSP, AST, dependencias y rutas de llamada).

### Auto-Indexación Obligatoria:
1. Antes de iniciar cualquier tarea, verifica el estado de indexación con `index_status` o `list_projects`.
2. **Si el proyecto NO está indexado, es MANDATORIO ejecutar `index_repository` de inmediato.**
3. Tras añadir, renombrar o refactorizar archivos de código o servicios, es OBLIGATORIO refrescar el grafo ejecutando `index_repository`.

### Jerarquía Estricta de Herramientas de Grafo:
1. **`search_graph`**: Localizar funciones, clases, componentes, rutas, tipos y variables mediante regex.
2. **`trace_path`**: Análisis de impacto y trazado de llamadas entrantes (`inbound`) o salientes (`outbound`).
3. **`get_code_snippet`**: Lectura precisa de la definición y cuerpo de un símbolo sin sobrecargar el contexto.
4. **`detect_changes`**: Detección del impacto semántico de las modificaciones respecto a Git `HEAD`.
5. **`query_graph`** / **`get_architecture`**: Consultas Cypher complejas y visión estructural de alto nivel.

### Criterios de Excepción (Cuándo usar grep/read_file):
* Búsqueda de literales de texto exactos, mensajes de error o cadenas de interfaz de usuario.
* Inspección de archivos sin soporte de grafo LSP (`.json`, `.yaml`, `.env`, Dockerfiles, scripts bash/powershell).
* Cuando las herramientas de grafo devuelvan información insuficiente o el índice requiera actualización.

---

## 2. ⚡ Gobernanza de Inferencia Secundaria y Enrutamiento MCP

Para optimizar latencia, cuotas y privacidad, delega tareas mecánicas o especializadas a través del punto de entrada único **`ai-router` → `delegar_ia(prompt, task_type, sensitive)`** (o su servidor MCP directo según la tabla vigente):

| Tipo de Tarea | Proveedor Primario | Modelo Vigente | Fallback Único |
| :--- | :--- | :--- | :--- |
| **Sin secretos** (copy, docs, wiki, resúmenes, diffs, boilerplate) | **`groq-cloud`** | `openai/gpt-oss-120b` (`gpt-oss-20b` para formato simple) | `nvidia-nim` (`lightning`) |
| **Arquitectura / P0–P3 / contexto largo** | **`nvidia-nim`** | `nvidia/nemotron-3.5-lightning-30b` | `groq-cloud` (`openai/gpt-oss-120b`) |
| **Visión / capturas / mockups** | **`nvidia-nim`** | `nvidia/nemotron-3.5-super-vl-120b` | Ninguno |
| **Secretos** (`.env`, tokens, llaves SSH, PII) u **offline (≤ 1.5 KB)** | **`ollama-local`** | `qwen3:8b-agent` (`offline_only=True`, fail-closed) | Ninguno (fail-closed) |

### Prohibición de Delegación (Resolver directamente en el Agente Principal):
* Decisiones arquitectónicas, diseño de sistemas y contratos de API críticos.
* Modificaciones que involucren múltiples archivos o dependencias cruzadas.
* Comprensión profunda de lógica de negocio, reglas de examen o algoritmos críticos.
* Cualquier cambio donde un fallo pueda provocar regresiones o pérdida de datos.

---

## 3. 📚 Memoria Agéntica Viva: Patrón Karpathy LLM Wiki + Google OKF v0.2

Este repositorio implementa el estándar de conocimiento compilado combinando el **Patrón LLM Wiki de Andrej Karpathy** ([referencia oficial](https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f)) y la especificación **Google Open Knowledge Format (OKF v0.2)** ([okf.md](https://okf.md/)) dentro de [`wiki/`](file:////wsl$/Ubuntu-20.04/home/merolhack/fl/gcp-ace-interactive-study-guide/wiki).

### Arquitectura Modular:
* **Insumos Inmutables (`wiki/raw/`):** Notas crudas, transcripciones, volcados de laboratorios, cuestionarios y especificaciones oficiales (*append-only*).
* **Síntesis Modular (`wiki/`):** Artículos temáticos interconectados en `wiki/domains/`, `wiki/courses/`, `wiki/components/`, `wiki/cheatsheets/`, `wiki/architecture/` (y, para módulos técnicos adicionales, `wiki/systems/`, `wiki/concepts/`, `wiki/entities/`).
* **Frontmatter YAML Canónico (OKF v0.2):** Todo nuevo artículo sintetizado en `wiki/` debe iniciar con metadatos OKF:
  ```yaml
  ---
  title: Nombre del Componente, Curso o Protocolo
  type: system | concept | entity | course | domain
  tags: [tag1, tag2, tag3]
  created: YYYY-MM-DD
  updated: YYYY-MM-DD
  status: draft | stable | deprecated
  ---
  ```

### Flujo Operativo del Agente con la Wiki:
1. **Lectura Previa Obligatoria:** Antes de modificar código, diseñar componentes o redactar preguntas, consulta [`wiki/index.md`](file:////wsl$/Ubuntu-20.04/home/merolhack/fl/gcp-ace-interactive-study-guide/wiki/index.md) y los artículos relacionados en `wiki/` para evitar regresiones conceptuales.
2. **Ingesta y Síntesis:** Guarda la fuente cruda en `wiki/raw/`, sintetiza en el módulo correspondiente manteniendo enlaces markdown navegables y resuelve proactivamente cualquier contradicción.
3. **Índice y Bitácora Continua:** Registra cada nuevo archivo en [`wiki/index.md`](file:////wsl$/Ubuntu-20.04/home/merolhack/fl/gcp-ace-interactive-study-guide/wiki/index.md) y añade una entrada cronológica en [`wiki/log/changelog.md`](file:////wsl$/Ubuntu-20.04/home/merolhack/fl/gcp-ace-interactive-study-guide/wiki/log/changelog.md) detallando fecha, contexto, decisiones técnicas y archivos modificados.

---

## 4. 🛡️ Reglas Inmutables de Ejecución y DevSecOps

### 4.1 🚫 Cero Sintaxis LaTeX / MathJax
Antigravity IDE, NotebookLM y las consolas CLI no renderizan comandos TeX/LaTeX.
1. **PROHIBIDO:** Usar `$...$`, `$$...$$`, `\( ... \)`, `\[ ... \]` o comandos de barra invertida (`\rightarrow`, `\leftarrow`, `\le`, `\ge`, `\times`, `\neq`, `\pm`, `\frac`, etc.).
2. **OBLIGATORIO:** Usar caracteres Unicode (`→`, `←`, `↔`, `⇒`, `≤`, `≥`, `≠`, `≈`, `×`, `±`), ASCII estándar (`->`, `<=`, `>=`, `*`) o emojis (`✅`, `❌`, `⚠️`, `⏳`, `📌`, `💡`).

### 4.2 ⏱️ Prevención de Bloqueos por Timeout (Anti-Hang)
* Todo comando de red o prueba de conectividad (`curl`, `requests`, sockets) **DEBE** incluir un timeout explícito y corto (máximo 5 a 10 segundos).
* Prohibido lanzar procesos de red indefinidos en segundo plano sin guardia de tiempo.

### 4.3 🔐 Cero Secretos en el Repositorio (Zero Secrets in VCS)
* Nunca realices commit de claves reales (`gsk_...`, `nvapi-...`, tokens JWT, contraseñas o credenciales).
* Los secretos residen exclusivamente en `.env` (ignorado por `.gitignore`); en Git solo se versiona `.env.example` con valores de plantilla.

### 4.4 🧹 Eliminación Estricta de Archivos Windows `Zone.Identifier` Previo a Cualquier Commit
1. **PROHIBICIÓN:** Está terminantemente prohibido incluir o commitear archivos con sufijo `:Zone.Identifier` o `.Zone.Identifier`.
2. **ACCIÓN OBLIGATORIA PRE-COMMIT:** Antes de cualquier `git add` o `git commit`, ejecuta el script dedicado (sin usar `find` inline):
   ```bash
   python3 scripts/clean_ntfs_zones.py
   # o vía npm:
   npm run ops:clean-ntfs
   ```
3. Verifica con `git status` que no quede ningún archivo residual staged o untracked.

### 4.5 🧪 Ejecución Integral de Pruebas Unitarias y BDD Previo a Push a `main`
La rama `main` está enlazada directamente con el despliegue automático de GitHub Pages.
1. **OBLIGATORIEDAD:** Previo a ejecutar `git push origin main`, ejecuta sin excepción la suite completa de pruebas unitarias y escenarios BDD:
   ```bash
   npm test
   # o específicamente:
   npm run test:unit && npm run test:bdd
   ```
2. **CRITERIO DE BLOQUEO:** Si alguna prueba unitaria o escenario BDD falla, **QUEDA ESTRICTAMENTE PROHIBIDO** realizar el push a `main` hasta diagnosticar y resolver el fallo.

### 4.6 🧠 Control de Historial y Eficiencia de Contexto
* **1 sola fase por conversación:** No mezclar fases distintas (auditoría, implementación, CI/CD, contenido) en un mismo hilo extenso.
* **Handoff compacto:** Al cambiar de fase, genera un resumen handoff ≤ 2 KB y ejecuta `/compact` o abre una conversación nueva.

### 4.7 💻 PowerShell 5.1 → WSL (Regla Anti-Quoting)
* **PROHIBIDO:** Pasar comillas dobles anidadas o pipes `|` inline dentro de `wsl.exe -- bash -c`.
* **OBLIGATORIO:** Usar scripts dedicados `.py` o `.sh` invocados directamente con `timeout <N>s ... < /dev/null` (por ejemplo, `wsl.exe -d Ubuntu-20.04 --cd <ruta> -- python3 scripts/<script>.py`).

## 5. Respuesta única (sin duplicados)
1. Escribe la respuesta final completa una sola vez, dentro del resumen de `task_complete`, con enlaces Markdown a los archivos.
2. El texto previo a `task_complete` se colapsa en "Completed N steps" y el usuario no lo ve: no lo uses para la respuesta final.
3. Nunca escribas la misma respuesta como texto y luego la repitas en `task_complete`.
4. Si el sistema pide terminar y la respuesta ya se entregó, cierra con una línea sin repetir contenido.
5. Antes de cerrar, verifica que ninguna tabla, consulta o lista aparezca dos veces.

## 6. ⚙️ Gestión Automática de Perfiles MCP (`mcp_profile.ps1`) — Solo Windows + Antigravity IDE

> **Alcance:** Esta sección aplica **exclusivamente en Windows usando Antigravity IDE**. En otros sistemas operativos o IDEs el proceso de configuración MCP varía, por lo que debe omitirse este script.

Para evitar que servidores MCP innecesarios inflen el *system prompt* o dupliquen procesos en memoria, el perfil de servidores MCP se gestiona mediante el script global `C:\Users\lenin\.gemini\config\mcp_profile.ps1`.

| Perfil | Servidores MCP habilitados (`disabled: false`) | Uso recomendado |
| :--- | :--- | :--- |
| `core` / `python` | `codebase-memory`, `ai-router` | Trabajo diario en Python, CLI y código general |
| `wordpress` | `codebase-memory`, `ai-router`, `wordpress`, `chrome-devtools` | Proyectos WordPress, temas, plugins y auditoría web |
| `nextjs` | `codebase-memory`, `ai-router`, `chrome-devtools`, `cloudflare`, `cloudflare-docs` | Apps Next.js, Cloudflare Workers y verificación UI |
| `media` | `codebase-memory`, `ai-router`, `ffmpeg-avtool`, `gemini-genmedia` | Procesamiento de audio/video e imagen |
| `research` | `codebase-memory`, `ai-router`, `notebooklm-mcp` | Consultas e ingesta en NotebookLM |
| `auto` | Detecta automáticamente según archivos del workspace | Arranque de sesión o cambio de proyecto |

### Protocolo obligatorio:
1. **Al iniciar sesión o cambiar de proyecto/stack:** ejecuta en PowerShell:
   ```powershell
   powershell -ExecutionPolicy Bypass -File "C:\Users\lenin\.gemini\config\mcp_profile.ps1" -Profile auto -Workspace "<ruta_workspace>"
   ```
2. **Activación/desactivación puntual:** usa `-Add <nombre>` o `-Remove <nombre>`.
3. **Regla de recarga:** si reporta `OK`, continúa sin recargar; si reporta `CHANGED`, indica en una línea los servidores activados/desactivados para ejecutar `Ctrl + Shift + P` → `Developer: Reload Window` en Antigravity IDE.
4. **Retorno al perfil ligero:** al cerrar tareas de web, media o research, regresa al perfil `core` o `python`.
