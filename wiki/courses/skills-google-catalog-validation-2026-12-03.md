---
title: "Validación del catálogo de cursos Google Skills del proyecto"
type: course
tags: [google-skills, course-catalog, validation, provenance]
created: 2026-12-03
updated: 2026-12-03
status: stable
---

# Validación del catálogo de Google Skills del proyecto

**Fecha de comprobación:** 2026-12-03
**Fuente:** páginas actuales de cursos y actividades de [Google Skills](https://www.skills.google/).

## Alcance

Se contrastaron las cinco plantillas de curso presentes en `src/data/coursesData.ts` y `wiki/courses/` con sus páginas actuales: títulos, duración, nivel, estructura visible de actividades y sus IDs. También se revisaron las preguntas formativas de los laboratorios GSP215 y GSP216 en sus páginas individuales.

| Plantilla | Duración y nivel actuales | Actividades de laboratorio listadas por Skills.google | Resultado |
| --- | --- | --- | --- |
| [648 — Implementing Cloud Load Balancing for Compute Engine](https://www.skills.google/course_templates/648) | 30 minutos, Introductory | 613022, 613023, 613024, 613025 (Challenge Lab) | Títulos y estructura coinciden. Se corrigieron los metadatos locales que indicaban 2 h 30 min e Intermedio. |
| [60 — Google Cloud Fundamentals: Core Infrastructure](https://www.skills.google/course_templates/60) | 5 horas, Introductory | 689558, 689567, 689577, 689585 | Temario y actividades corresponden; se corrigieron los metadatos locales que indicaban 3 horas y Fundamental. |
| [637 — Set Up an App Dev Environment on Google Cloud](https://www.skills.google/course_templates/637) | 1 hora 15 minutos, Introductory | 592541–592550 (9 guiados y 1 Challenge Lab) | Títulos, orden e IDs coinciden con el curso y los insumos del proyecto. |
| [50 — Essential Google Cloud Infrastructure: Foundation](https://www.skills.google/course_templates/50) | 6 horas 45 minutos, Intermediate | 690261, 690264, 690279, 690283, 690292, 690301 | Títulos, orden e IDs coinciden con el catálogo actual. |
| [654 — Build a Secure Google Cloud Network](https://www.skills.google/course_templates/654) | 1 hora 15 minutos, Intermediate | 592551–592556 (5 guiados y 1 Challenge Lab) | Títulos y temario coinciden; los IDs de los Labs 2–4 habían cambiado desde las capturas anteriores. |

## Mapeo actual e histórico del curso 654

| Lab | Título actual | ID actual | Referencia anterior conservada |
| --- | --- | --- | --- |
| 1 | Securing Virtual Machines using Chrome Enterprise Premium | 592551 | — |
| 2 | Create and Configure Multiple VPC Networks | 592552 | 464657 |
| 3 | Control Access to VPC Networks Using Firewall Rules and IAM | 592553 | 464658 |
| 4 | Configure an Application Load Balancer with Google Cloud Armor | 592554 | 464659 |
| 5 | Enhance Application Reliability and Scalability with Internal Load Balancing | 592555 | 464660 |
| 6 | Build a Secure Google Cloud Network: Challenge Lab | 592556 | 464661 |

Las guías raw anteriores se mantienen sin reescritura para respetar el protocolo append-only; sus IDs y URLs describen la versión capturada en su fecha de ingesta, no los enlaces actuales.

## Preguntas formativas verificadas

- **GSP215 / Lab 592554 — “Which of these fields identify the region of the backend?”**: selecciona `Hostname` y `Server Location`; `Client IP` corresponde al cliente, no al backend.
- **GSP216 / Lab 592555 — “Which of these fields identify the location of the backend?”**: `Server Hostname` y `Server Location`; `Client IP` identifica al cliente. La página muestra esas etiquetas en las respuestas de ambos backends.

## Límites de esta validación

Esta pasada valida la correspondencia del catálogo, metadatos, títulos, estructura e IDs, además de las dos preguntas indicadas. No es una certificación frase por frase de todas las afirmaciones, comandos o ampliaciones didácticas de los 99 documentos Markdown del proyecto. Algunas guías son síntesis para ACE y contienen contexto de documentación oficial de Google Cloud que excede el texto visible en el catálogo de Skills; por ello deben entenderse como material relacionado, no como transcripciones oficiales completas. Las referencias raw históricas quedan marcadas como tales y los datos dinámicos deben volver a comprobarse contra sus páginas fuente antes de futuras ingestas.
