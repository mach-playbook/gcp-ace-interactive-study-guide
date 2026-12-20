---
title: Fuente observada - Course 645 Labs 4 a 7 y Challenge Lab
type: concept
tags: [raw, course-645, vpc-peering, iap, kms, gke-private]
created: 2026-12-15
updated: 2026-12-15
status: stable
---

# Fuente observada: Course 645, Labs 4 a 7 y Challenge Lab

Se leyeron los manuales en las páginas oficiales sin iniciar los laboratorios (sin consumir tiempo ni créditos). No se registran credenciales, correos ni IDs de proyecto temporales.

| Lab | Skills ID | URL |
| :--- | :--- | :--- |
| VPC Network Peering | 593319 | https://www.skills.google/course_templates/645/labs/593319 |
| Authenticate Users with Identity-Aware Proxy | 593320 | https://www.skills.google/course_templates/645/labs/593320 |
| Getting Started with Cloud KMS | 593321 | https://www.skills.google/course_templates/645/labs/593321 |
| Setting up a Private Kubernetes Cluster | 593322 | https://www.skills.google/course_templates/645/labs/593322 |
| Challenge Lab (GSP342) | 593323 | https://www.skills.google/course_templates/645/labs/593323 |

## VPC Network Peering (593319)

- Tareas: crear red personalizada en dos proyectos, configurar el peering y probar conectividad.
- Redes `network-a` (10.0.0.0/16) y `network-b` (10.8.0.0/16), VM `vm-a` y `vm-b` (e2-small), reglas `network-a-fw` y `network-b-fw` (tcp:22, icmp).
- Peerings `peer-ab` y `peer-ba`; INACTIVE hasta que ambos lados existen. Ruta implícita visible con `gcloud compute routes list`.
- Prueba: ping desde `vm-b` a la IP interna de `vm-a`.

## Authenticate Users with Identity-Aware Proxy (593320)

- Tareas: desplegar y proteger con IAP, acceder a la identidad del usuario y usar verificación criptográfica.
- Cloud Run `user-auth-lab` (carpetas 1-HelloWorld, 2-HelloUser, 3-HelloVerifiedUser).
- Cabeceras `X-Goog-Authenticated-User-Email`, `X-Goog-Authenticated-User-ID` y `X-Goog-IAP-JWT-Assertion` (ES256, audiencia `IAP_AUDIENCE`).
- Rol `roles/run.invoker` para el agente de servicio de IAP.

## Getting Started with Cloud KMS (593321)

- Tareas: bucket, revisar datos, habilitar KMS, KeyRing y CryptoKey (`labkey`, `qwiklab`, ubicación global), cifrar, IAM, respaldo por lotes, Audit Logs y una pregunta de conocimiento (no registrada).
- Roles `cloudkms.admin` y `cloudkms.cryptoKeyEncrypterDecrypter`.

## Setting up a Private Kubernetes Cluster (593322)

- `private-cluster`: `--enable-private-nodes`, `--master-ipv4-cidr 172.16.0.16/28`, `--enable-ip-alias`, `--create-subnetwork ""`.
- Redes autorizadas del maestro con `source-instance`; verificación con `kubectl get nodes`.
- `my-subnet` (10.0.4.0/22, rangos `my-svc-range` y `my-pod-range`) y `private-cluster2` (maestro 172.16.0.32/28).

## Challenge Lab (593323)

Solo se registran los temas evaluados publicados por el propio laboratorio: revisar un rol de seguridad personalizado, verificar una cuenta de servicio dedicada, vincular roles IAM a esa cuenta, crear un clúster privado de GKE en una subred personalizada y desplegar una aplicación en él. No se documentan soluciones ni valores del reto.

## Observación adicional: VPC Network Peering (2026-12-20)

- El manual abierto identifica el laboratorio como GSP193, intermedio, 5 créditos y 15 minutos; el tiempo restante de una sesión iniciada es independiente de esa duración indicada.
- Hay cuatro comprobaciones: las dos redes y los dos lados del peering. El manual pide `ping -c 5` desde `vm-b` a la IP interna de `vm-a`.
- La salida de ejemplo del manual muestra una IP `10.8.0.2`, inconsistente con la subred `10.0.0.0/16` de `vm-a`; debe usarse la IP interna real mostrada en la consola.
- El manual cambia el proyecto activo en dos pestañas de Cloud Shell. Como pueden compartir configuración, la guía del proyecto especifica el proyecto con `--project` en cada comando para evitar operar sobre el proyecto equivocado.
