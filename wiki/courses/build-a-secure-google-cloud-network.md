# 🛡️ Build a Secure Google Cloud Network (Course Template ID: 654)

- **Nombre Oficial:** Build a Secure Google Cloud Network
- **ID de Plantilla Skills:** `654`
- **URL Oficial:** [https://www.skills.google/course_templates/654](https://www.skills.google/course_templates/654)
- **Insignia:** Google Cloud Skill Badge (Intermedio)
- **Duración Estimada:** 1 Hora 15 Minutos
- **Catálogo validado:** 2026-12-03; los IDs actuales de los Labs 1–6 son `592551`–`592556`. Ver [la matriz de validación](./skills-google-catalog-validation-2026-12-03.md).
- **Insumo Crudo Asociado:** [skills-course-654-build-secure-google-cloud-network.md](file:////wsl$/Ubuntu-20.04/home/merolhack/fl/gcp-ace-interactive-study-guide/wiki/raw/skills-course-654-build-secure-google-cloud-network.md)

---

## 🧭 Visión General del Curso

Este Skill Badge de nivel intermedio valida competencias prácticas para diseñar, asegurar y escalar redes en Google Cloud aplicando principios de confianza cero (*Zero Trust* / BeyondCorp Enterprise), segmentación multi-VPC, control de tráfico con reglas de cortafuegos basadas en etiquetas y políticas IAM, defensa perimetral contra ataques L7/DDoS con **Google Cloud Armor** y aislamiento privado mediante **Internal Load Balancing**.

```
                    [ Internet / Usuarios ]
                              |
              +---------------+---------------+
              |                               |
    [ Identity-Aware Proxy (IAP) ]   [ Global External ALB ]
        CIDR: 35.235.240.0/20        [ + Google Cloud Armor ]
              | (SSH/RDP Tunnel)              | (WAF / IP Denylist)
              v                               v
   +----------------------------------------------------+
   |              Custom Mode VPC Networks              |
   |  * Firewall Rules (Network Tags / Service Accounts)|
   |  * Health Checks: 130.211.0.0/22, 35.191.0.0/16    |
   |                                                    |
   |  [ VMs sin IP Pública ]  <--->  [ Internal LB ]    |
   |         (Bastion)                  |               |
   |                           +--------+--------+      |
   |                           |                 |      |
   |                       [ MIG 1 ]         [ MIG 2 ]  |
   +----------------------------------------------------+
```

---

## 🧪 Desglose de los 6 Laboratorios Requeridos

### Lab 1: Securing Virtual Machines using Chrome Enterprise Premium / BCE (Lab ID: GSP1036 / 592551)
* **Objetivo:** Habilitar acceso administrativo SSH y RDP seguro hacia instancias privadas Linux (`linux-iap`) y Windows (`windows-iap`) sin dirección IP externa ni exposición directa a internet usando **Chrome Enterprise Premium** (antes BeyondCorp Enterprise) e **IAP TCP Forwarding**.
* **Duración Oficial:** 30 minutos (5 créditos, nivel Intermediate).
* **Topología y Comandos Clave:**
  * 3 instancias: `linux-iap` (sin IP externa), `windows-iap` (Windows Server 2016 Datacenter, sin IP externa) y `windows-connectivity` (imagen personalizada `iap-desktop-v001` en `Qwiklabs Resources`, con IP externa y scope *Allow full access to all Cloud APIs*).
  * Regla de firewall obligatoria `allow-ingress-from-iap` permitiendo **`tcp:22,3389`** exclusivamente desde **`35.235.240.0/20`**.
  * Rol IAM **`roles/iap.tunnelResourceAccessor`** (*IAP-Secured Tunnel User*) asignado en *Security → Identity-Aware Proxy → SSH and TCP Resources* a la cuenta de servicio `<PROJECT_NUMBER>-compute@developer.gserviceaccount.com` y al usuario administrador.
  * Conexión gráfica mediante **IAP Desktop** o por CLI mediante:
    ```bash
    gcloud compute ssh linux-iap --zone=<ZONE>
    gcloud compute start-iap-tunnel windows-iap 3389 --local-host-port=localhost:0 --zone=<ZONE>
    ```

### Lab 2: Create and Configure Multiple VPC Networks (GSP211 / ID actual: 592552; referencia anterior: 464657)
* **Objetivo:** Crear dos redes VPC en modo personalizado (`managementnet` vía consola y `privatenet` vía CLI), configurar reglas de firewall para ICMP/SSH/RDP, contrastar conectividad interna vs externa entre VPCs y desplegar una instancia multi-NIC (`vm-appliance`) conectada a 3 redes VPC simultáneamente.
* **Duración Oficial:** 25 minutos (5 créditos, nivel Intermediate).
* **Comandos y Topología Clave:**
  ```bash
  gcloud compute networks create privatenet --subnet-mode=custom
  gcloud compute networks subnets create privatesubnet-1 --network=privatenet --region=Region_1 --range=172.16.0.0/24
  gcloud compute networks subnets create privatesubnet-2 --network=privatenet --region=Region_2 --range=172.20.0.0/20
  gcloud compute firewall-rules create privatenet-allow-icmp-ssh-rdp \
    --direction=INGRESS --priority=1000 --network=privatenet \
    --action=ALLOW --rules=icmp,tcp:22,tcp:3389 --source-ranges=0.0.0.0/0
  gcloud compute instances create privatenet-vm-1 --zone=<ZONE> --machine-type=e2-micro --subnet=privatesubnet-1
  ```
* **Trampa ACE (Multi-NIC & Routing):** En una instancia multi-NIC (`vm-appliance` `e2-standard-4` con `eth0` en `privatesubnet-1`, `eth1` en `managementsubnet-1` y `eth2` en `mynetwork`), el DNS interno y la única ruta por defecto (`default via 172.16.0.1 dev eth0`) pertenecen a la interfaz primaria **`nic0`/`eth0`**. Al intentar hacer ping a una subred remota de otra VPC adjunta (`mynet-vm-2`), el tráfico sale por `eth0` y falla a menos que se configure **policy routing** en Linux.

### Lab 3: Control Access to VPC Networks Using Firewall Rules and IAM (GSP213 / ID actual: 592553; referencia anterior: 464658)
* **Objetivo:** Desplegar dos servidores web Nginx (`blue` con tag `web-server` y `green` sin etiquetas) mediante *startup scripts*, filtrar el tráfico HTTP externo con la regla `allow-http-web-server`, contrastar conectividad externa vs interna (`default-allow-internal`) y validar la separación de funciones IAM entre **Compute Network Admin** y **Compute Security Admin**.
* **Duración Oficial:** 20 minutos (5 créditos, nivel Intermediate).
* **Separación de Roles IAM (Clave de Examen ACE):**
  * **`roles/compute.networkAdmin`:** Administra recursos de red (VPCs, subredes, rutas), **excepto reglas de firewall y certificados SSL** (puede listar con `gcloud compute firewall-rules list`, pero falla al eliminar por falta de `compute.firewall.delete`).
  * **`roles/compute.securityAdmin`:** Control total para crear, modificar y eliminar **reglas de firewall y certificados SSL**.
* **Buena Práctica de Seguridad:** Aunque el laboratorio genera una llave JSON temporal para `network-admin@...`, en producción se debe evitar descargar llaves persistentes y utilizar suplantación de cuenta de servicio (`gcloud --impersonate-service-account`) o **Workload Identity Federation**.

### Lab 4: Configure an Application Load Balancer with Google Cloud Armor (GSP215 / ID actual: 592554; referencia anterior: 464659)
* **Objetivo:** Implementar un Global External Application Load Balancer con backends globales, someterlo a pruebas de estrés (*siege*) y bloquear la IP atacante aplicando una política de seguridad de **Google Cloud Armor**.
* **Fundamento Técnico:**
  * Las políticas de Cloud Armor se asocian directamente al **Backend Service** del Application Load Balancer en el borde de la red de Google (GFE).
  * Permite reglas de denegación por IP (`--src-ip-ranges`), filtrado geográfico y reglas preconfiguradas WAF (OWASP Top 10) devolviendo código `403 Forbidden` antes de alcanzar las VMs.
* **Pregunta de verificación:** Para identificar la región del backend, selecciona **Server Location** y **Hostname**. `Client IP` identifica al cliente, no al backend.

### Lab 5: Enhance Application Reliability and Scalability with Internal Load Balancing (GSP216 / ID: 592555; referencia anterior: 464660)
* **Duración y nivel:** 35 minutos, 5 créditos, Intermediate.
* **Objetivo:** Crear dos Managed Instance Groups (MIGs) en zonas distintas de la misma región y configurar un **Internal Load Balancer** para distribuir tráfico privado entre ambos backends sin exponer la aplicación a internet público.
* **Recorrido del laboratorio:**
  1. Configura `app-allow-http` para TCP 80 desde `10.10.0.0/16` y `app-allow-health-check` para los rangos `130.211.0.0/22` y `35.191.0.0/16`, dirigidos al tag `lb-backend`.
  2. Crea plantillas globales para `subnet-a` y `subnet-b`, dos MIGs en zonas distintas con autoscaling de 1 a 2 instancias, y `utility-vm` para probar conectividad.
  3. Configura un Network Load Balancer passthrough interno con ambos MIGs y health check TCP en el puerto 80; reserva `10.10.30.5` como IP frontend estática en `subnet-b`.
  4. Ejecuta varias solicitudes HTTP a la IP del balanceador desde `utility-vm` y confirma respuestas de ambos grupos.
* **Pregunta formativa:** *Which of these fields identify the location of the backend?* Selecciona **Server Hostname** y **Server Location**; **Client IP** corresponde al cliente.
* **Fundamento Técnico:** El Internal Load Balancer es regional y privado. Los MIGs deben estar en la misma región, sus health checks deben estar permitidos por firewall y los clientes necesitan conectividad a la VPC.
* **Guía curada:** [skills-course-654-lab5-internal-load-balancing.md](../raw/skills-course-654-lab5-internal-load-balancing.md).

### Lab 6: Build a Secure Google Cloud Network: Challenge Lab (GSP322 / ID: 592556; referencia anterior: 464661)
* **Duración y nivel:** 20 minutos, 5 créditos, Intermediate.
* **Objetivo:** Endurecer `juice-shop` y usar `bastion` como único punto de entrada administrativo. El reto se califica por el estado final y no proporciona pasos guiados.
* **Requisitos:**
  * El bastion debe estar iniciado, sin IP pública y aceptar SSH solo desde IAP (`35.235.240.0/20`) por TCP 22.
  * `juice-shop` debe aceptar HTTP público por TCP 80, limitado a su tag de red.
  * SSH hacia `juice-shop` debe permitirse solo desde el CIDR real de `acme-mgmt-subnet`, por TCP 22 y con su tag de red.
  * Elimina reglas excesivamente permisivas. No permitas SSH desde `0.0.0.0/0`.
* **Validación:** Confirma el camino cliente → bastion vía IAP → `juice-shop` por IP interna y comprueba que HTTP público siga funcionando.
* **Importante:** Inspecciona la VPC, reglas y tags de la sesión para usar los nombres y el CIDR exactos; no asumas valores de sesiones anteriores.
* **Comandos para el intento actual:** La sesión observada usa la zona `us-west1-a`, la red `acme-vpc` y los tags `grant-ssh-iap-ingress-ql-497`, `grant-http-ingress-ql-497` y `grant-ssh-internal-ingress-ql-497`. Los sufijos pueden variar entre intentos; confirma los valores en Skills antes de ejecutarlos.
  1. Lista las reglas de firewall y las instancias:
     ```bash
     gcloud compute firewall-rules list && gcloud compute instances list
     ```
  2. Inspecciona `open-access` antes de eliminarla:
     ```bash
     gcloud compute firewall-rules describe open-access --format="yaml(name,network,direction,priority,allowed,sourceRanges,targetTags,disabled)"
     ```
  3. Si confirmas que `open-access` permite ingreso demasiado amplio en `acme-vpc`, elimínala:
     ```bash
     gcloud compute firewall-rules delete open-access --quiet
     ```
  4. Inicia el bastion y confirma que no tenga IP pública:
     ```bash
     gcloud compute instances start bastion --zone=us-west1-a
     gcloud compute instances describe bastion --zone=us-west1-a --format='value(networkInterfaces[].accessConfigs[].natIP)'
     ```
  5. Asigna el tag de IAP al bastion y crea la regla SSH:
     ```bash
     gcloud compute instances add-tags bastion --zone=us-west1-a --tags=grant-ssh-iap-ingress-ql-497
     gcloud compute firewall-rules create allow-ssh-iap --network=acme-vpc --direction=INGRESS --action=ALLOW --rules=tcp:22 --source-ranges=35.235.240.0/20 --target-tags=grant-ssh-iap-ingress-ql-497
     ```
  6. Asigna los tags a `juice-shop` y crea la regla HTTP pública:
     ```bash
     gcloud compute instances add-tags juice-shop --zone=us-west1-a --tags=grant-http-ingress-ql-497,grant-ssh-internal-ingress-ql-497
     gcloud compute firewall-rules create allow-http-app --network=acme-vpc --direction=INGRESS --action=ALLOW --rules=tcp:80 --source-ranges=0.0.0.0/0 --target-tags=grant-http-ingress-ql-497
     ```
  7. Obtén el CIDR real de la subred y crea la regla SSH interna:
     ```bash
     ACME_MGMT_CIDR=$(gcloud compute networks subnets describe acme-mgmt-subnet --region=us-west1 --format="value(ipCidrRange)")
     printf 'CIDR de acme-mgmt-subnet: %s\n' "$ACME_MGMT_CIDR"
     gcloud compute firewall-rules create allow-ssh-internal --network=acme-vpc --direction=INGRESS --action=ALLOW --rules=tcp:22 --source-ranges="$ACME_MGMT_CIDR" --target-tags=grant-ssh-internal-ingress-ql-497
     ```
  8. Abre una primera sesión IAP para generar la clave de Cloud Shell:
     ```bash
     gcloud compute ssh bastion --zone=us-west1-a --tunnel-through-iap
     ```
     Si aparece `Updating project ssh metadata...failed` pero gcloud actualiza los metadatos de la instancia y abre la shell, continúa: la clave quedó registrada en `bastion`, no necesariamente en `juice-shop`.
  9. Vuelve a Cloud Shell:
     ```bash
     exit
     ```
     En el intento validado gcloud mostró `exited with return code [255]` después del cierre intencional; si ya volviste al prompt de Cloud Shell, continúa. Si no llegaste a `@bastion`, no avances.
  10. Comprueba OS Login y las claves de metadatos del proyecto y de `juice-shop`:
     ```bash
     gcloud compute project-info describe --format="yaml(commonInstanceMetadata.items)"
     gcloud compute instances describe juice-shop --zone=us-west1-a --format="yaml(metadata.items)"
     ```
     En el intento validado OS Login no estaba habilitado y `juice-shop` no tenía `ssh-keys`. Si `enable-oslogin` está en `TRUE`, las claves de metadatos se ignoran; si ya hay `ssh-keys` en la instancia, consérvalas al añadir una nueva.
  11. Autoriza en `juice-shop` la clave pública generada por gcloud:
     ```bash
     gcloud compute instances add-metadata juice-shop --zone=us-west1-a --metadata="ssh-keys=$(whoami):$(cat ~/.ssh/google_compute_engine.pub)"
     ```
  12. Inicia un subshell con el agente SSH; ejecútalo por separado y espera el nuevo prompt:
     ```bash
     ssh-agent bash
     ```
  13. Carga la clave y verifica que el agente la tenga:
     ```bash
     ssh-add ~/.ssh/google_compute_engine
     ssh-add -l
     ```
  14. Reingresa al bastion mediante IAP con agent forwarding:
     ```bash
     gcloud compute ssh bastion --zone=us-west1-a --tunnel-through-iap --ssh-flag="-A"
     ```
     Continúa solo cuando el prompt termine en `@bastion`. La clave privada permanece en Cloud Shell; no la copies al bastion.
  15. Desde el prompt `@bastion`, conéctate a `juice-shop`:
     ```bash
     ssh juice-shop
     ```
     No ejecutes `ssh juice-shop` desde Cloud Shell: ese nombre interno solo resuelve dentro de la VPC. La conexión correcta termina en el prompt `@juice-shop`.
  Las reglas `default-allow-*` mencionadas en la salida de ejemplo pertenecen a la red `default` y no aplican a estas instancias de `acme-vpc`. No las borres para este reto sin otra justificación. Verifica el CIDR consultado y que `juice-shop` tenga asignados ambos tags antes de revisar el progreso.
* **Guía curada:** [skills-course-654-lab6-challenge-gsp322.md](../raw/skills-course-654-lab6-challenge-gsp322.md).

---

## ⚡ Trampas y Claves Críticas para el Examen ACE

1. **Rango CIDR de IAP TCP Forwarding:** Memoriza **`35.235.240.0/20`**. Toda pregunta sobre acceso SSH/RDP a VMs sin IP pública requiere esta regla de firewall de ingreso junto con el rol `roles/iap.tunnelResourceAccessor`.
2. **Cloud Armor solo aplica en Edge / External Load Balancers:** Las políticas de seguridad de Google Cloud Armor se adjuntan a los **Backend Services** de balanceadores externos (como Global External Application Load Balancer), no directamente a las instancias individuales de Compute Engine.
3. **Network Tags vs Target Service Accounts:** Cualquier usuario con rol `Compute Instance Admin` puede agregar o quitar *network tags* en una VM; en cambio, usar *Service Accounts* como destino de reglas de firewall requiere permisos explícitos de `iam.serviceAccounts.actAs`, brindando mayor gobernanza.
4. **Rangos de Health Checks Obligatorios:** Sin reglas de firewall de ingreso permitiendo `130.211.0.0/22` y `35.191.0.0/16` hacia el puerto del servicio backend, los balanceadores (externos e internos) marcarán las instancias como `UNHEALTHY` y dejarán de enviar tráfico.
5. **Aislamiento de VPCs:** Dos redes VPC dentro del mismo proyecto **no se comunican** por IP interna a menos que se configure VPC Network Peering, Cloud VPN o una VM multi-NIC con interfaces en ambas redes.
