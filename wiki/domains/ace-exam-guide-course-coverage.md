---
title: Cobertura de la guía de examen ACE por curso del plan ACE10
type: domain
tags: [ace, exam-guide, cobertura, ace10]
created: 2026-12-17
updated: 2026-12-17
status: stable
---

# Guía de examen ACE vigente → cursos del plan

Fuente cruda: [ace-exam-guide-current-2026-12-17.md](../raw/ace-exam-guide-current-2026-12-17.md). La guía vigente tiene **5 secciones** (20 / 17.5 / 25 / 20 / 17.5 %); los artículos antiguos `domain-1..4` usan 4 dominios y se conservan como referencia.

| Sección | Cursos del plan que la cubren | Notas / huecos |
| :--- | :--- | :--- |
| 1. Entorno (proyectos, facturación) | 60 Core Infrastructure, 50 Foundation, 637 App Dev (IAM, Storage) | Facturación (presupuestos, exportaciones) casi solo en teoría; practicar en consola. |
| 2. Planificación (cómputo, datos, red) | 60, 49 Core Services (Cloud Storage, Cloud SQL), 41 Reliable (diseño) | Elegir producto: ver [compute-decision-tree](../cheatsheets/compute-decision-tree.md) y [storage-decision-tree](../cheatsheets/storage-decision-tree.md). |
| 3. Despliegue | 648 Load Balancing, 178 Elastic (MIG, autoscaling), 2 GKE, 637 (Cloud Run Functions, Pub/Sub), 625 (VPC), 654 (red segura), 636 (Terraform) | 3.6 IaC cubierto por 636; Helm y Config Connector no tienen lab en el plan. |
| 4. Operación | 625 (Cloud Monitoring, deployments GKE), 2 GKE, 49 Core Services | Ops Agent, log routers y Managed Service for Prometheus: repasar en documentación. |
| 5. Acceso y seguridad | 645 Cloud Security Fundamentals, 637 (IAM), 625 (IAM), 654 | Impersonation y credenciales de corta duración: repasar en documentación. |

Huecos frente a la guía (sin lab en el plan ACE10): AlloyDB, Eventarc, Shared VPC, Helm, Config Connector, Managed Service for Prometheus. Conviene estudiarlos aparte.
