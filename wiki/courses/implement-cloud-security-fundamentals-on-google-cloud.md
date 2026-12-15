---
title: Implement Cloud Security Fundamentals on Google Cloud (Course 645)
type: course
tags: [Google Cloud, IAM, Cloud Storage, custom-roles, ACE, course-645]
created: 2026-12-03
updated: 2026-12-15
status: draft
---

# Implement Cloud Security Fundamentals on Google Cloud

- **Course ID:** `645`
- **Nivel:** Intermedio / Skill Badge
- **Estado de esta guía:** completa para los 6 laboratorios guiados; el Challenge Lab solo incluye temas evaluados y mapa de repaso, sin soluciones.
- **Fuentes:** [Manage Access Control with IAM (GSP064 / 593316)](../raw/skills-course-645-lab1-manage-access-control-iam.md) y [IAM Custom Roles (GSP190 / 593317)](../raw/skills-course-645-lab2-iam-custom-roles.md)
- **URL oficial:** https://www.skills.google/course_templates/645
- **URL del Lab 1:** https://www.skills.google/course_templates/645/labs/593316
- **URL del Lab 2:** https://www.skills.google/course_templates/645/labs/593317

El curso prepara para implementar controles de seguridad en Google Cloud con IAM, cuentas de servicio, conectividad privada, IAP, Cloud KMS y Kubernetes privado. El Lab 1 enseña a distinguir permisos de proyecto de permisos específicos de servicio usando dos identidades y Cloud Storage.

## Lab 1: Manage Access Control with IAM

- **Identificador:** `GSP064`, Skills ID `593316`
- **Duración:** 15 minutos | **Créditos:** 1
- **Objetivo:** comprobar el alcance de roles básicos, retirar un rol de proyecto y sustituirlo por acceso de menor privilegio para objetos de Cloud Storage.

> El proyecto también contiene GSP064 en el Course 637 con Skills ID `592543`. Es la misma denominación y código de laboratorio, pero corresponde a otra entrada del catálogo; conserva ambos IDs y usa `593316` para este curso 645.

### Secuencia de práctica

1. Abre sesiones separadas como Username 1 (Owner) y Username 2 (Viewer). Compara Browser, Viewer, Editor y Owner en IAM. Username 2 no puede conceder roles porque no tiene `resourcemanager.projects.setIamPolicy`.
2. Con Username 1, crea un bucket multi-región y carga `sample.txt`. Como alternativa a la consola, Cloud Shell puede generar un nombre globalmente único y subir el archivo:
   ```bash
   BUCKET_NAME="${GOOGLE_CLOUD_PROJECT}-iam-lab-$(date +%s)"
   printf "IAM lab sample\n" > sample.txt
   gcloud storage buckets create "gs://${BUCKET_NAME}" --location=US
   gcloud storage cp sample.txt "gs://${BUCKET_NAME}/sample.txt"
   printf "Bucket: %s\n" "$BUCKET_NAME"
   ```
3. Con Username 2, confirma que `roles/viewer` permite consultar el bucket y sus objetos:
   ```bash
   gcloud storage ls "gs://<BUCKET_NAME>/"
   ```
4. Con Username 1, elimina la vinculación `roles/viewer` de Username 2. Espera la propagación IAM, que puede tardar hasta 80 segundos; el laboratorio aconseja esperar hasta dos minutos antes de volver a comprobar.
5. Con Username 2, repite el listado y confirma el error de permisos esperado.
6. Con Username 1, concede a Username 2 el rol predefinido `roles/storage.objectViewer`.
7. Con Username 2, vuelve a ejecutar `gcloud storage ls "gs://<BUCKET_NAME>/"`. Debe poder leer los objetos sin recuperar el rol Viewer de proyecto.

Para conceder y revocar esos roles desde Cloud Shell, ejecuta como Username 1 y reemplaza el correo por el que muestra el panel del laboratorio:

```bash
gcloud projects remove-iam-policy-binding "$GOOGLE_CLOUD_PROJECT" \
  --member="user:<USERNAME_2_EMAIL>" \
  --role="roles/viewer"

gcloud projects add-iam-policy-binding "$GOOGLE_CLOUD_PROJECT" \
  --member="user:<USERNAME_2_EMAIL>" \
  --role="roles/storage.objectViewer"
```

### Claves para el examen ACE

- Los roles básicos se aplican ampliamente: Browser permite explorar la jerarquía, Viewer leer recursos, Editor modificar recursos y Owner también administrar IAM y facturación.
- Las concesiones IAM se acumulan. Retirar Viewer y conceder un rol predefinido distinto demuestra cómo reducir privilegios sin dejar de permitir una tarea concreta.
- `roles/storage.objectViewer` permite listar y leer objetos en el alcance de la vinculación; no equivale a volver a dar lectura general del proyecto.
- Si un cambio de política parece no surtir efecto, espera la propagación antes de diagnosticarlo como una configuración incorrecta.

## Lab 2: IAM Custom Roles

- **Identificador:** `GSP190`, Skills ID `593317`
- **Duración:** 15 minutos | **Créditos:** 1
- **Objetivo:** consultar permisos y roles otorgables y gestionar el ciclo de vida de roles personalizados desde Cloud Shell.

### Secuencia de práctica

1. Permisos disponibles: `gcloud iam list-testable-permissions //cloudresourcemanager.googleapis.com/projects/$DEVSHELL_PROJECT_ID`.
2. Metadatos de un rol: `gcloud iam roles describe roles/viewer`.
3. Roles otorgables: `gcloud iam list-grantable-roles //cloudresourcemanager.googleapis.com/projects/$DEVSHELL_PROJECT_ID`.
4. Crear `editor` desde YAML (`--file role-definition.yaml`) y `viewer` con flags (`--title`, `--description`, `--permissions`, `--stage ALPHA`).
5. Listar: `gcloud iam roles list --project $DEVSHELL_PROJECT_ID` (personalizados) y `gcloud iam roles list` (predefinidos).
6. Actualizar `editor` con `describe` + `--file` (el etag debe coincidir) y `viewer` con `--add-permissions storage.buckets.get,storage.buckets.list`.
7. Deshabilitar con `--stage DISABLED`, eliminar con `gcloud iam roles delete` y restaurar con `gcloud iam roles undelete` dentro de 7 días.

### Claves para el examen ACE

- Los roles personalizados se crean a nivel de proyecto (`--project`) o de organización (`--organization`) y requieren `iam.roles.create`.
- Google no actualiza los roles personalizados cuando aparecen permisos nuevos; los predefinidos sí se actualizan.
- El `etag` evita sobrescribir cambios concurrentes: la actualización solo se escribe si coincide con el valor vigente.
- Deshabilitar o eliminar un rol deja las vinculaciones inactivas, no las borra. Eliminado: 7 días para restaurar, luego 30 días de eliminación permanente (ID reutilizable a los 37 días).
- Para retirar un rol gradualmente, usa la etapa `DEPRECATED` con `deprecation_message`.

### Referencias relacionadas

- [Lab GSP064 en Course 637 (Skills ID 592543)](./set-up-an-app-dev-environment-on-google-cloud.md#lab-3-manage-access-control-with-iam-lab-id-gsp064--592543)
- [Reglas de jerarquía e IAM](../cheatsheets/iam-hierarchy-rules.md)
- [Fuente observada del Lab 2](../raw/skills-course-645-lab2-iam-custom-roles.md)

## Lab 3: Service Accounts and Roles: Fundamentals

- **Identificador:** `GSP199`, Skills ID `593318`
- **Duración:** 15 minutos | **Créditos:** 1 | **Nivel:** Introductory
- **Objetivo:** crear y gestionar cuentas de servicio, asociarlas a una VM y consultar BigQuery desde esa VM.
- **Fuente:** [Fuente observada del Lab 3](../raw/skills-course-645-lab3-service-accounts-and-roles.md)

### Secuencia de práctica

1. Cloud Shell: `gcloud iam service-accounts create my-sa-123 --display-name "my service account"`.
2. Conceder `roles/storage.admin` con `gcloud projects add-iam-policy-binding $DEVSHELL_PROJECT_ID --member serviceAccount:my-sa-123@$DEVSHELL_PROJECT_ID.iam.gserviceaccount.com --role roles/storage.admin --condition=None`.
3. Consola: crear `bigquery-qwiklab` con los roles BigQuery Data Viewer y BigQuery User.
4. Crear la VM `bigquery-instance` (E2, e2-medium, Debian) y elegir `bigquery-qwiklab` en Seguridad.
5. SSH a la VM, instalar Python, un entorno virtual y `google-cloud-bigquery`, `pyarrow`, `pandas`, `db-dtypes`.
6. Crear `query.py` con `compute_engine.Credentials` y una consulta sobre `publicdata.samples.natality` agrupada por año.
7. Ejecutar `python3 query.py`: devuelve ocho filas con `year` y `num_babies`.

### Claves para el examen ACE

- Una cuenta de servicio es una identidad para aplicaciones y VM. Cada proyecto tiene una de Compute Engine y una de App Engine, y admite hasta 98 adicionales.
- Puede ser **identidad** (recibe roles sobre un recurso) o **recurso** (un usuario recibe un rol sobre ella, por ejemplo para controlar quién arranca la VM).
- Tipos de roles: básicos, predefinidos y personalizados.
- Mínimo privilegio: BigQuery Data Viewer + BigQuery User bastan para consultar; evita Editor u Owner.
- No cambies ni quites el rol de las cuentas de servicio administradas por Google: sus servicios dependen de ellas.
- La cuenta de servicio del manual no se tomó de credenciales reales; no se almacenan datos temporales del laboratorio.

## Lab 4: VPC Network Peering

- **Skills ID:** `593319` | **Fuente:** [Labs 4 a 7 y Challenge](../raw/skills-course-645-labs4-7-and-challenge.md)
- **Secuencia:** `network-a` y `network-b` (rangos 10.0.0.0/16 y 10.8.0.0/16) con VM y firewall tcp:22/icmp; peering `peer-ab` y `peer-ba`; ping a la IP interna.
- **Claves:** hay que configurar ambos lados (INACTIVE hasta entonces); rangos sin solapamiento; rutas de peering implícitas; menor latencia y ahorro de salida frente a IP externas o VPN.

## Lab 5: Authenticate Users with Identity-Aware Proxy

- **Skills ID:** `593320`
- **Secuencia:** Cloud Run `user-auth-lab` en tres versiones: HelloWorld, HelloUser (cabeceras `X-Goog-Authenticated-User-*`) y HelloVerifiedUser (`X-Goog-IAP-JWT-Assertion`, `IAP_AUDIENCE`); IAP con el rol de usuario de app web; `roles/run.invoker` para el agente de servicio de IAP.
- **Claves:** las cabeceras sin verificar se falsifican con curl si IAP se apaga; la aserción JWT firmada (ES256) lo evita.

## Lab 6: Getting Started with Cloud KMS

- **Skills ID:** `593321`
- **Secuencia:** bucket, KeyRing `labkey`, clave `qwiklab`, encrypt/decrypt por REST con base64, roles IAM, cifrado por lotes y Cloud Audit Logs.
- **Claves:** `cloudkms.admin` administra y `cloudkms.cryptoKeyEncrypterDecrypter` usa la clave; permisos heredados hacia abajo en la jerarquía; para producción se recomienda CMEK en Cloud Storage.

## Lab 7: Setting up a Private Kubernetes Cluster

- **Skills ID:** `593322`
- **Secuencia:** `private-cluster` (`--enable-private-nodes`, maestro 172.16.0.16/28, alias de IP, subred automática); redes autorizadas con `source-instance`; verificación sin IP externas; limpieza; `my-subnet` con rangos secundarios y `private-cluster2`.
- **Claves:** Private Google Access, CIDR /28 del maestro, `--master-authorized-networks` (un /32 autoriza una IP).

## Challenge Lab (593323 / GSP342)

- Evaluación requerida para la insignia. Solo se documentan los temas: revisar un rol personalizado, verificar una cuenta de servicio dedicada, vincular roles IAM, crear un clúster privado en subred personalizada y desplegar una app en él.
- Mapa de repaso: Lab 2 (roles personalizados), Lab 3 (cuentas de servicio) y Lab 7 (clúster privado). La guía no incluye soluciones; debes resolverlo tú.
