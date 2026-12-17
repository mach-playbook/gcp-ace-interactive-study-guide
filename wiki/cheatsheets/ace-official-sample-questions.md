---
title: Preguntas modelo oficiales ACE (formulario de Google) con análisis
type: concept
tags: [ace, sample-questions, quiz, examen]
created: 2026-12-17
updated: 2026-12-17
status: draft
---

# Preguntas modelo oficiales ACE

Fuente: [Associate Cloud Engineer Sample Questions](https://docs.google.com/forms/d/e/1FAIpQLSfexWKtXT2OSFJ-obA4iT3GmzgiOCGvjrT9OfxilWC1yPtmfQ/viewform) (formulario de 22 páginas, abierto con sesión de Google el 2026-12-17; 20 preguntas). El formulario **no incluye clave de respuestas**: las respuestas de abajo son análisis propio basado en las prácticas recomendadas de Google, no una clave oficial. Las preguntas están en inglés en el original.

| # | Tema (resumen) | Respuesta | Razón |
| :-- | :--- | :--- | :--- |
| 1 | Auditores solo lectura en BigQuery | C | Grupo + `roles/bigquery.dataViewer` (mínimo privilegio, sin roles básicos) |
| 2 | Acceso a datos sensibles con poco mantenimiento | D | Grupos con roles predefinidos |
| 3 | Reaccionar en tiempo real a cambios en Cloud Storage y Firestore | B | Triggers hacia Cloud Run functions |
| 4 | Repartir transacciones entre VMs de un MIG | C | Pub/Sub |
| 5 | Conectar on-premises con VPC, rápido, seguro y barato | B | Cloud VPN |
| 6 | Archivar a 1 año y borrar a 5 | A | Object Lifecycle Management |
| 7 | 10 PB de series temporales con esquema cambiante | C | Bigtable |
| 8 | Comunicación estable frontend-backend en GKE | A | Service de Kubernetes |
| 9 | Cuatro microservicios Docker con carga variable | A | Cloud Run |
| 10 | No cambiar la IP en DNS si el servidor se reemplaza | C | IP externa estática reservada |
| 11 | Entornos dev, test y prod consistentes | D | Módulos blueprint de Terraform en una sola plantilla |
| 12 | Subred sin IPs disponibles | B | Expandir el rango CIDR de la subred |
| 13 | Nombres DNS para aplicaciones en VMs | D | Registros A en Cloud DNS |
| 14 | Analizar costos | B | Etiquetas + exportación de Cloud Billing a BigQuery + Looker Studio |
| 15 | SQL ad hoc sobre grandes datos, uso 1 h/día | B | BigQuery (serverless) |
| 16 | Migrar Kubernetes minimizando costos | A | GKE Autopilot |
| 17 | Dashboard y alertas con mínimo costo | B | Cloud Monitoring con dashboards y alertas |
| 18 | 2 PB con 100 Mbps | B | Transfer Appliance |
| 19 | Evitar picos de facturación por error o ataque | B | Cuotas (los presupuestos solo alertan) |
| 20 | `quotaExceeded` en BigQuery (elegir 2) | A y B | `INFORMATION_SCHEMA` y Cloud Audit Logs |

Relación con la guía: preguntas 1-2 y 19 → secciones 5 y 1; 3-4, 7-9, 15-16 → secciones 2 y 3; 5, 10, 12-13 → red; 6, 14, 18 → almacenamiento y costos; 17, 20 → monitoreo. Ver [cobertura de la guía](../domains/ace-exam-guide-course-coverage.md).
