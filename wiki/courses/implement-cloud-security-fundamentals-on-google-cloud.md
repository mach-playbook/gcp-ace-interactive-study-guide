---
title: Implement Cloud Security Fundamentals on Google Cloud (Course 645)
type: course
tags: [Google Cloud, IAM, Cloud Storage, custom-roles, ACE, course-645]
created: 2026-12-03
updated: 2026-12-16
status: draft
---

# Implement Cloud Security Fundamentals on Google Cloud

- **Course ID:** `645`
- **Nivel:** Intermedio / Skill Badge
- **Estado de cobertura:** procedimientos de los 7 laboratorios guiados, comandos y autoevaluación de práctica incluidos. El Challenge Lab incluye las cinco tareas con comandos y marcadores.
- **Fuentes:** [Lab 1 (GSP064 / 593316)](../raw/skills-course-645-lab1-manage-access-control-iam.md), [Lab 2 (GSP190 / 593317)](../raw/skills-course-645-lab2-iam-custom-roles.md), [Lab 3 (GSP199 / 593318)](../raw/skills-course-645-lab3-service-accounts-and-roles.md) y [resumen de fuentes de Labs 4 a 7 y Challenge](../raw/skills-course-645-labs4-7-and-challenge.md).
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
6. Crear `query.py` con `compute_engine.Credentials` y una consulta sobre `publicdata.samples.natality` agrupada por año. En la terminal SSH de la VM, comprueba el proyecto activo, sustituye la cuenta de servicio y revisa el resultado:
   ```bash
   gcloud config get-value project
   sed -i -e "s/YOUR_SERVICE_ACCOUNT/bigquery-qwiklab@$(gcloud config get-value project).iam.gserviceaccount.com/g" query.py
   cat query.py
   ```
   La salida debe mostrar el correo de la cuenta `bigquery-qwiklab@PROJECT_ID.iam.gserviceaccount.com` y el proyecto activo; no debe quedar `YOUR_SERVICE_ACCOUNT`. Si el proyecto en `query.py` es distinto, corrígelo con el ID del panel del laboratorio.
7. Ejecutar `python3 query.py`: devuelve ocho filas con `year` y `num_babies`. Si aparece un error 404 desde `metadata.google.internal/.../YOUR_SERVICE_ACCOUNT`, faltó ejecutar la segunda sustitución en la VM. El ID de proyecto de ejemplo podría coincidir con el proyecto actual; confirma el valor con `gcloud config get-value project`.

### Claves para el examen ACE

- Una cuenta de servicio es una identidad para aplicaciones y VM. Cada proyecto tiene una de Compute Engine y una de App Engine, y admite hasta 98 adicionales.
- Puede ser **identidad** (recibe roles sobre un recurso) o **recurso** (un usuario recibe un rol sobre ella, por ejemplo para controlar quién arranca la VM).
- Tipos de roles: básicos, predefinidos y personalizados.
- Mínimo privilegio: BigQuery Data Viewer + BigQuery User bastan para consultar; evita Editor u Owner.
- No cambies ni quites el rol de las cuentas de servicio administradas por Google: sus servicios dependen de ellas.
- La cuenta de servicio del manual no se tomó de credenciales reales; no se almacenan datos temporales del laboratorio.

## Lab 4: VPC Network Peering

- **Identificador:** `GSP193`, Skills ID `593319` | **Duración indicada:** 15 minutos | **Créditos:** 5 | **Nivel:** intermedio | **Fuente:** [Labs 4 a 7 y Challenge](../raw/skills-course-645-labs4-7-and-challenge.md)
- **Objetivo:** conectar dos VPC en proyectos separados por IP interna. Sustituye `PROJECT_ID_A`, `PROJECT_ID_B`, `REGION_A`, `REGION_B` y `ZONE_A`/`ZONE_B` por los valores del panel del laboratorio.

1. Identifica los dos proyectos del panel. El manual usa dos pestañas de Cloud Shell; pueden compartir la configuración activa de `gcloud`, por lo que estos comandos añaden `--project` explícito a cada operación:
   ```bash
   gcloud projects describe PROJECT_ID_A --format="value(projectId)"
   gcloud projects describe PROJECT_ID_B --format="value(projectId)"
   ```
2. Crea `network-a`, su subred, VM y regla de firewall en el proyecto A:
   ```bash
   gcloud compute networks create network-a --subnet-mode custom --project PROJECT_ID_A
   gcloud compute networks subnets create network-a-subnet \
     --network network-a --range 10.0.0.0/16 --region REGION_A --project PROJECT_ID_A
   gcloud compute instances create vm-a --zone ZONE_A --network network-a \
     --subnet network-a-subnet --machine-type e2-small --project PROJECT_ID_A
   gcloud compute firewall-rules create network-a-fw --network network-a \
     --allow tcp:22,icmp --project PROJECT_ID_A
   ```
   Pulsa **Check my progress** para la red del proyecto A.
3. Crea los recursos equivalentes en el proyecto B para `network-b`, usando el rango no solapado `10.8.0.0/16`:
   ```bash
   gcloud compute networks create network-b --subnet-mode custom --project PROJECT_ID_B
   gcloud compute networks subnets create network-b-subnet \
     --network network-b --range 10.8.0.0/16 --region REGION_B --project PROJECT_ID_B
   gcloud compute instances create vm-b --zone ZONE_B --network network-b \
     --subnet network-b-subnet --machine-type e2-small --project PROJECT_ID_B
   gcloud compute firewall-rules create network-b-fw --network network-b \
     --allow tcp:22,icmp --project PROJECT_ID_B
   ```
   Pulsa **Check my progress** para la red del proyecto B.
   Si el evaluador no encuentra una red o falta una VM, verifica los recursos en cada proyecto:
   ```bash
   gcloud compute networks describe network-a --project PROJECT_ID_A
   gcloud compute networks subnets describe network-a-subnet --region REGION_A --project PROJECT_ID_A
   gcloud compute instances describe vm-a --zone ZONE_A --project PROJECT_ID_A
   gcloud compute firewall-rules describe network-a-fw --project PROJECT_ID_A
   gcloud compute networks describe network-b --project PROJECT_ID_B
   gcloud compute networks subnets describe network-b-subnet --region REGION_B --project PROJECT_ID_B
   gcloud compute instances describe vm-b --zone ZONE_B --project PROJECT_ID_B
   gcloud compute firewall-rules describe network-b-fw --project PROJECT_ID_B
   ```
   `autoCreateSubnetworks: false` indica una red custom. Comprueba los rangos, la red de cada subred y VM, y que las reglas permitan TCP 22 e ICMP. Si falta algún recurso, ejecuta solo su comando de creación de los pasos 2 y 3; un recurso con el mismo nombre en otro proyecto no cuenta.
4. Crea el peering en ambos proyectos. El manual usa la consola; los siguientes comandos son una alternativa. Si solo se crea el primero, su estado queda `INACTIVE`:
   Si no aparece la opción del menú, abre directamente [VPC Network Peering](https://console.cloud.google.com/networking/vpc-connectivity/peering), selecciona el proyecto A y pulsa **Create connection**. Para el segundo lado cambia al proyecto B.
   ```bash
   gcloud compute networks peerings create peer-ab --network network-a \
     --peer-project PROJECT_ID_B --peer-network network-b --project PROJECT_ID_A
   gcloud compute networks peerings create peer-ba --network network-b \
     --peer-project PROJECT_ID_A --peer-network network-a --project PROJECT_ID_B
   ```
   Usa **Check my progress** para cada lado del peering.
5. Confirma que las dos conexiones están `ACTIVE` y revisa la ruta intercambiada en Cloud Shell:
   ```bash
   gcloud compute routes list --project PROJECT_ID_A
   ```
   Obtén la IP interna de `vm-a` en Cloud Shell:
   ```bash
   gcloud compute instances describe vm-a --zone ZONE_A --project PROJECT_ID_A \
     --format='value(networkInterfaces[0].networkIP)'
   ```
   Abre SSH en `vm-b` y ejecuta:
   ```bash
   ping -c 5 INTERNAL_IP_OF_VM_A
   ```
- El ejemplo de salida del manual muestra `10.8.0.2`, aunque pide hacer ping a `vm-a`, cuya subred es `10.0.0.0/16`. Usa la IP interna real de `vm-a`, no la dirección del ejemplo.
- **Claves:** los CIDR no se pueden solapar; cada administrador configura su lado; las rutas son implícitas. El tráfico por IP interna no requiere exponer las VM a Internet.

## Lab 5: Authenticate Users with Identity-Aware Proxy

- **Skills ID:** `593320`
- **Objetivo:** desplegar tres versiones de `user-auth-lab`, protegerla con IAP y comprobar por qué la identidad debe validarse criptográficamente.

1. Descarga y descomprime el material del laboratorio:
   ```bash
   gcloud storage cp gs://PROJECT_ID-bucket/user-authentication-with-iap.zip .
   unzip user-authentication-with-iap.zip
   cd user-authentication-with-iap
   ```
2. Despliega `1-HelloWorld` en Cloud Run y guarda la URL que devuelve `describe`:
   ```bash
   cd 1-HelloWorld
   gcloud run deploy user-auth-lab --source . --allow-unauthenticated --region=REGION
   gcloud run services describe user-auth-lab --region=REGION --format='value(status.url)'
   ```
3. En la consola activa IAP para el servicio y concede a tu usuario el rol **IAP-secured Web App User**. Verifica que un usuario no autorizado recibe acceso denegado.
4. Despliega `2-HelloUser`; comprueba que la app lee `X-Goog-Authenticated-User-Email` y `X-Goog-Authenticated-User-ID`:
   ```bash
   cd ~/user-authentication-with-iap/2-HelloUser
   gcloud run deploy user-auth-lab --source . --region=REGION
   ```
5. Desactiva IAP temporalmente y demuestra que una cabecera sin verificar se puede falsificar:
   ```bash
   curl --max-time 10 -X GET YOUR_URL \
     -H "X-Goog-Authenticated-User-Email: totally fake email"
   ```
6. En IAP copia el Client ID OAuth y despliega `3-HelloVerifiedUser`, asignándolo a `IAP_AUDIENCE`:
   ```bash
   cd ~/user-authentication-with-iap/3-HelloVerifiedUser
   gcloud run deploy user-auth-lab --source . \
     --set-env-vars IAP_AUDIENCE="YOUR_CLIENT_ID" --region=REGION
   ```
7. Reactiva IAP y permite que su agente de servicio invoque Cloud Run:
   ```bash
   gcloud run services add-iam-policy-binding user-auth-lab \
     --member="serviceAccount:service-$(gcloud projects describe PROJECT_ID --format='value(projectNumber)')@gcp-sa-iap.iam.gserviceaccount.com" \
     --role="roles/run.invoker" --region=REGION
   ```
   La respuesta validada debe mostrar la identidad. El código debe verificar firma ES256 y audiencia de `X-Goog-IAP-JWT-Assertion`; no debe confiar solo en las cabeceras de usuario.

## Lab 6: Getting Started with Cloud KMS

- **Skills ID:** `593321`
- **Objetivo:** crear y usar una clave simétrica, cifrar archivos y revisar registros de auditoría. Los comandos REST tienen un timeout de 10 segundos.

1. Crea un bucket y descarga el archivo de ejemplo:
   ```bash
   BUCKET_NAME="${GOOGLE_CLOUD_PROJECT}-kms_lab"
   gcloud storage buckets create "gs://${BUCKET_NAME}"
   gcloud storage cp "gs://${GOOGLE_CLOUD_PROJECT}-kms-lab-data/finance-dept/inbox/1.txt" .
   ```
2. Habilita la API y crea el KeyRing y CryptoKey:
   ```bash
   gcloud services enable cloudkms.googleapis.com
   KEYRING_NAME=labkey
   CRYPTOKEY_NAME=qwiklab
   gcloud kms keyrings create "$KEYRING_NAME" --location global
   gcloud kms keys create "$CRYPTOKEY_NAME" --location global \
     --keyring "$KEYRING_NAME" --purpose encryption
   ```
3. Codifica el texto en Base64, cifra y descifra por REST. Guarda el ciphertext y comprueba que el resultado decodificado coincide con `1.txt`:
   ```bash
   set -o pipefail
   PROJECT_ID="$DEVSHELL_PROJECT_ID"
   TOKEN="$(gcloud auth application-default print-access-token)"
   KEY_URL="https://cloudkms.googleapis.com/v1/projects/${PROJECT_ID}/locations/global/keyRings/${KEYRING_NAME}/cryptoKeys/${CRYPTOKEY_NAME}"
   PLAINTEXT="$(base64 < 1.txt | tr -d '\n')"
   curl --max-time 10 -fsS "${KEY_URL}:encrypt" \
     -H "Authorization: Bearer ${TOKEN}" -H "Content-Type: application/json" \
     -d "{\"plaintext\":\"${PLAINTEXT}\"}" | jq -er .ciphertext > 1.encrypted
   CIPHERTEXT="$(cat 1.encrypted)"
   curl --max-time 10 -fsS "${KEY_URL}:decrypt" \
     -H "Authorization: Bearer ${TOKEN}" -H "Content-Type: application/json" \
     -d "{\"ciphertext\":\"${CIPHERTEXT}\"}" | jq -er .plaintext | base64 -d
   gcloud storage cp 1.encrypted "gs://${BUCKET_NAME}"
   ```
4. Concede al usuario los permisos de administración y de uso de la clave por separado:
   ```bash
   USER_EMAIL="$(gcloud auth list --limit=1 2>/dev/null | grep '@' | awk '{print $2}')"
   gcloud kms keyrings add-iam-policy-binding "$KEYRING_NAME" \
     --location global --member "user:${USER_EMAIL}" --role roles/cloudkms.admin
   gcloud kms keyrings add-iam-policy-binding "$KEYRING_NAME" \
     --location global --member "user:${USER_EMAIL}" \
     --role roles/cloudkms.cryptoKeyEncrypterDecrypter
   ```
5. Para cifrar por lotes, descarga el directorio, procesa cada archivo y sube los ciphertexts:
   ```bash
   gcloud storage cp -r "gs://${GOOGLE_CLOUD_PROJECT}-kms-lab-data/finance-dept" .
   find finance-dept -type f ! -name '*.encrypted' -print0 |
     while IFS= read -r -d '' file; do
       PLAINTEXT="$(base64 < "$file" | tr -d '\n')"
       curl --max-time 10 -fsS "${KEY_URL}:encrypt" \
         -H "Authorization: Bearer ${TOKEN}" -H "Content-Type: application/json" \
         -d "$(jq -n --arg plaintext "$PLAINTEXT" '{plaintext:$plaintext}')" |
         jq -er .ciphertext > "${file}.encrypted"
     done
   gcloud storage cp finance-dept/inbox/*.encrypted \
     "gs://${BUCKET_NAME}/finance-dept/inbox"
   ```
   En la consola abre Logs Explorer para consultar las operaciones de creación y uso de claves.
- **Claves:** `cloudkms.admin` administra recursos; `cloudkms.cryptoKeyEncrypterDecrypter` cifra y descifra. La API requiere Base64. La guía consultada confirma una pregunta de conocimiento en el laboratorio, pero no registra su texto ni respuesta; no se inventa una respuesta oficial.

## Lab 7: Setting up a Private Kubernetes Cluster

- **Skills ID:** `593322`
- **Objetivo:** crear un clúster privado primero con subred automática y después con subred y rangos secundarios explícitos. Usa los valores de región/zona indicados en el panel.

1. Define la zona y región, y crea `private-cluster` con nodos privados y CIDR /28 para el plano de control:
   ```bash
   export REGION=REGION
   export ZONE=ZONE
   gcloud config set compute/zone "$ZONE"
   gcloud beta container clusters create private-cluster \
     --enable-private-nodes --master-ipv4-cidr 172.16.0.16/28 \
     --enable-ip-alias --create-subnetwork "" --machine-type e2-medium
   ```
2. Lista la subred creada automáticamente y verifica que Private Google Access está habilitado:
   ```bash
   gcloud compute networks subnets list --network default
   gcloud compute networks subnets describe SUBNET_NAME --region="$REGION"
   ```
3. Crea `source-instance`, autoriza su IP pública /32 al plano de control y comprueba que los nodos no tienen IP externa:
   ```bash
   gcloud compute instances create source-instance --zone="$ZONE" \
     --machine-type=e2-medium --scopes=https://www.googleapis.com/auth/cloud-platform
   gcloud compute instances describe source-instance --zone="$ZONE" | grep natIP
   gcloud container clusters update private-cluster \
     --enable-master-authorized-networks --master-authorized-networks MY_EXTERNAL_IP/32
   ```
   Desde la VM instala `kubectl` y el plugin GKE, ejecuta `get-credentials` y usa `kubectl get nodes --output wide`; `EXTERNAL-IP` debe estar vacío.
4. Elimina el primer clúster y crea la subred con rangos secundarios para servicios y Pods:
   ```bash
   gcloud container clusters delete private-cluster --zone="$ZONE"
   gcloud compute networks subnets create my-subnet --network default \
     --range 10.0.4.0/22 --enable-private-ip-google-access --region="$REGION" \
     --secondary-range my-svc-range=10.0.32.0/20,my-pod-range=10.4.0.0/14
   ```
5. Crea el segundo clúster sobre la subred personalizada, autoriza la IP de administración y verifica sus nodos:
   ```bash
   gcloud beta container clusters create private-cluster2 \
     --enable-private-nodes --enable-ip-alias \
     --master-ipv4-cidr 172.16.0.32/28 --subnetwork my-subnet \
     --services-secondary-range-name my-svc-range \
     --cluster-secondary-range-name my-pod-range \
     --zone="$ZONE" --machine-type e2-medium
   gcloud container clusters update private-cluster2 \
     --enable-master-authorized-networks --zone="$ZONE" \
     --master-authorized-networks MY_EXTERNAL_IP/32
   ```
- **Claves:** el maestro usa un bloque /28 sin solapamiento; los rangos secundarios son para servicios y Pods; autoriza solo el origen administrativo requerido. Private Google Access permite que nodos sin IP pública alcancen las API de Google.

## Challenge Lab (593323 / GSP342)

Fuente: manual observado con sesión iniciada (actualizado el 9 de noviembre de 2026). Escenario: equipo Orca de Jooli Inc. debe desplegar un clúster GKE privado con cuenta de servicio de mínimo privilegio y validarlo desde `orca-jumphost`. Calificación automática; hay que completar las cinco tareas dentro del tiempo. Todos los objetos nuevos llevan prefijo `orca-`. Proyecto, región, zona, rol, cuenta y nombre del clúster cambian en cada sesión (aquí en mayúsculas).

| Tarea | Qué hacer | Detalle clave |
| :--- | :--- | :--- |
| 1 | Revisar el rol personalizado precreado | No ejecutes `gcloud iam roles create`; confirma `storage.buckets.get`, `storage.objects.get/list/update/create` y anota `projects/PROJECT_ID/roles/ROL` |
| 2 | Verificar la cuenta de servicio | Precreada; no ejecutes `gcloud iam service-accounts create` |
| 3 | Vincular roles | `roles/monitoring.viewer`, `roles/monitoring.metricWriter`, `roles/logging.logWriter` y el rol personalizado con ruta completa; `--condition=None` |
| 4 | Crear el clúster | GKE Standard zonal, 1 nodo, `pd-standard` 50 GB, `orca-build-vpc`/`orca-build-subnet`, nodos y endpoint privados, alias IP, redes autorizadas con la IP interna de la jumphost `/32`, maestro `/28` |
| 5 | Desplegar la app | Desde `orca-jumphost`: plugin de autenticación, `get-credentials --internal-ip`, `hello-server` |

```bash
gcloud iam roles describe CUSTOM_SECURITY_ROLE --project=PROJECT_ID
gcloud iam service-accounts list
for ROLE in roles/monitoring.viewer roles/monitoring.metricWriter roles/logging.logWriter projects/PROJECT_ID/roles/CUSTOM_SECURITY_ROLE; do
  gcloud projects add-iam-policy-binding PROJECT_ID \
    --member="serviceAccount:SERVICE_ACCOUNT@PROJECT_ID.iam.gserviceaccount.com" \
    --role="$ROLE" --condition=None
done
gcloud compute instances describe orca-jumphost --zone=ZONE --format="get(networkInterfaces[0].networkIP)"
gcloud container clusters create CLUSTER_NAME --zone=ZONE \
  --num-nodes=1 --disk-type=pd-standard --disk-size=50 \
  --network=orca-build-vpc --subnetwork=orca-build-subnet \
  --service-account=SERVICE_ACCOUNT@PROJECT_ID.iam.gserviceaccount.com \
  --enable-master-authorized-networks --master-authorized-networks=JUMPHOST_INTERNAL_IP/32 \
  --enable-ip-alias --enable-private-nodes --enable-private-endpoint \
  --master-ipv4-cidr=172.16.0.0/28
# En orca-jumphost (gcloud compute ssh orca-jumphost --zone=ZONE):
sudo apt-get update && sudo apt-get install -y kubectl google-cloud-cli-gke-gcloud-auth-plugin
echo "export USE_GKE_GCLOUD_AUTH_PLUGIN=True" >> ~/.bashrc && source ~/.bashrc
gcloud container clusters get-credentials CLUSTER_NAME --internal-ip --project=PROJECT_ID --zone ZONE
kubectl create deployment hello-server --image=gcr.io/google-samples/hello-app:1.0
kubectl get pods
```

- **Errores frecuentes:** `roles/ROL` para el rol personalizado (da `INVALID_ARGUMENT`); omitir `--condition=None`; crear clúster Autopilot, regional o de 3 nodos (cuota); olvidar `--internal-ip`; ejecutar `gcloud auth login` dentro de la jumphost.
- **Nota:** el nombre exacto del clúster y los demás valores están en el panel del laboratorio; los comandos son plantillas derivadas del enunciado, no una captura de tu sesión.

## Autoevaluación de práctica y respuestas

Estas son respuestas del quiz didáctico de esta guía, **no una clave oficial de Google Skills**. La aplicación muestra las explicaciones al calificarlo.

| Pregunta | Respuesta correcta |
| :--- | :--- |
| 1 | `resourcemanager.projects.setIamPolicy` |
| 2 | `roles/storage.objectViewer` |
| 3 | Esperar la propagación IAM y volver a verificar |
| 4 | Browser explora la jerarquía; Viewer también permite leer recursos |
| 5 | `gcloud iam roles create editor --project $DEVSHELL_PROJECT_ID --file role-definition.yaml` |
| 6 | El etag detecta cambios desde la lectura y evita sobrescrituras concurrentes |
| 7 | `gcloud iam roles update ROLE --stage DISABLED` |
| 8 | Asociar a la VM una cuenta de servicio con BigQuery Data Viewer y BigQuery User |
| 9 | Conceder a la persona el rol requerido sobre la cuenta de servicio como recurso |
| 10 | `INACTIVE` hasta que el otro proyecto configure su lado del peering |
| 11 | Verificar firma y audiencia de `X-Goog-IAP-JWT-Assertion` |
| 12 | `roles/cloudkms.cryptoKeyEncrypterDecrypter` |
| 13 | `--enable-private-nodes`, CIDR de maestro `/28` y `--enable-ip-alias` |
| 14 | Autorizar la IP de la VM de administración en `--master-authorized-networks` |

No se ha capturado una clave oficial de una evaluación separada. El catálogo del curso presenta los siete laboratorios guiados y el Challenge Lab; las preguntas de práctica anteriores son material propio. La guía consultada confirma una pregunta de conocimiento en el laboratorio de KMS, pero su texto y respuesta no están registrados.
