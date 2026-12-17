import { CourseItem } from '../types';

export const coursesData: CourseItem[] = [
  {
    id: 'gcp-course-648',
    slug: 'implementing-cloud-load-balancing-compute-engine',
    templateId: '648',
    title: 'Implementing Cloud Load Balancing for Compute Engine',
    shortDescription:
      'Aprende a diseñar, aprovisionar y solucionar problemas con balanceadores de carga L4 (Passthrough) y L7 (Application) tanto externos como internos, Managed Instance Groups (MIGs) y subredes Proxy-Only.',
    duration: '30 Minutos',
    level: 'Introductorio',
    category: 'Compute & Networking',
    badge: 'Google Cloud Skills Course',
    overview:
      'Google Cloud Load Balancing permite distribuir el tráfico entrante entre múltiples instancias de máquinas virtuales (VM) en Compute Engine para garantizar alta disponibilidad, tolerancia a fallos y autoescalado dinámico. Opera mediante una dirección IP única global (Anycast IP) o regional, redirigiendo peticiones únicamente a instancias que respondan positivamente a las verificaciones de estado (Health Checks).',
    classificationMatrix: [
      {
        lbType: 'External Application Load Balancer',
        layer: 'Capa 7 (HTTP/HTTPS)',
        scope: 'Global o Regional',
        trafficScheme: 'Exterior a Interior',
        architecture: 'Proxy basado en Envoy / Google Front End (GFE)',
        useCase: 'Aplicaciones web, APIs REST, microservicios con enrutamiento por URL, Cloud CDN y Cloud Armor.',
      },
      {
        lbType: 'Internal Application Load Balancer',
        layer: 'Capa 7 (HTTP/HTTPS)',
        scope: 'Regional',
        trafficScheme: 'Interior (VPC a VPC)',
        architecture: 'Proxy regional gestionado (requiere Proxy-Only Subnet)',
        useCase: 'Microservicios privados, comunicación privada web-a-backend sin IPs públicas.',
      },
      {
        lbType: 'External Passthrough Network Load Balancer',
        layer: 'Capa 4 (TCP/UDP)',
        scope: 'Regional',
        trafficScheme: 'Exterior a Interior',
        architecture: 'Passthrough directo (Maglev) sin terminación proxy',
        useCase: 'Tráfico TCP/UDP no HTTP, protocolos personalizados, preservación obligatoria de IP origen del cliente.',
      },
      {
        lbType: 'Internal Passthrough Network Load Balancer',
        layer: 'Capa 4 (TCP/UDP)',
        scope: 'Regional',
        trafficScheme: 'Interior (VPC privada)',
        architecture: 'Passthrough basado en enrutamiento virtual de VPC',
        useCase: 'Bases de datos internas, capas intermedias TCP con rendimiento de velocidad de línea.',
      },
    ],
    healthCheckRanges: [
      {
        cidr: '130.211.0.0/22',
        purpose: 'Sondas de salud para HTTP(S), SSL Proxy, TCP Proxy y balanceadores internos.',
      },
      {
        cidr: '35.191.0.0/16',
        purpose: 'Sondas complementarias para verificaciones de estado globales y regionales de Google Cloud.',
      },
      {
        cidr: '209.85.152.0/22',
        purpose: 'Sondas para balanceadores passthrough y legacy health checks.',
      },
      {
        cidr: '209.85.204.0/22',
        purpose: 'Sondas complementarias para balanceadores passthrough y legacy health checks.',
      },
    ],
    examTraps: [
      {
        trap: 'Instancias UNHEALTHY a pesar de que el servicio web está levantado',
        solution:
          'Verificar que la regla de firewall permita el ingreso de los rangos oficiales de health check (130.211.0.0/22 y 35.191.0.0/16) en el puerto correcto (ej. TCP 80).',
      },
      {
        trap: 'Fallo al desplegar Internal Application Load Balancer por falta de subred',
        solution:
          'Asegurarse de aprovisionar previamente una subred Proxy-Only (--purpose=REGIONAL_MANAGED_PROXY) en la región destino antes de crear la regla de reenvío o el backend service.',
      },
      {
        trap: 'Creer que un balanceador Passthrough modifica la IP origen',
        solution:
          'En Capa 4 Passthrough (Network Load Balancer), los paquetes se entregan directamente a la VM sin NAT; el backend ve la IP real del cliente exterior. Solo los proxies L7 reemplazan la IP origen.',
      },
      {
        trap: 'Confusión entre cool-down-period e initial-delay',
        solution:
          'cool-down-period pertenece a la política de autoescalado (espera antes de medir CPU); initial-delay pertenece al health check de autohealing del MIG (espera antes de reiniciar la VM).',
      },
    ],
    labs: [
      {
        id: 'lab-1',
        labNumber: 1,
        title: 'Configure a Passthrough Network Load Balancer',
        durationMinutes: 40,
        type: 'guided',
        description:
          'Aprende a configurar un balanceador de carga de red passthrough externo de Capa 4 (Network Load Balancer) que distribuye tráfico TCP entre instancias en la misma región mediante Target Pools y Forwarding Rules.',
        keyConcepts: [
          'Target Pools: Grupos regionales de instancias para balanceo de Capa 4.',
          'Forwarding Rules: Enrutamiento de IP y puerto público hacia el pool.',
          'Legacy HTTP Health Checks: Monitoreo periódico del puerto 80.',
          'Preservación de IP cliente nativa.',
        ],
        steps: [
          {
            id: 'lab1-step-1',
            stepNumber: 1,
            title: 'Crear instancias de backend web (www1 y www2)',
            description:
              'Aprovisiona dos instancias de Compute Engine con Apache preinstalado y scripts de inicio en us-central1-a.',
            command: `gcloud compute instances create www1 \\
    --zone=us-central1-a \\
    --tags=network-lb-tag \\
    --machine-type=e2-medium \\
    --metadata=startup-script='#!/bin/bash
        apt-get update
        apt-get install -y apache2
        systemctl restart apache2
        echo "Page served from www1" | tee /var/www/html/index.html'

gcloud compute instances create www2 \\
    --zone=us-central1-a \\
    --tags=network-lb-tag \\
    --machine-type=e2-medium \\
    --metadata=startup-script='#!/bin/bash
        apt-get update
        apt-get install -y apache2
        systemctl restart apache2
        echo "Page served from www2" | tee /var/www/html/index.html'`,
            tip: 'La etiqueta network-lb-tag vinculará las instancias a la regla de firewall en el siguiente paso.',
          },
          {
            id: 'lab1-step-2',
            stepNumber: 2,
            title: 'Crear regla de cortafuegos para tráfico HTTP',
            description:
              'Permite la entrada de tráfico TCP en el puerto 80 hacia las instancias identificadas con la etiqueta network-lb-tag.',
            command: `gcloud compute firewall-rules create www-firewall-network-lb \\
    --network=default \\
    --action=ALLOW \\
    --direction=INGRESS \\
    --rules=tcp:80 \\
    --target-tags=network-lb-tag`,
          },
          {
            id: 'lab1-step-3',
            stepNumber: 3,
            title: 'Configurar Health Check y Target Pool regional',
            description:
              'Crea el health check HTTP regional, inicializa el Target Pool y asocia las dos máquinas virtuales.',
            command: `gcloud compute http-health-checks create basic-check

gcloud compute target-pools create www-pool \\
    --region=us-central1 \\
    --http-health-check=basic-check

gcloud compute target-pools add-instances www-pool \\
    --instances=www1,www2 \\
    --instances-zone=us-central1-a`,
          },
          {
            id: 'lab1-step-4',
            stepNumber: 4,
            title: 'Crear la regla de reenvío regional y verificar tráfico',
            description:
              'Publica la regla de reenvío para exponer una dirección IP pública externa y prueba la alternancia entre servidores.',
            command: `gcloud compute forwarding-rules create www-rule \\
    --region=us-central1 \\
    --ports=80 \\
    --target-pool=www-pool

EXTERNAL_IP=$(gcloud compute forwarding-rules describe www-rule --region=us-central1 --format="value(IPAddress)")
curl -m 1 http://$EXTERNAL_IP`,
          },
        ],
      },
      {
        id: 'lab-2',
        labNumber: 2,
        title: 'Set Up Application Load Balancers',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Implementa un balanceador de carga global de Capa 7 (HTTP/HTTPS) con autoescalado dinámico mediante Managed Instance Groups (MIGs), Backend Services, URL Maps y Target Proxies.',
        keyConcepts: [
          'Instance Templates y Managed Instance Groups (MIGs).',
          'Named Ports (puertos nombrados) para mapeo lógico.',
          'Rangos de sondaje de Google: 130.211.0.0/22 y 35.191.0.0/16.',
          'Cadena L7: Forwarding Rule → Target Proxy → URL Map → Backend Service → MIG.',
        ],
        steps: [
          {
            id: 'lab2-step-1',
            stepNumber: 1,
            title: 'Crear plantilla de instancia y Managed Instance Group (MIG)',
            description:
              'Define la plantilla para los servidores web y genera un MIG zonal con 2 réplicas y puerto nombrado http:80.',
            command: `gcloud compute instance-templates create lb-backend-template \\
    --region=us-central1 \\
    --network=default \\
    --subnet=default \\
    --tags=allow-health-check \\
    --machine-type=e2-medium \\
    --metadata=startup-script='#!/bin/bash
        apt-get update
        apt-get install -y apache2
        systemctl restart apache2
        echo "HTTP Load Balancer Backend from $(hostname)" | tee /var/www/html/index.html'

gcloud compute instance-groups managed create lb-backend-group \\
    --template=lb-backend-template \\
    --size=2 \\
    --zone=us-central1-a

gcloud compute instance-groups managed set-named-ports lb-backend-group \\
    --named-ports=http:80 \\
    --zone=us-central1-a`,
          },
          {
            id: 'lab2-step-2',
            stepNumber: 2,
            title: 'Autorizar las sondas oficiales de Health Check de Google',
            description:
              'Crea la regla de cortafuegos que habilita a los verificadores de Google a consultar el estado del servicio web.',
            command: `gcloud compute firewall-rules create fw-allow-health-check \\
    --network=default \\
    --action=ALLOW \\
    --direction=INGRESS \\
    --source-ranges=130.211.0.0/22,35.191.0.0/16 \\
    --target-tags=allow-health-check \\
    --rules=tcp:80`,
            tip: 'Sin esta regla de firewall, los backends aparecerán en estado UNHEALTHY permanentemente.',
          },
          {
            id: 'lab2-step-3',
            stepNumber: 3,
            title: 'Crear Health Check y Backend Service global',
            description:
              'Inicializa el health check global, define el servicio de backend y asocia el grupo administrado.',
            command: `gcloud compute health-checks create http http-basic-check --port=80

gcloud compute backend-services create web-backend-service \\
    --protocol=HTTP \\
    --port-name=http \\
    --health-checks=http-basic-check \\
    --global

gcloud compute backend-services add-backend web-backend-service \\
    --instance-group=lb-backend-group \\
    --instance-group-zone=us-central1-a \\
    --balancing-mode=UTILIZATION \\
    --max-utilization=0.8 \\
    --global`,
          },
          {
            id: 'lab2-step-4',
            stepNumber: 4,
            title: 'Ensamblar URL Map, Target Proxy y Regla Global',
            description:
              'Construye la tubería de enrutamiento completa y expone la IP Anycast global.',
            command: `gcloud compute url-maps create web-map-http --default-service=web-backend-service

gcloud compute target-http-proxies create http-lb-proxy --url-map=web-map-http

gcloud compute forwarding-rules create http-content-rule \\
    --global \\
    --target-http-proxy=http-lb-proxy \\
    --ports=80`,
          },
        ],
      },
      {
        id: 'lab-3',
        labNumber: 3,
        title: 'Use an Internal Application Load Balancer',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Implementa un balanceador interno regional de Capa 7 dentro de una red VPC privada utilizando una subred Proxy-Only obligatoria y proxies Envoy gestionados.',
        keyConcepts: [
          'Proxy-Only Subnet (--purpose=REGIONAL_MANAGED_PROXY).',
          'Aislamiento privado: Tráfico HTTP/HTTPS sin IP pública.',
          'Esquema INTERNAL_MANAGED en Backend Services y Forwarding Rules.',
          'Pruebas privadas mediante VM cliente interna.',
        ],
        steps: [
          {
            id: 'lab3-step-1',
            stepNumber: 1,
            title: 'Aprovisionar la Subred Proxy-Only obligatoria',
            description:
              'Crea el espacio de direccionamiento IP exclusivo para los proxies Envoy regionales de Google.',
            command: `gcloud compute networks subnets create proxy-only-subnet \\
    --purpose=REGIONAL_MANAGED_PROXY \\
    --role=ACTIVE \\
    --region=us-central1 \\
    --network=default \\
    --range=10.129.0.0/23`,
            tip: 'No intentes crear VMs en esta subred; está reservada para el balanceador.',
          },
          {
            id: 'lab3-step-2',
            stepNumber: 2,
            title: 'Configurar cortafuegos para Proxies y Health Checks',
            description:
              'Permite el tráfico desde el rango de proxies (10.129.0.0/23) y desde los verificadores de Google hacia los backends internos.',
            command: `gcloud compute firewall-rules create fw-allow-ilb-proxy \\
    --network=default \\
    --action=ALLOW \\
    --direction=INGRESS \\
    --source-ranges=10.129.0.0/23 \\
    --target-tags=ilb-backend \\
    --rules=tcp:80,tcp:443

gcloud compute firewall-rules create fw-allow-ilb-health-check \\
    --network=default \\
    --action=ALLOW \\
    --direction=INGRESS \\
    --source-ranges=130.211.0.0/22,35.191.0.0/16 \\
    --target-tags=ilb-backend \\
    --rules=tcp:80`,
          },
          {
            id: 'lab3-step-3',
            stepNumber: 3,
            title: 'Crear plantilla e Instance Group privado',
            description:
              'Aprovisiona las máquinas virtuales internas etiquetadas como ilb-backend.',
            command: `gcloud compute instance-templates create ilb-backend-template \\
    --region=us-central1 \\
    --network=default \\
    --subnet=default \\
    --tags=ilb-backend \\
    --machine-type=e2-medium \\
    --metadata=startup-script='#!/bin/bash
        apt-get update
        apt-get install -y apache2
        systemctl restart apache2
        echo "Internal App Load Balancer Response from $(hostname)" | tee /var/www/html/index.html'

gcloud compute instance-groups managed create ilb-backend-group \\
    --template=ilb-backend-template \\
    --size=2 \\
    --zone=us-central1-a

gcloud compute instance-groups managed set-named-ports ilb-backend-group \\
    --named-ports=http:80 \\
    --zone=us-central1-a`,
          },
          {
            id: 'lab3-step-4',
            stepNumber: 4,
            title: 'Desplegar componentes del balanceador regional interno',
            description:
              'Configura el health check regional, el Backend Service con esquema INTERNAL_MANAGED y la regla interna con IP privada.',
            command: `gcloud compute health-checks create http ilb-health-check \\
    --region=us-central1 \\
    --port=80

gcloud compute backend-services create ilb-backend-service \\
    --load-balancing-scheme=INTERNAL_MANAGED \\
    --protocol=HTTP \\
    --health-checks=ilb-health-check \\
    --health-checks-region=us-central1 \\
    --region=us-central1

gcloud compute backend-services add-backend ilb-backend-service \\
    --instance-group=ilb-backend-group \\
    --instance-group-zone=us-central1-a \\
    --region=us-central1

gcloud compute url-maps create ilb-map --default-service=ilb-backend-service --region=us-central1

gcloud compute target-http-proxies create ilb-target-proxy --url-map=ilb-map --region=us-central1

gcloud compute forwarding-rules create ilb-forwarding-rule \\
    --load-balancing-scheme=INTERNAL_MANAGED \\
    --network=default \\
    --subnet=default \\
    --address=10.128.0.99 \\
    --ports=80 \\
    --target-http-proxy=ilb-target-proxy \\
    --target-http-proxy-region=us-central1 \\
    --region=us-central1`,
          },
        ],
      },
      {
        id: 'lab-4',
        labNumber: 4,
        title: 'Implement Load Balancing on Compute Engine — Challenge Lab',
        durationMinutes: 60,
        type: 'challenge',
        description:
          'Evaluación práctica en tiempo real (Lab ID: 613025). Resuelve un escenario de alta disponibilidad configurando plantillas, autoescalado de CPU en MIGs, cortafuegos de salud y un External Application Load Balancer sin asistencia paso a paso.',
        keyConcepts: [
          'Autoescalado reactivo con set-autoscaling (--target-cpu-utilization=0.8).',
          'Ensamblado completo bajo restricciones de tiempo y nombres fijos.',
          'Verificación de entrega en balanceo multi-instancia.',
        ],
        steps: [
          {
            id: 'lab4-step-1',
            stepNumber: 1,
            title: 'Definir variables de entorno del reto',
            description:
              'Establece las variables con los nombres exactos asignados por la consola de pruebas.',
            command: `export REGION="us-central1"
export ZONE="us-central1-a"
export TEMPLATE_NAME="lb-backend-template"
export MIG_NAME="lb-backend-group"
export HC_NAME="http-basic-check"
export BS_NAME="web-backend-service"
export URL_MAP_NAME="web-map-http"
export PROXY_NAME="http-lb-proxy"
export FW_NAME="fw-allow-health-check"`,
          },
          {
            id: 'lab4-step-2',
            stepNumber: 2,
            title: 'Ejecutar script integral de aprovisionamiento',
            description:
              'Aprovisiona la plantilla web, el MIG con autoescalado entre 2 y 5 réplicas, las reglas de firewall y el balanceador global.',
            command: `gcloud compute instance-templates create $TEMPLATE_NAME \\
    --region=$REGION \\
    --network=default \\
    --subnet=default \\
    --tags=allow-health-check \\
    --machine-type=e2-medium \\
    --metadata=startup-script='#!/bin/bash
        apt-get update
        apt-get install -y apache2
        systemctl restart apache2
        echo "Challenge Lab Completed on $(hostname)" | tee /var/www/html/index.html'

gcloud compute instance-groups managed create $MIG_NAME \\
    --template=$TEMPLATE_NAME \\
    --size=2 \\
    --zone=$ZONE

gcloud compute instance-groups managed set-named-ports $MIG_NAME \\
    --named-ports=http:80 \\
    --zone=$ZONE

gcloud compute instance-groups managed set-autoscaling $MIG_NAME \\
    --max-num-replicas=5 \\
    --min-num-replicas=2 \\
    --target-cpu-utilization=0.8 \\
    --cool-down-period=60 \\
    --zone=$ZONE

gcloud compute firewall-rules create $FW_NAME \\
    --network=default \\
    --action=ALLOW \\
    --direction=INGRESS \\
    --source-ranges=130.211.0.0/22,35.191.0.0/16 \\
    --target-tags=allow-health-check \\
    --rules=tcp:80

gcloud compute health-checks create http $HC_NAME --port=80

gcloud compute backend-services create $BS_NAME \\
    --protocol=HTTP \\
    --port-name=http \\
    --health-checks=$HC_NAME \\
    --global

gcloud compute backend-services add-backend $BS_NAME \\
    --instance-group=$MIG_NAME \\
    --instance-group-zone=$ZONE \\
    --balancing-mode=UTILIZATION \\
    --max-utilization=0.8 \\
    --global

gcloud compute url-maps create $URL_MAP_NAME --default-service=$BS_NAME
gcloud compute target-http-proxies create $PROXY_NAME --url-map=$URL_MAP_NAME
gcloud compute forwarding-rules create http-content-rule \\
    --global \\
    --target-http-proxy=$PROXY_NAME \\
    --ports=80`,
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'q1',
        question:
          '¿Cuál es la diferencia fundamental en arquitectura entre un External Application Load Balancer y un External Passthrough Network Load Balancer?',
        options: [
          'External Application actúa como proxy L7 (termina la conexión TCP en la infraestructura de Google y abre una nueva al backend); External Passthrough es de Capa 4 y enruta paquetes directamente a la VM sin terminación proxy.',
          'External Application no permite reglas de cortafuegos; External Passthrough exige Cloud Armor obligatoriamente.',
          'External Application es exclusivamente zonal; External Passthrough es global con dirección IP Anycast.',
          'External Application conserva la IP origen del cliente nativamente sin encabezados; External Passthrough utiliza NAT para ocultarla.',
        ],
        correctIndex: 0,
        explanation:
          'Los balanceadores de Capa 7 operan como proxies inversos que procesan HTTP/HTTPS y terminan la conexión TCP. Los balanceadores de Capa 4 Passthrough (basados en Maglev) entregan los paquetes TCP/UDP directamente al backend preservando la IP del cliente.',
        examTrapTip: 'Recuerda: Si el examen pregunta por "conservar IP cliente original sin encabezados HTTP", la respuesta es un balanceador Passthrough L4.',
      },
      {
        id: 'q2',
        question:
          'Al configurar un Internal Application Load Balancer en una subred de VPC, intentas crearlo pero la CLI devuelve un error de recurso obligatorio faltante. ¿Qué elemento falta aprovisionar?',
        options: [
          'Una subred de tipo Proxy-Only (--purpose=REGIONAL_MANAGED_PROXY) en la región destino.',
          'Un bucket de Cloud Storage para almacenar logs de acceso.',
          'Un certificado SSL gestionado por Google con validez global.',
          'Un túnel Cloud VPN activo hacia la red local.',
        ],
        correctIndex: 0,
        explanation:
          'Los balanceadores de aplicación internos regionales exigen una subred Proxy-Only dedicada para que los proxies Envoy gestionados obtengan direcciones IP privadas con las que comunicarse con los backends.',
      },
      {
        id: 'q3',
        question:
          '¿Por qué es indispensable incluir los rangos 130.211.0.0/22 y 35.191.0.0/16 en las reglas de cortafuegos de los backends de un HTTP Load Balancer?',
        options: [
          'Son los bloques CIDR oficiales desde donde operan los sondajes de verificación de estado (Health Checks) de Google Cloud.',
          'Son las direcciones IP asignadas a las cuentas de servicio de Compute Engine.',
          'Son los servidores DNS raíz que resuelven los nombres de dominio de la VPC.',
          'Son los rangos reservados para el tráfico de la consola web de Google Cloud.',
        ],
        correctIndex: 0,
        explanation:
          'Las sondas de health check de Google provienen de estos bloques IP. Si el firewall los bloquea, los backends se considerarán UNHEALTHY y el balanceador no les enviará tráfico.',
      },
      {
        id: 'q4',
        question:
          '¿Qué comando de la CLI gcloud permite asociar un puerto lógico (ej. http:80) a un Managed Instance Group para que el Backend Service pueda direccionar peticiones?',
        options: [
          'gcloud compute instance-groups managed set-named-ports <GRUPO> --named-ports=http:80',
          'gcloud compute forwarding-rules create --port-map=http:80',
          'gcloud compute firewall-rules update --open-named-port=http:80',
          'gcloud compute url-maps set-port <GRUPO> --port=80',
        ],
        correctIndex: 0,
        explanation:
          'El comando set-named-ports mapea el nombre lógico del puerto (declarado en el backend-service con --port-name) al puerto TCP físico en el que escuchan las instancias.',
      },
      {
        id: 'q5',
        question:
          'En un Managed Instance Group (MIG), ¿cuál es la diferencia funcional entre el parámetro --cool-down-period y el parámetro --initial-delay?',
        options: [
          '--cool-down-period le indica al autoescalador cuántos segundos esperar tras el inicio antes de medir métricas de CPU; --initial-delay le indica al health check de autohealing cuánto esperar antes de marcar una VM como fallida durante su arranque.',
          '--cool-down-period apaga las VMs en la noche; --initial-delay retrasa el tráfico entrante durante ataques DDoS.',
          '--cool-down-period es solo para balanceadores L4; --initial-delay es exclusivo de balanceadores L7.',
          'Son sinónimos intercambiables dentro de la configuración del Target Pool.',
        ],
        correctIndex: 0,
        explanation:
          'El cool-down-period previene escalados precipitados mientras la aplicación arranca. El initial-delay evita que el proceso de autorreparación (autohealing) reinicie innecesariamente una instancia que aún se encuentra ejecutando scripts de inicio.',
      },
      {
        id: 'q6',
        question:
          'Quieres diseñar una arquitectura web donde el tráfico hacia example.com/images/* se dirija a un grupo de VMs con almacenamiento optimizado y example.com/api/* a un grupo compute-optimized. ¿Qué objeto del balanceador administra esta lógica?',
        options: [
          'URL Map (Mapa de URL)',
          'Forwarding Rule (Regla de Reenvío)',
          'Target Pool',
          'Health Check',
        ],
        correctIndex: 0,
        explanation:
          'El URL Map evalúa el host y el path de la solicitud HTTP entrante y define reglas (pathMatchers) para despachar la petición al Backend Service correspondiente.',
      },
      {
        id: 'q7',
        question:
          'Un balanceador Passthrough Network Load Balancer entrega paquetes TCP a las máquinas backend. ¿Conserva este balanceador la dirección IP origen del cliente?',
        options: [
          'Sí, porque opera en Capa 4 sin terminación proxy ni traducción NAT en la IP fuente.',
          'No, sustituye la IP por la dirección del Google Front End.',
          'No, sustituye la IP por la IP privada de la regla de reenvío.',
          'Solo si la solicitud incluye un encabezado HTTP X-Forwarded-For.',
        ],
        correctIndex: 0,
        explanation:
          'Al ser passthrough de transporte directo, los paquetes conservan los encabezados IP originales del cliente.',
      },
      {
        id: 'q8',
        question:
          '¿Qué comando de la CLI gcloud se utiliza para actualizar la plantilla de un MIG existente e iniciar una actualización gradual sin caída de servicio (Rolling Update)?',
        options: [
          'gcloud compute instance-groups managed rolling-action start-update <MIG> --version=template=<PLANTILLA>',
          'gcloud compute instances replace <MIG> --force',
          'gcloud compute instance-groups recreate <MIG> --now',
          'gcloud compute templates deploy-all <MIG>',
        ],
        correctIndex: 0,
        explanation:
          'El subcomando rolling-action start-update permite orquestar reemplazos continuos controlando el número máximo de instancias no disponibles y el porcentaje de actualización.',
      },
      {
        id: 'q9',
        question:
          'Si un balanceador HTTP global no está entregando tráfico a las instancias de un MIG a pesar de que las VMs están encendidas y el servidor web activo, ¿cuál es la causa más probable?',
        options: [
          'Las instancias están en estado UNHEALTHY debido a una regla de cortafuegos faltante para los rangos de sondas de Google (130.211.0.0/22 y 35.191.0.0/16).',
          'El balanceador no tiene cuota asignada en Compute Engine.',
          'El navegador del usuario no tiene habilitado QUIC/HTTP3.',
          'La VPC no cuenta con un Cloud NAT activo.',
        ],
        correctIndex: 0,
        explanation:
          'Si el cortafuegos bloquea los sondajes periódicos de salud, el Backend Service asume que todas las instancias están caídas y no les envía tráfico.',
      },
      {
        id: 'q10',
        question:
          '¿Puede desplegarse una máquina virtual Compute Engine de usuario normal dentro de una subred creada con --purpose=REGIONAL_MANAGED_PROXY?',
        options: [
          'No, las subredes Proxy-Only están reservadas exclusivamente para los proxies Envoy regionales de Google Cloud.',
          'Sí, siempre y cuando la VM tenga instalada la extensión Ops Agent.',
          'Sí, pero únicamente si tiene una dirección IP estática pública.',
          'Sí, hasta un límite máximo de 5 instancias concurrentes.',
        ],
        correctIndex: 0,
        explanation:
          'Las subredes Proxy-Only no permiten la creación de instancias de usuario; su propósito exclusivo es proporcionar IPs internas a los proxies Envoy de los balanceadores regionales L7.',
      },
    ],
    glossary: [
      {
        term: 'Anycast IP',
        definition:
          'Dirección IP pública única asignada a balanceadores globales de Google Cloud que se anuncia desde múltiples puntos de presencia (PoPs) en el mundo, enrutando al usuario al punto más cercano.',
      },
      {
        term: 'Backend Service',
        definition:
          'Componente central de balanceo que agrupa backends (MIGs o NEGs), define el protocolo, las políticas de distribución de carga, tiempos de draining y las comprobaciones de estado.',
      },
      {
        term: 'Forwarding Rule',
        definition:
          'Regla de entrada que asocia una dirección IP y puerto con un Target Proxy (Capa 7) o un Target Pool / Backend Service (Capa 4).',
      },
      {
        term: 'Health Check',
        definition:
          'Mecanismo de sondeo periódico de Google Cloud hacia las instancias para asegurar que el servicio está activo antes de dirigirle peticiones.',
      },
      {
        term: 'Managed Instance Group (MIG)',
        definition:
          'Conjunto de máquinas virtuales idénticas creadas a partir de una plantilla común, que admite escalado automático, autorreparación y actualizaciones graduales.',
      },
      {
        term: 'Named Port',
        definition:
          'Nombre lógico asociado a un número de puerto en un grupo de instancias (ej. http:80), permitiendo que el Backend Service abstraiga la configuración física.',
      },
      {
        term: 'Passthrough Load Balancer',
        definition:
          'Balanceador de Capa 4 que entrega paquetes directamente a las VMs backend sin intermediación de proxy ni modificación de la IP origen del cliente.',
      },
      {
        term: 'Proxy-Only Subnet',
        definition:
          'Subred VPC reservada explícitamente para suministrar direcciones IP a los proxies Envoy gestionados que ejecutan los balanceadores regionales de aplicación.',
      },
      {
        term: 'Target HTTP Proxy',
        definition:
          'Componente de Capa 7 que recibe las peticiones del cliente y las contrasta contra el URL Map para dirigirlas al Backend Service correspondiente.',
      },
      {
        term: 'URL Map',
        definition:
          'Objeto de enrutamiento que define reglas basadas en hosts y rutas (paths) para dirigir solicitudes HTTP a diferentes servicios de backend.',
      },
    ],
  },
  {
    id: 'gcp-course-60',
    slug: 'google-cloud-fundamentals-core-infrastructure',
    templateId: '60',
    title: 'Google Cloud Fundamentals: Core Infrastructure',
    shortDescription:
      'Comprende los fundamentos de Google Cloud: jerarquía de recursos, IAM, redes VPC personalizadas, Compute Engine, almacenamiento en la nube (Cloud Storage, Cloud SQL, Spanner) y cómputo serverless con Cloud Run.',
    duration: '5 Horas 00 Minutos',
    level: 'Introductorio',
    category: 'Foundations & Core Infrastructure',
    badge: 'Google Cloud Core Course',
    overview:
      'El curso Google Cloud Fundamentals: Core Infrastructure establece los cimientos conceptuales y operativos indispensables para navegar, desplegar y gobernar soluciones en Google Cloud Platform. Estructurado en 7 objetivos clave oficiales, abarca el modelo de responsabilidad compartida, jerarquía organizacional, redes VPC personalizadas, Compute Engine, taxonomía de almacenamiento, GKE, cómputo serverless con Cloud Run y la asistencia operativa de Gemini mediante prompt engineering para el examen Associate Cloud Engineer.',
    videos: [
      {
        id: 'vid-60-1',
        title: 'Course Introduction',
        moduleName: 'Introducción al Curso',
        youtubeUrl: 'https://www.youtube.com/watch?v=xVmam01f4Fw',
        youtubeId: 'xVmam01f4Fw',
        duration: '2:02',
        summary:
          'Visión general del curso Google Cloud Fundamentals: Core Infrastructure. Presenta las cinco categorías de servicios de Google Cloud (cómputo, almacenamiento, big data, machine learning y servicios de aplicación) y define los siete objetivos clave de aprendizaje para la certificación ACE.',
        keyTakeaways: [
          '5 categorías fundamentales de Google Cloud: Cómputo, Almacenamiento, Big Data, Machine Learning y Servicios de Aplicación.',
          'Audiencia principal: Desarrolladores, SysOps, Ingenieros Cloud y Arquitectos de Soluciones orientados al examen ACE.',
          '7 objetivos de aprendizaje clave: Organización jerárquica, infraestructura básica, almacenamiento, GKE, serverless y optimización asistida por IA con Gemini.',
        ],
      },
      {
        id: 'vid-60-2',
        title: 'Cloud Computing Overview',
        moduleName: 'Módulo 1: Introducción a Google Cloud',
        youtubeUrl: 'https://www.youtube.com/watch?v=ph5hjgOAf40',
        youtubeId: 'ph5hjgOAf40',
        duration: '3:16',
        summary:
          'Definición formal de Cloud Computing según el NIST y evolución histórica en tres olas tecnológicas: desde la coubicación (colocation) y la virtualización tradicional hasta la tercera ola elástica y basada en contenedores de Google Cloud.',
        keyTakeaways: [
          '5 características esenciales de la nube (NIST): Autoservicio bajo demanda, acceso amplio a la red, asignación común de recursos (resource pooling), elasticidad rápida y servicio medido (pago por uso).',
          'Primera ola (Colocation): Ahorro financiero rentando espacio físico en lugar de construir centros de datos.',
          'Segunda ola (Virtualización): Servidores, discos y redes virtualizadas, pero manteniendo administración pesada de infraestructura.',
          'Tercera ola (Google Cloud): Arquitectura basada en contenedores, servicios completamente automatizados, escalabilidad elástica y enfoque de datos.',
        ],
      },
      {
        id: 'vid-60-3',
        title: 'IaaS and PaaS',
        moduleName: 'Módulo 1: Introducción a Google Cloud',
        youtubeUrl: 'https://www.youtube.com/watch?v=C7cb6kFhNmw',
        youtubeId: 'C7cb6kFhNmw',
        duration: '2:27',
        summary:
          'Comparación entre los modelos de servicio en la nube: Infrastructure as a Service (IaaS con Compute Engine) y Platform as a Service (PaaS con App Engine). Analiza la evolución hacia servicios serverless completamente gestionados (Cloud Run y Cloud Run Functions) y Software as a Service (SaaS con Google Workspace).',
        keyTakeaways: [
          'IaaS (Compute Engine): Aprovisiona recursos crudos de cómputo, almacenamiento y redes; se paga por los recursos reservados por adelantado.',
          'PaaS (App Engine): Enlaza código con librerías e infraestructura gestionada, enfocándose en la lógica de negocio; se paga por los recursos efectivamente utilizados.',
          'Serverless (Cloud Run & Cloud Run Functions): Elimina completamente la gestión de servidores y escala a cero; Cloud Run aloja contenedores de microservicios y Cloud Run Functions ejecuta código orientado a eventos.',
          'SaaS (Google Workspace): Entrega la pila completa de la aplicación en la nube para ser consumida directamente por usuarios finales a través de internet.',
        ],
      },
      {
        id: 'vid-60-4',
        title: 'The Google Cloud Network',
        moduleName: 'Módulo 1: Introducción a Google Cloud',
        youtubeUrl: 'https://www.youtube.com/watch?v=SDGJqKIE5yY',
        youtubeId: 'SDGJqKIE5yY',
        duration: '2:56',
        summary:
          'Explora la infraestructura de red global de Google Cloud: cables submarinos de alta velocidad, más de 100 nodos de caché perimetrales (PoPs), 7 regiones geográficas mundiales, zonas independientes de disponibilidad y arquitecturas multi-región para alta disponibilidad y baja latencia.',
        keyTakeaways: [
          'Red privada global: Enlaces dedicados de fibra óptica y cables submarinos que maximizan el throughput y minimizan la latencia evitando la Internet pública.',
          'Puntos de presencia (PoPs): Más de 100 nodos de caché de contenido perimetral para acelerar la entrega estática (Cloud CDN) y terminación Anycast IP.',
          'Regiones vs Zonas: Las regiones son áreas geográficas independientes compuestas por al menos 3 zonas; las zonas son dominios de aislamiento de fallos eléctricos y de hardware.',
          'Arquitecturas Multi-Región: Replicación síncrona en múltiples regiones para servicios críticos como Cloud Spanner o Cloud Storage Multi-Regional.',
        ],
      },
      {
        id: 'vid-60-5',
        title: 'Environmental Impact',
        moduleName: 'Módulo 1: Introducción a Google Cloud',
        youtubeUrl: 'https://www.youtube.com/watch?v=MwZiq-DRGFo',
        youtubeId: 'MwZiq-DRGFo',
        duration: '1:31',
        summary:
          'Sostenibilidad y eficiencia energética en los centros de datos de Google Cloud. Examina la certificación ambiental ISO 14001, la refrigeración con agua de mar en Hamina (Finlandia), la neutralidad de carbono y la meta 2030 de energía 100% libre de carbono (CFE).',
        keyTakeaways: [
          'Eficiencia de centros de datos: Los datacenters representan ~2% de la electricidad mundial; Google fue el primero en obtener la certificación ISO 14001.',
          'Refrigeración marina ecológica: El centro de datos de Hamina en Finlandia emplea agua de mar para reducir dramáticamente el consumo energético.',
          'Meta Carbon-Free Energy 2030: Operar con energía 100% libre de carbono (CFE) las 24 horas del día, los 7 días de la semana.',
          'Criterio de arquitectura ACE: Evaluación del indicador CFE% al seleccionar regiones en el diseño de infraestructura.',
        ],
      },
      {
        id: 'vid-60-6',
        title: 'Security',
        moduleName: 'Módulo 1: Introducción a Google Cloud',
        youtubeUrl: 'https://www.youtube.com/watch?v=BggWZl8qTzk',
        youtubeId: 'BggWZl8qTzk',
        duration: '5:41',
        summary:
          'Arquitectura integral de seguridad de Google Cloud organizada en 6 capas progresivas: infraestructura de hardware (chips Titan y Secure Boot), despliegue de servicios (RPC cifrado), identidad (desafíos adaptativos y llaves U2F), almacenamiento (cifrado en reposo por defecto), comunicación por internet (Google Front End y protección DoS) y seguridad operacional (Red Team y revisión de código por dos pares).',
        keyTakeaways: [
          'Capa de Hardware: Chips de seguridad propietarios Titan y validación criptográfica Secure Boot de la BIOS, kernel y SO base.',
          'Capa de Despliegue: Cifrado automático por defecto de todo el tráfico RPC entre centros de datos.',
          'Capa de Identidad: Desafíos contextuales por riesgo y obligatoriedad de llaves físicas de seguridad U2F.',
          'Capa de Almacenamiento: Cifrado en reposo por defecto (AES-256) antes de la escritura física y cifrado por hardware en discos.',
          'Capa de Internet: Terminación TLS con Perfect Forward Secrecy en el Google Front End (GFE) y absorción masiva de ataques DoS/DDoS.',
          'Capa Operacional: Auditorías continuas con Red Team, reducción de privilegios internos y revisión obligatoria por dos pares.',
        ],
      },
      {
        id: 'vid-60-7',
        title: 'Open Source Ecosystems',
        moduleName: 'Módulo 1: Introducción a Google Cloud',
        youtubeUrl: 'https://www.youtube.com/watch?v=gYZGSrNffF8',
        youtubeId: 'gYZGSrNffF8',
        duration: '0:56',
        summary:
          'Estrategia de código abierto e interoperabilidad en Google Cloud para prevenir el bloqueo de proveedor (vendor lock-in). Destaca Kubernetes y GKE para portabilidad de microservicios, TensorFlow para inteligencia artificial y Google Cloud Observability para monitorizar cargas híbridas y multinube.',
        keyTakeaways: [
          'Prevención de Vendor Lock-in: Publicación de software con licencias abiertas para permitir portabilidad total a otras nubes o entornos locales.',
          'Kubernetes & GKE: Estándar de la industria en orquestación de contenedores creado por Google y transferido a la CNCF.',
          'TensorFlow: Ecosistema libre y abierto líder para entrenamiento y despliegue de modelos de Machine Learning.',
          'Google Cloud Observability: Monitorización y diagnóstico centralizado que abarca cargas de trabajo en GCP, AWS y on-premises.',
        ],
      },
      {
        id: 'vid-60-8',
        title: 'Pricing and Billing',
        moduleName: 'Módulo 1: Introducción a Google Cloud',
        youtubeUrl: 'https://www.youtube.com/watch?v=OTD61ZfnO28',
        youtubeId: 'OTD61ZfnO28',
        duration: '3:20',
        summary:
          'Estructura de precios, modelos de facturación y gobernanza financiera en Google Cloud. Explica la facturación por segundo en Compute Engine y GKE, descuentos por uso continuo (SUD automáticos > 25%), Custom Machine Types, presupuestos con alertas y cuotas de proyecto (Rate Quotas vs Allocation Quotas).',
        keyTakeaways: [
          'Facturación por segundo: Aplicada en Compute Engine, GKE, Dataproc y App Engine Flex, optimizando el coste por segundo real de consumo.',
          'Sustained-Use Discounts (SUD): Descuentos automáticos de hasta el 30% aplicados al ejecutar VMs durante más del 25% del mes sin contratos.',
          'Custom Machine Types: Permite configurar cantidades exactas de vCPU y memoria para ajustar milimétricamente el presupuesto.',
          'Presupuestos y Alertas: Se configuran en la cuenta de facturación o proyecto con alertas típicas al 50%, 90% y 100% (¡las alertas NO apagan recursos automáticamente!).',
          'Cuotas de proyecto: Rate Quotas (límite de llamadas API con reinicio periódico) y Allocation Quotas (número máximo de recursos como 15 VPCs por proyecto).',
        ],
      },
      {
        id: 'vid-60-9',
        title: 'Google Cloud Resource Hierarchy',
        moduleName: 'Módulo 2: Recursos y Acceso en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=ecVv1L_TEo8',
        youtubeId: 'ecVv1L_TEo8',
        duration: '5:25',
        summary:
          'Estructura funcional de 4 niveles en Google Cloud: Recursos, Proyectos, Carpetas y Nodo de Organización. Detalla la herencia descendente de políticas de IAM, los tres identificadores de proyecto (ID inmutable, Nombre mutable, Número generado por Google), la API Resource Manager y la creación del nodo organización vía Google Workspace o Cloud Identity.',
        keyTakeaways: [
          '4 niveles jerárquicos (de abajo hacia arriba): Recursos → Proyectos → Carpetas (opcionales) → Nodo de Organización.',
          'Herencia descendente de políticas: Las políticas aplicadas a una carpeta u organización se heredan automáticamente en todos los proyectos y recursos subordinados (herencia aditiva e irrevocable en niveles inferiores).',
          'Identificadores de proyecto: Project ID (globalmente único e inmutable), Project Name (creado por el usuario, mutable, no requiere ser único) y Project Number (número asignado internamente por Google).',
          'Resource Manager API: Herramienta programática (RPC y REST) para listar, crear, actualizar, eliminar y recuperar (undelete) proyectos eliminados.',
          'Carpetas (Folders): Permiten agrupar proyectos por departamento o entorno (dev/prod) y delegar derechos administrativos a equipos independientes.',
          'Nodo de Organización (Organization Node): Nodo raíz del que cuelgan todas las carpetas y proyectos; roles clave incluyen Organization Policy Administrator y Project Creator. Se genera automáticamente con Google Workspace o mediante Cloud Identity.',
        ],
      },
      {
        id: 'vid-60-10',
        title: 'Identity and Access Management (IAM)',
        moduleName: 'Módulo 2: Recursos y Acceso en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=Di1T4RyO9yg',
        youtubeId: 'Di1T4RyO9yg',
        duration: '4:23',
        summary:
          'Control de acceso con Identity and Access Management (IAM). Define quién (principal: usuario, grupo, service account o dominio de Cloud Identity) puede hacer qué (roles con permisos agrupados) sobre cuáles recursos. Profundiza en políticas Deny (evaluadas antes que las Allow), roles básicos (Owner, Editor, Viewer, Billing Admin), roles predefinidos y roles personalizados bajo el principio de mínimo privilegio con sus restricciones de nivel.',
        keyTakeaways: [
          'Definición de IAM: Quién (Principal: cuenta Google, grupo, service account, dominio Cloud Identity) + Puede hacer qué (Rol: conjunto de permisos) + Sobre cuál recurso.',
          'Reglas Deny: IAM siempre evalúa las políticas Deny antes que las políticas Allow; si existe una regla Deny coincidente, el acceso se bloquea independientemente de los roles concedidos.',
          'Roles Básicos / Primitivos: Owner, Editor, Viewer y Billing Administrator. Tienen alcance amplio a nivel de proyecto (desaconsejados para entornos con datos sensibles por violar el principio de mínimo privilegio).',
          'Roles Predefinidos: Ofrecidos y mantenidos por Google para servicios específicos (ej. roles/compute.instanceAdmin). Se pueden aplicar a nivel de Organización, Carpeta o Proyecto.',
          'Roles Personalizados (Custom Roles): Diseñados para mínimo privilegio estricto (ej. permitir iniciar/detener VMs sin reconfigurarlas).',
          'Regla de oro ACE para Custom Roles: Solo se pueden aplicar a nivel de Proyecto o de Organización; NUNCA a nivel de Carpeta (Folder).',
        ],
      },
      {
        id: 'vid-60-11',
        title: 'Service Accounts',
        moduleName: 'Módulo 2: Recursos y Acceso en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=xoo5NfLqePY',
        youtubeId: 'xoo5NfLqePY',
        duration: '1:40',
        summary:
          'Autenticación y autorización máquina a máquina mediante Service Accounts. Permiten a las instancias de Compute Engine y aplicaciones acceder a servicios de Google Cloud (como Cloud Storage) sin intervención humana ni contraseñas. Explora su doble naturaleza fundamental: una Service Account es a la vez una Identidad (principal) y un Recurso asegurable con políticas IAM propias.',
        keyTakeaways: [
          'Doble naturaleza crítica en el examen ACE: Una Service Account actúa como IDENTIDAD (se le otorgan roles sobre recursos como Storage) y simultáneamente como RECURSO (se le adjuntan políticas de IAM para gobernar quién puede usarla o impersonarla).',
          'Identificador y autenticación: Se identifican mediante formato de correo electrónico (@<proyecto>.iam.gserviceaccount.com) y utilizan llaves criptográficas o tokens efímeros OAuth2 provistos por el servidor de metadatos de la VM, nunca contraseñas en código.',
          'Gobernanza de cuentas de servicio: Usuarios como administradores pueden tener roles como roles/iam.serviceAccountUser (para adjuntarla a VMs o actuar como ella) o Service Account Admin/Viewer (para listar y auditar).',
          'Eliminación de credenciales estáticas: Las mejores prácticas de Google Cloud exigen vincular service accounts a VMs en lugar de incrustar credenciales o claves privadas en discos locales.',
        ],
      },
      {
        id: 'vid-60-12',
        title: 'Cloud Identity',
        moduleName: 'Módulo 2: Recursos y Acceso en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=EZccX9nFaiI',
        youtubeId: 'EZccX9nFaiI',
        duration: '1:15',
        summary:
          'Gestión centralizada de identidades con Cloud Identity (IDaaS). Resuelve los riesgos de usar cuentas personales @gmail.com permitiendo a las organizaciones gobernar usuarios y grupos desde Google Admin Console, sincronizar con Active Directory o LDAP existente, y revocar accesos de inmediato cuando un empleado abandona la empresa.',
        keyTakeaways: [
          'IDaaS (Identity as a Service): Plataforma para gestionar usuarios, grupos y políticas de acceso mediante la consola Google Admin Console (admin.google.com).',
          'Riesgo de cuentas @gmail.com personales: Sin Cloud Identity, no existe desaprovisionamiento centralizado; si un colaborador sale de la empresa, retiene acceso a los recursos.',
          'Federación con Active Directory y LDAP: Permite a los usuarios acceder a Google Cloud con sus credenciales corporativas habituales usando Google Cloud Directory Sync (GCDS) y SAML 2.0 para Single Sign-On (SSO).',
          'Ediciones Free vs Premium: La edición Free incluye gestión básica de identidades y MFA; la edición Premium añade gestión de dispositivos móviles (MDM), acceso contextual y reglas avanzadas.',
          'Integración con Google Workspace: Si la organización ya utiliza Google Workspace, la infraestructura de Cloud Identity ya se encuentra integrada y habilitada en su consola de administración.',
        ],
      },
      {
        id: 'vid-60-13',
        title: 'Interacting with Google Cloud',
        moduleName: 'Módulo 2: Recursos y Acceso en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=lkchDTTMrZ8',
        youtubeId: 'lkchDTTMrZ8',
        duration: '3:40',
        summary:
          'Las 4 formas fundamentales de acceder e interactuar con Google Cloud: Google Cloud Console (GUI web con SSH en navegador y presupuestos), Google Cloud SDK y Cloud Shell (entorno Debian con 5 GB de almacenamiento persistente en $HOME y gcloud preinstalado), APIs REST con Google APIs Explorer y Client Libraries en 8 lenguajes, y la aplicación móvil Google Cloud App para supervisión, alertas e incidencias.',
        keyTakeaways: [
          'Google Cloud Console (Web GUI): Interfaz gráfica para desplegar, escalar y diagnosticar recursos, con buscador global, terminal SSH web para VMs y gestión de presupuestos.',
          'Google Cloud SDK: Suite de herramientas CLI alojadas en el directorio bin/ (incluye gcloud para infraestructura y bq para BigQuery).',
          'Cloud Shell (Pregunta obligada ACE): Entorno Linux Debian efímero pero con 5 GB de almacenamiento persistente en el directorio $HOME, pre-autenticado con las credenciales del usuario y con el SDK actualizado listo para usar sin instalación local.',
          'APIs & Client Libraries: Google APIs Explorer para probar endpoints de forma interactiva en la consola; librerías idiomáticas oficiales Cloud Client Libraries en 8 lenguajes (Java, Python, PHP, C#, Go, Node.js, Ruby, C++).',
          'Google Cloud Mobile App: Permite encender/apagar VMs de Compute Engine y bases de datos Cloud SQL, conectar por SSH a VMs, inspeccionar métricas y alertas de presupuesto, y gestionar App Engine (reversión de versiones y división de tráfico).',
        ],
      },
      {
        id: 'vid-60-14',
        title: 'Virtual Private Cloud networking',
        moduleName: 'Módulo 3: Máquinas Virtuales y Redes en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=SFRCZvJN650',
        youtubeId: 'SFRCZvJN650',
        duration: '2:17',
        summary:
          'Fundamentos de la red Virtual Private Cloud (VPC) en Google Cloud: arquitectura privada aislada sobre nube pública global, alcance global nativo de las redes VPC, subredes regionales que abarcan todas las zonas de una región, comunicación interna entre VMs en distintas zonas de una misma subred, expansión dinámica del rango CIDR sin afectar instancias en ejecución y control mediante reglas de cortafuegos y rutas estáticas.',
        keyTakeaways: [
          'VPC con Alcance Global (Global Scope): Las redes VPC en Google Cloud no están confinadas a una sola región; son recursos globales que interconectan servicios en todo el mundo sin necesidad de túneles VPN inter-región dentro del mismo proyecto.',
          'Subredes Regionales Multi-Zonales: Cada subred pertenece a una región geográfica concreta, pero abarca de forma transparente todas las zonas de disponibilidad de dicha región.',
          'Instancias en Distintas Zonas en la Misma Subred: Máquinas virtuales ubicadas en zonas físicas diferentes (ej. us-east1-b y us-east1-c) pueden ser vecinas en la misma subred e IP interna, facilitando alta disponibilidad sin complejidad de enrutamiento.',
          'Expansión Dinámica de Espacio IP (Subnet Expansion): El rango de direcciones IP de una subred puede incrementarse (expandirse a un prefijo de máscara menor como /24 -> /20) en caliente sin reiniciar ni interrumpir las VMs activas. Regla ACE: Solo se puede agrandar, nunca encoger.',
          'Aislamiento y Reglas de Cortafuegos: Reglas de firewall con estado (stateful) aplicables por etiquetas de red (network tags), cuentas de servicio o rangos CIDR para segmentar el tráfico con precisión.',
        ],
      },
      {
        id: 'vid-60-15',
        title: 'Compute Engine',
        moduleName: 'Módulo 3: Máquinas Virtuales y Redes en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=90pyGSKyPDQ',
        youtubeId: '90pyGSKyPDQ',
        duration: '3:45',
        summary:
          'Exploración integral de Compute Engine como solución de Infraestructura como Servicio (IaaS) en Google Cloud: aprovisionamiento de máquinas virtuales (Linux, Windows o imágenes personalizadas), despliegues con un clic mediante Cloud Marketplace, alto rendimiento por defecto con Persistent Disks, dimensionamiento a medida con Custom Machine Types y las cuatro palancas clave de facturación y optimización de costes (por segundo, Sustained-Use Discounts automáticos, Committed-Use Discounts por 1/3 años y Spot VMs con hasta 90% de ahorro).',
        keyTakeaways: [
          'Compute Engine IaaS: Capacidad de cómputo elástica con control total del sistema operativo y configuración de hardware virtualizado sin inversión inicial de capital (CapEx -> OpEx).',
          'Sustained-Use Discounts (SUD): Descuentos automáticos aplicados por Compute Engine cuando una VM se ejecuta por más del 25% de un mes de facturación, sin necesidad de compromiso previo.',
          'Committed-Use Discounts (CUD): Descuentos de hasta el 57% para cargas de trabajo predecibles y continuas a cambio de compromisos de uso a 1 o 3 años.',
          'Spot VMs vs Preemptible (Pregunta Crítica ACE): Las Spot VMs ofrecen hasta un 90% de ahorro y NO tienen el límite de 24 horas que tenían las Preemptible clásicas. Pueden correr indefinidamente siempre que haya capacidad excedente, con una notificación de revocación previa de 30 segundos si Google necesita la capacidad.',
          'Custom Machine Types: Permite seleccionar la cantidad exacta de vCPUs y memoria RAM requeridas por la aplicación, evitando pagar por recursos sobredimensionados de familias estándar.',
        ],
      },
      {
        id: 'vid-60-16',
        title: 'Scaling virtual machines',
        moduleName: 'Módulo 3: Máquinas Virtuales y Redes en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=YQK8u563me4',
        youtubeId: 'YQK8u563me4',
        duration: '1:15',
        summary:
          'Mecanismos de escalado y elasticidad en Compute Engine: autoscaling dinámico basado en métricas de carga, integración obligatoria con Cloud Load Balancing en Google VPC para distribuir tráfico, contraste arquitectónico entre Scale-out (escalado horizontal recomendado) y Scale-up (escalado vertical con VMs gigantes para bases de datos en memoria), y la restricción de cuotas de vCPU dependientes de la zona (zone-dependent quotas) que rigen el dimensionamiento de las familias de máquinas.',
        keyTakeaways: [
          'Autoscaling en Compute Engine: Agrega o retira instancias automáticamente según la carga (uso de CPU, capacidad de balanceo de carga o métricas de Cloud Monitoring).',
          'Sinergia con Cloud Load Balancing: El escalado horizontal requiere balanceo de carga en VPC para repartir el tráfico entrante uniformemente y dirigir peticiones solo a VMs saludables.',
          'Scale-out vs Scale-up: Aunque Compute Engine permite configurar VMs masivas (cientos de vCPUs y terabytes de RAM para analítica y bases de datos en memoria), el enfoque recomendado y estándar en Google Cloud es el escalado horizontal (scale-out) con grupos de instancias para maximizar resiliencia y optimizar costes.',
          'Familias de Máquinas y Cuotas por Zona (Regla ACE): El límite de vCPUs por VM está ligado a su familia de máquina y fuertemente condicionado por la cuota asignada al proyecto en cada zona específica (zone-dependent quota).',
        ],
      },
      {
        id: 'vid-60-17',
        title: 'Important VPC compatibilities',
        moduleName: 'Módulo 3: Máquinas Virtuales y Redes en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=UtNlJbm8s2Q',
        youtubeId: 'UtNlJbm8s2Q',
        duration: '1:30',
        summary:
          'Capacidades clave de compatibilidad e interconexión en Google Virtual Private Cloud (VPC): tablas de enrutamiento distribuidas nativas sin routers virtuales ni físicos, cortafuegos global con estado y filtrado flexible mediante Network Tags, comunicación privada inter-VPC con VPC Network Peering (no transitivo) y arquitectura empresarial centralizada con Shared VPC (separación de Host Project administrado por redes y Service Projects para desarrolladores con roles IAM granulares).',
        keyTakeaways: [
          'Enrutamiento Nativo sin Routers: Las VPCs disponen de tablas de enrutamiento globales automáticas que reenvían tráfico internamente entre instancias, subredes y zonas sin requerir IP externa.',
          'Firewall Global y Network Tags: Reglas de firewall con estado aplicadas a nivel de red virtual que permiten filtrar tráfico entrante y saliente por etiquetas de red (ej. permitir HTTP/HTTPS solo a VMs con tag "web") o por Service Accounts.',
          'VPC Network Peering: Interconecta directamente dos redes VPC para intercambiar tráfico interno privado con mínima latencia sin pasar por internet. Regla ACE: Es no transitivo y los rangos CIDR no deben solaparse.',
          'Shared VPC (VPC Compartida): Permite a una organización designar un Host Project que posee la red y subredes, y asociar Service Projects donde los desarrolladores despliegan instancias usando el rol compute.networkUser sin poder alterar la arquitectura de red ni los firewalls.',
        ],
      },
      {
        id: 'vid-60-18',
        title: 'Cloud Load Balancing',
        moduleName: 'Módulo 3: Máquinas Virtuales y Redes en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=HWJQ3LNagXc',
        youtubeId: 'HWJQ3LNagXc',
        duration: '2:55',
        summary:
          'Fundamentos de Cloud Load Balancing en Google Cloud: servicio distribuido definido por software (SDN) sin máquinas virtuales que administrar y sin necesidad de pre-calentamiento (no pre-warming), failover multi-región automático con IP Anycast global única, Application Load Balancers (Capa 7 HTTP/HTTPS como reverse proxy con enrutamiento de contenido) y Network Load Balancers (Capa 4 divididos en Proxy para terminación TCP/SSL y Passthrough para preservación de IP origen del cliente y Direct Server Return).',
        keyTakeaways: [
          'Sin Pre-calentamiento (No Pre-warming): Cloud Load Balancing escala de manera instantánea ante aumentos súbitos de carga sin necesidad de solicitar tickets de calentamiento previo a Google.',
          'Failover Multi-Región Automático: Provee una única dirección IP Anycast global que redirige el tráfico fraccionalmente hacia regiones sanas si los backends locales se degradan.',
          'Application Load Balancers (L7): Operan como reverse proxies a nivel de aplicación (HTTP/HTTPS) soportando enrutamiento por URL, terminación SSL administrada y backends externos o internos.',
          'Proxy vs Passthrough Network Load Balancers (L4): Los Proxy NLBs terminan la conexión TCP/SSL y admiten backends híbridos (NEGs); los Passthrough NLBs no alteran los paquetes, preservando la IP origen del cliente con Direct Server Return (DSR).',
        ],
      },
      {
        id: 'vid-60-19',
        title: 'Cloud DNS and Cloud CDN',
        moduleName: 'Módulo 3: Máquinas Virtuales y Redes en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=TYB1cur47mk',
        youtubeId: 'TYB1cur47mk',
        duration: '1:45',
        summary:
          'Servicios de aceleración y resolución de red en Google Cloud: Cloud DNS como servicio autoritativo global 100% gestionado (Anycast con 100% SLA, zonas públicas y privadas programables vía CLI, API y consola) y Cloud CDN para acelerar la entrega de contenido web estático y dinámico mediante Edge Caches en más de 100 PoPs de Google, reduciendo latencia, aliviando la carga en servidores de origen y ahorrando en costes de egress con activación directa sobre External Application Load Balancers.',
        keyTakeaways: [
          'Cloud DNS Autoritativo (100% SLA): A diferencia de 8.8.8.8 (resolvedor recursivo público), Cloud DNS aloja las zonas y registros autoritativos de tus aplicaciones sobre la red Anycast mundial de Google.',
          'Zonas Públicas vs Privadas: Soporta zonas públicas visibles en internet y zonas privadas restringidas a redes VPC específicas para resolver nombres de dominios internos sin exponer IPs.',
          'Cloud CDN y Edge Caching: Almacena en caché contenido estático y dinámico en los más de 100 puntos de presencia (PoPs) globales de Google para minimizar la latencia del cliente.',
          'Descarga de Origen y Ahorro en Egress: Alivia la carga en instancias Compute Engine / Cloud Storage y reduce significativamente los costes de transferencia de datos de salida.',
          'Habilitación con 1 Clic y CDN Interconnect: Se activa con una sola casilla de verificación en el backend service de un External ALB, y soporta CDN Interconnect para clientes con CDNs de terceros.',
        ],
      },
      {
        id: 'vid-60-20',
        title: 'Connecting networks to Google VPC',
        moduleName: 'Módulo 3: Máquinas Virtuales y Redes en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=g24UStCvpQg',
        youtubeId: 'g24UStCvpQg',
        duration: '5:45',
        summary:
          'Opciones de interconexión híbrida y multi-cloud con Google Virtual Private Cloud (VPC): Cloud VPN con Cloud Router para enrutamiento dinámico BGP sobre túneles IPsec, Direct Peering y Carrier Peering para acceso optimizado a IPs públicas de Google (sin SLA), Dedicated Interconnect (circuitos directos de 10G/100G) y Partner Interconnect (circuitos sub-10G a través de proveedores) para tráfico privado RFC 1918 con hasta 99.99% de SLA, y Cross-Cloud Interconnect para enlaces directos con AWS, Azure u otros proveedores cloud sin hardware intermedio.',
        keyTakeaways: [
          'Cloud VPN y Cloud Router (BGP): Proporciona conectividad privada sobre internet mediante IPsec; Cloud Router intercambia rutas dinámicamente con BGP, propagando nuevas subredes automáticamente sin intervención manual ni cortes.',
          'Direct vs Carrier Peering (Sin SLA): Conexión directa a IPs públicas de Google (Workspace y APIs). No da acceso a IPs privadas de VPCs y carece de SLA por parte de Google.',
          'Dedicated Interconnect (10G/100G): Conexión de fibra física directa en colocación; garantiza hasta 99.99% SLA en topología de alta disponibilidad recomendada con 4 circuitos en 2 áreas metropolitanas.',
          'Partner Interconnect (Sub-10G): Extensión de VPC mediante un operador asociado, ideal para empresas sin presencia física en colocaciones de Google o con demandas de 50 Mbps a 10 Gbps.',
          'Cross-Cloud Interconnect: Enlace físico dedicado gestionado por Google entre su red y la de otro proveedor cloud (AWS/Azure) con capacidades de 10G o 100G.',
        ],
      },
      {
        id: 'vid-60-21',
        title: 'Google Cloud storage options',
        moduleName: 'Módulo 4: Almacenamiento en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=8Dn-RAP7fzA',
        youtubeId: '8Dn-RAP7fzA',
        duration: '0:45',
        summary:
          'Apertura del Módulo 4 de Almacenamiento en Google Cloud. Clasificación integral de soluciones según el tipo de datos (estructurados, no estructurados, relacionales, transaccionales y analíticos) y presentación de los 5 servicios núcleo: Cloud Storage (objetos y binarios no estructurados), Cloud SQL (bases de datos relacionales gestionadas MySQL/PostgreSQL/SQL Server), Cloud Spanner (base de datos relacional global con consistencia fuerte y autoescalado horizontal ilimitado), Firestore (base de datos de documentos NoSQL en tiempo real serverless) y Cloud Bigtable (base de datos NoSQL columnar de baja latencia para analítica masiva y series temporales).',
        keyTakeaways: [
          'Taxonomía Universal de Datos: Google Cloud ofrece soluciones optimizadas para datos estructurados (tablas/documentos), no estructurados (archivos binarios/multimedia), relacionales (SQL), transaccionales (ACID) y analíticos (series temporales/grandes volúmenes).',
          'Los 5 Servicios Núcleo: Cloud Storage (objetos), Cloud SQL (relacional regional), Cloud Spanner (relacional global masivo), Firestore (documentos NoSQL para apps móviles/web) y Cloud Bigtable (NoSQL columnar sub-10ms).',
          'Persistencia Políglota (Polyglot Persistence): Las arquitecturas empresariales combinan múltiples motores de almacenamiento complementarios para maximizar eficiencia de coste y rendimiento técnico.',
          'Regla de Decisión para el Examen ACE: Diferenciar entre datos no estructurados (Cloud Storage), relacionales con transacciones ACID (Cloud SQL vs Spanner), documentos en tiempo real (Firestore) y petabytes analíticos de baja latencia (Bigtable).',
        ],
      },
      {
        id: 'vid-60-22',
        title: 'Cloud Storage',
        moduleName: 'Módulo 4: Almacenamiento en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=pLMkOa4FbwI',
        youtubeId: 'pLMkOa4FbwI',
        duration: '4:23',
        summary:
          'Arquitectura y fundamentos de Cloud Storage como solución totalmente gestionada de almacenamiento de objetos (BLOBs) de alta durabilidad y disponibilidad. Diferenciación entre almacenamiento de objetos (paquetes con datos binarios, metadatos y clave URL global única), almacenamiento en bloques y sistemas de archivos. Organización en buckets con nombres únicos a nivel mundial y selección de ubicación geográfica para minimizar latencia. Inmutabilidad de los objetos y gestión de versiones (Object Versioning para registro histórico, restauración y eliminación selectiva). Mecanismos de seguridad y control de accesos: IAM (herencia de proyecto a bucket a objeto con Uniform Bucket-Level Access) vs ACLs (granularidad por objeto con scope y permission). Políticas de ciclo de vida (Object Lifecycle Management) para optimizar costes automáticamente eliminando versiones antiguas o transicionando clases.',
        keyTakeaways: [
          'Almacenamiento de Objetos vs Bloques vs Archivos: Los objetos son paquetes de datos binarios, metadatos y una clave única en formato URL, a diferencia de los bloques de disco formateados o las jerarquías de directorios compartidos.',
          'Buckets con Espacio de Nombres Global Único: Los buckets deben tener nombres únicos en todo Google Cloud a escala mundial y su ubicación geográfica debe seleccionarse estratégicamente para minimizar la latencia de acceso de los usuarios.',
          'Inmutabilidad y Object Versioning: Los objetos no se editan in-situ; las modificaciones crean versiones. Por defecto se sobrescriben, pero al activar Object Versioning se preserva el historial de cambios, permitiendo restaurar o listar versiones anteriores.',
          'Control de Acceso: IAM vs ACLs: Para la mayoría de los casos se recomienda IAM con Uniform Bucket-Level Access (UBLA), donde las políticas se heredan por jerarquía. Las ACLs se reservan para control fino por objeto individual mediante scope y permission.',
          'Políticas de Ciclo de Vida (Lifecycle Management): Automatizan la eliminación o degradación de clases de objetos basándose en condiciones como antigüedad (age > 365 días), fecha de creación o retención de un número específico de versiones.',
        ],
      },
      {
        id: 'vid-60-23',
        title: 'Cloud Storage: Storage classes and data transfer',
        moduleName: 'Módulo 4: Almacenamiento en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=A5a8sPL6PjY',
        youtubeId: 'A5a8sPL6PjY',
        duration: '4:35',
        summary:
          'Exploración detallada de las cuatro clases de almacenamiento en Cloud Storage (Standard, Nearline, Coldline y Archive), sus perfiles de frecuencia de acceso y plazos de permanencia mínima. Homogeneidad técnica de todas las clases: latencia de milisegundos sin descongelación previa, durabilidad de 11 nueves y geo-redundancia en ubicaciones multi-región o dual-region. Optimización autónoma de costes mediante Autoclass (transición bidireccional entre clases según lectura de objetos). Seguridad integral con cifrado automático del lado del servidor (GMEK/CMEK) en reposo y HTTPS/TLS en tránsito. Opciones de ingestión y transferencia de datos: operaciones diarias con gcloud storage, cargas web en Cloud Console, Storage Transfer Service para importaciones batch masivas por red desde otros proveedores cloud (AWS/Azure) o buckets, y Transfer Appliance para migraciones físicas seguras de hasta petabytes sin saturar el ancho de banda.',
        keyTakeaways: [
          'Las 4 Clases de Almacenamiento: Standard (hot data, sin permanencia mínima), Nearline (acceso mensual, mínimo 30 días), Coldline (acceso trimestral, mínimo 90 días) y Archive (acceso anual, mínimo 365 días con las tarifas más bajas de reposo).',
          'Latencia en Milisegundos Universal: A diferencia de otros proveedores cloud, en Cloud Storage todas las clases (incluyendo Coldline y Archive) devuelven el primer byte en milisegundos sin tiempo de espera para descongelar datos.',
          'Autoclass para Optimización de Costes: Ajusta dinámicamente la clase de cada objeto degradándolo a clases frías por inactividad y promoviéndolo de inmediato a Standard al ser accedido, sin necesidad de definir complejas reglas manuales.',
          'Cifrado Transparente: Todo dato se cifra automáticamente en reposo del lado del servidor antes de escribirse en disco y viaja cifrado en tránsito por HTTPS/TLS sin coste extra.',
          'Transferencia de Datos a Escala: gcloud storage para tareas operativas comunes; Storage Transfer Service para transferencias online programadas desde AWS/Azure/buckets; Transfer Appliance (hasta 1 PB) para envíos físicos de petabytes cuando el ancho de banda es el cuello de botella.',
        ],
      },
      {
        id: 'vid-60-24',
        title: 'Cloud SQL',
        moduleName: 'Módulo 4: Almacenamiento en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=yE-k0odGRzk',
        youtubeId: 'yE-k0odGRzk',
        duration: '2:01',
        summary:
          'Presentación técnica y operativa de Cloud SQL como servicio gestionado de bases de datos relacionales (MySQL, PostgreSQL y SQL Server). Descarga integral de responsabilidades operativas hacia Google: aplicación de parches, copias de seguridad continuas y configuración de replicación de datos sin instalación ni mantenimiento manual de software. Capacidades máximas de escalabilidad vertical (hasta 128 vCPUs, 864 GB de RAM y 64 TB de almacenamiento con auto-incremento). Escenarios de replicación automatizada (réplicas de lectura, réplicas externas e integración con primarios externos). Gobernanza de respaldos gestionados con 7 copias automáticas incluidas en el coste base. Cifrado integral de datos en reposo, en redes internas y en tránsito. Conectividad segura e interoperabilidad con App Engine (mediante drivers estándar Connector/J o MySQLdb), Compute Engine (co-ubicación en la misma zona para latencia mínima y Private IP) y herramientas de administración estándar como SQL Workbench y Toad.',
        keyTakeaways: [
          'Bases de Datos Relacionales Totalmente Administradas: Soporta motores estándar del mercado (MySQL, PostgreSQL y SQL Server), eliminando tareas de mantenimiento del SO, parches y administración de infraestructura.',
          'Límites de Escalado Vertical: Escala hasta 128 vCPUs, 864 GB de memoria RAM y 64 TB de almacenamiento con discos persistentes y auto-incremento dinámico de capacidad.',
          'Replicación y Respaldos Automatizados: Incluye 7 copias de seguridad automáticas en el coste base de la instancia y soporta réplicas de lectura para descarga de tráfico, replicación entre regiones y replicación con bases de datos externas.',
          'Seguridad y Cifrado de Extremo a Extremo: Cifrado en reposo para tablas, archivos temporales y copias de seguridad; cifrado en tránsito en redes internas de Google; y control de acceso mediante cortafuegos de red, Redes Autorizadas y Private IP.',
          'Conectividad con GCP y Co-ubicación: Conexión nativa con Compute Engine y App Engine; se recomienda co-ubicar la instancia de Cloud SQL en la misma zona que las VMs clientes para minimizar la latencia de red.',
        ],
      },
      {
        id: 'vid-60-25',
        title: 'Spanner',
        moduleName: 'Módulo 4: Almacenamiento en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=uxmBbmv7Av0',
        youtubeId: 'uxmBbmv7Av0',
        duration: '0:45',
        summary:
          'Fundamentos de Cloud Spanner como servicio de base de datos relacional global distribuida y totalmente gestionada. Combina la potencia del modelo relacional con lenguaje SQL estándar (consultas JOIN complejas e índices secundarios) y la escalabilidad horizontal masiva sin límites de capacidad. Garantiza consistencia externa estricta respaldada por la tecnología TrueTime de Google y ofrece alta disponibilidad nativa de hasta 99.999% en configuraciones multi-región. Diseñado y probado en los sistemas de misión crítica de Google para soportar decenas de miles a millones de operaciones de lectura y escritura por segundo (IOPS) con latencias de un solo dígito de milisegundo.',
        keyTakeaways: [
          'Relacional con Escalado Horizontal: Supera las restricciones de las bases de datos relacionales tradicionales al permitir escalabilidad horizontal elástica (scale-out) sin sharding manual ni tiempo de inactividad.',
          'Consistencia Fuerte Externa: Proporciona consistencia estricta en transacciones distribuidas globales respaldada por la API TrueTime de sincronización horaria de Google.',
          'Soporte SQL Estándar: Ofrece capacidades completas de RDBMS con transacciones ACID distribuidas, esquemas relacionales, joins y secondary indexes.',
          'Rendimiento de Misión Crítica: Soporta decenas de miles de IOPS de lectura/escritura por segundo y disponibilidad de hasta 99.999% (cinco nueves) en despliegues multi-región.',
          'Regla de Oro ACE: Elegir Cloud Spanner cuando los requerimientos exijan una base de datos relacional (SQL/ACID) que deba operar a escala multi-región o global con más de 64 TB o alta concurrencia de escrituras.',
        ],
      },
      {
        id: 'vid-60-26',
        title: 'Firestore',
        moduleName: 'Módulo 4: Almacenamiento en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=Q1kSFl1LYMc',
        youtubeId: 'Q1kSFl1LYMc',
        duration: '1:21',
        summary:
          'Arquitectura y fundamentos de Firestore como base de datos de documentos NoSQL completamente sin servidor (serverless) y de autoescalado horizontal para desarrollo móvil, web y backend. Estructuración jerárquica de datos en documentos (pares clave-valor y objetos anidados) organizados en colecciones y subcolecciones. Consultas NoSQL avanzadas con filtrado encadenado e indexación automática por defecto, asegurando que el rendimiento de consulta sea proporcional al tamaño del conjunto de resultados devuelto y no al volumen total de la base de datos. Capacidades reactivas de sincronización bidireccional de datos en tiempo real entre dispositivos conectados y persistencia en caché local offline con sincronización automática al reconectar. Infraestructura con replicación multi-región, consistencia fuerte, operaciones atómicas en lote y transacciones ACID reales.',
        keyTakeaways: [
          'Base de Datos de Documentos NoSQL Serverless: Almacena información en documentos con pares clave-valor y objetos jerárquicos agrupados en colecciones y subcolecciones sin gestión de servidores.',
          'Indexación Automática y Rendimiento Predecible: Todos los campos se indexan automáticamente; el tiempo de consulta depende estrictamente del número de resultados devueltos, no del volumen total de datos en la colección.',
          'Sincronización en Tiempo Real y Modo Offline: Ofrece listeners reactivos para actualizar clientes conectados instantáneamente y caché local persistente que permite a la app operar sin conexión y sincronizar cambios automáticamente al reconectarse.',
          'Garantías Transaccionales Fuertes: A diferencia de otros motores NoSQL tradicionales, Firestore proporciona consistencia fuerte, escrituras atómicas en lote (batched writes) y soporte completo para transacciones ACID.',
          'Caso Predilecto de Examen ACE: Elegir Firestore para aplicaciones móviles y web con usuarios concurrentes que requieran sincronización en vivo, soporte offline local y almacenamiento de perfiles de usuario o catálogos flexibles.',
        ],
      },
      {
        id: 'vid-60-27',
        title: 'Bigtable',
        moduleName: 'Módulo 4: Almacenamiento en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=bfztO0_4fhw',
        youtubeId: 'bfztO0_4fhw',
        duration: '2:01',
        summary:
          'Exploración integral de Cloud Bigtable como servicio de base de datos NoSQL de columnas anchas para cargas masivas de Big Data. Motor probado que sustenta servicios críticos de Google como Search, Analytics, Maps y Gmail. Diseñado para ofrecer latencia consistente inferior a 10 ms y altísimo rendimiento de lectura/escritura (throughput). Criterios oficiales de selección: grandes volúmenes de datos (> 1 TB), alta velocidad y cambios rápidos, transacciones NoSQL simples a nivel de fila, series temporales u ordenación semántica natural, procesamiento batch/streaming concurrente y entrenamiento de machine learning. Integración con el ecosistema analítico mediante la API estándar de Apache HBase, Dataflow Streaming, Spark Streaming, Hadoop MapReduce y exportaciones hacia almacenes analíticos aguas abajo.',
        keyTakeaways: [
          'Base de Datos NoSQL Columnar para Big Data: Diseñada específicamente para manejar petabytes de datos estructurados y semiestructurados con latencias predecibles sub-10 milisegundos.',
          'Regla de Decisión del Umbral de 1 TB: Bigtable es costo-eficiente para conjuntos de datos que superan 1 TB; para volúmenes menores, Firestore o Cloud SQL resultan más adecuados económicamente.',
          'Series Temporales y Streaming IoT: Ideal para telemetría de sensores, cotizaciones financieras y logs continuos que requieren ingesta masiva con alto throughput de escrituras ordenadas secuencialmente.',
          'Desacoplamiento de Cómputo y Almacenamiento: El cómputo (nodos que enrutan peticiones) está separado del almacenamiento (Colossus), permitiendo escalar el procesamiento en segundos sin mover datos.',
          'Compatibilidad con Apache HBase y Ecosistema Big Data: Admite la API estándar de HBase y se integra bidireccionalmente con Dataflow, Apache Spark y Apache Storm para flujos analíticos batch y streaming.',
        ],
      },
      {
        id: 'vid-60-28',
        title: 'Comparing storage options',
        moduleName: 'Módulo 4: Almacenamiento en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=jAPJ_aVxCbQ',
        youtubeId: 'jAPJ_aVxCbQ',
        duration: '2:15',
        summary:
          'Comparativa integral de las opciones de almacenamiento en Google Cloud para seleccionar el servicio óptimo según el caso de uso y restricciones arquitectónicas. Cloud Storage para blobs inmutables mayores a 10 MB con capacidad en petabytes y objetos de hasta 5 TB. Criterio de selección entre Cloud SQL (hasta 64 TB para aplicaciones transaccionales y web estándar) y Cloud Spanner (escalabilidad horizontal en petabytes para OLTP global). Firestore para aplicaciones móviles y web con documentos de hasta 1 MB, sincronización reactiva en tiempo real y soporte offline. Cloud Bigtable para Big Data estructurado en petabytes con límites de 10 MB por celda y 100 MB por fila, sin soporte SQL ni transacciones multifila. Rol de BigQuery como almacén de datos y motor analítico masivo interactivo (OLAP).',
        keyTakeaways: [
          'Restricciones por Unidad: Cloud Storage admite objetos de hasta 5 TB (ideal > 10 MB); Firestore tiene un límite estricto de 1 MB por documento; Bigtable permite hasta 10 MB por celda y 100 MB por fila.',
          'Cloud SQL vs Cloud Spanner: Cloud SQL soporta hasta 64 TB para OLTP en una región; Cloud Spanner escala horizontalmente a escala de petabytes con transacciones ACID globales y disponibilidad 99.999%.',
          'Firestore para Apps Clientes: Solución óptima para desarrollo móvil/web que requiera sincronización en tiempo real y persistencia local sin conexión a internet.',
          'Cloud Bigtable para Analítica Pesada NoSQL: Motor columnar diseñado para ingesta masiva de IoT y AdTech sin operaciones JOIN ni transacciones multi-fila.',
          'Rol de BigQuery: Posicionado en la frontera entre almacenamiento y computación analítica, seleccionado exclusivamente para analítica OLAP y consultas complejas sobre grandes volúmenes.',
        ],
      },
      {
        id: 'vid-60-29',
        title: 'Introduction to containers',
        moduleName: 'Módulo 5: Contenedores en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=fkyu-gVr4IU',
        youtubeId: 'fkyu-gVr4IU',
        duration: '2:56',
        summary:
          'Apertura del Módulo 5 sobre contenedores y Kubernetes en Google Cloud. Comparativa técnica entre la virtualización de hardware en IaaS (VMs pesadas con sistema operativo invitado completo y arranque en minutos) y la virtualización del sistema operativo mediante contenedores (empaquetado ligero de código y dependencias compartiendo el kernel del host con arranque en segundos). Beneficios clave de los contenedores: portabilidad extrema de código (del desarrollo local a producción sin recompilar), alta densidad de empaquetado en un solo host y habilitación de arquitecturas de microservicios con escalado horizontal independiente. Introducción a Google Kubernetes Engine (GKE) como el puente que une la automatización declarativa de PaaS con el control granular de infraestructura de IaaS.',
        keyTakeaways: [
          'Virtualización de SO vs Hardware: Los contenedores virtualizan el sistema operativo compartiendo el kernel del host mediante namespaces y cgroups, arrancando en segundos como un proceso ordinario frente a los minutos que requiere una VM en IaaS.',
          'Portabilidad Extrema: Un contenedor empaqueta el código y todas sus dependencias en una caja lógica aislada, permitiendo ejecutar la misma imagen idéntica desde la laptop hasta entornos de producción cloud sin cambios.',
          'Alta Densidad y Eficiencia: Al no duplicar el sistema operativo invitado, un único host puede ejecutar decenas o cientos de contenedores concurrentes maximizando el aprovechamiento de CPU y RAM.',
          'Arquitectura de Microservicios: Facilita descomponer aplicaciones complejas en componentes modulares que escalan independientemente y se comunican a través de la red.',
          'GKE como Puente IaaS/PaaS: Google Kubernetes Engine combina la facilidad de autoescalado, auto-reparación y orquestación de PaaS con la personalización profunda de recursos y redes de IaaS.',
        ],
      },
      {
        id: 'vid-60-30',
        title: 'Kubernetes',
        moduleName: 'Módulo 5: Contenedores en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=4NTyB0eEB_A',
        youtubeId: '4NTyB0eEB_A',
        duration: '5:09',
        summary:
          'Exploración profunda de la plataforma open-source Kubernetes y su implementación administrada en Google Cloud a través de Google Kubernetes Engine (GKE). Análisis de la arquitectura de clúster dividida en el Plano de Control (Control Plane) y los Nodos de trabajo (VMs de Compute Engine en GKE). Definición del Pod como la unidad atómica mínima desplegable que envuelve uno o más contenedores estrechamente interdependientes (patrón sidecar) compartiendo IP única, puertos y almacenamiento. Funcionamiento de los Deployments para garantizar resiliencia, auto-reparación de réplicas ante fallos de nodos y autoescalado horizontal (HPA). Rol crucial de los Services como abstracciones de red que proporcionan direcciones IP y endpoints estables frente a la naturaleza efímera de los Pods, desacoplando frontend de backend y aprovisionando automáticamente Network Load Balancers (NLB) externos con IP pública en GKE. Comparativa entre el paradigma imperativo (kubectl run/scale) y declarativo (manifiestos YAML con kubectl apply) y gestión de Rolling Updates para despliegues continuos sin tiempo de inactividad (zero downtime).',
        keyTakeaways: [
          'Arquitectura de Clúster en GKE: Se compone del Control Plane (gestión centralizada y reconciliación de estado) y Nodos de trabajo, los cuales en Google Cloud son máquinas virtuales de Compute Engine gestionadas por el clúster.',
          'El Pod como Unidad Atómica: Es la unidad básica mínima de despliegue en Kubernetes. Envuelve contenedores que comparten la misma dirección IP de red, rango de puertos y volúmenes montados; solo se agrupan múltiples contenedores si existe dependencia estricta (sidecars).',
          'Deployments y Resiliencia (Self-Healing): Gestionan conjuntos de réplicas idénticas de Pods; si un nodo de cómputo falla, el Deployment reprograma automáticamente los Pods perdidos en otros nodos sanos del clúster.',
          'Services y Desacoplamiento de Red: Abstracción que asigna un endpoint y dirección IP estable (inmutable) a un conjunto dinámico de Pods efímeros; al exponer un Service como LoadBalancer en GKE, se crea automáticamente un Network Load Balancer (NLB) de Google Cloud con IP pública.',
          'Enfoque Declarativo y Rolling Updates: En producción se utiliza la especificación declarativa en manifiestos YAML aplicados con kubectl apply; las actualizaciones de versiones se realizan progresivamente mediante Rolling Updates garantizando cero tiempo de inactividad.',
        ],
      },
      {
        id: 'vid-60-31',
        title: 'Google Kubernetes Engine',
        moduleName: 'Módulo 5: Contenedores en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=HMcFwcqNjOY',
        youtubeId: 'HMcFwcqNjOY',
        duration: '3:03',
        summary:
          'Presentación formal de Google Kubernetes Engine (GKE) como el servicio gestionado de Kubernetes en Google Cloud. Análisis de la abstracción del Control Plane, administrado íntegramente por Google para garantizar alta disponibilidad y respaldos sin complejidad operativa. Comparativa exhaustiva entre los modos de operación: GKE Autopilot (modo recomendado por Google, gestión desatendida de infraestructura, seguridad robusta por defecto y facturación exclusiva por recursos solicitados por Pods) y GKE Standard (control granular sobre nodos individuales, configuración manual y facturación por VMs de Compute Engine). Exploración de capacidades empresariales avanzadas de clúster: integración nativa con Cloud Load Balancing, segmentación en Node pools heterogéneos, autoescalado automático de nodos (Cluster Autoscaler), actualizaciones automáticas (Node auto-upgrades), auto-reparación de VMs degradadas (Node auto-repair) y observabilidad integrada con Google Cloud Observability. Sintaxis esencial de gcloud para la creación de clústeres Autopilot y Standard.',
        keyTakeaways: [
          'Control Plane Administrado: GKE elimina la complejidad de gestionar etcd y los componentes maestros de Kubernetes, ofreciendo un endpoint seguro con SLAs de alta disponibilidad respaldados por Google Cloud.',
          'Autopilot vs Standard: Autopilot es el modo recomendado para producción donde Google gestiona nodos, actualizaciones, autoescalado y seguridad base, cobrando únicamente por Pods solicitados. Standard ofrece control granular a costa de gestionar manualmente las VMs de los nodos.',
          'Cluster Autoscaler: Incrementa o reduce automáticamente la cantidad de máquinas virtuales (nodos) del clúster en función de la demanda y capacidad requerida por los Pods pendientes de programación.',
          'Auto-Repair y Auto-Upgrade: GKE monitorea la salud de los nodos y reemplaza automáticamente aquellos que fallen los chequeos de salud (auto-repair), manteniendo el software del nodo parcheado y actualizado (auto-upgrades).',
          'Comando CLI create-auto: Para desplegar un clúster Autopilot en producción se utiliza `gcloud container clusters create-auto <nombre> --region <region>`.',
        ],
      },
      {
        id: 'vid-60-32',
        title: 'Cloud Run',
        moduleName: 'Módulo 6: Desarrollo de Aplicaciones en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=R3Ec_4tC3oc',
        youtubeId: 'R3Ec_4tC3oc',
        duration: '3:50',
        summary:
          'Introducción a Cloud Run como plataforma de cómputo serverless administrada para ejecutar contenedores sin estado (stateless) activados por solicitudes web HTTP/HTTPS o eventos de Cloud Pub/Sub. Construida sobre Knative (estándar abierto de Kubernetes), ofrece portabilidad absoluta entre Cloud Run gestionado en GCP, clústeres de GKE o entornos híbridos. Resalta su autoescalado instantáneo a cero réplicas en inactividad, su modelo de facturación por uso real con granularidad de 100 milisegundos más tarifa por millón de peticiones (coste cero en reposo), certificados SSL/TLS automáticos y el flujo de desarrollo en 3 pasos: codificación de la aplicación web escuchando en PORT, empaquetado en contenedor (Dockerfile o Cloud Buildpacks) y despliegue hacia Artifact Registry y Cloud Run. Admite cualquier binario compilado para Linux de 64 bits en lenguajes modernos y tradicionales.',
        keyTakeaways: [
          'Plataforma Serverless sobre Knative: Cloud Run abstrae totalmente la infraestructura y balanceadores de carga, permitiendo ejecutar contenedores sin estado con portabilidad multi-nube gracias al estándar abierto Knative.',
          'Escalado a Cero y Cobro por 100 ms: En ausencia de tráfico las instancias se reducen a 0 réplicas con costo cero; los cargos aplican exclusivamente por vCPU y memoria utilizados mientras se procesan peticiones, calculados al intervalo de 100 ms más cercano.',
          'Flujo de 3 Pasos y Buildpacks: Permite flujos basados en contenedor (con Dockerfile propio) o basados en código fuente (Source-based con Google Cloud Buildpacks) que empaquetan la aplicación de forma automática y consistente.',
          'HTTPS Automático: Cada servicio desplegado recibe una URL pública segura con cifrado TLS/HTTPS gestionado y aprovisionado automáticamente por Google.',
          'Binarios Linux de 64 bits Políglotas: Compatible con cualquier lenguaje (Node.js, Python, Java, Go, C++, PHP, COBOL, Haskell, etc.) siempre que la aplicación escuche en el puerto web definido por la variable PORT.',
        ],
      },
      {
        id: 'vid-60-33',
        title: 'Development in the cloud',
        moduleName: 'Módulo 6: Desarrollo de Aplicaciones en la Nube',
        youtubeUrl: 'https://www.youtube.com/watch?v=zoq8Lajo7dE',
        youtubeId: 'zoq8Lajo7dE',
        duration: '1:44',
        summary:
          'Exploración de arquitecturas dirigidas por eventos y cómputo ligero sin servidor mediante Cloud Run functions (antes Cloud Functions). Análisis de cómo desacoplar tareas asíncronas de propósito único (como el procesamiento y redimensionamiento de imágenes subidas por usuarios) de la aplicación principal para evitar el sobredimensionamiento de servidores. Detalla las dos modalidades de activación: disparadores asíncronos desde Cloud Storage y Pub/Sub, e invocaciones síncronas mediante solicitudes HTTP. Explica el modelo de cobro por milisegundo (redondeado a 100 ms) exclusivo durante el tiempo de ejecución y el soporte de código fuente en Node.js, Python, Go, Java, .NET Core, Ruby y PHP.',
        keyTakeaways: [
          'Cómputo FaaS Orientado a Eventos: Cloud Run functions permite escribir funciones pequeñas de propósito único para actuar como "pegamento en la nube" (glue code) conectando y extendiendo servicios de GCP sin gestionar servidores ni runtimes.',
          'Desacoplamiento de Flujos de Negocio: Evita mantener servidores sobredimensionados para picos esporádicos de procesamiento (ej. manipulación de imágenes tras upload en Cloud Storage o ingesta masiva en Pub/Sub).',
          'Disparadores Asíncronos vs Síncronos: Soporta ejecución asíncrona disparada por eventos de Cloud Storage y Pub/Sub, así como invocación síncrona mediante endpoints HTTP estándar.',
          'Facturación al Milisegundo: El cobro se calcula redondeando a los 100 milisegundos más cercanos únicamente mientras el código de la función se encuentra en ejecución activa; coste cero en estado inactivo.',
          'Soporte Políglota de Código Fuente: Permite escribir directamente en Node.js, Python, Go, Java, .NET Core, Ruby y PHP sin necesidad de gestionar archivos Dockerfile.',
        ],
      },
      {
        id: 'vid-60-34',
        title: 'Prompt Engineering',
        moduleName: 'Módulo 7: Asistencia con Gemini y Prompt Engineering',
        youtubeUrl: 'https://www.youtube.com/watch?v=5zoKVf-cnf4',
        youtubeId: '5zoKVf-cnf4',
        duration: '12:50',
        summary:
          'Guía oficial de Google Cloud sobre Prompt Engineering e integración con Gemini. Comienza definiendo la taxonomía entre IA, Gen AI (auge desde 2021) y Large Language Models (LLMs), analizando su arquitectura: tamaño en petabytes, miles de millones o billones de parámetros (memoria del modelo) y capacidades de propósito general basadas en las reglas comunes del lenguaje humano. Detalla el ciclo de entrenamiento mediante pre-training (cálculo probabilístico no supervisado de la siguiente palabra) y fine-tuning (ajuste supervisado con datasets curados). Examina el fenómeno de las alucinaciones y sus cuatro causas (datos insuficientes, datos sucios, falta de contexto y ausencia de restricciones), así como las limitaciones intrínsecas de los LLMs. Presenta a Gemini como un colaborador permanente (always-on collaborator) integrado en Cloud Console y Cloud Shell capaz de sugerir arquitecturas (ej. VPC hub-and-spoke para Cymbal Bank) y redactar comandos de la CLI gcloud. Clasifica las cuatro categorías de prompts: zero-shot, one-shot, few-shot y role prompts (adopción de personas técnicas). Disecciona los dos componentes estructurales de un prompt: preamble (contexto, rol y restricciones) e input (solicitud central). Finalmente, establece las cinco mejores prácticas de prompt engineering para operaciones cloud: instrucciones detalladas y explícitas, definición de límites positivos, salidas de contingencia (fallback outputs), adopción de roles profesionales y redacción de oraciones breves y tareas simples encadenadas.',
        keyTakeaways: [
          'Gen AI vs LLMs: Generative AI abarca cualquier modelo que genere contenido multimodal (texto, imágenes, audio, video); los LLMs son un subconjunto enfocado específicamente en tareas lingüísticas y generación de código.',
          'Parámetros y Pre-training: Los parámetros representan el conocimiento y memoria adquirida por la red neuronal durante el pre-entrenamiento, operando como un motor probabilístico sofisticado que calcula el token más probable.',
          'Causas de Alucinaciones: Se originan por falta de datos suficientes, datos ruidosos o sucios, y principalmente por la carencia de contexto explícito o restricciones delimitadas en el prompt del usuario.',
          '4 Tipos de Prompts: Zero-shot (sin ejemplos), One-shot (un ejemplo guía), Few-shot (dos o más ejemplos para patrones estrictos) y Role Prompts (asignación de personas o roles profesionales como Arquitecto Cloud).',
          'Preamble vs Input y Buenas Prácticas: Todo prompt robusto combina un preámbulo (contexto, rol, restricciones y fallbacks) con un input claro, empleando oraciones concisas y definiendo instrucciones sobre qué hacer en lugar de qué no hacer.',
        ],
      },
      {
        id: 'vid-60-35',
        title: 'Course summary',
        moduleName: 'Cierre Curricular: Resumen del Curso',
        youtubeUrl: 'https://www.youtube.com/watch?v=9lbfxj-K3Qo',
        youtubeId: '9lbfxj-K3Qo',
        duration: '3:56',
        summary:
          'Lección de clausura oficial del curso Google Cloud Fundamentals: Core Infrastructure. Sintetiza los aprendizajes clave de los siete módulos del temario: la introducción a modelos cloud (IaaS/PaaS) y redes troncales en el Módulo 1; jerarquía de recursos, políticas descendentes e IAM en el Módulo 2; máquinas virtuales de Compute Engine, autoescalado dinámico, compatibilidades avanzadas de VPC y Cloud Load Balancing en el Módulo 3; taxonomía de los 5 motores troncales de almacenamiento (Cloud Storage con sus 4 clases, Cloud SQL, Spanner, Firestore y Bigtable) en el Módulo 4; contenedorización y orquestación administrada con Kubernetes y GKE en el Módulo 5; desarrollo serverless en la nube mediante Cloud Run y Cloud Run functions en el Módulo 6; y prompt engineering aplicado a la asistencia con Gemini en el Módulo 7. Concluye trazando la hoja de ruta técnica hacia la certificación Google Cloud Associate Cloud Engineer (ACE).',
        keyTakeaways: [
          'Recapitulación Curricular: Consolidación de los fundamentos de cómputo, almacenamiento, redes virtuales, seguridad por capas y gobierno organizacional requeridos para operar en Google Cloud.',
          'Pilar de Cómputo y Contenedores: Comprensión transversal del espectro de cómputo, desde IaaS granular con Compute Engine hasta CaaS orquestado con GKE y CaaS/FaaS serverless con Cloud Run.',
          'Pilar de Redes y Almacenamiento: Dominio de la arquitectura global de VPC, balanceadores L4/L7, conectividad híbrida y la taxonomía de persistencia políglota para bases de datos relacionales y NoSQL.',
          'Asistencia con Inteligencia Artificial: Integración de Gemini y técnicas de prompt engineering para acelerar el prototipado y la generación de comandos gcloud en Cloud Shell.',
          'Hoja de Ruta hacia la Certificación ACE: Articulación de los conocimientos del curso con los cuatro dominios evaluados en el examen de certificación oficial Google Cloud Associate Cloud Engineer.',
        ],
      },
    ],
    classificationMatrix: [
      {
        lbType: 'Cloud Storage',
        layer: 'Almacenamiento de Objetos',
        scope: 'Global / Multi-Región / Región',
        trafficScheme: 'REST API / gsutil / gcloud',
        architecture: 'Objetos binarios inmutables con clases Standard, Nearline, Coldline, Archive',
        useCase: 'Archivos multimedia, respaldos, data lakes y distribución de contenido estático web.',
      },
      {
        lbType: 'Cloud SQL',
        layer: 'Base de Datos Relacional',
        scope: 'Regional (Failover HA automático)',
        trafficScheme: 'Conexión privada VPC / Proxy SQL',
        architecture: 'Motor MySQL, PostgreSQL o SQL Server completamente gestionado (< 64 TB)',
        useCase: 'Aplicaciones web empresariales, ERP, CRM y transacciones ACID en una sola región.',
      },
      {
        lbType: 'Cloud Spanner',
        layer: 'Base de Datos Relacional Global',
        scope: 'Multi-Región / Global',
        trafficScheme: 'Conexión cliente Spanner',
        architecture: 'Escalado horizontal transparente con consistencia estricta externa (TrueTime)',
        useCase: 'Sistemas bancarios mundiales, cadenas de suministro globales y transacciones de misión crítica.',
      },
      {
        lbType: 'Firestore',
        layer: 'Base de Datos NoSQL Documental',
        scope: 'Multi-Región / Regional',
        trafficScheme: 'SDKs cliente / REST / gRPC',
        architecture: 'Estructura en colecciones y documentos con sincronización en tiempo real y modo offline',
        useCase: 'Aplicaciones móviles, perfiles de usuario, juegos y estado de sesiones en vivo.',
      },
      {
        lbType: 'Cloud Bigtable',
        layer: 'Base de Datos NoSQL Columnar Ancho',
        scope: 'Regional / Zonal con replicación',
        trafficScheme: 'API HBase / gRPC de alta velocidad',
        architecture: 'Almacenamiento columnar optimizado para millones de operaciones por segundo',
        useCase: 'Ingesta masiva de sensores IoT, series temporales financieras y telemetría analítica en tiempo real.',
      },
      {
        lbType: 'BigQuery',
        layer: 'Data Warehouse Analítico (OLAP)',
        scope: 'Multi-Región (US/EU) o Regional',
        trafficScheme: 'SQL ANSI / Jobs / API REST',
        architecture: 'Arquitectura desacoplada de cómputo y almacenamiento (Dremel + Colossus)',
        useCase: 'Análisis masivo de petabytes, dashboards de BI y modelos predictivos integrados (BQML).',
      },
    ],
    healthCheckRanges: [
      {
        cidr: '10.128.0.0/9',
        purpose: 'Bloque predeterminado asignado a las subredes automáticas en Auto Mode VPC.',
      },
      {
        cidr: '10.130.0.0/20',
        purpose: 'Subred regional personalizada en us-central1 (Lab 2).',
      },
      {
        cidr: '10.140.0.0/20',
        purpose: 'Subred regional personalizada en us-east1 (Lab 2).',
      },
      {
        cidr: '0.0.0.0/0',
        purpose: 'Rango de origen comodín para reglas de ingreso público de cortafuegos (SSH, HTTP, ICMP).',
      },
    ],
    examTraps: [
      {
        trap: 'Uso de Roles Básicos (Owner, Editor, Viewer) en entornos de producción',
        solution:
          'Los roles básicos otorgan permisos masivos a nivel de proyecto y violan el principio de mínimo privilegio. Para el examen ACE, siempre se deben seleccionar Roles Predefinidos específicos (ej. roles/storage.objectViewer).',
      },
      {
        trap: 'Descargar y almacenar archivos de claves JSON de Service Accounts en discos de VMs',
        solution:
          'Es un grave riesgo de seguridad. La buena práctica recomendada por Google Cloud es asociar directamente la Service Account a la VM y permitir que la aplicación obtenga credenciales efímeras mediante el servidor de metadatos.',
      },
      {
        trap: 'Suponer que una red VPC en Modo Personalizado (Custom Mode) crea subredes automáticamente',
        solution:
          'Las redes Custom Mode inician con 0 subredes; los ingenieros deben definir manualmente cada subred, rango CIDR y región asociada.',
      },
      {
        trap: 'Intentar anular permisos concedidos a nivel de Organización o Carpeta desde un Proyecto hijo',
        solution:
          'La herencia de políticas en la jerarquía de recursos de Google Cloud es aditiva. Si un usuario tiene un rol en la carpeta o nodo raíz, dicho acceso se propaga hacia abajo y no puede restringirse en el proyecto hijo mediante IAM tradicional.',
      },
    ],
    labs: [
      {
        id: 'core-lab-1',
        labNumber: 1,
        title: 'Getting Started with Cloud Marketplace',
        durationMinutes: 25,
        type: 'guided',
        description:
          'Despliega una solución web completa con la pila LAMP (Linux, Apache, MySQL, PHP y phpMyAdmin) en Compute Engine mediante un solo clic utilizando paquetes certificados de Cloud Marketplace gestionados por Infrastructure Manager.',
        keyConcepts: [
          'Cloud Marketplace: Aprovisionamiento automatizado de soluciones de software empaquetadas y verificadas para GCP.',
          'Pila LAMP: Linux (SO), Apache HTTP Server (Web), MySQL (Base de datos relacional) y PHP/phpMyAdmin (Framework y administración web).',
          'APIs habilitadas automáticamente: Compute Engine API e Infrastructure Manager API.',
          'Dimensionamiento: Serie E2, tipo de máquina e2-medium (2 vCPU, 4 GB RAM) con interfaz de red IP pública.',
        ],
        steps: [
          {
            id: 'c-lab1-step-1',
            stepNumber: 1,
            title: 'Buscar e iniciar LAMP Stack en Cloud Marketplace',
            description:
              'En Cloud Console, abre el menú de navegación, entra a Marketplace, busca "LAMP", selecciona "LAMP Stack Server on Ubuntu 26.04" (por Cloud Infrastructure Services), acepta los términos de servicio y haz clic en DEPLOY.',
            command: `# Navegación en Google Cloud Console:
# Navigation menu > Marketplace > Buscar "LAMP"
# Seleccionar "LAMP Stack Server on Ubuntu 26.04" > GET STARTED > Aceptar términos > DEPLOY`,
            tip: 'Marketplace verifica compatibilidad y permite aprovisionar todo el stack de software sin instalar manualmente paquetes por SSH.',
          },
          {
            id: 'c-lab1-step-2',
            stepNumber: 2,
            title: 'Habilitar APIs y configurar parámetros de la instancia VM',
            description:
              'Si se solicita, habilita las APIs de Compute Engine e Infrastructure Manager. En Zone selecciona la zona asignada, en Machine Type elige Serie E2 con tipo e2-medium, conserva las demás opciones predeterminadas y haz clic en Deploy.',
            command: `# Parámetros de despliegue en consola:
# APIs requeridas: Compute Engine API, Infrastructure Manager API
# Zone: <ZONA_ASIGNADA> (ej. us-central1-a)
# Machine Series: E2 | Machine Type: e2-medium (2 vCPU, 4 GB memoria)`,
          },
          {
            id: 'c-lab1-step-3',
            stepNumber: 3,
            title: 'Verificar despliegue y validar página web de Apache',
            description:
              'Espera hasta que el estado cambie a "lamp-1 has been deployed". Entra en lamp-1-vm > Details, haz clic en Site Url o copia la External IP asignada e ingresa en una pestaña del navegador para validar la pantalla de felicitaciones de Apache HTTP Server.',
            command: `# Validación en navegador web:
# Abrir enlace: http://<EXTERNAL_IP_DE_LAMP_1_VM>
# Verificar mensaje de felicitaciones y servidor Apache HTTP activo en puerto 80`,
            tip: 'Si la web no responde de inmediato, espera 30 segundos mientras los servicios de Apache y MySQL completan el arranque inicial.',
          },
        ],
      },
      {
        id: 'core-lab-2',
        labNumber: 2,
        title: 'Get Started with VPC Networking and Compute Engine',
        durationMinutes: 40,
        type: 'guided',
        description:
          'Explora y elimina la red predeterminada para verificar la dependencia obligatoria de VPC en Compute Engine. Aprovisiona una red VPC con reglas de cortafuegos (allow-custom, allow-icmp, allow-ssh), despliega VMs en regiones distintas y valida conectividad privada y pública.',
        keyConcepts: [
          'Dependencia de VPC: Imposibilidad de aprovisionar instancias VM sin una red VPC activa.',
          'Redes Auto vs Custom: Asignación automática de subredes en 10.128.0.0/9 vs control granular manual.',
          'Reglas de cortafuegos e implícitas: Evaluación de deny-all-ingress (65535) y distinción entre allow-icmp (0.0.0.0/0) y allow-custom (10.128.0.0/9).',
          'IPs efímeras vs estáticas: Liberación de IPs públicas dinámicas al detener VMs vs reserva fija.',
        ],
        steps: [
          {
            id: 'c-lab2-step-1',
            stepNumber: 1,
            title: 'Crear red VPC personalizada (Custom Mode)',
            description:
              'Inicializa la red virtual especificando modo personalizado y enrutamiento regional.',
            command: `gcloud compute networks create my-custom-vpc \\
    --subnet-mode=custom \\
    --bgp-routing-mode=regional`,
          },
          {
            id: 'c-lab2-step-2',
            stepNumber: 2,
            title: 'Crear subredes en us-central1 y us-east1',
            description:
              'Segmenta dos subredes con bloques CIDR independientes en distintas regiones de Estados Unidos.',
            command: `gcloud compute networks subnets create subnet-us-central \\
    --network=my-custom-vpc \\
    --region=us-central1 \\
    --range=10.130.0.0/20

gcloud compute networks subnets create subnet-us-east \\
    --network=my-custom-vpc \\
    --region=us-east1 \\
    --range=10.140.0.0/20`,
          },
          {
            id: 'c-lab2-step-3',
            stepNumber: 3,
            title: 'Configurar regla de cortafuegos de ingreso (Ingress)',
            description:
              'Habilita protocolos de diagnóstico (ICMP/ping) y administración remota (SSH puerto 22 y RDP puerto 3389).',
            command: `gcloud compute firewall-rules create my-custom-vpc-allow-icmp-ssh-rdp \\
    --network=my-custom-vpc \\
    --direction=INGRESS \\
    --priority=1000 \\
    --action=ALLOW \\
    --rules=icmp,tcp:22,tcp:3389 \\
    --source-ranges=0.0.0.0/0`,
          },
          {
            id: 'c-lab2-step-4',
            stepNumber: 4,
            title: 'Aprovisionar instancias VM y verificar ping interno',
            description:
              'Crea una VM en cada subred regional y verifica la conectividad de red a través del backbone interno de Google.',
            command: `gcloud compute instances create vm-internal-1 \\
    --zone=us-central1-a \\
    --machine-type=e2-micro \\
    --network=my-custom-vpc \\
    --subnet=subnet-us-central

gcloud compute instances create vm-internal-2 \\
    --zone=us-east1-b \\
    --machine-type=e2-micro \\
    --network=my-custom-vpc \\
    --subnet=subnet-us-east

gcloud compute ssh vm-internal-1 --zone=us-central1-a --command="ping -c 3 10.140.0.2"`,
            tip: 'Las VMs en diferentes subredes de la misma VPC se comunican por IP privada sin necesidad de Cloud VPN ni gateways adicionales.',
          },
        ],
      },
      {
        id: 'core-lab-3',
        labNumber: 3,
        title: 'Getting Started with Cloud Storage and Cloud SQL',
        durationMinutes: 50,
        type: 'guided',
        description:
          'Aprovisiona una instancia VM en Compute Engine con servidor web Apache y PHP, crea un bucket en Cloud Storage con activos públicos de lectura y despliega una instancia administrada de Cloud SQL for MySQL co-ubicada para enlazar la aplicación web completa.',
        keyConcepts: [
          'Compute Engine con Startup Script: Aprovisionamiento automatizado de Apache2, PHP y php-mysql en el arranque de la VM.',
          'Cloud Storage con ACL pública: Creación de bucket globalmente único nombrado según el Project ID y distribución de banners con gsutil acl ch.',
          'Cloud SQL for MySQL: Instancia gestionada Enterprise Sandbox con usuario de aplicación y redes autorizadas para conexión de clientes.',
          'Co-ubicación zonal: Ubicación de la base de datos en la misma zona que la VM web para lograr latencias inferiores a 1 ms.',
          'Mejores prácticas de producción vs laboratorio: Sustitución de IPs públicas por Private IP / Auth Proxy y credenciales protegidas con Secret Manager.',
        ],
        steps: [
          {
            id: 'c-lab3-step-1',
            stepNumber: 1,
            title: 'Aprovisionar servidor web VM bloghost con script de inicio',
            description:
              'Crea la instancia bloghost en Compute Engine (e2-standard-2, Debian 12 bookworm), habilita tráfico HTTP y configura el script de automatización para instalar Apache y módulos PHP.',
            command: `gcloud compute instances create bloghost \\
    --zone=us-central1-a \\
    --machine-type=e2-standard-2 \\
    --image-family=debian-12 \\
    --image-project=debian-cloud \\
    --tags=http-server \\
    --metadata=startup-script='#!/bin/bash
apt-get update
apt-get install apache2 php php-mysql -y
service apache2 restart'

# Registrar IPs de la instancia
gcloud compute instances describe bloghost --zone=us-central1-a --format="get(networkInterfaces[0].accessConfigs[0].natIP)"`,
            tip: 'El startup script instala Apache2 y los conectores MySQL de PHP automáticamente sin necesidad de acceder primero por SSH.',
          },
          {
            id: 'c-lab3-step-2',
            stepNumber: 2,
            title: 'Crear bucket en Cloud Storage y publicar imagen de banner',
            description:
              'En Cloud Shell, crea un bucket con nombre único global igual al Project ID, descarga el banner del curso y hazlo públicamente legible mediante ACL.',
            command: `export LOCATION=US
gcloud storage buckets create -l $LOCATION gs://$DEVSHELL_PROJECT_ID

gcloud storage cp gs://cloud-training/gcpfci/my-excellent-blog.png my-excellent-blog.png
gcloud storage cp my-excellent-blog.png gs://$DEVSHELL_PROJECT_ID/my-excellent-blog.png

gsutil acl ch -u allUsers:R gs://$DEVSHELL_PROJECT_ID/my-excellent-blog.png`,
            tip: 'Los nombres de los buckets comparten un espacio de nombres global en todo Google Cloud, por lo que usar $DEVSHELL_PROJECT_ID garantiza su unicidad.',
          },
          {
            id: 'c-lab3-step-3',
            stepNumber: 3,
            title: 'Crear la instancia gestionada Cloud SQL MySQL blog-db',
            description:
              'Aprovisiona una base de datos Cloud SQL MySQL en la misma región y zona que la VM bloghost para garantizar máxima proximidad y latencia mínima.',
            command: `gcloud sql instances create blog-db \\
    --database-version=MYSQL_8_0 \\
    --tier=db-n1-standard-1 \\
    --region=us-central1 \\
    --zone=us-central1-a \\
    --root-password="Passw0rd1!"

# Obtener la IP pública asignada a la base de datos
gcloud sql instances describe blog-db --format="value(ipAddresses[0].ipAddress)"`,
            tip: 'Co-ubicar la instancia de base de datos en la misma zona de Compute Engine reduce drásticamente el tiempo de respuesta de las consultas SQL.',
          },
          {
            id: 'c-lab3-step-4',
            stepNumber: 4,
            title: 'Configurar usuario de aplicación y autorizar IP de bloghost',
            description:
              'Crea el usuario blogdbuser y autoriza la dirección IP externa de la VM bloghost (/32) en la configuración de cortafuegos de Cloud SQL.',
            command: `gcloud sql users create blogdbuser \\
    --instance=blog-db \\
    --password="Passw0rd1!"

export BLOGHOST_IP=$(gcloud compute instances describe bloghost --zone=us-central1-a --format="value(networkInterfaces[0].accessConfigs[0].natIP)")
gcloud sql instances patch blog-db --authorized-networks="\${BLOGHOST_IP}/32"`,
            tip: 'Para el examen ACE recuerda que en producción se debe priorizar Private IP sobre VPC Peering o Cloud SQL Auth Proxy antes que redes autorizadas públicas.',
          },
          {
            id: 'c-lab3-step-5',
            stepNumber: 5,
            title: 'Conectar la aplicación PHP en bloghost con Cloud SQL',
            description:
              'Edita /var/www/html/index.php en bloghost con los datos de conexión PDO de Cloud SQL, reinicia Apache y valida la conexión en el navegador.',
            command: `# En la sesión SSH de bloghost:
cat <<'EOF' | sudo tee /var/www/html/index.php
<html>
  <head><title>Welcome to my excellent blog</title></head>
  <body>
    <h1>Welcome to my excellent blog</h1>
    <?php
    $dbserver = "CLOUDSQL_PUBLIC_IP";
    $dbuser = "blogdbuser";
    $dbpassword = "Passw0rd1!";
    try {
        $conn = new PDO("mysql:host=$dbserver;dbname=mysql", $dbuser, $dbpassword);
        $conn->setAttribute(PDO::ATTR_ERRMODE, PDO::ERRMODE_EXCEPTION);
        echo "Connected successfully";
    } catch(PDOException $e) {
        echo "Database connection failed: " . $e->getMessage();
    }
    ?>
  </body>
</html>
EOF

sudo service apache2 restart`,
            tip: 'Al acceder a http://<BLOGHOST_EXTERNAL_IP>/index.php se debe visualizar el mensaje "Connected successfully".',
          },
          {
            id: 'c-lab3-step-6',
            stepNumber: 6,
            title: 'Integrar y renderizar el banner gráfico de Cloud Storage',
            description:
              'Inserta la etiqueta img con la URL pública del objeto de Cloud Storage antes del título h1 en index.php y reinicia el servicio web.',
            command: `# Actualizar index.php para incluir el banner gráfico de Cloud Storage:
export BUCKET_URL="https://storage.googleapis.com/\${DEVSHELL_PROJECT_ID}/my-excellent-blog.png"
# La etiqueta resultante en HTML es: <img src='\${BUCKET_URL}'>

sudo service apache2 restart`,
            tip: 'Cloud Storage distribuye activos multimedia directamente a los navegadores de los usuarios finales, descargando de tráfico al servidor de aplicación.',
          },
        ],
      },
      {
        id: 'core-lab-4',
        labNumber: 4,
        title: 'Hello Cloud Run',
        durationMinutes: 60,
        type: 'guided',
        description:
          'Desarrolla, conteneriza y despliega una aplicación web ligera Express en Node.js sobre Cloud Run de forma totalmente serverless, utilizando Artifact Registry para el almacenamiento seguro de imágenes Docker y Cloud Build para la compilación desatendida en la nube.',
        keyConcepts: [
          'Cloud Run Serverless: Cómputo administrado basado en Knative para contenedores stateless con escalado automático a cero y cobro por 100 ms.',
          'Artifact Registry (*.pkg.dev): Repositorio central de artefactos e imágenes Docker con autenticación gcloud auth configure-docker.',
          'Cloud Build (gcloud builds submit): Compilación desatendida y empaquetado de contenedores en la nube sin requerir demonio Docker local.',
          'Inyección de variable PORT: Los contenedores deben escuchar en el puerto inyectado por el entorno (por defecto 8080).',
          'Acceso público: Bandera --allow-unauthenticated para otorgar roles/run.invoker al miembro allUsers.',
        ],
        steps: [
          {
            id: 'c-lab4-step-1',
            stepNumber: 1,
            title: 'Habilitar APIs de Cloud Run y Artifact Registry y configurar entorno',
            description:
              'Habilita las APIs necesarias en el proyecto de GCP y configura la región predeterminada y la variable de entorno LOCATION.',
            command: `gcloud services enable run.googleapis.com artifactregistry.googleapis.com
gcloud config set compute/region us-central1
export LOCATION=us-central1`,
            tip: 'Habilitar las APIs por CLI prepara el proyecto para aceptar peticiones de despliegue y creación de repositorios.',
          },
          {
            id: 'c-lab4-step-2',
            stepNumber: 2,
            title: 'Escribir la aplicación web Node.js con Express',
            description:
              'Crea el directorio helloworld, inicializa el manifiesto package.json con Express y codifica index.js escuchando en la variable de entorno PORT.',
            command: `mkdir helloworld && cd helloworld

cat <<'EOF' > package.json
{
  "name": "helloworld",
  "description": "Simple hello world sample in Node",
  "version": "1.0.0",
  "main": "index.js",
  "scripts": {
    "start": "node index.js"
  },
  "author": "Google LLC",
  "license": "Apache-2.0",
  "dependencies": {
    "express": "^4.17.1"
  }
}
EOF

cat <<'EOF' > index.js
const express = require('express');
const app = express();
const port = process.env.PORT || 8080;

app.get('/', (req, res) => {
  const name = process.env.NAME || 'World';
  res.send(\`Hello \${name}!\`);
});

app.listen(port, () => {
  console.log(\`helloworld: listening on port \${port}\`);
});
EOF`,
            tip: 'Es un requisito estricto en Cloud Run que la aplicación escuche en el puerto indicado por la variable PORT (por defecto 8080).',
          },
          {
            id: 'c-lab4-step-3',
            stepNumber: 3,
            title: 'Crear repositorio en Artifact Registry y autenticar Docker',
            description:
              'Aprovisiona un repositorio Docker en Artifact Registry en la región seleccionada y configura las credenciales de autenticación para Docker.',
            command: `gcloud artifacts repositories create my-repository \\
    --repository-format=docker \\
    --location=$LOCATION \\
    --description="Docker repository"

gcloud auth configure-docker $LOCATION-docker.pkg.dev`,
            tip: 'Artifact Registry es el reemplazo oficial moderno de Container Registry (gcr.io) para almacenar imágenes OCI.',
          },
          {
            id: 'c-lab4-step-4',
            stepNumber: 4,
            title: 'Crear Dockerfile y compilar imagen con Cloud Build',
            description:
              'Diseña un Dockerfile optimizado para Node.js y envía el código a Cloud Build para construir y publicar la imagen en Artifact Registry en un solo comando.',
            command: `cat <<'EOF' > Dockerfile
FROM node:20-slim
WORKDIR /usr/src/app
COPY package*.json ./
RUN npm install --only=production
COPY . ./
CMD [ "npm", "start" ]
EOF

gcloud builds submit --tag $LOCATION-docker.pkg.dev/$DEVSHELL_PROJECT_ID/my-repository/helloworld`,
            tip: 'gcloud builds submit empaqueta el directorio local y lo compila en la nube sin requerir un motor Docker local.',
          },
          {
            id: 'c-lab4-step-5',
            stepNumber: 5,
            title: 'Desplegar contenedor en Cloud Run con acceso público',
            description:
              'Despliega el servicio en Cloud Run especificando la imagen de Artifact Registry, la región y la opción --allow-unauthenticated.',
            command: `gcloud run deploy helloworld \\
    --image $LOCATION-docker.pkg.dev/$DEVSHELL_PROJECT_ID/my-repository/helloworld \\
    --allow-unauthenticated \\
    --region=$LOCATION

gcloud run services describe helloworld --region=$LOCATION --format="value(status.url)"`,
            tip: 'Cloud Run entrega una URL única asegurada con certificado HTTPS/TLS gestionado automáticamente por Google.',
          },
          {
            id: 'c-lab4-step-6',
            stepNumber: 6,
            title: 'Limpiar recursos para evitar costes de almacenamiento',
            description:
              'Elimina la imagen de contenedor del repositorio en Artifact Registry y borra el servicio desplegado en Cloud Run.',
            command: `gcloud artifacts docker images delete $LOCATION-docker.pkg.dev/$DEVSHELL_PROJECT_ID/my-repository/helloworld --quiet
gcloud run services delete helloworld --region=$LOCATION --quiet`,
            tip: 'Aunque Cloud Run no factura en inactividad, las imágenes almacenadas en Artifact Registry generan cargos continuos si no se eliminan.',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'c-m1-q1',
        question:
          '¿Qué tipo de servicio de computación en la nube te permite enlazar el código de tu aplicación a bibliotecas que otorgan acceso automático a la infraestructura que la aplicación requiere (Platform as a Service)?',
        options: [
          'Platform as a service (PaaS)',
          'Software as a service (SaaS)',
          'Infrastructure as a service (IaaS)',
          'Hybrid cloud',
        ],
        correctIndex: 0,
        explanation:
          'PaaS (ej. Google App Engine) abstrae por completo los servidores y el sistema operativo, permitiendo al desarrollador vincular su código a librerías y APIs de plataforma sin administrar infraestructura.',
        examTrapTip: 'En IaaS el usuario administra el SO; en PaaS el desarrollador solo gestiona el código de aplicación.',
      },
      {
        id: 'c-m1-q2',
        question:
          '¿Por qué una organización cliente de Google Cloud desplegaría recursos en diversas regiones alrededor del mundo?',
        options: [
          'Para ofrecer versiones localizadas de la aplicación en diferentes regiones.',
          'Para acercar sus aplicaciones a los usuarios en todo el mundo y mejorar la tolerancia a fallos.',
          'Para mejorar la seguridad perimetral.',
          'Para obtener descuentos comerciales adicionales.',
        ],
        correctIndex: 1,
        explanation:
          'Desplegar en múltiples regiones reduce la latencia de tránsito de paquetes al servir a los usuarios desde ubicaciones geográficas próximas y protege contra caídas totales de una región provocadas por desastres naturales.',
      },
      {
        id: 'c-m1-q3',
        question:
          '¿Cuál es el beneficio primordial para un cliente de Google Cloud al distribuir recursos entre diversas zonas dentro de una misma región?',
        options: [
          'Mejorar el rendimiento del procesamiento.',
          'Obtener descuentos por uso en otras zonas.',
          'Expandir los servicios a clientes en nuevas áreas geográficas.',
          'Mejorar la tolerancia a fallos ante caídas zonales aisladas.',
        ],
        correctIndex: 3,
        explanation:
          'Las zonas son dominios de fallo independientes con infraestructura física, energía y redes redundantes. Distribuir instancias entre zonas de la misma región (ej. con MIGs regionales) asegura alta disponibilidad si una zona falla.',
      },
      {
        id: 'c-m2-q1',
        question:
          'Completa la afirmación: En Google Cloud, los servicios y las APIs se habilitan a nivel de _________ (Services and APIs are enabled on a per-__________ basis).',
        options: [
          'Carpeta (Folder)',
          'Proyecto (Project)',
          'Organización (Organization)',
          'Cuenta de facturación (Billing account)',
        ],
        correctIndex: 1,
        explanation:
          'Las APIs y los servicios se habilitan a nivel de Proyecto (Project). Cada proyecto funciona como el contenedor aislado donde se activan las APIs requeridas, se consumen las cuotas y se vincula la facturación.',
        examTrapTip:
          'No se pueden habilitar APIs a nivel de carpeta ni de organización; siempre se hace por proyecto con gcloud services enable.',
      },
      {
        id: 'c-m2-q2',
        question:
          '¿Cuál de los siguientes identificadores de un proyecto de Google Cloud es globalmente único, permanente e inmutable, pero puede ser personalizado y elegido por el usuario durante la creación?',
        options: [
          'El número de tarjeta de crédito de facturación',
          'El nombre del proyecto (Project Name)',
          'El número de proyecto (Project Number)',
          'El ID del proyecto (Project ID)',
        ],
        correctIndex: 3,
        explanation:
          'El Project ID es globalmente único en todo Google Cloud e inmutable tras su creación, pero el cliente puede definirlo y personalizarlo al crear el proyecto. El Project Number lo genera Google y el Project Name es mutable.',
        examTrapTip:
          'Project ID = inmutable y personalizable en creación. Project Number = inmutable y generado por Google. Project Name = mutable y no único.',
      },
      {
        id: 'c-m2-q3',
        question:
          'Selecciona la lista de tipos de roles de IAM ordenados desde el alcance más amplio (general) hacia el más granular y específico (finest-grained):',
        options: [
          'Roles básicos, roles predefinidos, roles personalizados',
          'Roles personalizados, roles predefinidos, roles básicos',
          'Roles predefinidos, roles personalizados, roles básicos',
          'Roles básicos, roles personalizados, roles predefinidos',
        ],
        correctIndex: 0,
        explanation:
          'Los roles básicos (Owner, Editor, Viewer) aplican de forma amplia a todos los recursos del proyecto. Los roles predefinidos están delimitados a servicios específicos (ej. Compute Instance Admin). Los roles personalizados (Custom Roles) permiten granularidad atómica para mínimo privilegio estricto.',
        examTrapTip:
          'Orden de especificidad: Basic roles (más amplio) → Predefined roles → Custom roles (más específico/granular).',
      },
      {
        id: 'c-m3-q1',
        question: 'In Google Cloud VPCs, what scope do subnets have?',
        options: ['Zonal', 'Multi-regional', 'Regional', 'Global'],
        correctIndex: 2,
        explanation:
          'En Google Cloud las redes VPC son globales, pero las subredes (subnets) son estrictamente regionales: cada subred se aloja en una región específica y abarca de forma transparente todas las zonas de disponibilidad de dicha región.',
        examTrapTip:
          'Las VPCs son Globales; las Subredes son Regionales; las Instancias de VM son Zonales.',
      },
      {
        id: 'c-m3-q2',
        question:
          'How does global Cloud Load Balancing allow you to balance HTTP-based traffic?',
        options: [
          'Across multiple Compute Engine regions.',
          'Across multiple physical machines in a single data center.',
          'Across multiple virtual machine instances in a single Compute Engine region.',
          'Across multiple Google Cloud services.',
        ],
        correctIndex: 0,
        explanation:
          'El Global External Application Load Balancer opera en Capa 7 utilizando una IP Anycast global única para recibir peticiones en el PoP de Google más cercano al usuario y enrutarlas entre backends distribuidos en múltiples regiones de Compute Engine.',
        examTrapTip:
          'Si el examen menciona "una sola IP global para backends en EE.UU., Europa y Asia", se refiere al Global External Application Load Balancer.',
      },
      {
        id: 'c-m3-q3',
        question:
          'For which of these interconnect options is a Service Level Agreement available?',
        options: [
          'Dedicated Interconnect',
          'Direct Peering',
          'Standard Network Tier',
          'Carrier Peering',
        ],
        correctIndex: 0,
        explanation:
          'Dedicated Interconnect y Partner Interconnect son servicios oficiales empresariales de Google Cloud para conectividad privada RFC 1918 que ofrecen SLAs garantizados (99.9% o 99.99%). Direct Peering y Carrier Peering acceden a IPs públicas de Google y no cuentan con SLA.',
        examTrapTip:
          'Direct Peering y Carrier Peering = IPs públicas sin SLA. Dedicated y Partner Interconnect = IPs privadas RFC 1918 con SLA empresarial.',
      },
      {
        id: 'c-m3-q4',
        question: 'What is the main reason customers choose Spot VMs?',
        options: [
          'To reduce cost on premium operating systems.',
          'To reduce cost.',
          'To use custom machine types.',
          'To improve performance.',
        ],
        correctIndex: 1,
        explanation:
          'La ventaja definitiva de las Spot VMs es la reducción de costes, con descuentos del 60% al 91% respecto al precio bajo demanda habitual, a cambio de tolerar interrupciones con 30 segundos de aviso previo.',
        examTrapTip:
          'Spot VMs para procesos batch y computación tolerante a fallos; nunca para aplicaciones de misión crítica de un solo nodo sin tolerancia a interrupciones.',
      },
      {
        id: 'c-m3-q5',
        question:
          'Which of the following describes a Virtual Private Cloud (VPC)?',
        options: [
          'A fully distributed, software-defined, managed service for traffic distribution.',
          'An option that allows one or more direct, private connections to Google.',
          'A service that routes traffic through a Google Point of Presence (PoP).',
          'A secure, individual, private cloud-computing model hosted within a public cloud.',
        ],
        correctIndex: 3,
        explanation:
          'Una VPC es un modelo de red privado, individual y seguro alojado sobre la nube pública de Google Cloud, que suministra aislamiento completo, direccionamiento IP personalizado, cortafuegos con estado y enrutamiento definido por software.',
        examTrapTip:
          'A fully distributed service for traffic distribution describe a Cloud Load Balancing; una VPC es el entorno de red aislado y privado.',
      },
      {
        id: 'c-m4-q1',
        question:
          'Which storage use case is best suited for Google Cloud Storage?',
        options: [
          'Running transactional relational database management system (RDBMS) workloads.',
          'Serving as an enterprise data warehouse for complex SQL analytics.',
          'Storing unstructured data that requires high durability and availability.',
          'Hosting the root file system of a Compute Engine virtual machine instance.',
        ],
        correctIndex: 2,
        explanation:
          'Cloud Storage es el servicio de almacenamiento de objetos (BLOBs) no estructurados en Google Cloud, diseñado para proporcionar una durabilidad anual del 99.999999999% (11 nueves) y alta disponibilidad global sin aprovisionamiento de capacidad previa.',
        examTrapTip:
          'Las cargas RDBMS transaccionales requieren Cloud SQL o Spanner, los data warehouses requieren BigQuery, y el disco raíz de una VM requiere almacenamiento en bloques (Persistent Disk).',
      },
      {
        id: 'c-m4-q2',
        question:
          'For what primary use case should an organization choose the Coldline storage class in Cloud Storage?',
        options: [
          'To minimize overall costs for data that is read and updated frequently.',
          'To minimize monthly storage costs for data accessed less than once a quarter.',
          'To execute faster data transfers using a dedicated storage API.',
          'To apply stricter access control and encryption mechanisms to sensitive data.',
        ],
        correctIndex: 1,
        explanation:
          'La clase Coldline Storage está diseñada para minimizar las tarifas de almacenamiento en reposo de datos leídos como máximo una vez cada 90 días (menos de una vez por trimestre). Todas las clases comparten la misma API, cifrado y latencias en milisegundos.',
        examTrapTip:
          'No asumas que las clases frías tienen cifrado o APIs diferentes; la diferencia entre clases de Cloud Storage es exclusivamente financiera (coste de reposo vs recuperación y permanencia mínima).',
      },
      {
        id: 'c-m4-q3',
        question:
          'A company requires a relational database service that can scale horizontally to petabytes of data while maintaining high availability. Which Google Cloud service meets this requirement?',
        options: [
          'Spanner',
          'Firestore',
          'Cloud SQL',
          'Bigtable',
        ],
        correctIndex: 0,
        explanation:
          'Cloud Spanner es el servicio de base de datos relacional distribuida globalmente que proporciona escalabilidad horizontal elástica a escala de petabytes con consistencia externa fuerte (TrueTime API) y soporte completo para transacciones ACID y SQL ANSI.',
        examTrapTip:
          'Cloud SQL es relacional pero escala verticalmente hasta 64 TB; Bigtable y Firestore escalan horizontalmente pero no son bases de datos relacionales.',
      },
      {
        id: 'c-m5-q1',
        question: 'What is a Kubernetes pod in the context of Google Kubernetes Engine (GKE)?',
        options: [
          'A group of containers',
          'A group of nodes',
          'A group of VMs',
          'A group of clusters',
        ],
        correctIndex: 0,
        explanation:
          'Un Pod es la unidad básica y mínima desplegable en Kubernetes. Encapsula uno o más contenedores estrechamente interdependientes (sidecars) que comparten la misma interfaz de red IP, puertos y almacenamiento.',
        examTrapTip:
          'El Pod es la unidad mínima desplegable, no el contenedor individual ni la máquina virtual.',
      },
      {
        id: 'c-m5-q2',
        question:
          'Where do the resources used to build Google Kubernetes Engine (GKE) clusters come from?',
        options: [
          'App Engine',
          'Compute Engine',
          'Bare-metal servers',
          'Cloud Storage',
        ],
        correctIndex: 1,
        explanation:
          'Los clústeres de GKE están compuestos por un grupo de máquinas virtuales de Compute Engine que actúan como los nodos de cómputo del clúster.',
        examTrapTip:
          'Los nodos de GKE provienen de Compute Engine, mientras que el Control Plane es administrado directamente por Google Cloud.',
      },
      {
        id: 'c-m6-q1',
        question: 'Why might a Google Cloud customer choose to use Cloud Run functions?',
        options: [
          'Their application has a legacy monolithic structure that they want to separate into microservices.',
          'Cloud Run functions is a free service for hosting compute operations.',
          'Their application contains event-driven code that they do not want to provision compute resources for.',
          'Cloud Run functions is the primary way to run C++ applications in Google Cloud.',
        ],
        correctIndex: 2,
        explanation:
          'Cloud Run functions es una plataforma serverless orientada a eventos diseñada para ejecutar lógica puntual ante cambios en recursos (como subidas a Cloud Storage o mensajes en Pub/Sub) sin pagar por infraestructura ociosa.',
        examTrapTip:
          'Cloud Run functions no mantiene VMs aprovisionadas; escala de 0 a miles bajo demanda y apaga instancias cuando concluye el evento.',
      },
      {
        id: 'c-m6-q2',
        question:
          'Which of these statements about Cloud Run functions are correct? (Select the statement accurately describing its capabilities)',
        options: [
          'Is a scalable functions-as-a-service platform, is integrated with Cloud Logging, and can be used to extend Cloud services.',
          'Require servers or VMs to be provisioned prior to deployment.',
          'Can only be invoked by sending HTTP requests and does not support asynchronous triggers.',
          'Charges a fixed monthly flat rate regardless of whether functions run.',
        ],
        correctIndex: 0,
        explanation:
          'Cloud Run functions es una solución FaaS escalable que canaliza registros de forma nativa a Cloud Logging, admite tanto invocación HTTP como triggers de Cloud Storage y Pub/Sub, y se cobra por 100 ms de uso activo.',
        examTrapTip:
          'Cloud Run functions no requiere VMs dedicadas y no está restringida a HTTP; reacciona a eventos asíncronos del ecosistema cloud.',
      },
      {
        id: 'c-m6-q3',
        question:
          'Which scenario is best suited for using Cloud Run instead of Cloud Run functions?',
        options: [
          'Generating thumbnails for images uploaded to a Cloud Storage bucket.',
          'Sending an email notification whenever a new document is added to a specific folder in Cloud Storage.',
          'Hosting a dynamic web application that allows users to upload and share photos.',
          'Resizing images on demand when requested by a user through a web interface webhook.',
        ],
        correctIndex: 2,
        explanation:
          'Una aplicación web dinámica completa con interfaz interactiva, enrutamiento múltiple y gestión de sesiones requiere un servidor web empaquetado en un contenedor (Cloud Run). Las tareas aisladas disparadas por eventos de archivos son idóneas para Cloud Run functions.',
        examTrapTip:
          'Aplica la regla: Aplicación web completa o API REST con contenedor -> Cloud Run. Tarea de propósito único disparada por un evento -> Cloud Run functions.',
      },
      {
        id: 'c-m7-q1',
        question:
          'You need a large language model (LLM) to convert unstructured text into a rigid, custom JSON structure. Which prompting technique should you implement?',
        options: [
          'A role prompt that instructs the model to adopt a specific persona.',
          'A zero-shot prompt with no guidance or context.',
          'An open-ended creative prompt with minimal constraints.',
          'A few-shot prompt that includes illustrative output examples.',
        ],
        correctIndex: 3,
        explanation:
          'El few-shot prompting proporciona dos o más ejemplos representativos de pares entrada-salida para que el modelo replique con exactitud un esquema estricto (como una estructura JSON personalizada) sin desviarse del formato.',
        examTrapTip:
          'Para formatos estrictos o esquemas fijos de salida (JSON, YAML), few-shot prompting es la técnica recomendada; zero-shot no garantiza consistencia en las claves.',
      },
      {
        id: 'c-m7-q2',
        question: 'What is the primary defining function of generative AI?',
        options: [
          'Generate original text, images, code, or other media using generative models.',
          'Generate responses based strictly on real-time data.',
          'Perform complex calculations and mathematical operations.',
          'Make predictions about future events based on historical data.',
        ],
        correctIndex: 0,
        explanation:
          'La IA Generativa (Gen AI) se define por la capacidad de sintetizar contenido nuevo y original (texto, imágenes, código, video o audio) a partir de modelos generativos que aprenden patrones de datos masivos.',
        examTrapTip:
          'Los LLMs no son calculadoras analíticas ni tienen acceso por defecto a datos en tiempo real sin grounding externo.',
      },
      {
        id: 'c-m7-q3',
        question:
          'You are designing prompts to guide a large language model (LLM) toward clear and reliable responses. Which practice aligns with Google-recommended guidelines for prompt construction?',
        options: [
          'Maintain concise phrasing and direct instructions.',
          'Avoid providing context or specific parameters.',
          'Draft lengthy, complex sentences with multiple embedded clauses.',
          'Rely exclusively on default parameters without testing alternative variations.',
        ],
        correctIndex: 0,
        explanation:
          'Las directrices oficiales de Google recomiendan redactar oraciones concisas, instrucciones directas y explícitas, dividiendo solicitudes complejas en tareas simples.',
        examTrapTip:
          'Oraciones largas con múltiples cláusulas subordinadas confunden al modelo y aumentan el riesgo de alucinaciones.',
      },
      {
        id: 'c-m7-q4',
        question:
          'How can you avoid hallucinations when training or prompting a large language model (LLM)?',
        options: [
          'Train the LLM on a smaller dataset.',
          'Train the model on a clean, curated dataset.',
          'Omit context from your prompts.',
          'Train the model to operate with very few constraints.',
        ],
        correctIndex: 1,
        explanation:
          'Entrenar el modelo con un conjunto de datos limpio y curado, combinado con prompts que incluyan suficiente contexto y restricciones delimitadas, es la mejor estrategia para mitigar alucinaciones.',
        examTrapTip:
          'Omitir contexto o reducir restricciones son causas directas de alucinaciones en los LLMs.',
      },
      {
        id: 'c-q1',
        question:
          'Una empresa requiere una base de datos relacional para una aplicación web que admita sintaxis estándar de MySQL, proporcione conmutación por error regional automática (Alta Disponibilidad) y sus datos se mantengan en una sola región. ¿Qué servicio debes elegir?',
        options: [
          'Cloud Spanner',
          'Cloud SQL',
          'Cloud Bigtable',
          'Firestore',
        ],
        correctIndex: 1,
        explanation:
          'Cloud SQL ofrece motores relacionales gestionados (MySQL, PostgreSQL, SQL Server) en una región con replicación síncrona y conmutación automática de alta disponibilidad. Cloud Spanner es para bases de datos relacionales distribuidas globalmente a través de múltiples regiones.',
        examTrapTip: 'Si el requerimiento menciona "relacional en una sola región con alta disponibilidad", la respuesta óptima por costo y función es Cloud SQL.',
      },
      {
        id: 'c-q2',
        question:
          'Debes otorgar a un desarrollador junior acceso de solo lectura a los objetos de Cloud Storage en un proyecto específico, sin permitirle crear ni eliminar buckets. Aplicando el principio de menor privilegio, ¿qué rol debes asignarle?',
        options: [
          'roles/owner',
          'roles/editor',
          'roles/viewer',
          'roles/storage.objectViewer',
        ],
        correctIndex: 3,
        explanation:
          'roles/storage.objectViewer es un rol predefinido que permite leer objetos sin otorgar permisos de modificación sobre los buckets ni visibilidad excesiva sobre otros recursos del proyecto. Los roles básicos como Viewer son demasiado amplios.',
      },
      {
        id: 'c-q3',
        question:
          'Una aplicación en una VM de Compute Engine necesita leer datos de un bucket de Cloud Storage sin almacenar claves de acceso permanentes en el código ni en el disco. ¿Cuál es la práctica de seguridad recomendada por Google Cloud?',
        options: [
          'Descargar un archivo de clave JSON de una cuenta de servicio al disco de la máquina virtual.',
          'Incrustar las credenciales de la cuenta personal de Google del usuario en la configuración.',
          'Adjuntar una Service Account personalizada a la instancia de VM con el rol roles/storage.objectViewer.',
          'Configurar los permisos del bucket de Cloud Storage como allUsers (Público).',
        ],
        correctIndex: 2,
        explanation:
          'Vincular una Service Account a la VM permite que la aplicación obtenga tokens efímeros mediante el servidor de metadatos de Compute Engine, eliminando el riesgo de claves comprometidas.',
      },
      {
        id: 'c-q4',
        question:
          'Estás desplegando un microservicio web sin estado empaquetado en un contenedor Docker. La aplicación experimenta picos de tráfico impredecibles y debe escalar a cero durante horas de inactividad para minimizar costos. ¿Qué servicio de cómputo es el más adecuado?',
        options: [
          'Compute Engine con grupo de instancias no administrado',
          'GKE Standard Cluster con número fijo de nodos',
          'Cloud Run',
          'Cloud SQL',
        ],
        correctIndex: 2,
        explanation:
          'Cloud Run es una plataforma serverless para contenedores HTTP que escala automáticamente de cero a miles de instancias según la demanda, cobrando solo por el tiempo exacto de procesamiento.',
      },
      {
        id: 'c-q5',
        question:
          'Un ingeniero crea una nueva red VPC en Modo Personalizado (Custom Mode). ¿Qué sucede con las subredes al crear una red en este modo?',
        options: [
          'Se crea automáticamente una subred por región con rangos CIDR predeterminados.',
          'No se crea ninguna subred automáticamente; el ingeniero debe definir explícitamente las subredes y rangos IP.',
          'Se crea una única subred en la región predeterminada del proyecto.',
          'Las redes en Modo Personalizado no utilizan subredes.',
        ],
        correctIndex: 1,
        explanation:
          'Las redes Custom Mode inician sin subredes, permitiendo al administrador diseñar la topología de red y evitar solapamientos de IP. El modo Auto es el que genera una subred por región.',
      },
      {
        id: 'c-q6',
        question:
          '¿Qué clase de almacenamiento en Cloud Storage tiene un compromiso de retención mínima de 90 días y está optimizada para datos a los que se accede menos de una vez por trimestre?',
        options: [
          'Standard',
          'Nearline',
          'Coldline',
          'Archive',
        ],
        correctIndex: 2,
        explanation:
          'Coldline Storage requiere una permanencia mínima de 90 días y está pensado para accesos infrecuentes (trimestrales). Nearline tiene un mínimo de 30 días y Archive de 365 días.',
      },
      {
        id: 'c-q7',
        question:
          '¿Qué comando debes ejecutar antes de utilizar la herramienta kubectl contra un clúster de Google Kubernetes Engine (GKE) recién creado desde Cloud Shell?',
        options: [
          'gcloud auth login',
          'gcloud container clusters get-credentials <NOMBRE_CLUSTER>',
          'kubectl init cluster',
          'gcloud compute ssh <NOMBRE_CLUSTER>',
        ],
        correctIndex: 1,
        explanation:
          'gcloud container clusters get-credentials descarga el endpoint y las credenciales de autenticación del clúster y las registra en el archivo local ~/.kube/config.',
      },
      {
        id: 'c-q8',
        question:
          'Deseas ejecutar un proceso de procesamiento por lotes (batch) en Compute Engine que puede tolerar terminaciones imprevistas de instancias. ¿Qué tipo de VM proporciona el mayor ahorro de costos?',
        options: [
          'Instancias reservadas (Reserved)',
          'Máquinas virtuales Spot / Preemptible',
          'Instancias E2 Standard con Sustained Use Discounts',
          'Nodos de inquilino exclusivo (Sole-tenant)',
        ],
        correctIndex: 1,
        explanation:
          'Las VMs Spot (preemptibles) ofrecen entre un 60% y un 91% de descuento respecto al precio estándar para cargas de trabajo tolerantes a interrupciones.',
      },
      {
        id: 'c-q9',
        question:
          'Un equipo necesita recolectar datos de sensores IoT que transmiten millones de escrituras por segundo con latencias inferiores a 10 milisegundos. ¿Qué base de datos de Google Cloud está diseñada para este patrón?',
        options: [
          'Cloud SQL MySQL',
          'Firestore',
          'Cloud Bigtable',
          'BigQuery',
        ],
        correctIndex: 2,
        explanation:
          'Cloud Bigtable es una base de datos NoSQL columnar masivamente escalable optimizada para escrituras continuas de alto rendimiento y latencias sub-10ms en series temporales e IoT.',
      },
      {
        id: 'c-q10',
        question:
          'Si se aplica una política de IAM que otorga roles/storage.admin a un usuario en el nivel de Carpeta de la jerarquía de recursos, ¿cuál es el efecto de dicha política en los proyectos dentro de esa carpeta?',
        options: [
          'El usuario tiene permisos de administrador de Storage en todos los buckets de todos los proyectos de esa carpeta, y este permiso no puede revocarse a nivel de proyecto.',
          'La política solo aplica a la carpeta física, no a los proyectos hijos.',
          'La política debe ser aprobada explícitamente en cada proyecto antes de surtir efecto.',
          'El propietario del proyecto puede anular y eliminar el rol asignado en la carpeta.',
        ],
        correctIndex: 0,
        explanation:
          'La herencia de IAM es jerárquica y aditiva. Los permisos otorgados en un nodo superior se heredan automáticamente en todos los recursos hijos y no pueden ser restringidos en un nivel inferior.',
      },
    ],
    glossary: [
      {
        term: 'Cloud Identity',
        definition:
          'Plataforma de Identidad como Servicio (IDaaS) que administra usuarios, grupos y políticas de seguridad para Google Cloud sin requerir licencias de Google Workspace.',
      },
      {
        term: 'Compute Engine',
        definition:
          'Servicio IaaS de Google Cloud para aprovisionar y gestionar máquinas virtuales sobre la infraestructura física global de Google.',
      },
      {
        term: 'Google Kubernetes Engine (GKE)',
        definition:
          'Servicio administrado de Kubernetes para desplegar, orquestar y escalar aplicaciones contenerizadas con opciones Standard y Autopilot.',
      },
      {
        term: 'Cloud Run',
        definition:
          'Plataforma serverless basada en Knative que ejecuta contenedores sin estado respondiendo a solicitudes HTTP y escalando a cero automáticamente.',
      },
      {
        term: 'Instance Template',
        definition:
          'Molde reutilizable de configuración de Compute Engine que define las especificaciones para crear instancias homogéneas en MIGs.',
      },
      {
        term: 'Managed Instance Group (MIG)',
        definition:
          'Grupo de máquinas virtuales idénticas gestionadas como una sola entidad que proporciona autoescalado, autorreparación y distribución multizona.',
      },
      {
        term: 'Service Account',
        definition:
          'Identidad no humana de IAM utilizada por aplicaciones y cargas de trabajo para autenticarse y acceder a las APIs de Google Cloud.',
      },
      {
        term: 'Virtual Private Cloud (VPC)',
        definition:
          'Red virtual definida por software de alcance global que interconecta recursos de Google Cloud mediante subredes regionales.',
      },
      {
        term: 'Predefined Role',
        definition:
          'Rol de IAM creado y administrado por Google que agrupa un conjunto granular de permisos adecuados para una función laboral concreta.',
      },
      {
        term: 'Ops Agent',
        definition:
          'Agente principal de telemetría instalado en VMs de Compute Engine que recolecta logs, métricas del sistema y procesos para Google Cloud Observability.',
      },
      {
        term: 'Autoscaling (Compute Engine)',
        definition:
          'Capacidad elástica de Compute Engine para añadir o sustraer automáticamente instancias de máquinas virtuales en un Managed Instance Group según métricas de carga (CPU, peticiones HTTP o Cloud Monitoring).',
      },
      {
        term: 'Shared VPC',
        definition:
          'Funcionalidad de red centralizada que permite a una organización compartir una red VPC y sus subredes desde un Host Project común con múltiples Service Projects administrados de forma independiente.',
      },
      {
        term: 'Cloud DNS',
        definition:
          'Servicio de DNS autoritativo global 100% administrado que ofrece resolución de nombres de dominio de baja latencia con 100% de disponibilidad sobre la infraestructura Anycast de Google.',
      },
      {
        term: 'Cloud CDN',
        definition:
          'Red de distribución de contenidos que utiliza los más de 100 puntos de presencia (PoPs / Edge Caches) de Google para almacenar en caché contenido estático y dinámico cerca de los usuarios finales.',
      },
      {
        term: 'Cloud VPN',
        definition:
          'Servicio de red que conecta de forma segura una red on-premises con una red VPC de Google a través de túneles IPsec sobre la internet pública con soporte de Cloud Router para BGP.',
      },
      {
        term: 'Cloud Interconnect',
        definition:
          'Solución de conectividad física privada y de alta velocidad (Dedicated o Partner) que conecta redes locales con Google VPC con hasta 99.99% de SLA sin circular por la internet pública.',
      },
    ],
  },
  {
    id: 'gcp-course-637',
    slug: 'set-up-an-app-dev-environment-google-cloud',
    templateId: '637',
    title: 'Set Up an App Dev Environment on Google Cloud',
    shortDescription:
      'Construye y conecta infraestructura cloud centrada en almacenamiento utilizando Cloud Storage, IAM, Cloud Run Functions y Cloud Pub/Sub mediante la consola y la CLI gcloud.',
    duration: '1 Hora 15 Minutos',
    level: 'Introductorio / Skill Badge',
    category: 'Application Development & Storage',
    badge: 'Google Cloud Skill Badge Course',
    overview:
      'El curso Set Up an App Dev Environment on Google Cloud capacita en la creación, administración y conexión de servicios de almacenamiento de objetos, control de acceso basado en identidad, cómputo serverless orientado a eventos y mensajería distribuida asíncrona. Incluye 9 laboratorios guiados y 1 desafío práctico evaluado (Challenge Lab), fundamentales para los dominios 1, 2, 3 y 4 de la certificación Associate Cloud Engineer.',
    classificationMatrix: [
      {
        lbType: 'Cloud Storage',
        layer: 'Almacenamiento de Objetos',
        scope: 'Global / Multi-Región / Región',
        trafficScheme: 'REST API / gcloud storage',
        architecture: 'Buckets inmutables con soporte Uniform Bucket-Level Access y clases escalonadas',
        useCase: 'Almacén central para activos de aplicación, pipelines de procesamiento y respaldos.',
      },
      {
        lbType: 'Cloud IAM',
        layer: 'Control de Acceso y Seguridad',
        scope: 'Organización / Proyecto / Recurso',
        trafficScheme: 'Políticas IAM centralizadas',
        architecture: 'Tríada Principal + Rol + Recurso con evaluación aditiva y menor privilegio',
        useCase: 'Aislamiento de permisos entre desarrolladores, operadores y cuentas de servicio.',
      },
      {
        lbType: 'Cloud Run functions',
        layer: 'Cómputo Serverless FaaS',
        scope: 'Regional',
        trafficScheme: 'Triggers HTTP y Eventos (Storage / Pub/Sub)',
        architecture: 'Contenedores efímeros basados en Knative con autoescalado a cero y cobro a 100 ms',
        useCase: 'Lógica reactiva puntual (glue code), redimensionamiento de imágenes y webhooks.',
      },
      {
        lbType: 'Cloud Pub/Sub',
        layer: 'Mensajería Asíncrona Distribuida',
        scope: 'Global con almacenamiento regional',
        trafficScheme: 'Suscripciones Pull / Push',
        architecture: 'Patrón publicador-suscriptor escalable con confirmación de mensajes (ACK/NACK)',
        useCase: 'Desacoplamiento de componentes, buffers de ingesta masiva y arquitecturas de microservicios.',
      },
      {
        lbType: 'Cloud Monitoring',
        layer: 'Observabilidad y Operaciones',
        scope: 'Espacio de trabajo (Metrics Workspace)',
        trafficScheme: 'Ops Agent / Hypervisor Telemetry',
        architecture: 'Recolección de métricas de sistema, procesos, paneles y políticas de alerta',
        useCase: 'Monitoreo de VMs Compute Engine (RAM, disco, CPU) y salud de aplicaciones.',
      },
      {
        lbType: 'Google Cloud CLI (gcloud)',
        layer: 'Gestión por Línea de Comandos',
        scope: 'Global',
        trafficScheme: 'REST APIs de Google Cloud',
        architecture: 'CLI pre-autenticada en Cloud Shell con soporte de gcloud storage y gcloud pubsub',
        useCase: 'Automatización de despliegues, administración de recursos y scripts operativos.',
      },
    ],
    healthCheckRanges: [
      {
        cidr: '10.128.0.0/9',
        purpose: 'Rango de subredes predeterminado en VPCs de proyectos de laboratorio.',
      },
      {
        cidr: '0.0.0.0/0',
        purpose: 'Acceso comodín para llamadas públicas autorizadas a Cloud Run Functions.',
      },
    ],
    examTraps: [
      {
        trap: 'Intentar consultar métricas de uso de memoria RAM en Cloud Monitoring sin instalar el Ops Agent',
        solution:
          'El hipervisor de Compute Engine solo mide CPU externa y tráfico de red. Para monitorear memoria RAM y espacio en disco a nivel de SO, es obligatorio instalar el Google Cloud Ops Agent en la VM.',
      },
      {
        trap: 'Confundir las herramientas de CLI: gsutil frente a gcloud storage',
        solution:
          'Aunque gsutil sigue siendo funcional por compatibilidad histórica, el estándar moderno oficial promovido por Google y evaluado en ACE es gcloud storage, el cual ofrece transferencias más veloces mediante paralelismo nativo.',
      },
      {
        trap: 'Mensajes reenviados continuamente en suscripciones Pull de Cloud Pub/Sub',
        solution:
          'Si el suscriptor procesa el mensaje pero no envía una confirmación explícita (ack) antes de que venza el ack_deadline, Pub/Sub volverá a entregar el mensaje a otro consumidor.',
      },
      {
        trap: 'Asignar roles básicos (Owner/Editor) a usuarios para permitirles ver objetos de Cloud Storage',
        solution:
          'Viola el principio de menor privilegio. Para el examen ACE se deben utilizar siempre roles predefinidos granulares como roles/storage.objectViewer.',
      },
    ],
    labs: [
      {
        id: 'appdev-lab-1',
        labNumber: 1,
        title: 'Manage Cloud Storage with the Google Cloud Console',
        durationMinutes: 10,
        type: 'guided',
        description:
          'Aprende a realizar tareas fundamentales de administración en Cloud Storage a través de la consola web: creación de buckets con reglas de nomenclatura globales, subida y organización de objetos en carpetas virtuales, y concesión de acceso público a objetos mediante IAM.',
        keyConcepts: [
          'Espacio de nombres global: Todo bucket debe poseer un nombre único a nivel mundial entre 3 y 63 caracteres.',
          'Control de acceso uniforme (UBLA): Deshabilita ACLs individuales a nivel de objeto para unificar la gobernanza en IAM.',
          'Prevención de acceso público (PAP): Control de seguridad que impide la exposición accidental a internet.',
          'Estructura de objetos plana: Las carpetas son prefijos delimitados por / en la clave del objeto dentro de un namespace plano.',
        ],
        steps: [
          {
            id: 'appdev-l1-s1',
            stepNumber: 1,
            title: 'Crear un bucket en Cloud Storage mediante la Consola Web',
            description:
              'En Cloud Console, navega a Cloud Storage > Buckets, haz clic en + Create. Asigna como nombre tu PROJECT_ID para garantizar unicidad global, selecciona clase Standard, tipo Region y desmarca la prevención de acceso público.',
            command: `# Navegación en Google Cloud Console:
# Navigation menu > Cloud Storage > Buckets > + Create
# Name: <PROJECT_ID> (namespace global único)
# Location type: Region (ej. us-central1)
# Storage class: Standard
# Access control: Uniform (UBLA)
# Public access prevention: Desmarcar "Enforce public access prevention on this bucket"`,
            tip: 'Los nombres de bucket no pueden ser direcciones IP, ni comenzar con "goog", ni contener "google". Nombres con puntos requieren verificación de dominio.',
          },
          {
            id: 'appdev-l1-s2',
            stepNumber: 2,
            title: 'Subir un objeto al bucket (kitten.png)',
            description:
              'Dentro del bucket, haz clic en Upload > Upload files y selecciona la imagen kitten.png. Verifica sus metadatos (tamaño, tipo MIME image/png).',
            command: `# En la consola:
# Entrar al bucket creado > Pestaña "Objects"
# Clic en "Upload" > "Upload files" > Seleccionar kitten.png`,
            tip: 'Los nombres de los objetos solo deben ser únicos dentro de su propio bucket; múltiples buckets pueden contener un objeto con el mismo nombre.',
          },
          {
            id: 'appdev-l1-s3',
            stepNumber: 3,
            title: 'Compartir el objeto públicamente con allUsers',
            description:
              'Ve a la pestaña Permissions del bucket, haz clic en Grant access. En New principals escribe allUsers y selecciona el rol Cloud Storage > Storage Object Viewer (roles/storage.objectViewer). Confirma en Allow public access.',
            command: `# En la consola:
# Pestaña "Permissions" > "Grant access"
# New principals: allUsers
# Role: Cloud Storage > Storage Object Viewer (roles/storage.objectViewer)
# Guardar y confirmar en "Allow public access"
# URL generada: https://storage.googleapis.com/<BUCKET_NAME>/kitten.png`,
            tip: 'allUsers representa a cualquier persona en internet (sin autenticación requerida). Para el examen ACE, conceder permisos con roles predefinidos de Storage es la práctica recomendada sobre roles básicos.',
          },
          {
            id: 'appdev-l1-s4',
            stepNumber: 4,
            title: 'Crear carpetas y subcarpetas lógicas (folder1/folder2/)',
            description:
              'En la pestaña Objects, haz clic en Create folder, nombra folder1. Entra a folder1, crea folder2 y sube un archivo para constatar la simulación de rutas jerárquicas.',
            command: `# En la consola:
# Pestaña "Objects" > "Create folder" > Name: folder1
# Entrar a folder1 > "Create folder" > Name: folder2
# Entrar a folder2 > "Upload files" > Subir archivo de prueba`,
            tip: 'Cloud Storage no es un sistema de archivos tradicional; las carpetas son abstracciones gráficas del delimitador / en la clave del objeto (folder1/folder2/archivo.png).',
          },
          {
            id: 'appdev-l1-s5',
            stepNumber: 5,
            title: 'Eliminar una carpeta y confirmar la acción destructiva',
            description:
              'Regresa al nivel superior del bucket, selecciona folder1 y haz clic en Delete. Escribe la palabra DELETE para confirmar la eliminación recursiva permanente de todos los objetos contenidos.',
            command: `# En la consola:
# Seleccionar casilla de folder1 > Clic en "Delete"
# En el cuadro de diálogo escribir: DELETE > Clic en "Delete"`,
          },
        ],
      },
      {
        id: 'appdev-lab-2',
        labNumber: 2,
        title: 'Manage Cloud Storage with the Google Cloud CLI',
        durationMinutes: 15,
        type: 'guided',
        description:
          'Administra buckets y objetos en Cloud Storage desde Cloud Shell utilizando el conjunto de comandos modernos gcloud storage: creación de buckets, carga/descarga de archivos, carpetas lógicas, metadatos y control de acceso con ACLs públicas.',
        keyConcepts: [
          'gcloud storage CLI: Sintaxis moderna y optimizada que sustituye formalmente a gsutil en el examen ACE v4.0.',
          'Control de acceso con ACLs: Asignación granular por objeto mediante banderas --add-acl-grant y --remove-acl-grant.',
          'Listados detallados: Uso de gcloud storage ls -l para auditar tamaño en bytes, marcas de tiempo y tipos MIME.',
          'Operaciones jerárquicas simuladas: Copia de objetos hacia prefijos virtuales delimitados por barra oblicua (image-folder/).',
        ],
        steps: [
          {
            id: 'appdev-l2-s1',
            stepNumber: 1,
            title: 'Crear bucket con gcloud storage buckets create',
            description:
              'Establece la región de cómputo en la configuración de gcloud y crea un nuevo bucket respetando las reglas de nomenclatura universal.',
            command: `gcloud config set compute/region "<REGION>"
gcloud storage buckets create gs://<YOUR-BUCKET-NAME>`,
            tip: 'Si el nombre de bucket ya está ocupado en la infraestructura global de Google Cloud, el comando retornará un error 409 Bucket already exists.',
          },
          {
            id: 'appdev-l2-s2',
            stepNumber: 2,
            title: 'Subir y descargar objetos (ada.jpg)',
            description:
              'Descarga la imagen de Ada Lovelace en Cloud Shell, cárgala al bucket con gcloud storage cp y pruébala descargándola localmente.',
            command: `# Descargar imagen en Cloud Shell
curl https://upload.wikimedia.org/wikipedia/commons/thumb/a/a4/Ada_Lovelace_portrait.jpg/800px-Ada_Lovelace_portrait.jpg --output ada.jpg

# Subir al bucket y limpiar copia local
gcloud storage cp ada.jpg gs://<YOUR-BUCKET-NAME>
rm ada.jpg

# Descargar desde el bucket
gcloud storage cp -r gs://<YOUR-BUCKET-NAME>/ada.jpg .`,
          },
          {
            id: 'appdev-l2-s3',
            stepNumber: 3,
            title: 'Copiar a carpetas virtuales y listar metadatos con ls -l',
            description:
              'Copia la imagen a una ruta con prefijo image-folder/ y audita los metadatos detallados del objeto.',
            command: `# Copiar objeto a carpeta simulada
gcloud storage cp gs://<YOUR-BUCKET-NAME>/ada.jpg gs://<YOUR-BUCKET-NAME>/image-folder/

# Listar contenido del bucket
gcloud storage ls gs://<YOUR-BUCKET-NAME>

# Inspeccionar metadatos detallados (tamaño, fecha ISO)
gcloud storage ls -l gs://<YOUR-BUCKET-NAME>/ada.jpg`,
            tip: 'Cloud Storage no tiene directorios físicos; image-folder/ es una clave de objeto con prefijo interpretada jerárquicamente por la consola y la CLI.',
          },
          {
            id: 'appdev-l2-s4',
            stepNumber: 4,
            title: 'Publicar el objeto en internet mediante ACLs (--add-acl-grant)',
            description:
              'Otorga permiso de lectura a todos los usuarios de internet mediante el identificador entity=allUsers y el rol READER.',
            command: `gcloud storage objects update gs://<YOUR-BUCKET-NAME>/ada.jpg --add-acl-grant=entity=allUsers,role=READER

# URL generada para acceso web público:
# https://storage.googleapis.com/<YOUR-BUCKET-NAME>/ada.jpg`,
            tip: 'Las ACLs solo son aplicables si el bucket tiene activo el control de acceso granular (Fine-Grained). Con UBLA habilitado, las ACLs están bloqueadas.',
          },
          {
            id: 'appdev-l2-s5',
            stepNumber: 5,
            title: 'Revocar acceso público (--remove-acl-grant) y eliminar objeto',
            description:
              'Retira el acceso público eliminando la entrada de allUsers y borra el archivo mediante gcloud storage rm.',
            command: `# Revocar permiso público a allUsers
gcloud storage objects update gs://<YOUR-BUCKET-NAME>/ada.jpg --remove-acl-grant=allUsers

# Eliminar el objeto del bucket
gcloud storage rm gs://<YOUR-BUCKET-NAME>/ada.jpg`,
          },
        ],
      },
      {
        id: 'appdev-lab-3',
        labNumber: 3,
        title: 'Manage Access Control with IAM',
        durationMinutes: 15,
        type: 'guided',
        description:
          'Configura y audita políticas de Identity and Access Management (IAM) con dos identidades concurrentes: explora los 4 roles básicos frente a roles predefinidos, revoca accesos de proyecto y aplica el principio de menor privilegio con Storage Object Viewer.',
        keyConcepts: [
          'Tríada de IAM: Principal (Identidad), Rol (Colección de permisos) y Recurso.',
          '4 Roles Básicos (Primitivos): roles/browser, roles/viewer, roles/editor y roles/owner a nivel de proyecto.',
          'Propagación de Políticas: Los cambios de membresía en IAM pueden tardar hasta 80 segundos en replicarse.',
          'Menor Privilegio (Least Privilege): Reemplazar roles básicos amplios por roles predefinidos específicos de servicio.',
        ],
        steps: [
          {
            id: 'appdev-l3-s1',
            stepNumber: 1,
            title: 'Explorar roles de IAM a nivel de proyecto (Owner vs Viewer)',
            description:
              'Inicia sesión con Username 1 (Owner) y Username 2 (Viewer). Constata que Username 2 tiene deshabilitado el botón Grant access al carecer del permiso resourcemanager.projects.setIamPolicy.',
            command: `# Inspeccionar las vinculaciones de IAM del proyecto actual:
gcloud projects get-iam-policy $GOOGLE_CLOUD_PROJECT \\
  --format="table(bindings.role, bindings.members)"`,
            tip: 'Los 4 roles básicos establecen permisos amplios sobre todos los servicios del proyecto; su uso en entornos productivos está desaconsejado.',
          },
          {
            id: 'appdev-l3-s2',
            stepNumber: 2,
            title: 'Preparar bucket de Cloud Storage y verificar lectura de Viewer',
            description:
              'Username 1 crea un bucket y sube sample.txt. Username 2 accede a Cloud Storage y confirma que puede listar el bucket gracias a su rol de proyecto roles/viewer.',
            command: `# Con Username 1:
gcloud storage buckets create gs://<PROJECT_ID>-iam-test --location=us
echo "Test file for IAM" > sample.txt
gcloud storage cp sample.txt gs://<PROJECT_ID>-iam-test/sample.txt`,
          },
          {
            id: 'appdev-l3-s3',
            stepNumber: 3,
            title: 'Revocar el rol Project Viewer a Username 2',
            description:
              'Username 1 elimina la vinculación del rol Viewer de Username 2. Tras el tiempo de propagación (hasta 80s), Username 2 recibe error de permisos denegados al intentar consultar el bucket.',
            command: `# Revocar rol Viewer a Username 2:
gcloud projects remove-iam-policy-binding $GOOGLE_CLOUD_PROJECT \\
  --member="user:<USERNAME_2_EMAIL>" \\
  --role="roles/viewer"`,
            tip: 'Las actualizaciones de políticas IAM pueden demorar hasta 80 segundos en propagarse globalmente por la red de Google Cloud.',
          },
          {
            id: 'appdev-l3-s4',
            stepNumber: 4,
            title: 'Conceder rol predefinido Storage Object Viewer y validar en Cloud Shell',
            description:
              'Username 1 asigna el rol predefinido roles/storage.objectViewer a Username 2. Username 2 abre Cloud Shell y lista exitosamente los objetos del bucket sin tener visibilidad sobre el resto del proyecto.',
            command: `# Asignar rol predefinido específico a Username 2:
gcloud projects add-iam-policy-binding $GOOGLE_CLOUD_PROJECT \\
  --member="user:<USERNAME_2_EMAIL>" \\
  --role="roles/storage.objectViewer"

# Verificar desde Cloud Shell con Username 2:
gcloud storage ls gs://<PROJECT_ID>-iam-test/`,
            tip: 'El rol predefinido roles/storage.objectViewer otorga acceso exclusivo a nivel de objetos en Storage, aislando el resto de los servicios de la infraestructura.',
          },
        ],
      },
      {
        id: 'appdev-lab-4',
        labNumber: 4,
        title: 'Monitor a Compute Engine Instance with Cloud Monitoring',
        durationMinutes: 20,
        type: 'guided',
        description:
          'Aprende a monitorizar la salud y rendimiento de una VM en Compute Engine: instala el Google Cloud Ops Agent para telemetría interna de SO, configura comprobaciones de tiempo de actividad (Uptime Checks), políticas de alerta por umbral y paneles personalizados.',
        keyConcepts: [
          'Google Cloud Ops Agent: Agente de telemetría unificado (Fluent Bit + OpenTelemetry) para recolección de métricas internas y logs.',
          'Métricas internas de SO: La memoria RAM y el espacio en disco requieren obligatoriamente el Ops Agent; el hipervisor no puede medirlos.',
          'Uptime Checks: Verificación periódica de disponibilidad y latencia HTTP desde múltiples sondas distribuidas mundialmente.',
          'Políticas de Alerta y Notificación: Disparo de avisos por correo o Slack al sobrepasar umbrales de tráfico o consumo.',
        ],
        steps: [
          {
            id: 'appdev-l4-s1',
            stepNumber: 1,
            title: 'Crear VM lamp-1-vm e instalar servidor web Apache2',
            description:
              'Aprovisiona una instancia Compute Engine e2-medium con la etiqueta de cortafuegos Allow HTTP traffic, conéctate por SSH e instala Apache2 y PHP.',
            command: `# En la VM por SSH:
sudo apt-get update
sudo apt-get install -y apache2 php
sudo service apache2 restart`,
            tip: 'Habilitar "Allow HTTP traffic" en la consola aplica automáticamente la etiqueta de red http-server y su correspondiente regla de firewall en la VPC.',
          },
          {
            id: 'appdev-l4-s2',
            stepNumber: 2,
            title: 'Instalar y validar el Google Cloud Ops Agent',
            description:
              'Ejecuta el script oficial de instalación del Ops Agent dentro del sistema operativo invitado para habilitar la telemetría interna.',
            command: `curl -sSO https://dl.google.com/cloudagents/add-google-cloud-ops-agent-repo.sh
sudo bash add-google-cloud-ops-agent-repo.sh --also-install
sudo systemctl status google-cloud-ops-agent"*"`,
            tip: 'El Ops Agent sustituye tanto al antiguo Stackdriver Monitoring Agent como al Logging Agent en una única solución ligera.',
          },
          {
            id: 'appdev-l4-s3',
            stepNumber: 3,
            title: 'Crear Uptime Check para monitorizar disponibilidad web',
            description:
              'Configura un Uptime Check en Cloud Monitoring de tipo HTTP apuntando a la IP externa de la VM con frecuencia de sondeo de 1 minuto.',
            command: `# En Google Cloud Console:
# Monitoring > Uptime checks > + Create Uptime Check
# Protocol: HTTP | Resource Type: URL | Hostname: <EXTERNAL_IP>
# Check Frequency: 1 minute | Title: Lamp Uptime Check`,
          },
          {
            id: 'appdev-l4-s4',
            stepNumber: 4,
            title: 'Configurar política de alertas (Alerting Policy)',
            description:
              'Define una alerta basada en la métrica agent.googleapis.com/interface/traffic con umbral superior a 500 y canal de notificación por email.',
            command: `# En Google Cloud Console:
# Monitoring > Alerting > + Create Policy
# Metric: VM instance > Interface > Network traffic (agent.googleapis.com/interface/traffic)
# Condition: Above threshold (500) | Retest window: 1 min
# Notification channel: Email | Alert name: Inbound Traffic Alert`,
          },
          {
            id: 'appdev-l4-s5',
            stepNumber: 5,
            title: 'Diseñar Dashboard personalizado y revisar logs',
            description:
              'Crea el panel "Cloud Monitoring LAMP Qwik Start Dashboard" con gráficos de CPU Load (1m) y Received Packets, y audita eventos en Logs Explorer.',
            command: `# En Google Cloud Console:
# Monitoring > Dashboards > + Create Custom Dashboard
# Add Widget 1: Line Chart > CPU load (1m)
# Add Widget 2: Line Chart > Received packets
# Logging > Logs Explorer > Filtrar por lamp-1-vm`,
            tip: 'En el examen ACE, Cloud Logging y Cloud Monitoring permiten realizar diagnósticos de causas raíz inspeccionando registros de parada y arranque de VMs.',
          },
        ],
      },
      {
        id: 'appdev-lab-5',
        labNumber: 5,
        title: 'Deploy a Cloud Run Function via the Google Cloud Console',
        durationMinutes: 15,
        type: 'guided',
        description:
          'Aprende a crear y desplegar una función serverless de 2ª generación activada por solicitudes HTTPS en Google Cloud Console: configura límites de escalado (máximo 5 instancias), despliega código Node.js y prueba la ejecución con Cloud Logging.',
        keyConcepts: [
          'Cloud Run functions (2nd gen): Cómputo serverless FaaS basado en contenedores Knative gestionados por Cloud Run.',
          'Trigger HTTPS: Activación síncrona mediante peticiones web sin autenticación (roles/run.invoker para allUsers).',
          'Límites de Escalabilidad (Max Instances): Control de concurrencia y prevención de sobrecarga en sistemas backend.',
          'Observabilidad Integrada: Inspección de latencia a nivel de 100 ms y trazas de ejecución en Cloud Logging.',
        ],
        steps: [
          {
            id: 'appdev-l5-s1',
            stepNumber: 1,
            title: 'Crear función gcfunction en Cloud Run Services',
            description:
              'En Cloud Console navega a Serverless > Cloud Run > Services, haz clic en WRITE A FUNCTION, nombra el servicio gcfunction, selecciona 2da generación, permite acceso público y fija el máximo de instancias en 5.',
            command: `# Parámetros en Google Cloud Console:
# Service name: gcfunction | Region: <REGION>
# Authentication: Allow public access
# Execution environment: Second generation
# Revision scaling: Maximum number of instances: 5`,
            tip: 'Limitar el número máximo de instancias concurrentes previene que picos repentinos de tráfico agoten las conexiones a bases de datos relacionales como Cloud SQL.',
          },
          {
            id: 'appdev-l5-s2',
            stepNumber: 2,
            title: 'Desplegar la implementación base helloHttp',
            description:
              'En el editor en línea integrado, conserva la implementación predeterminada de index.js con el framework de funciones de Google y haz clic en SAVE and REDEPLOY.',
            command: `# Código fuente en index.js:
const functions = require('@google-cloud/functions-framework');
functions.http('helloHttp', (req, res) => {
  res.send(\`Hello \${req.query.name || req.body.name || 'World'}!\`);
});`,
          },
          {
            id: 'appdev-l5-s3',
            stepNumber: 3,
            title: 'Probar la función con carga útil JSON',
            description:
              'En la pestaña TEST, envía el evento desencadenante {"message":"Hello World!"} o invoca la URL pública directamente desde Cloud Shell con curl.',
            command: `curl -X POST https://<REGION>-<PROJECT_ID>.cloudfunctions.net/gcfunction \\
  -H "Content-Type: application/json" \\
  -d '{"message":"Hello World!"}'`,
          },
          {
            id: 'appdev-l5-s4',
            stepNumber: 4,
            title: 'Inspeccionar registros de ejecución en Cloud Logging',
            description:
              'En la pestaña Observability > Logs, valida los tiempos de ejecución, arranque en frío y confirmaciones de respuesta HTTP 200.',
            command: `# En Google Cloud Console:
# Service Details > Observability > Logs
# O por CLI en Cloud Shell:
gcloud logging read "resource.type=cloud_run_revision AND resource.labels.service_name=gcfunction" --limit=10`,
          },
        ],
      },
      {
        id: 'appdev-lab-6',
        labNumber: 6,
        title: 'Deploy a Cloud Run Function via the Command Line',
        durationMinutes: 15,
        type: 'guided',
        description:
          'Escribe y despliega una Cloud Run function de 2ª generación orientada a eventos mediante la CLI de gcloud: decodifica mensajes de Pub/Sub en Base64 con CloudEvents, vincula un disparador de topic y audita registros en Cloud Logging.',
        keyConcepts: [
          'gcloud functions deploy: Banderas troncales (--gen2, --trigger-topic, --entry-point, --service-account).',
          'Decodificación Base64: Los mensajes de Cloud Pub/Sub empaquetan los datos en buffers codificados en Base64.',
          'Eventarc en 2ª Generación: Los eventos no HTTP se transmiten como CloudEvents estructurados mediante Eventarc.',
          'Cuentas de Servicio Dedicadas: Asignación de identidades de ejecución con privilegios mínimos en lugar de credenciales por defecto.',
        ],
        steps: [
          {
            id: 'appdev-l6-s1',
            stepNumber: 1,
            title: 'Preparar código fuente gcf_hello_world con CloudEvents',
            description:
              'Crea el directorio de trabajo, el archivo index.js para decodificar mensajes Pub/Sub en base64 y el archivo package.json con Functions Framework.',
            command: `gcloud config set run/region REGION
mkdir -p gcf_hello_world && cd gcf_hello_world

cat <<'EOF' > index.js
const functions = require('@google-cloud/functions-framework');

functions.cloudEvent('helloPubSub', cloudEvent => {
  const base64name = cloudEvent.data.message.data;
  const name = base64name ? Buffer.from(base64name, 'base64').toString() : 'World';
  console.log(\`Hello, \${name}!\`);
});
EOF

cat <<'EOF' > package.json
{
  "name": "gcf_hello_world",
  "version": "1.0.0",
  "main": "index.js",
  "dependencies": {
    "@google-cloud/functions-framework": "^3.0.0"
  }
}
EOF
npm install`,
          },
          {
            id: 'appdev-l6-s2',
            stepNumber: 2,
            title: 'Desplegar función reactiva con disparador Pub/Sub',
            description:
              'Ejecuta el despliegue especificando el entorno de 2da generación (--gen2), el disparador de topic (--trigger-topic=cf-demo) y la cuenta de servicio dedicada.',
            command: `gcloud functions deploy nodejs-pubsub-function \\
  --gen2 \\
  --runtime=nodejs20 \\
  --region=REGION \\
  --source=. \\
  --entry-point=helloPubSub \\
  --trigger-topic=cf-demo \\
  --stage-bucket=$PROJECT_ID-bucket \\
  --service-account=cloudfunctionsa@$PROJECT_ID.iam.gserviceaccount.com \\
  --allow-unauthenticated`,
            tip: 'En 2ª generación, --trigger-topic aprovisiona automáticamente un trigger de Eventarc y una suscripción a nivel de Pub/Sub.',
          },
          {
            id: 'appdev-l6-s3',
            stepNumber: 3,
            title: 'Verificar estado del servicio con gcloud functions describe',
            description:
              'Consulta la configuración activa y corrobora que el estado de la función reporte State: ACTIVE.',
            command: `gcloud functions describe nodejs-pubsub-function --region=REGION`,
          },
          {
            id: 'appdev-l6-s4',
            stepNumber: 4,
            title: 'Publicar mensaje en Pub/Sub y leer logs en Cloud Logging',
            description:
              'Envía un mensaje de prueba al topic cf-demo para activar la ejecución de la función y consulta las trazas emitidas.',
            command: `# Publicar mensaje:
gcloud pubsub topics publish cf-demo --message="Cloud Function Gen2"

# Leer logs generados:
gcloud functions logs read nodejs-pubsub-function --region=REGION`,
            tip: 'En el examen ACE, verificar la entrega y procesamiento de mensajes en la combinación Pub/Sub + Cloud Run functions es un patrón de microservicios estándar.',
          },
        ],
      },
      {
        id: 'appdev-lab-7',
        labNumber: 7,
        title: 'Manage Pub/Sub in the Google Cloud Console',
        durationMinutes: 10,
        type: 'guided',
        description:
          'Aprende a crear temas (Topics) y suscripciones de tipo Pull en Google Cloud Pub/Sub utilizando la interfaz web de la consola: publica mensajes de prueba y extráelos confirmando su recepción desde Cloud Shell.',
        keyConcepts: [
          'Modelo Publicador-Suscriptor: Desacoplamiento asíncrono entre productores y consumidores de datos.',
          'Topics de Pub/Sub: Canales de mensajería con retención duradera multi-zonal de hasta 7 días.',
          'Suscripciones Pull: Mecanismo de sondeo activo donde el consumidor solicita los mensajes a su propio ritmo.',
          'Confirmación de Mensajes (ACK): Prevención de reenvíos al confirmar la recepción dentro del plazo ack_deadline.',
        ],
        steps: [
          {
            id: 'appdev-l7-s1',
            stepNumber: 1,
            title: 'Crear el topic MyTopic en la consola de Pub/Sub',
            description:
              'En Cloud Console navega a Analytics > Pub/Sub > Topics, haz clic en Create topic y asigna el Topic ID MyTopic.',
            command: `# Navegación en Google Cloud Console:
# Navigation menu > Analytics > Pub/Sub > Topics > Create topic
# Topic ID: MyTopic (genera el recurso projects/<PROJECT_ID>/topics/MyTopic)`,
          },
          {
            id: 'appdev-l7-s2',
            stepNumber: 2,
            title: 'Crear suscripción de tipo Pull (MySub)',
            description:
              'En el menú de opciones de MyTopic, selecciona Create subscription, nombra la suscripción MySub y elige el Delivery Type Pull.',
            command: `# Parámetros en Google Cloud Console:
# Topic: projects/<PROJECT_ID>/topics/MyTopic
# Subscription ID: MySub
# Delivery Type: Pull (Sondeo activo)
# Acknowledgment deadline: 10 seconds`,
            tip: 'Las suscripciones Pull son recomendadas para cargas de trabajo en lote y servicios que ejecutan en Compute Engine o GKE detrás de cortafuegos.',
          },
          {
            id: 'appdev-l7-s3',
            stepNumber: 3,
            title: 'Publicar mensaje de prueba en MyTopic',
            description:
              'En los detalles de MyTopic, ve a la pestaña Messages, haz clic en Publish Message, ingresa "Hello World" y publica.',
            command: `# En Google Cloud Console:
# Topics > MyTopic > Pestaña "Messages" > Clic en "Publish Message"
# Message: Hello World > Clic en "Publish"`,
          },
          {
            id: 'appdev-l7-s4',
            stepNumber: 4,
            title: 'Consumir el mensaje con confirmación automática en Cloud Shell',
            description:
              'Ejecuta el comando gcloud pubsub subscriptions pull con la bandera --auto-ack para extraer el mensaje y confirmar su recepción.',
            command: `gcloud pubsub subscriptions pull --auto-ack MySub`,
            tip: 'La bandera --auto-ack envía automáticamente el acuse de recibo a Pub/Sub, eliminando el mensaje de la cola de la suscripción para evitar retransmisiones.',
          },
        ],
      },
      {
        id: 'appdev-lab-8',
        labNumber: 8,
        title: 'Pub/Sub: Qwik Start - Command Line',
        durationMinutes: 10,
        type: 'guided',
        description:
          'Domina las operaciones completas de mensajería asíncrona mediante la CLI gcloud pubsub: creación y depuración de temas y suscripciones, publicación concurrente y extracción unitaria y por lotes con --limit y --auto-ack.',
        keyConcepts: [
          'gcloud pubsub topics: Comandos de creación, listado y eliminación de canales de mensajería.',
          'gcloud pubsub subscriptions: Configuración de suscripciones Pull asociadas a topics específicos.',
          'Bandera --auto-ack: Confirmación automática inmediata del mensaje en la lectura para sacarlo de la cola.',
          'Bandera --limit: Extracción de múltiples mensajes en una sola invocación por lotes para control de flujo.',
        ],
        steps: [
          {
            id: 'appdev-l8-s1',
            stepNumber: 1,
            title: 'Crear, listar y eliminar temas con gcloud pubsub topics',
            description:
              'Aprovisiona los temas myTopic, Test1 y Test2, visualízalos en formato descriptivo y elimina los temas temporales.',
            command: `gcloud pubsub topics create myTopic
gcloud pubsub topics create Test1
gcloud pubsub topics create Test2
gcloud pubsub topics list
gcloud pubsub topics delete Test1
gcloud pubsub topics delete Test2`,
          },
          {
            id: 'appdev-l8-s2',
            stepNumber: 2,
            title: 'Crear y gestionar suscripciones asociadas a un tema',
            description:
              'Crea suscripciones vinculadas a myTopic, lista las suscripciones activas del tema y depura las suscripciones de prueba.',
            command: `gcloud pubsub subscriptions create --topic myTopic mySubscription
gcloud pubsub subscriptions create --topic myTopic Test1
gcloud pubsub subscriptions create --topic myTopic Test2
gcloud pubsub topics list-subscriptions myTopic
gcloud pubsub subscriptions delete Test1
gcloud pubsub subscriptions delete Test2`,
            tip: 'Los mensajes enviados a un tema sin suscripciones activas se descartan permanentemente; las suscripciones deben crearse antes de iniciar la publicación.',
          },
          {
            id: 'appdev-l8-s3',
            stepNumber: 3,
            title: 'Publicar mensajes y extraerlos unitariamente con --auto-ack',
            description:
              'Envía varios mensajes al tema y extrae uno por uno con confirmación automática hasta vaciar la cola.',
            command: `gcloud pubsub topics publish myTopic --message "Hello"
gcloud pubsub topics publish myTopic --message "Publisher likes to eat Pizza"
gcloud pubsub subscriptions pull mySubscription --auto-ack`,
          },
          {
            id: 'appdev-l8-s4',
            stepNumber: 4,
            title: 'Extracción concurrente por lotes con la bandera --limit',
            description:
              'Publica un lote de mensajes y recupéralos simultáneamente en una única llamada especificando el límite máximo.',
            command: `gcloud pubsub topics publish myTopic --message "Batch Message 1"
gcloud pubsub topics publish myTopic --message "Batch Message 2"
gcloud pubsub topics publish myTopic --message "Batch Message 3"
gcloud pubsub subscriptions pull mySubscription --limit=3`,
            tip: 'En el examen ACE, la bandera --limit optimiza la eficiencia de red al reducir el número de peticiones pull necesarias para procesar colas masivas.',
          },
        ],
      },
      {
        id: 'appdev-lab-9',
        labNumber: 9,
        title: 'Publish and Subscribe to Messages in Pub/Sub Using Python',
        durationMinutes: 10,
        type: 'guided',
        description:
          'Desarrolla flujos de mensajería asíncrona en Python con la librería cliente oficial google-cloud-pubsub: crea temas y suscripciones programáticamente, publica eventos y consúmelos mediante streaming pull asíncrono con callbacks y acuse explícito.',
        keyConcepts: [
          'google-cloud-pubsub SDK: Librería de alto rendimiento sobre gRPC bidireccional para publicación y consumo.',
          'PublisherClient: Generación de topic_path y publicación de cargas útiles obligatoriamente codificadas en bytes.',
          'SubscriberClient y Streaming Pull: Escucha concurrente de mensajes con función callback y acuse explícito message.ack().',
          'Aislamiento con Entornos Virtuales: Uso de venv para control estricto de dependencias en Cloud Shell.',
        ],
        steps: [
          {
            id: 'appdev-l9-s1',
            stepNumber: 1,
            title: 'Configurar entorno virtual e instalar el SDK oficial',
            description:
              'Inicializa el entorno virtual de Python, instala la librería google-cloud-pubsub y clona los snippets oficiales.',
            command: `python3 -m venv venv && source venv/bin/activate
pip install --upgrade google-cloud-pubsub
git clone https://github.com/googleapis/python-pubsub.git
cd python-pubsub/samples/snippets`,
          },
          {
            id: 'appdev-l9-s2',
            stepNumber: 2,
            title: 'Crear y listar temas con el SDK de Python',
            description:
              'Ejecuta el script publisher.py para invocar PublisherClient.create_topic() y listar los topics del proyecto.',
            command: `# Crear topic MyTopic:
python publisher.py $GOOGLE_CLOUD_PROJECT create MyTopic

# Listar topics registrados:
python publisher.py $GOOGLE_CLOUD_PROJECT list`,
            tip: 'En el SDK de Python, las cargas útiles a publicar deben enviarse siempre codificadas como bytes (ej. data.encode("utf-8")).',
          },
          {
            id: 'appdev-l9-s3',
            stepNumber: 3,
            title: 'Crear suscripción Pull con subscriber.py',
            description:
              'Aprovisiona la suscripción MySub vinculada a MyTopic mediante SubscriberClient.create_subscription().',
            command: `# Crear suscripción MySub:
python subscriber.py $GOOGLE_CLOUD_PROJECT create MyTopic MySub

# Listar suscripciones del proyecto:
python subscriber.py $GOOGLE_CLOUD_PROJECT list-in-project`,
          },
          {
            id: 'appdev-l9-s4',
            stepNumber: 4,
            title: 'Publicar mensajes y consumirlos con streaming pull asíncrono',
            description:
              'Publica mensajes con gcloud pubsub topics publish y recíbelos en tiempo real mediante la función de callback de subscriber.py.',
            command: `# Publicar mensajes de prueba:
gcloud pubsub topics publish MyTopic --message "Hello"
gcloud pubsub topics publish MyTopic --message "Publisher likes to eat Pizza"

# Escuchar y procesar mensajes con callback y message.ack():
python subscriber.py $GOOGLE_CLOUD_PROJECT receive MySub`,
            tip: 'Omitir message.ack() en el callback del suscriptor provoca que Pub/Sub reenvíe el mensaje al vencer el ack_deadline (at-least-once delivery).',
          },
        ],
      },
      {
        id: 'appdev-lab-10',
        labNumber: 10,
        title: 'Set Up an App Dev Environment on Google Cloud: Challenge Lab',
        durationMinutes: 25,
        type: 'challenge',
        description:
          'Pon a prueba tus habilidades resolviendo un escenario integral para Jooli Inc. (proyecto Memories): crea un bucket de Cloud Storage, un topic de Cloud Pub/Sub, despliega una Cloud Run Function de 2ª generación en Node.js 22 con trigger de Storage y librería sharp para generar miniaturas de 64x64, y revoca el acceso de IAM al ingeniero anterior.',
        keyConcepts: [
          'Evaluación Práctica Desatendida: Resolución autónoma de requerimientos arquitectónicos bajo tiempo límite de 25 minutos.',
          'Pipeline Serverless Integrado: Cloud Storage (Eventarc) -> Cloud Run Functions (gen2 Node.js 22 + sharp) -> Cloud Pub/Sub.',
          'Gobernanza IAM: Revocación estricta de accesos obsoletos (roles/viewer) en cumplimiento del principio de menor privilegio.',
        ],
        steps: [
          {
            id: 'appdev-l10-s1',
            stepNumber: 1,
            title: 'Crear el bucket de Cloud Storage para almacenar fotografías',
            description:
              'Aprovisiona un bucket en la región asignada por el reto utilizando la CLI gcloud storage.',
            command: `export REGION="<REGION_DEL_LAB>"
export BUCKET_NAME="<BUCKET_NAME_ASIGNADO>"
gcloud storage buckets create gs://$BUCKET_NAME --location=$REGION`,
          },
          {
            id: 'appdev-l10-s2',
            stepNumber: 2,
            title: 'Crear el topic de Cloud Pub/Sub para notificaciones',
            description:
              'Crea el topic de Pub/Sub especificado donde la función publicará el nombre de las miniaturas generadas.',
            command: `export TOPIC_NAME="<TOPIC_NAME_ASIGNADO>"
gcloud pubsub topics create $TOPIC_NAME`,
          },
          {
            id: 'appdev-l10-s3',
            stepNumber: 3,
            title: 'Desplegar Cloud Run Function (gen2, Node.js 22, trigger Cloud Storage) y probar procesamiento',
            description:
              'Prepara package.json e index.js con sharp, despliega la función con trigger en el evento object.v1.finalized y sube una imagen de prueba.',
            command: `export FUNCTION_NAME="<FUNCTION_NAME_ASIGNADA>"
mkdir -p ~/thumbnail-func && cd ~/thumbnail-func

# Despliegue en 2ª generación con Node.js 22
gcloud functions deploy $FUNCTION_NAME \\
  --gen2 \\
  --runtime=nodejs22 \\
  --region=$REGION \\
  --source=. \\
  --entry-point=$FUNCTION_NAME \\
  --trigger-event-filters="type=google.cloud.storage.object.v1.finalized" \\
  --trigger-event-filters="bucket=$BUCKET_NAME"

# Probar subiendo imagen de prueba
curl -O https://storage.googleapis.com/cloud-training/gsp315/map.jpg
gcloud storage cp map.jpg gs://$BUCKET_NAME/map.jpg`,
            tip: 'Verifica que la función filtre archivos con sufijo 64x64_thumbnail para evitar bucles de ejecución infinitos en Cloud Storage.',
          },
          {
            id: 'appdev-l10-s4',
            stepNumber: 4,
            title: 'Revocar el acceso del ingeniero anterior en IAM',
            description:
              'Elimina el rol básico Viewer asignado a la cuenta Username 2 en la política IAM del proyecto.',
            command: `export USER2_EMAIL="<USERNAME_2_DEL_LAB>"
gcloud projects remove-iam-policy-binding $GOOGLE_CLOUD_PROJECT \\
  --member="user:$USER2_EMAIL" \\
  --role="roles/viewer"`,
            tip: 'En el examen ACE, la revocación oportuna de privilegios innecesarios o de cuentas inactivas es un principio de seguridad crítico evaluado en el Dominio 4.',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'c637-q1',
        question:
          '¿Cuál es la herramienta de línea de comandos moderna y oficial recomendada por Google Cloud para la administración rápida y concurrente de Cloud Storage?',
        options: [
          'gsutil',
          'gcloud storage',
          'gcloud compute storage',
          'cloud-storage-cli',
        ],
        correctIndex: 1,
        explanation:
          'gcloud storage es la CLI moderna que aprovecha paralelismo y concurrencia nativa, superando ampliamente en rendimiento a la herramienta histórica gsutil.',
        examTrapTip: 'Aunque gsutil existe por compatibilidad, las nuevas preguntas del examen ACE apuntan a gcloud storage.',
      },
      {
        id: 'c637-q2',
        question:
          'Un operador desea monitorizar el porcentaje de utilización de memoria RAM de una máquina virtual Compute Engine en Cloud Monitoring, pero la métrica no aparece en Metrics Explorer. ¿Qué acción debe realizar?',
        options: [
          'Cambiar el tipo de máquina a una serie N2 con memoria extendida.',
          'Instalar el Google Cloud Ops Agent dentro de la máquina virtual.',
          'Habilitar el modo de red avanzada en la interfaz de la VPC.',
          'Reiniciar la máquina virtual con acceso a la Cloud Logging API.',
        ],
        correctIndex: 1,
        explanation:
          'El hipervisor de Compute Engine solo observa métricas externas (CPU, bytes de red). La memoria RAM reside dentro del espacio de usuario del sistema operativo y exige la presencia del Ops Agent para ser recolectada.',
        examTrapTip: 'Memoria RAM y espacio libre en disco en VMs = Ops Agent siempre.',
      },
      {
        id: 'c637-q3',
        question:
          '¿Qué ocurre en Cloud Pub/Sub si un suscriptor de tipo Pull recibe un mensaje pero no envía una confirmación (ack) antes de que expire el ack_deadline?',
        options: [
          'El mensaje se elimina permanentemente de la cola de la suscripción.',
          'El topic se pausa automáticamente hasta que el suscriptor responda.',
          'Pub/Sub vuelve a poner el mensaje a disposición para ser entregado a otro suscriptor.',
          'El mensaje se envía a una cuenta de facturación de penalización.',
        ],
        correctIndex: 2,
        explanation:
          'Si no se recibe un ack dentro del plazo límite establecido (ack_deadline), Pub/Sub asume que el consumidor falló y reintenta la entrega para garantizar la entrega de al menos una vez (at-least-once delivery).',
      },
      {
        id: 'c637-q4',
        question:
          'Para cumplir con el principio de menor privilegio al otorgar permisos de lectura de archivos a un desarrollador en un bucket de Cloud Storage, ¿qué tipo de rol de IAM debes seleccionar?',
        options: [
          'El rol básico Viewer (roles/viewer) a nivel de proyecto.',
          'El rol básico Editor (roles/editor) a nivel de organización.',
          'El rol predefinido Storage Object Viewer (roles/storage.objectViewer).',
          'El rol Owner (roles/owner) a nivel de bucket.',
        ],
        correctIndex: 2,
        explanation:
          'Los roles predefinidos como roles/storage.objectViewer otorgan únicamente los permisos necesarios sobre los objetos sin exponer el resto de los recursos del proyecto, a diferencia de los roles básicos.',
      },
    ],
    glossary: [
      {
        term: 'Cloud Storage Bucket',
        definition:
          'Contenedor básico de Google Cloud que aloja datos en forma de objetos binarios (blobs), con nombres únicos a nivel global y alcance geográfico regional, bi-regional o multi-regional.',
      },
      {
        term: 'Uniform Bucket-Level Access (UBLA)',
        definition:
          'Mecanismo de gobernanza que unifica el control de acceso a Cloud Storage exclusivamente mediante políticas de IAM a nivel de bucket, deshabilitando el uso de listas de control de acceso (ACLs) individuales por objeto.',
      },
      {
        term: 'Cloud Pub/Sub Topic',
        definition:
          'Canal de mensajería asíncrona nombrado al cual los publicadores envían mensajes para que sean distribuidos de forma desacoplada hacia una o múltiples suscripciones.',
      },
      {
        term: 'Pull Subscription',
        definition:
          'Modalidad de suscripción en Cloud Pub/Sub donde los clientes consumidores inician solicitudes activas para recibir lotes de mensajes desde la cola y enviar confirmaciones (ack).',
      },
      {
        term: 'Cloud Run functions (2nd gen)',
        definition:
          'Solución de cómputo serverless de propósito único basada en eventos que corre sobre la infraestructura de Cloud Run, permitiendo mayor tiempo de ejecución, concurrencia y despliegues con gcloud functions deploy.',
      },
      {
        term: 'Google Cloud Ops Agent',
        definition:
          'Software de telemetría de sistema unificado que se instala dentro de instancias de Compute Engine para enviar logs a Cloud Logging y métricas de memoria RAM y disco a Cloud Monitoring.',
      },
      {
        term: 'IAM Policy Binding',
        definition:
          'Asociación formal dentro de una política de Identity and Access Management que vincula a uno o más miembros (principals) con un rol específico sobre un recurso de Google Cloud.',
      },
    ],
  },
  {
    id: 'gcp-course-50',
    slug: 'essential-google-cloud-infrastructure-foundation',
    templateId: '50',
    title: 'Essential Google Cloud Infrastructure: Foundation',
    shortDescription:
      'Aprende a diseñar, aprovisionar y operar componentes troncales de infraestructura en Google Cloud: Compute Engine, VPCs en modo personalizado, subredes, cortafuegos, Private Google Access, Cloud NAT y almacenamiento persistente.',
    duration: '6 Horas 45 Minutos',
    level: 'Intermedio / Infraestructura Troncal ACE',
    category: 'Compute & Networking',
    badge: 'Google Cloud Skills Course',
    overview:
      'Este curso acelerado profundiza en los servicios medulares de infraestructura y plataforma de Google Cloud, centrándose de forma intensiva en Compute Engine y Virtual Private Cloud (VPC). A través de conferencias y 6 laboratorios prácticos requeridos, los participantes exploran y despliegan redes virtuales personalizadas, subredes regionales, reglas de firewall, rutas, Private Google Access, Cloud NAT, y máquinas virtuales con almacenamiento en discos persistentes.',
    classificationMatrix: [
      {
        lbType: 'VPC Custom Mode',
        layer: 'Capa 3 / Red SDN',
        scope: 'Global',
        trafficScheme: 'Interior / Híbrido',
        architecture: 'Red virtual definida por software con Andromeda',
        useCase: 'Control total de direccionamiento IP sin solapamiento para arquitecturas empresariales seguras e híbridas.',
      },
      {
        lbType: 'Private Google Access',
        layer: 'Capa 3 / Transporte interno',
        scope: 'Regional (por subred)',
        trafficScheme: 'VPC privada hacia APIs de Google',
        architecture: 'Enrutamiento interno hacia VIPs públicas de Google Cloud',
        useCase: 'Permite que VMs sin IP externa accedan a Cloud Storage, BigQuery y APIs de Google sin salir a internet público.',
      },
      {
        lbType: 'Cloud NAT',
        layer: 'Capa 3 / 4 (Salida de red)',
        scope: 'Regional (con Cloud Router)',
        trafficScheme: 'Egress exclusivo (Inside a Outside)',
        architecture: 'NAT administrado definido por software y sin servidores proxy intermedios',
        useCase: 'Salida a internet para parches, actualizaciones y APIs externas sin exponer VMs a tráfico entrante no solicitado.',
      },
      {
        lbType: 'Persistent Disk (Zonal / Regional)',
        layer: 'Almacenamiento en bloque',
        scope: 'Zonal o Regional (2 zonas)',
        trafficScheme: 'Adjunto a Compute Engine vía red de almacenamiento Colossus',
        architecture: 'Bloques de almacenamiento en red desacoplados del ciclo de vida de la VM',
        useCase: 'Sistemas de archivos de SO y datos persistentes con soporte para snapshots incrementales y modo Read-Only compartido.',
      },
    ],
    healthCheckRanges: [
      {
        cidr: '35.235.240.0/20',
        purpose: 'Rango de Identity-Aware Proxy (IAP) para túneles SSH y RDP seguros hacia VMs sin IP externa.',
      },
      {
        cidr: '199.36.153.8/30',
        purpose: 'Rango restringido de Google Cloud (restricted.googleapis.com) para Private Google Access compatible con VPC Service Controls.',
      },
      {
        cidr: '199.36.153.4/30',
        purpose: 'Rango privado de Google Cloud (private.googleapis.com) para acceso interno a la mayoría de APIs de Google.',
      },
    ],
    examTraps: [
      {
        trap: 'Creer que una subred en Google Cloud se puede reducir de tamaño modificando su máscara CIDR.',
        solution:
          'Las subredes en Google Cloud solo se pueden expandir hacia prefijos numéricamente menores (ej. /24 a /20). Nunca se pueden reducir; para achicarla es obligatorio crear una nueva subred y migrar los recursos.',
      },
      {
        trap: 'Confundir el alcance geográfico de una red VPC con el de una subred o una máquina virtual.',
        solution:
          'La red VPC tiene alcance GLOBAL (abarca todas las regiones del mundo sin necesidad de routers). Las subredes son REGIONALES y pueden asociar recursos en cualquier zona de la región. Las VMs y los discos persistentes estándar son ZONALES.',
      },
      {
        trap: 'Pensar que Cloud NAT permite que usuarios externos de internet se conecten a servicios dentro de una VM sin IP pública.',
        solution:
          'Cloud NAT es estrictamente de salida (egress-only). Permite conexiones originadas dentro de la VPC hacia internet, pero descarta cualquier intento de conexión entrante no solicitada desde el exterior.',
      },
      {
        trap: 'Asumir que Private Google Access habilita el acceso general a internet para una VM sin IP pública.',
        solution:
          'Private Google Access solo otorga conectividad hacia las APIs y servicios públicos de Google (*.googleapis.com como Cloud Storage). No permite navegar por internet ni descargar paquetes desde repositorios externos como GitHub.',
      },
      {
        trap: 'Olvidar la regla de prioridad en los cortafuegos de Compute Engine al resolver conflictos.',
        solution:
          'Las reglas de cortafuegos de Google Cloud se evalúan de menor a mayor valor numérico de prioridad (0 es la máxima prioridad y 65535 es la más baja). La primera regla coincidente que se encuentre determina la acción (ALLOW o DENY).',
      },
    ],
    labs: [
      {
        id: 'infra-lab-1',
        labNumber: 1,
        title: 'Explore the Google Cloud Console and Cloud Shell',
        durationMinutes: 20,
        type: 'guided',
        description:
          'Laboratorio CBL006 (5 créditos): familiarización dual con Google Cloud Console (GUI) y Cloud Shell (CLI) creando buckets de Cloud Storage en ambos entornos, subiendo objetos y configurando estado persistente en ~/.profile.',
        keyConcepts: [
          'Cloud Console GUI & Notifications',
          'Cloud Storage Buckets (Console vs gcloud storage)',
          'Cloud Shell 5 GB Persistent /home (1h idle recycle)',
          'Persistent Environment State via ~/.profile',
        ],
        steps: [
          {
            id: 'infra-lab1-step1',
            stepNumber: 1,
            title: 'Crear un bucket de Cloud Storage desde Google Cloud Console',
            description:
              'Navega a Cloud Storage > Buckets > Create, asigna un nombre globalmente único dejando los valores por defecto, confirma la prevención de acceso público y revisa el panel de Notifications.',
            tip: 'Cloud Console ofrece validación dinámica mediante el SDK antes de enviar cambios y muestra el historial de operaciones en Notifications.',
          },
          {
            id: 'infra-lab1-step2',
            stepNumber: 2,
            title: 'Explorar Cloud Shell y sus herramientas preinstaladas',
            description:
              'Activa Cloud Shell desde la barra superior para obtener una VM temporal de Compute Engine con 5 GB persistentes en /home, autorización integrada y herramientas listas (gcloud, gcloud storage, kubectl, bq).',
            tip: 'Tras 1 hora de inactividad o al cerrar la terminal, la VM de Cloud Shell se recicla; solo el directorio /home persiste entre sesiones.',
          },
          {
            id: 'infra-lab1-step3',
            stepNumber: 3,
            title: 'Crear un segundo bucket de Cloud Storage usando Cloud Shell',
            description:
              'Replica la creación del bucket desde la línea de comandos utilizando gcloud storage y verifica su aparición en Cloud Console.',
            command: 'gcloud storage buckets create gs://[BUCKET_NAME]',
            tip: 'Los nombres de bucket en Cloud Storage deben ser únicos a nivel global en todo Google Cloud.',
          },
          {
            id: 'infra-lab1-step4',
            stepNumber: 4,
            title: 'Subir un archivo local a Cloud Shell y copiarlo al bucket',
            description:
              'Utiliza More > Upload en la barra de Cloud Shell para subir un archivo local, verifícalo con ls y cópialo al bucket de Cloud Storage.',
            command: "ls && gcloud storage cp '[MY_FILE]' gs://[BUCKET_NAME]",
            tip: 'Envuelve el nombre del archivo entre comillas simples si contiene espacios en blanco.',
          },
          {
            id: 'infra-lab1-step5',
            stepNumber: 5,
            title: 'Configurar variables de entorno persistentes mediante ~/.profile',
            description:
              'Lista las regiones disponibles, guarda INFRACLASS_REGION e INFRACLASS_PROJECT_ID en ~/infraclass/config y agrega source infraclass/config al final de ~/.profile para conservarlas tras reinicios de Cloud Shell.',
            command:
              'gcloud compute regions list && mkdir -p ~/infraclass && echo "INFRACLASS_REGION=[YOUR_REGION]" >> ~/infraclass/config && echo "INFRACLASS_PROJECT_ID=[YOUR_PROJECT_ID]" >> ~/infraclass/config && echo "source infraclass/config" >> ~/.profile',
            tip: 'Para el examen ACE y los laboratorios: ~/.profile es el archivo utilizado para mantener un estado persistente de variables en Cloud Shell.',
          },
        ],
      },
      {
        id: 'infra-lab-2',
        labNumber: 2,
        title: 'Deploy a LAMP Stack with Google Cloud Marketplace',
        durationMinutes: 15,
        type: 'guided',
        description:
          'Laboratorio CBL011 (5 créditos): aprovisionamiento en un clic de una pila LAMP completa (Linux Debian 12, Apache HTTP Server, MySQL, PHP y phpMyAdmin) en Compute Engine mediante Google Cloud Marketplace e Infrastructure Manager (Terraform).',
        keyConcepts: [
          'Google Cloud Marketplace (LAMP Stack on Debian12)',
          'Infrastructure Manager API (Terraform)',
          'Compute Engine E2 (e2-medium) Provisioning',
          'LAMP Stack + phpMyAdmin Verification',
        ],
        steps: [
          {
            id: 'infra-lab2-step1',
            stepNumber: 1,
            title: 'Seleccionar LAMP Stack on Debian12 en Cloud Marketplace',
            description:
              'Abre Navigation menu > Marketplace, busca "LAMP Stack", elige "LAMP Stack on Debian12" (Apps4Rent LLC), haz clic en Get Started, acepta Terms and agreements y selecciona Deploy.',
            tip: 'Al iniciar el despliegue, habilita tanto Compute Engine API como Infrastructure Manager API cuando la consola lo solicite.',
          },
          {
            id: 'infra-lab2-step2',
            stepNumber: 2,
            title: 'Configurar zona y tipo de máquina e2-medium y desplegar',
            description:
              'Selecciona la zona asignada del laboratorio, elige la serie E2 y Machine Type e2-medium, mantén el resto por defecto y haz clic en Deploy hasta ver el check verde en lamp-1 y Instance Nat Ip en Details > Outputs.',
            tip: 'Google Cloud Marketplace utiliza Infrastructure Manager (basado en Terraform) para orquestar automáticamente la VM, discos y reglas de firewall.',
          },
          {
            id: 'infra-lab2-step3',
            stepNumber: 3,
            title: 'Verificar Apache HTTP Server mediante la IP externa',
            description:
              'Abre lamp-1-vm > Details, copia la dirección IP externa y navega a http://<External IP> en una nueva pestaña (espera ~30 segundos si aún inicializa) para confirmar que Apache HTTP Server está en ejecución.',
            tip: 'Si una VPN corporativa bloquea el acceso directo a IPs públicas por HTTP, desconéctate de la VPN o verifica la dirección desde un dispositivo móvil.',
          },
        ],
      },
      {
        id: 'infra-lab-3',
        labNumber: 3,
        title: 'Create and Configure VPC Networks',
        durationMinutes: 60,
        type: 'guided',
        description:
          'Diseño y creación de redes virtuales personalizadas (Custom Mode VPCs) con subredes en múltiples regiones, implementación de reglas de cortafuegos para SSH e ICMP y validación de conectividad inter-red.',
        keyConcepts: [
          'Custom Mode VPC vs Auto Mode',
          'Subnet CIDR Non-overlapping Design',
          'Firewall Rules (Ingress, Egress, Priority, Tags)',
          'Cross-Subnet Internal Routing',
        ],
        steps: [
          {
            id: 'infra-lab3-step1',
            stepNumber: 1,
            title: 'Crear la red VPC personalizadamanagementnet y su subred',
            description:
              'Aprovisiona una nueva red en modo personalizado para aislar las cargas de gestión con un bloque CIDR dedicado.',
            command: 'gcloud compute networks create managementnet --subnet-mode=custom && gcloud compute networks subnets create managementsubnet-us --network=managementnet --region=us-central1 --range=10.130.0.0/20',
            tip: 'El modo custom no crea subredes automáticamente, dando control total sobre el espacio de direccionamiento IP.',
          },
          {
            id: 'infra-lab3-step2',
            stepNumber: 2,
            title: 'Crear la red VPC privatenet con dos subredes regionales',
            description:
              'Crea una segunda VPC con subredes en regiones distintas (us-central1 y europe-west1) para simular conectividad multi-región.',
            command: 'gcloud compute networks create privatenet --subnet-mode=custom && gcloud compute networks subnets create privatesubnet-us --network=privatenet --region=us-central1 --range=172.16.0.0/24 && gcloud compute networks subnets create privatesubnet-eu --network=privatenet --region=europe-west1 --range=172.20.0.0/20',
            tip: 'Los rangos privados dentro de la misma VPC no pueden solaparse.',
          },
          {
            id: 'infra-lab3-step3',
            stepNumber: 3,
            title: 'Configurar reglas de cortafuegos para permitir SSH, RDP e ICMP',
            description:
              'Permite el tráfico de administración hacia las instancias dentro de las redes personalizadas creadas.',
            command: 'gcloud compute firewall-rules create managementnet-allow-icmp-ssh-rdp --direction=INGRESS --priority=1000 --network=managementnet --action=ALLOW --rules=icmp,tcp:22,tcp:3389 --source-ranges=0.0.0.0/0',
            tip: 'La prioridad 1000 es la habitual para reglas personalizadas y tiene precedencia sobre las reglas implícitas (65535).',
          },
        ],
      },
      {
        id: 'infra-lab-4',
        labNumber: 4,
        title: 'Implement Private Google Access and Cloud NAT',
        durationMinutes: 50,
        type: 'guided',
        description:
          'Configuración de Private Google Access a nivel de subred para acceder a buckets de Cloud Storage sin IP externa, y aprovisionamiento de Cloud NAT para habilitar salida a internet segura para parches de software.',
        keyConcepts: [
          'Private Google Access (Subnet Level)',
          'Cloud Router for BGP/NAT Coordination',
          'Cloud NAT Egress-Only Architecture',
          'Internal IP Only VM Operations',
        ],
        steps: [
          {
            id: 'infra-lab4-step1',
            stepNumber: 1,
            title: 'Habilitar Private Google Access en la subred de la instancia privada',
            description:
              'Modifica la subred existente para que las VMs sin IP pública puedan resolver y comunicarse con las APIs de Google Cloud.',
            command: 'gcloud compute networks subnets update privatesubnet-us --region=us-central1 --enable-private-ip-google-access',
            tip: 'Private Google Access no tiene costo de servicio adicional y no requiere Cloud NAT ni Internet Gateway.',
          },
          {
            id: 'infra-lab4-step2',
            stepNumber: 2,
            title: 'Crear un Cloud Router en la región de la VPC',
            description:
              'Aprovisiona un Cloud Router regional requerido como plano de control para gestionar la traducción de direcciones de red.',
            command: 'gcloud compute routers create nat-router-us --network=privatenet --region=us-central1',
            tip: 'Cloud Router no procesa los paquetes de datos; solo programa las tablas NAT en el kernel virtual de Andromeda.',
          },
          {
            id: 'infra-lab4-step3',
            stepNumber: 3,
            title: 'Aprovisionar la pasarela Cloud NAT sobre el Cloud Router',
            description:
              'Configura la puerta de enlace NAT para asignar IPs externas automáticamente y dar salida a todas las subredes de la región.',
            command: 'gcloud compute routers nats create nat-config-us --router=nat-router-us --region=us-central1 --auto-allocate-nat-external-ips --nat-all-subnet-ip-ranges --enable-logging',
            tip: 'Cloud NAT proporciona conectividad 1 a muchos estrictamente saliente (egress). Bloquea conexiones entrantes desde internet.',
          },
        ],
      },
      {
        id: 'infra-lab-5',
        labNumber: 5,
        title: 'Create Virtual Machines',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Creación de máquinas virtuales en Compute Engine mediante Cloud Console y gcloud CLI, analizando machine types, zonas de disponibilidad, asociación de subredes e instalación automatizada mediante Startup Scripts.',
        keyConcepts: [
          'Compute Engine Machine Families (E2, N2)',
          'Zonal Placement and Availability Zones',
          'Startup Scripts via Metadata',
          'Internal vs External IP Allocation',
        ],
        steps: [
          {
            id: 'infra-lab5-step1',
            stepNumber: 1,
            title: 'Crear una máquina virtual en us-central1-a mediante Cloud Console',
            description:
              'Crea una instancia my-vm-1 de tipo e2-medium asociada a la subred default, con disco Debian 12 de 10 GB.',
            tip: 'Verifica los costos estimados por hora y por mes que se actualizan dinámicamente en el panel derecho de la consola.',
          },
          {
            id: 'infra-lab5-step2',
            stepNumber: 2,
            title: 'Crear una segunda máquina virtual mediante gcloud con script de inicio',
            description:
              'Aprovisiona my-vm-2 en una zona distinta mediante la línea de comandos, inyectando un script de inicio para instalar Nginx.',
            command: 'gcloud compute instances create my-vm-2 --machine-type=e2-medium --zone=us-central1-b --metadata=startup-script=\'#! /bin/bash\napt-get update\napt-get install -y nginx\' --tags=http-server',
            tip: 'El script de inicio se ejecuta con privilegios de root cada vez que la máquina virtual arranca.',
          },
          {
            id: 'infra-lab5-step3',
            stepNumber: 3,
            title: 'Verificar la conectividad interna entre ambas instancias',
            description:
              'Conéctate por SSH a my-vm-1 y ejecuta ping hacia la IP interna y el nombre DNS de my-vm-2.',
            command: 'ping -c 3 my-vm-2.us-central1-b.c.$GOOGLE_CLOUD_PROJECT.internal',
            tip: 'Google Cloud proporciona resolución DNS interna automática para todas las VMs dentro de la misma red VPC.',
          },
        ],
      },
      {
        id: 'infra-lab-6',
        labNumber: 6,
        title: 'Create and Configure Virtual Machines (Minecraft Server)',
        durationMinutes: 60,
        type: 'guided',
        description:
          'Construcción de un servidor de juegos con estado (stateful Minecraft server) en Compute Engine, separando el disco de arranque del disco de datos persistente dedicado, configurando montaje ext4 con nofail y abriendo puertos en el cortafuegos.',
        keyConcepts: [
          'Stateful Architecture with Dedicated Persistent Disks',
          'Disk Attachment & Linux Mount Configuration (/etc/fstab)',
          'Custom Firewall Ports (TCP 25565)',
          'Data Preservation across VM Re-creations',
        ],
        steps: [
          {
            id: 'infra-lab6-step1',
            stepNumber: 1,
            title: 'Crear una instancia VM y un disco persistente adicional dedicado',
            description:
              'Aprovisiona una instancia mc-server y crea un disco persistente SSD de 50 GB en la misma zona para alojar los mundos del juego.',
            command: 'gcloud compute instances create mc-server --machine-type=e2-medium --zone=us-central1-a --tags=minecraft-server && gcloud compute disks create minecraft-disk --size=50GB --zone=us-central1-a --type=pd-ssd',
            tip: 'El disco y la VM deben residir exactamente en la misma zona para poder asociarse.',
          },
          {
            id: 'infra-lab6-step2',
            stepNumber: 2,
            title: 'Adjuntar, formatear y montar el disco persistente en Linux',
            description:
              'Asocia el disco a la VM en caliente, dale formato ext4 y agrégalo a /etc/fstab utilizando el UUID del disco.',
            command: 'gcloud compute instances attach-disk mc-server --disk=minecraft-disk --zone=us-central1-a --device-name=minecraft-disk',
            tip: 'Usar nofail en /etc/fstab previene que la máquina falle en arrancar si el disco de datos llegara a estar ausente.',
          },
          {
            id: 'infra-lab6-step3',
            stepNumber: 3,
            title: 'Crear la regla de firewall para el puerto TCP 25565',
            description:
              'Permite el tráfico entrante al puerto del servidor de Minecraft asociándolo a la etiqueta de red especificada.',
            command: 'gcloud compute firewall-rules create allow-minecraft --direction=INGRESS --priority=1000 --action=ALLOW --rules=tcp:25565 --target-tags=minecraft-server --source-ranges=0.0.0.0/0',
            tip: 'Las etiquetas de destino (target tags) aseguran que la regla aplique únicamente a las VMs con la etiqueta minecraft-server.',
          },
        ],
      },
    ],
    videos: [
      {
        id: 'infra-lesson-intro',
        title: 'Course Introduction',
        moduleName: 'Módulo 1: Interacting with Google Cloud',
        youtubeUrl: 'https://www.youtube.com/watch?v=-zTJk_MbmBg',
        youtubeId: '-zTJk_MbmBg',
        duration: '9m 10s',
        summary:
          'Bienvenida oficial a la serie "Architecting with Google Compute Engine" por Rekha Niveda. Presenta el ecosistema global de Google Cloud, la analogía urbana de la infraestructura, el espectro de soluciones desde IaaS hasta SaaS y el continuo de opciones de cómputo.',
        keyTakeaways: [
          'La infraestructura tecnológica es el marco de soporte fundamental (redes, fibra, centros de datos) equivalente a las carreteras y servicios de una ciudad.',
          'Google Cloud ofrece un continuo de cómputo: Compute Engine (IaaS flexible), GKE (contenedores orquestados), Cloud Run (contenedores serverless Knative) y Cloud Run Functions (FaaS por eventos).',
          'La serie curricular troncal comprende 3 cursos: Foundation (este curso), Core Services (IAM, Storage, Facturación, Monitoreo) y Elastic Infrastructure (Redes Híbridas, Balanceo de Carga, Terraform).',
        ],
      },
      {
        id: 'infra-mod1-overview',
        title: 'Module Overview: Interacting with Google Cloud',
        moduleName: 'Módulo 1: Interacting with Google Cloud',
        youtubeUrl: 'https://www.youtube.com/watch?v=P9UusGOfEEk',
        youtubeId: 'P9UusGOfEEk',
        duration: '0m 35s',
        summary:
          'Panorama introductorio del Módulo 1 sobre cómo interactuar con Google Cloud: exploración práctica de la interfaz gráfica (Cloud Console) y la línea de comandos (Cloud Shell), despliegue automatizado en Cloud Marketplace sin configuración manual de software, VMs, almacenamiento o red, y demostración de Projects.',
        keyTakeaways: [
          'El Módulo 1 se centra en interactuar con GCP combinando la interfaz gráfica web (Cloud Console) y la interfaz de línea de comandos (Cloud Shell / gcloud CLI).',
          'Google Cloud Marketplace permite desplegar soluciones completas sin configurar manualmente el software, instancias de VM, almacenamiento ni parámetros de red.',
          'Los Projects en Google Cloud organizan recursos, facturación y controles de acceso como unidad base de trabajo en la consola y la CLI.',
        ],
      },
      {
        id: 'infra-mod1-using-gcp',
        title: 'Using Google Cloud',
        moduleName: 'Módulo 1: Interacting with Google Cloud',
        youtubeUrl: 'https://www.youtube.com/watch?v=DvOb1yWbTcw',
        youtubeId: 'DvOb1yWbTcw',
        duration: '3m 12s',
        summary:
          'Recorrido por las cuatro formas oficiales de interactuar con Google Cloud: Cloud Console (GUI web en console.cloud.google.com), Cloud Shell y Google Cloud CLI (gcloud), Client Libraries (App APIs y Admin APIs) y la Google Cloud App para dispositivos Android e iOS.',
        keyTakeaways: [
          'Cloud Shell proporciona una VM temporal en el navegador con 5 GB de disco persistente y el Google Cloud CLI (gcloud) preinstalado (ej. gcloud compute instances list).',
          'Las Google Cloud Client Libraries distinguen dos categorías: App APIs (acceso a servicios optimizado por lenguaje como Node.js o Python) y Admin APIs (gestión de recursos y automatización).',
          'Al ejecutar comandos CLI en laboratorios, ciertos recursos como los buckets de Cloud Storage exigen modificar el comando para asignar nombres globalmente únicos.',
          'La Google Cloud App (Android/iOS) permite iniciar, detener y hacer SSH a VMs de Compute Engine, consultar logs, visualizar gráficas de métricas (CPU, red, RPS, errores), gestionar incidentes y recibir alertas de presupuesto.',
        ],
      },
      {
        id: 'infra-mod1-lab1-intro',
        title: 'Lab Intro: Explore the Google Cloud Console and Cloud Shell',
        moduleName: 'Módulo 1: Interacting with Google Cloud',
        youtubeUrl: 'https://www.youtube.com/watch?v=tGD5dD8I5dQ',
        youtubeId: 'tGD5dD8I5dQ',
        duration: '0m 36s',
        summary:
          'Introducción al primer laboratorio práctico del curso: explorar la interfaz gráfica de Google Cloud Console para crear un bucket en Cloud Storage (almacenamiento unificado de objetos) y repetir la misma operación desde Cloud Shell (CLI).',
        keyTakeaways: [
          'Cloud Storage es el servicio de almacenamiento unificado de objetos (unified object storage) de Google Cloud.',
          'El laboratorio ejecuta el mismo flujo operativo (creación de bucket) tanto en Google Cloud Console (GUI) como en Cloud Shell (CLI).',
          'Dominar el cambio fluido entre Cloud Console y Cloud Shell es una competencia esencial para operar eficientemente en GCP y en el examen ACE.',
        ],
      },
      {
        id: 'infra-mod1-lab1-review',
        title: 'Lab Review: Explore the Google Cloud Console and Cloud Shell',
        moduleName: 'Módulo 1: Interacting with Google Cloud',
        youtubeUrl: 'https://www.youtube.com/watch?v=aYVwJ-_-pyg',
        youtubeId: 'aYVwJ-_-pyg',
        duration: '9m 02s',
        summary:
          'Revisión y demostración completa paso a paso del Laboratorio 1: creación de buckets en Cloud Console y Cloud Shell, carga y copia de archivos, persistencia de variables con ~/infraclass/config y ~/.profile, y cómo combinar GUI y CLI como una única interfaz flexible.',
        keyTakeaways: [
          'Cloud Console y Cloud Shell no son alternativas excluyentes sino una sola interfaz complementaria: la consola rastrea contexto y valida opciones vía Cloud API, mientras Cloud Shell brinda control preciso y automatización.',
          'Usar el Project ID (o [PROJECT_ID]-shell) es una práctica rápida para garantizar nombres globalmente únicos al crear buckets de Cloud Storage.',
          'El walkthrough muestra gsutil mb y gsutil cp (herramienta heredada), equivalentes a los comandos modernos gcloud storage buckets create y gcloud storage cp.',
          'Los cambios añadidos a ~/.profile (source infraclass/config) se cargan automáticamente al iniciar una nueva sesión de Cloud Shell tras cerrar y reabrir la terminal.',
        ],
      },
      {
        id: 'infra-mod1-lab2-intro',
        title: 'Lab Intro: Deploy a LAMP Stack with Google Cloud Marketplace',
        moduleName: 'Módulo 1: Interacting with Google Cloud',
        youtubeUrl: 'https://www.youtube.com/watch?v=JxfUJ2J5MHY',
        youtubeId: 'JxfUJ2J5MHY',
        duration: '0m 32s',
        summary:
          'Introducción al Laboratorio 2: uso de la automatización de Google Cloud Marketplace para desplegar un entorno completo de desarrollo web LAMP en pocos minutos en lugar de horas o días, validando Apache HTTP Server desde el enlace Site URL.',
        keyTakeaways: [
          'Google Cloud Marketplace automatiza el aprovisionamiento completo de una pila web LAMP (Linux, Apache, MySQL, PHP) en cuestión de minutos frente a horas o días de configuración manual.',
          'Una vez finalizado el despliegue, el enlace Site URL permite verificar de inmediato que Apache HTTP Server se encuentra en ejecución.',
          'El despliegue en Marketplace aprovisiona recursos reales de infraestructura en tu proyecto sin requerir configuración manual de software, VMs, almacenamiento o red.',
        ],
      },
      {
        id: 'infra-mod2-vpc',
        title: 'Module 2: Virtual Networks',
        moduleName: 'Módulo 2: Virtual Networks',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        duration: '2h 45m',
        summary:
          'Inmersión en la red troncal de Google: Virtual Private Cloud (VPC) global, subredes regionales, reglas de cortafuegos basadas en etiquetas y prioridades, Private Google Access y Cloud NAT.',
        keyTakeaways: [
          'Las redes VPC tienen alcance global; las subredes son regionales y pueden extenderse a lo largo de todas las zonas de una región.',
          'El tamaño de una subred se puede expandir (ej. /24 a /20) pero nunca se puede reducir.',
          'Private Google Access permite alcanzar servicios de Google (*.googleapis.com) sin IP externa.',
          'Cloud NAT proporciona salida segura a internet (egress-only) para parches sin exponer puertos entrantes.',
        ],
      },
      {
        id: 'infra-mod3-compute',
        title: 'Module 3: Virtual Machines',
        moduleName: 'Módulo 3: Virtual Machines',
        youtubeUrl: 'https://www.youtube.com/watch?v=dQw4w9WgXcQ',
        duration: '2h 45m',
        summary:
          'Exploración a fondo de Compute Engine: familias de máquinas (E2, N2, C2, M2), ciclo de vida de VMs, opciones de almacenamiento en Persistent Disk vs Local SSD, Spot VMs e imágenes personalizadas.',
        keyTakeaways: [
          'Los Persistent Disks están desacoplados del cómputo y se pueden redimensionar en caliente sin reiniciar la VM.',
          'Un disco persistente se puede adjuntar en modo Read-Only a múltiples máquinas simultáneamente en la misma zona.',
          'Las Spot VMs ofrecen ahorros sustanciales (60-91%) a cambio de la posibilidad de ser revocadas con 30 segundos de aviso.',
          'Los scripts de inicio (startup scripts) se ejecutan con privilegios de root durante cada arranque del sistema operativo.',
        ],
      },
    ],
    quiz: [
      {
        id: 'infra-q1',
        question:
          'Un equipo de operaciones necesita que una máquina virtual sin dirección IP externa descargue paquetes y actualizaciones de seguridad desde repositorios públicos en internet, sin permitir que atacantes externos inicien conexiones hacia dicha VM. ¿Qué componente debes implementar?',
        options: [
          'Habilitar Private Google Access en la subred de la máquina virtual.',
          'Configurar Cloud NAT junto con un Cloud Router en la región de la VPC.',
          'Crear una regla de firewall de ingreso con prioridad 0 para todo el tráfico de internet.',
          'Asignar una dirección IP externa estática y bloquear los puertos con iptables.',
        ],
        correctIndex: 1,
        explanation:
          'Cloud NAT permite que instancias sin IP externa inicien conexiones salientes hacia internet para descargar paquetes o acceder a servicios externos, garantizando que ninguna entidad externa pueda iniciar tráfico hacia la VM.',
        examTrapTip:
          'Private Google Access solo da acceso a servicios y APIs de Google (como Cloud Storage), no a repositorios de internet general.',
      },
      {
        id: 'infra-q2',
        question:
          'Estás planificando el espacio de direccionamiento IP de una subred de producción en una VPC en modo Custom. La subred se creó inicialmente con el rango CIDR 10.10.1.0/24 y la empresa necesita cuadruplicar el número de direcciones disponibles. ¿Qué acción es permitida por Google Cloud?',
        options: [
          'Reducir el prefijo expandiendo el rango a 10.10.0.0/22 mediante el comando gcloud compute networks subnets expand-ip-range.',
          'Modificar la máscara de la subred existente a 10.10.1.0/26.',
          'Eliminar la VPC completa ya que las subredes en modo Custom son inmutables.',
          'Crear una ruta personalizada con una métrica inferior a 100.',
        ],
        correctIndex: 0,
        explanation:
          'Google Cloud permite expandir el rango de IP principal de una subred modificando el prefijo hacia un número menor (ej. de /24 a /22), siempre que el nuevo rango no se traslape con otras subredes de la VPC.',
        examTrapTip:
          'Recuerda la regla de oro: las subredes se pueden expandir, pero NUNCA se pueden reducir.',
      },
      {
        id: 'infra-q3',
        question:
          '¿Cuál es la diferencia fundamental entre un disco persistente (Persistent Disk) estándar y un disco SSD local (Local SSD) en Compute Engine?',
        options: [
          'Los discos Local SSD persisten los datos permanentemente cuando la VM se detiene, mientras que los Persistent Disks se borran.',
          'Los Local SSD se encuentran físicamente conectados al servidor host que ejecuta la VM ofreciendo altísimas IOPS y muy baja latencia, pero sus datos se pierden si la VM se detiene.',
          'Los Persistent Disks solo pueden montarse en una única máquina en modo Read-Only.',
          'Los Local SSD se pueden redimensionar dinámicamente sin apagar la VM.',
        ],
        correctIndex: 1,
        explanation:
          'Los discos Local SSD están conectados físicamente al host del servidor, proporcionando altísimo rendimiento pero con naturaleza efímera (los datos se pierden si la instancia se detiene o termina). Los Persistent Disks se almacenan en red y sus datos se conservan independientemente del ciclo de vida de la VM.',
        examTrapTip:
          'Para el examen ACE: Si una carga de trabajo requiere altísimas IOPS para caché efímera o espacio swap, elige Local SSD. Si requiere persistencia de datos y snapshots, usa Persistent Disk.',
      },
      {
        id: 'infra-q4',
        question:
          'Tienes dos reglas de firewall de ingreso en una red VPC que aplican a la misma instancia: la Regla A (Prioridad 1000) permite el puerto 80 desde 0.0.0.0/0, y la Regla B (Prioridad 500) deniega el puerto 80 desde 0.0.0.0/0. ¿Qué ocurrirá con el tráfico entrante al puerto 80?',
        options: [
          'El tráfico será permitido porque la acción ALLOW siempre tiene precedencia sobre DENY.',
          'El tráfico será denegado porque la Regla B tiene un valor numérico de prioridad menor (500), lo que significa una precedencia más alta.',
          'El tráfico se distribuirá de forma aleatoria al 50% entre ambas reglas.',
          'El sistema arrojará un error de conflicto de cortafuegos y bloqueará todo el tráfico de la red.',
        ],
        correctIndex: 1,
        explanation:
          'Las reglas de cortafuegos en Google Cloud se evalúan en orden estricto de menor a mayor valor numérico de prioridad. 500 se evalúa antes que 1000, por lo que la regla de denegación (Regla B) se aplica primero.',
        examTrapTip:
          'En cortafuegos de GCP: Menor número = Mayor prioridad.',
      },
    ],
    glossary: [
      {
        term: 'Virtual Private Cloud (VPC)',
        definition:
          'Red virtual global definida por software que conecta de forma aislada y segura recursos de Compute Engine y GKE a través de la infraestructura troncal de Google.',
      },
      {
        term: 'Custom Mode VPC',
        definition:
          'Modalidad de red VPC recomendada para entornos de producción donde no se crean subredes automáticas, otorgando al administrador control estricto sobre el direccionamiento IP y regiones.',
      },
      {
        term: 'Private Google Access',
        definition:
          'Funcionalidad a nivel de subred que permite a instancias de Compute Engine sin direcciones IP externas comunicarse con APIs y servicios de Google utilizando sus direcciones IP internas.',
      },
      {
        term: 'Cloud NAT',
        definition:
          'Servicio administrado de traducción de direcciones de red que proporciona salida a internet altamente disponible para instancias privadas sin exponerlas a conexiones entrantes.',
      },
      {
        term: 'Persistent Disk (PD)',
        definition:
          'Dispositivo de almacenamiento en bloque virtualizado y duradero en red, desacoplado del ciclo de vida de las máquinas virtuales y respaldable mediante snapshots incrementales.',
      },
      {
        term: 'Spot VM / Preemptible VM',
        definition:
          'Instancia de Compute Engine que aprovecha capacidad excedente de cómputo con descuentos significativos (60-91%), con la condición de que Compute Engine puede reclamarla en cualquier momento.',
      },
      {
        term: 'Identity-Aware Proxy (IAP)',
        definition:
          'Servicio de seguridad que permite establecer túneles cifrados TCP (SSH/RDP) hacia VMs de Compute Engine sin direcciones IP públicas a través del rango 35.235.240.0/20.',
      },
    ],
  },
  {
    id: 'gcp-course-654',
    slug: 'build-a-secure-google-cloud-network',
    templateId: '654',
    title: 'Build a Secure Google Cloud Network',
    shortDescription:
      'Construye, escala y protege redes en Google Cloud aplicando Zero Trust con BeyondCorp/IAP, múltiples VPCs, cortafuegos con etiquetas e IAM, Google Cloud Armor e Internal Load Balancing.',
    duration: '1 Hora 15 Minutos',
    level: 'Intermedio / Seguridad de Redes ACE',
    category: 'Security & Networking',
    badge: 'Google Cloud Skill Badge',
    overview:
      'Este Skill Badge de nivel intermedio valida competencias prácticas en arquitectura de redes seguras en Google Cloud. A lo largo de 5 laboratorios guiados y 1 Challenge Lab, configurarás túneles administrativos SSH con Identity-Aware Proxy (IAP), múltiples redes VPC personalizadas, reglas de firewall granulares con Network Tags e IAM, políticas WAF/denylist con Google Cloud Armor sobre Application Load Balancers e Internal Load Balancing con Managed Instance Groups.',
    classificationMatrix: [
      {
        lbType: 'BeyondCorp / IAP TCP Forwarding',
        layer: 'Capa 4 / Control de Acceso Zero Trust',
        scope: 'Global (IAM + Firewall por VPC)',
        trafficScheme: 'Admin → Túnel HTTPS IAP → SSH/RDP privado',
        architecture: 'Proxy de identidad administrado con CIDR 35.235.240.0/20',
        useCase: 'Acceso administrativo SSH/RDP seguro hacia VMs sin dirección IP externa y sin abrir el puerto 22 a internet.',
      },
      {
        lbType: 'Google Cloud Armor',
        layer: 'Capa 7 / Edge Security & WAF',
        scope: 'Global (Google Front End)',
        trafficScheme: 'Internet → GFE (Política Cloud Armor) → ALB',
        architecture: 'Motor de políticas de seguridad adjunto al Backend Service',
        useCase: 'Mitigación DDoS, bloqueo por lista de denegación (denylist IP) y reglas WAF preconfiguradas antes de llegar a los backends.',
      },
      {
        lbType: 'VPC Firewall Rules (Tags & IAM)',
        layer: 'Capa 3 / 4 (Stateful SDN)',
        scope: 'Global por red VPC',
        trafficScheme: 'Ingress / Egress filtrado por prioridad (0-65535)',
        architecture: 'Cortafuegos distribuido evaluado en cada interfaz de VM',
        useCase: 'Segmentación granular de servidores web y aplicaciones mediante target tags o target service accounts.',
      },
      {
        lbType: 'Internal Load Balancer (MIGs)',
        layer: 'Capa 4 / 7 Privado',
        scope: 'Regional (misma VPC)',
        trafficScheme: 'Tráfico interno VPC → VIP privada → MIGs',
        architecture: 'Balanceador interno definido por software sin exposición a internet',
        useCase: 'Alta disponibilidad y escalabilidad para servicios internos consumidos exclusivamente dentro de la red privada.',
      },
    ],
    healthCheckRanges: [
      {
        cidr: '35.235.240.0/20',
        purpose: 'Rango oficial de Identity-Aware Proxy (IAP) para habilitar túneles TCP seguros (SSH/RDP) hacia VMs sin IP pública.',
      },
      {
        cidr: '130.211.0.0/22',
        purpose: 'Rango principal de sondeo de Google Cloud Health Checks para balanceadores de carga externos e internos.',
      },
      {
        cidr: '35.191.0.0/16',
        purpose: 'Rango complementario obligatorio de Google Cloud Health Checks para verificar la salud de los backends en MIGs.',
      },
    ],
    examTraps: [
      {
        trap: 'Abrir el puerto TCP 22 desde 0.0.0.0/0 para permitir acceso SSH a una VM de producción.',
        solution:
          'Aplica el principio de Zero Trust usando Identity-Aware Proxy (IAP): restringe la regla de firewall de ingreso para TCP 22 exclusivamente a 35.235.240.0/20 y otorga roles/iap.tunnelResourceAccessor.',
      },
      {
        trap: 'Intentar adjuntar una política de seguridad de Google Cloud Armor directamente a una instancia de Compute Engine.',
        solution:
          'Las políticas de Google Cloud Armor se vinculan al Backend Service de un External Application Load Balancer (o Proxy Network LB), filtrando tráfico en el borde de Google antes de alcanzar las VMs.',
      },
      {
        trap: 'Asumir que las instancias de un Internal Load Balancer responderán correctamente sin reglas de firewall para Health Checks.',
        solution:
          'Incluso en balanceadores estrictamente internos, debes permitir tráfico de ingreso desde 130.211.0.0/22 y 35.191.0.0/16 hacia el puerto del servicio; de lo contrario los backends aparecerán como UNHEALTHY.',
      },
      {
        trap: 'Confiar únicamente en Network Tags para aislamiento crítico cuando múltiples usuarios tienen permisos de Compute Instance Admin.',
        solution:
          'Cualquier usuario que pueda editar la instancia puede modificar sus Network Tags; para control estricto basado en identidad IAM, utiliza Target Service Accounts en las reglas de firewall.',
      },
      {
        trap: 'Creer que dos redes VPC dentro del mismo proyecto pueden comunicarse automáticamente mediante sus IPs internas.',
        solution:
          'Cada red VPC está completamente aislada por defecto. Para comunicarlas se requiere VPC Network Peering, Cloud VPN o una instancia multi-NIC conectada a ambas redes.',
      },
    ],
    labs: [
      {
        id: 'secnet-lab-1',
        labNumber: 1,
        title: 'Securing Virtual Machines using Chrome Enterprise Premium (BCE)',
        durationMinutes: 30,
        type: 'guided',
        description:
          'Laboratorio GSP1036 (5 créditos): habilita acceso administrativo SSH y RDP seguro mediante Chrome Enterprise Premium (antes BeyondCorp Enterprise) e IAP TCP forwarding hacia instancias Linux y Windows sin IP externa.',
        keyConcepts: [
          'Chrome Enterprise Premium / IAP TCP Forwarding',
          'Firewall allow-ingress-from-iap (35.235.240.0/20 → tcp:22,3389)',
          'IAM role roles/iap.tunnelResourceAccessor (IAP-Secured Tunnel User)',
          'IAP Desktop & gcloud compute start-iap-tunnel (RDP)',
        ],
        steps: [
          {
            id: 'secnet-l1-s1',
            stepNumber: 1,
            title: 'Verificar Cloud Identity-Aware Proxy API y desplegar las 3 instancias VM',
            description:
              'Confirma habilitada Cloud Identity-Aware Proxy API y crea linux-iap (sin IP externa), windows-iap (Windows Server 2016 sin IP externa) y windows-connectivity (imagen personalizada iap-desktop-v001 con IP externa y acceso completo a Cloud APIs).',
            tip: 'Al intentar SSH en linux-iap o RDP en windows-iap antes de configurar IAP, la consola confirmará que carecen de dirección IP externa.',
          },
          {
            id: 'secnet-l1-s2',
            stepNumber: 2,
            title: 'Crear la regla de firewall allow-ingress-from-iap para SSH y RDP',
            description:
              'Permite tráfico de ingreso TCP en los puertos 22 (SSH) y 3389 (RDP) exclusivamente desde el rango CIDR oficial de IAP 35.235.240.0/20.',
            command:
              'gcloud compute firewall-rules create allow-ingress-from-iap --direction=INGRESS --action=ALLOW --rules=tcp:22,3389 --source-ranges=35.235.240.0/20',
            tip: 'Esta regla habilita el reenvío TCP tanto para Linux (22) como para Windows (3389) sin exponer puertos a 0.0.0.0/0.',
          },
          {
            id: 'secnet-l1-s3',
            stepNumber: 3,
            title: 'Asignar el rol IAP-Secured Tunnel User en Security > Identity-Aware Proxy',
            description:
              'En la pestaña SSH and TCP Resources de IAP, selecciona linux-iap y windows-iap y otorga roles/iap.tunnelResourceAccessor a la cuenta de servicio de windows-connectivity (<PROJECT_NUMBER>-compute@developer.gserviceaccount.com) y a la cuenta estudiante.',
            tip: 'Ignora el aviso de OAuth Consent Screen en la pestaña HTTPS: no es necesario para túneles SSH/TCP.',
          },
          {
            id: 'secnet-l1-s4',
            stepNumber: 4,
            title: 'Conectar mediante IAP Desktop desde windows-connectivity',
            description:
              'Inicia sesión RDP en windows-connectivity, abre IAP Desktop, autentícate con tu cuenta de Google del laboratorio, agrega el proyecto y haz doble clic en windows-iap generando credenciales para abrir la sesión RDP tunelizada.',
            tip: 'IAP Desktop encapsula RDP/SSH sobre HTTPS mediante IAP con interfaz gráfica nativa para administradores Windows.',
          },
          {
            id: 'secnet-l1-s5',
            stepNumber: 5,
            title: 'Probar túneles CLI con gcloud compute ssh y start-iap-tunnel',
            description:
              'Desde Cloud SDK en windows-connectivity, conéctate a linux-iap vía SSH y abre un túnel local cifrado hacia el puerto 3389 de windows-iap para conectarte por Remote Desktop a localhost:<PORT>.',
            command:
              'gcloud compute ssh linux-iap --zone=<ZONE> && gcloud compute start-iap-tunnel windows-iap 3389 --local-host-port=localhost:0 --zone=<ZONE>',
            tip: 'El parámetro --local-host-port=localhost:0 asigna automáticamente un puerto local libre para tu cliente RDP.',
          },
        ],
      },
      {
        id: 'secnet-lab-2',
        labNumber: 2,
        title: 'Create and Configure Multiple VPC Networks',
        durationMinutes: 25,
        type: 'guided',
        description:
          'Laboratorio GSP211 (ID actual: 592552; referencia anterior: 464657; 5 créditos): crea dos redes VPC Custom Mode (managementnet y privatenet) con reglas de firewall ICMP/SSH/RDP, valida el aislamiento entre VPCs frente a regiones y construye una VM multi-NIC (vm-appliance) con 3 interfaces.',
        keyConcepts: [
          'Custom Mode VPCs (managementnet & privatenet) vs Auto Mode',
          'Aislamiento de IPs internas entre VPCs (incluso en misma región)',
          'VM Multi-NIC (vm-appliance e2-standard-4 con 3 subredes sin solapamiento)',
          'Ruta por defecto única en eth0, DNS interno en nic0 y policy routing',
        ],
        steps: [
          {
            id: 'secnet-l2-s1',
            stepNumber: 1,
            title: 'Crear managementnet (Consola) y privatenet (CLI) con cortafuegos',
            description:
              'Crea managementnet (managementsubnet-1 10.130.0.0/20) y privatenet (privatesubnet-1 172.16.0.0/24 y privatesubnet-2 172.20.0.0/20) en modo Custom junto con sus reglas de ingreso para icmp, tcp:22 y tcp:3389.',
            command:
              'gcloud compute networks create privatenet --subnet-mode=custom && gcloud compute networks subnets create privatesubnet-1 --network=privatenet --region=Region_1 --range=172.16.0.0/24 && gcloud compute firewall-rules create privatenet-allow-icmp-ssh-rdp --direction=INGRESS --priority=1000 --network=privatenet --action=ALLOW --rules=icmp,tcp:22,tcp:3389 --source-ranges=0.0.0.0/0',
            tip: 'Las redes Auto Mode (default, mynetwork) crean subredes en cada región; Custom Mode da control total sobre rangos CIDR.',
          },
          {
            id: 'secnet-l2-s2',
            stepNumber: 2,
            title: 'Desplegar managementnet-vm-1 y privatenet-vm-1',
            description:
              'Crea instancias e2-micro en managementsubnet-1 y privatesubnet-1 e inspecciona todas las VMs ordenadas por zona junto a las preexistentes mynet-vm-1 y mynet-vm-2.',
            command:
              'gcloud compute instances create privatenet-vm-1 --zone=<US_ZONE> --machine-type=e2-micro --subnet=privatesubnet-1 && gcloud compute instances list --sort-by=ZONE',
            tip: 'Usa Column display options > Network en Compute Engine para visualizar la VPC asociada a cada VM.',
          },
          {
            id: 'secnet-l2-s3',
            stepNumber: 3,
            title: 'Comparar conectividad por IP externa vs IP interna entre VPCs',
            description:
              'Desde mynet-vm-1, haz ping a las IPs externas (todas responden) y a las IPs internas: mynet-vm-2 responde (misma VPC en otra región), mientras managementnet-vm-1 y privatenet-vm-1 fallan con 100% de pérdida (distintas VPCs).',
            command: 'ping -c 3 <MYNET_VM_2_INTERNAL_IP>',
            tip: 'El alcance de enrutamiento interno pertenece a la VPC (global), nunca a la región física entre VPCs separadas.',
          },
          {
            id: 'secnet-l2-s4',
            stepNumber: 4,
            title: 'Crear vm-appliance con 3 NICs e inspeccionar ifconfig e ip route',
            description:
              'Despliega vm-appliance (e2-standard-4) adjuntando nic0 a privatesubnet-1, nic1 a managementsubnet-1 y nic2 a mynetwork; verifica las 3 interfaces con sudo ifconfig y analiza la tabla de rutas con ip route.',
            command: 'sudo ifconfig && ping -c 3 privatenet-vm-1 && ip route',
            tip: 'La ruta por defecto (default via 172.16.0.1 dev eth0) y el DNS interno solo aplican a la interfaz primaria nic0/eth0; alcanzar subredes remotas en otras NICs requiere policy routing.',
          },
        ],
      },
      {
        id: 'secnet-lab-3',
        labNumber: 3,
        title: 'Control Access to VPC Networks Using Firewall Rules and IAM',
        durationMinutes: 20,
        type: 'guided',
        description:
          'Laboratorio GSP213 (ID actual: 592553; referencia anterior: 464658; 5 créditos): despliega dos servidores web Nginx (blue etiquetado con web-server y green sin tags), filtra el tráfico HTTP externo con reglas de firewall etiquetadas y contrasta los roles IAM Compute Network Admin vs Compute Security Admin.',
        keyConcepts: [
          'Tagged Firewall Rules (allow-http-web-server → web-server)',
          'Tráfico externo bloqueado vs interno permitido (default-allow-internal)',
          'Compute Network Admin vs Compute Security Admin',
          'Buenas prácticas de Service Accounts (impersonation / WIF)',
        ],
        steps: [
          {
            id: 'secnet-l3-s1',
            stepNumber: 1,
            title: 'Crear servidores Nginx blue (con tag web-server) y green (sin tags)',
            description:
              'Despliega ambas instancias Debian 12 con startup scripts que instalan nginx-light y escriben una página de bienvenida personalizada; aplica el network tag web-server únicamente a blue.',
            command:
              '#!/bin/bash\napt-get update && apt-get install -y nginx-light && echo "<h1>Welcome to the blue server!</h1>" > /var/www/html/index.nginx-debian.html',
            tip: 'La instancia green actúa como control sin etiquetas para demostrar el filtrado selectivo de las reglas de firewall.',
          },
          {
            id: 'secnet-l3-s2',
            stepNumber: 2,
            title: 'Crear regla allow-http-web-server y probar acceso externo vs interno',
            description:
              'Crea la regla allow-http-web-server (tcp:80, icmp desde 0.0.0.0/0 hacia target-tag web-server), despliega test-vm y verifica que curl externo solo funciona en blue mientras el curl interno desde test-vm funciona en ambos servidores.',
            command:
              'gcloud compute instances create test-vm --machine-type=e2-micro --subnet=default --zone=$ZONE && curl -m 3 http://$BLUE_EXTERNAL_IP',
            tip: 'Ambos servidores responden internamente gracias a la regla preexistente default-allow-internal de la VPC default.',
          },
          {
            id: 'secnet-l3-s3',
            stepNumber: 3,
            title: 'Comprobar los límites del rol Compute Network Admin',
            description:
              'Asigna Compute Network Admin a network-admin@PROJECT_ID.iam.gserviceaccount.com, autentica sus credenciales y valida que puede listar reglas de firewall pero falla al intentar eliminar allow-http-web-server.',
            command:
              'gcloud compute firewall-rules list && gcloud compute firewall-rules delete allow-http-web-server --quiet',
            tip: 'roles/compute.networkAdmin gestiona recursos de red EXCEPTO reglas de firewall y certificados SSL (carece de compute.firewall.delete).',
          },
          {
            id: 'secnet-l3-s4',
            stepNumber: 4,
            title: 'Cambiar a Compute Security Admin y verificar el bloqueo tras eliminar la regla',
            description:
              'Actualiza el rol de network-admin a Compute Security Admin, elimina allow-http-web-server con éxito, regresa a la cuenta estudiante y confirma que curl externo hacia blue ahora agota el tiempo de espera.',
            command:
              'gcloud compute firewall-rules delete allow-http-web-server --quiet && gcloud config set account STUDENT_EMAIL && curl -m 3 http://$BLUE_EXTERNAL_IP',
            tip: 'En producción evita descargar llaves JSON persistentes; prefiere --impersonate-service-account o Workload Identity Federation.',
          },
        ],
      },
      {
        id: 'secnet-lab-4',
        labNumber: 4,
        title: 'Configure an Application Load Balancer with Google Cloud Armor',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Configura un Global External Application Load Balancer con backends globales, realiza una prueba de estrés y bloquea la IP atacante con una política de denegación en Google Cloud Armor (GSP215; ID actual: 592554; referencia anterior: 464659).',
        keyConcepts: [
          'Global External Application Load Balancer',
          'Google Cloud Armor Security Policies',
          'IP Denylist en el borde (HTTP 403)',
          'Stress testing con siege',
          'Server Location y Hostname identifican la región del backend; Client IP identifica al cliente.',
        ],
        steps: [
          {
            id: 'secnet-l4-s1',
            stepNumber: 1,
            title: 'Crear política de seguridad en Google Cloud Armor para denegar la IP de prueba',
            description:
              'Define una política Cloud Armor con una regla de alta prioridad que devuelva 403 Forbidden a la IP que ejecuta la prueba de estrés.',
            command:
              'gcloud compute security-policies create denylist-siege && gcloud compute security-policies rules create 1000 --security-policy=denylist-siege --src-ip-ranges="<SIEGE_IP>/32" --action=deny-403',
            tip: 'Al igual que en VPC Firewalls, las reglas de Cloud Armor se evalúan de menor a mayor número de prioridad.',
          },
          {
            id: 'secnet-l4-s2',
            stepNumber: 2,
            title: 'Adjuntar la política de Cloud Armor al Backend Service del ALB',
            description:
              'Vincula la política al backend global y valida que las peticiones desde la IP bloqueada reciban HTTP 403 mientras el tráfico legítimo continúa operando.',
            command:
              'gcloud compute backend-services update <BACKEND_SERVICE> --security-policy=denylist-siege --global',
            tip: 'La propagación de reglas de Cloud Armor en los bordes GFE puede tomar entre 1 y 3 minutos.',
          },
        ],
      },
      {
        id: 'secnet-lab-5',
        labNumber: 5,
        title: 'Enhance Application Reliability and Scalability with Internal Load Balancing',
        durationMinutes: 35,
        type: 'guided',
        description:
          'Lab GSP216 (ID actual: 592555; referencia anterior del proyecto: 464660). Crea dos Managed Instance Groups en zonas distintas de la misma región y configura un Internal Load Balancer privado para distribuir el tráfico entre ellos.',
        keyConcepts: [
          'Internal Load Balancing (Regional)',
          'Managed Instance Groups (MIGs) multi-zona',
          'Health Checks (130.211.0.0/22, 35.191.0.0/16)',
          'Acceso exclusivo dentro de la VPC privada',
          'Server Hostname y Server Location identifican la ubicación del backend; Client IP identifica al cliente.',
        ],
        steps: [
          {
            id: 'secnet-l5-s1',
            stepNumber: 1,
            title: 'Crear reglas de firewall para HTTP interno y health checks',
            description:
              'En my-internal-app, permite TCP 80 desde 10.10.0.0/16 y los sondeos TCP desde 130.211.0.0/22 y 35.191.0.0/16. Aplica ambas reglas al tag lb-backend.',
            command:
              'gcloud compute firewall-rules create app-allow-http --network=my-internal-app --target-tags=lb-backend --direction=INGRESS --action=ALLOW --rules=tcp:80 --source-ranges=10.10.0.0/16\ngcloud compute firewall-rules create app-allow-health-check --network=my-internal-app --target-tags=lb-backend --direction=INGRESS --action=ALLOW --rules=tcp --source-ranges=130.211.0.0/22,35.191.0.0/16',
            tip: 'La primera regla admite clientes de las subredes internas; la segunda permite que Google compruebe la salud de los backends.',
          },
          {
            id: 'secnet-l5-s2',
            stepNumber: 2,
            title: 'Crear las plantillas, los MIGs y la VM cliente',
            description:
              'Crea plantillas globales e2-micro sin IP externa, con tag lb-backend, en subnet-a y subnet-b. Despliega un MIG por plantilla en zonas distintas de la misma región, con autoscaling de 1 a 2 instancias, CPU objetivo 80% e inicialización de 45 segundos. Crea utility-vm en subnet-a con IP interna 10.10.20.50.',
            command: 'curl 10.10.20.2\ncurl 10.10.30.2',
            tip: 'Confirma las IPs internas reales en Compute Engine; las direcciones de ejemplo pueden variar. El startup script muestra Client IP, Server Hostname y Server Location.',
          },
          {
            id: 'secnet-l5-s3',
            stepNumber: 3,
            title: 'Configurar el Internal Load Balancer regional',
            description:
              'Crea un Network Load Balancer passthrough interno en my-internal-app. Agrega instance-group-1 y instance-group-2 como backends, configura un health check TCP en el puerto 80 y reserva el frontend estático 10.10.30.5 en subnet-b para el puerto 80.',
            tip: 'Al ser un servicio regional, ambos MIGs deben pertenecer a la misma región; ubícalos en zonas distintas para tolerar fallas zonales.',
          },
          {
            id: 'secnet-l5-s4',
            stepNumber: 4,
            title: 'Verificar el tráfico y reconocer la ubicación del backend',
            description:
              'Desde utility-vm, consulta varias veces la IP del balanceador y comprueba que las respuestas provengan de ambos MIGs.',
            command: 'curl http://10.10.30.5',
            tip: 'Server Hostname y Server Location identifican la ubicación del backend; Client IP muestra al cliente. La IP del balanceador solo es accesible desde la VPC.',
          },
        ],
      },
      {
        id: 'secnet-lab-6',
        labNumber: 6,
        title: 'Build a Secure Google Cloud Network: Challenge Lab',
        durationMinutes: 20,
        type: 'challenge',
        description:
          'GSP322 (ID actual: 592556; referencia anterior del proyecto: 464661). Reto de 20 minutos para proteger juice-shop: SSH al bastion solo vía IAP, SSH interno desde acme-mgmt-subnet y HTTP público etiquetado.',
        keyConcepts: [
          'El bastion no debe tener IP pública y recibe SSH únicamente desde IAP (35.235.240.0/20)',
          'juice-shop expone solo HTTP público por TCP 80, limitado por tag',
          'SSH a juice-shop solo desde el CIDR real de acme-mgmt-subnet y su tag',
          'Autorizar la clave pública de Cloud Shell en juice-shop y reenviar la identidad SSH desde Cloud Shell al bastion',
          'Eliminar reglas excesivamente permisivas; no permitir SSH desde 0.0.0.0/0',
        ],
        steps: [
          {
            id: 'secnet-l6-s1',
            stepNumber: 1,
            title: 'Listar las reglas de firewall y las instancias del reto',
            description:
              'Lista las reglas de firewall y las instancias para identificar la VPC, las reglas de ingreso y el estado de bastion y juice-shop. En la salida de este intento, open-access pertenece a acme-vpc; las reglas default-allow-* pertenecen a la red default.',
            command: 'gcloud compute firewall-rules list && gcloud compute instances list',
            tip: 'Busca open-access en acme-vpc y confirma que bastion no tenga IP externa. No elimines reglas de otra red por el nombre solamente.',
          },
          {
            id: 'secnet-l6-s2',
            stepNumber: 2,
            title: 'Inspeccionar open-access antes de retirarla',
            description:
              'Comprueba la red, dirección, protocolo, rango de origen, tags y estado de la regla. La salida compartida muestra open-access en acme-vpc como regla de ingreso que permite TCP.',
            command:
              'gcloud compute firewall-rules describe open-access --format="yaml(name,network,direction,priority,allowed,sourceRanges,targetTags,disabled)"',
            tip: 'Confirma que la regla es demasiado permisiva en acme-vpc antes de pasar al siguiente paso. No borres reglas default-allow-* de la red default para este reto.',
          },
          {
            id: 'secnet-l6-s3',
            stepNumber: 3,
            title: 'Retirar la regla de ingreso demasiado permisiva',
            description:
              'Si la inspección confirma que open-access permite ingreso demasiado amplio en acme-vpc, elimina esa regla identificada.',
            command: 'gcloud compute firewall-rules delete open-access --quiet',
            tip: 'Ejecuta este comando solo después de comprobar la regla en el paso anterior. No elimines reglas de otras redes.',
          },
          {
            id: 'secnet-l6-s4',
            stepNumber: 4,
            title: 'Iniciar el bastion y confirmar que no tenga IP pública',
            description:
              'Inicia la instancia bastion detenida y comprueba que la dirección IP externa esté vacía.',
            command:
              "gcloud compute instances start bastion --zone=us-west1-a\ngcloud compute instances describe bastion --zone=us-west1-a --format='value(networkInterfaces[].accessConfigs[].natIP)'",
            tip: 'La segunda orden no debe devolver una IP externa. El bastion no debe tener IP pública.',
          },
          {
            id: 'secnet-l6-s5',
            stepNumber: 5,
            title: 'Permitir SSH al bastion únicamente desde IAP',
            description:
              'Asigna al bastion el tag indicado por Skills y crea una regla TCP 22 desde el rango oficial de IAP.',
            command:
              'gcloud compute instances add-tags bastion --zone=us-west1-a --tags=grant-ssh-iap-ingress-ql-497\ngcloud compute firewall-rules create allow-ssh-iap --network=acme-vpc --direction=INGRESS --action=ALLOW --rules=tcp:22 --source-ranges=35.235.240.0/20 --target-tags=grant-ssh-iap-ingress-ql-497',
            tip: 'El tag debe coincidir con el valor que muestra el intento activo. No permitas SSH desde 0.0.0.0/0.',
          },
          {
            id: 'secnet-l6-s6',
            stepNumber: 6,
            title: 'Permitir HTTP público y asignar los tags de juice-shop',
            description:
              'Asigna a juice-shop los tags HTTP e SSH interno. Crea la regla pública únicamente para TCP 80 y dirigida al tag HTTP.',
            command:
              'gcloud compute instances add-tags juice-shop --zone=us-west1-a --tags=grant-http-ingress-ql-497,grant-ssh-internal-ingress-ql-497\ngcloud compute firewall-rules create allow-http-app --network=acme-vpc --direction=INGRESS --action=ALLOW --rules=tcp:80 --source-ranges=0.0.0.0/0 --target-tags=grant-http-ingress-ql-497',
            tip: 'Usa los tags que muestra el intento activo; sus sufijos pueden cambiar. No abras SSH al mundo.',
          },
          {
            id: 'secnet-l6-s7',
            stepNumber: 7,
            title: 'Permitir SSH interno a juice-shop desde acme-mgmt-subnet',
            description:
              'Obtén el CIDR de acme-mgmt-subnet en la región us-west1 y crea una regla TCP 22 dirigida solo al tag SSH interno de juice-shop.',
            command:
              'ACME_MGMT_CIDR=$(gcloud compute networks subnets describe acme-mgmt-subnet --region=us-west1 --format="value(ipCidrRange)")\nprintf \'CIDR de acme-mgmt-subnet: %s\\n\' "$ACME_MGMT_CIDR"\ngcloud compute firewall-rules create allow-ssh-internal --network=acme-vpc --direction=INGRESS --action=ALLOW --rules=tcp:22 --source-ranges="$ACME_MGMT_CIDR" --target-tags=grant-ssh-internal-ingress-ql-497',
            tip: 'Comprueba que el CIDR impreso corresponde a acme-mgmt-subnet. Si no encuentras la subred en us-west1, consulta su región con `gcloud compute networks subnets list --filter="name=acme-mgmt-subnet" --format="table(name,region,ipCidrRange,network)"`. No uses 0.0.0.0/0 para SSH.',
          },
          {
            id: 'secnet-l6-s8',
            stepNumber: 8,
            title: 'Abrir una primera sesión IAP para generar la clave de Cloud Shell',
            description:
              'Conéctate una primera vez para que gcloud genere la clave SSH si aún no existe y la registre en bastion. Esta conexión también confirma el acceso IAP.',
            command:
              'gcloud compute ssh bastion --zone=us-west1-a --tunnel-through-iap',
            tip: 'Si aparece "Updating project ssh metadata...failed" pero gcloud actualiza los metadatos de la instancia y abre la shell, continúa. La clave queda registrada en bastion, no necesariamente en juice-shop.',
          },
          {
            id: 'secnet-l6-s9',
            stepNumber: 9,
            title: 'Volver a Cloud Shell',
            description:
              'Sal de la primera sesión de bastion para configurar la clave pública de Cloud Shell en juice-shop.',
            command: 'exit',
            tip: 'Ejecuta exit en el prompt terminado en @bastion. En el intento validado gcloud mostró return code 255 tras cerrar la sesión; si ya volviste al prompt @cloudshell, continúa. Si no alcanzaste @bastion, no avances.',
          },
          {
            id: 'secnet-l6-s10',
            stepNumber: 10,
            title: 'Comprobar OS Login y las claves SSH configuradas',
            description:
              'Revisa los metadatos del proyecto y de juice-shop antes de añadir la clave. En el intento validado, OS Login no estaba habilitado y juice-shop no tenía una clave ssh-keys propia.',
            command:
              'gcloud compute project-info describe --format="yaml(commonInstanceMetadata.items)"\ngcloud compute instances describe juice-shop --zone=us-west1-a --format="yaml(metadata.items)"',
            tip: 'Continúa con claves de metadatos solo si enable-oslogin no está en TRUE y juice-shop no tiene ya ssh-keys. Si la instancia tiene claves existentes, consérvalas al añadir una nueva; no las reemplaces.',
          },
          {
            id: 'secnet-l6-s11',
            stepNumber: 11,
            title: 'Autorizar en juice-shop la clave pública de Cloud Shell',
            description:
              'Añade la clave pública generada por gcloud a los metadatos de la instancia juice-shop. Esto autoriza la identidad SSH sin abrir el firewall ni copiar la clave privada al bastion.',
            command:
              'gcloud compute instances add-metadata juice-shop --zone=us-west1-a --metadata="ssh-keys=$(whoami):$(cat ~/.ssh/google_compute_engine.pub)"',
            tip: 'En este intento, juice-shop no tenía ssh-keys existentes y OS Login no estaba activado. Si tu salida difiere, conserva las claves actuales o usa el flujo de OS Login correspondiente.',
          },
          {
            id: 'secnet-l6-s12',
            stepNumber: 12,
            title: 'Iniciar un subshell con el agente SSH',
            description:
              'Inicia un subshell de bash con ssh-agent para reenviar la clave privada de Cloud Shell sin copiarla al bastion.',
            command: 'ssh-agent bash',
            tip: 'Ejecuta este comando por separado y espera el nuevo prompt. Puede seguir mostrando @cloudshell; el subshell conserva el agente para los pasos siguientes.',
          },
          {
            id: 'secnet-l6-s13',
            stepNumber: 13,
            title: 'Cargar y verificar la clave en ssh-agent',
            description:
              'Carga en el agente la clave que gcloud creó y confirma que aparece como identidad disponible.',
            command:
              'ssh-add ~/.ssh/google_compute_engine\nssh-add -l',
            tip: 'ssh-add debe responder "Identity added" y ssh-add -l debe listar una identidad. Si el primer comando pide passphrase, usa la que configuraste al generar la clave.',
          },
          {
            id: 'secnet-l6-s14',
            stepNumber: 14,
            title: 'Reconectarse al bastion con agent forwarding',
            description:
              'Abre el túnel IAP hacia bastion y reenvía el agente SSH para que juice-shop pueda verificar la clave privada que permanece en Cloud Shell.',
            command:
              'gcloud compute ssh bastion --zone=us-west1-a --tunnel-through-iap --ssh-flag="-A"',
            tip: 'Continúa únicamente cuando el prompt termine en @bastion. El aviso de fallo al actualizar metadatos del proyecto no impide la conexión si gcloud entra a la instancia.',
          },
          {
            id: 'secnet-l6-s15',
            stepNumber: 15,
            title: 'Conectarse a juice-shop desde bastion',
            description:
              'Desde el prompt @bastion, usa el agente reenviado para abrir SSH a juice-shop por su nombre interno.',
            command: 'ssh juice-shop',
            tip: 'No ejecutes este comando en Cloud Shell: allí el nombre interno juice-shop no resuelve. La conexión correcta termina en el prompt @juice-shop.',
          },
        ],
      },
    ],
    quiz: [
      {
        id: 'secnet-q1',
        question:
          'Tu equipo debe administrar por SSH una máquina virtual de Compute Engine que no tiene dirección IP externa y no debe exponerse a internet público. ¿Qué rango CIDR debes permitir en la regla de firewall de ingreso para habilitar IAP TCP forwarding?',
        options: [
          '0.0.0.0/0',
          '35.235.240.0/20',
          '130.211.0.0/22',
          '199.36.153.8/30',
        ],
        correctIndex: 1,
        explanation:
          'Identity-Aware Proxy (IAP) TCP forwarding utiliza exclusivamente el rango 35.235.240.0/20 para establecer túneles cifrados SSH y RDP hacia VMs privadas sin IP pública.',
        examTrapTip:
          'No confundas 35.235.240.0/20 (IAP) con 130.211.0.0/22 (Health Checks) ni con 199.36.153.8/30 (Private Google Access restricted).',
      },
      {
        id: 'secnet-q2',
        question:
          'Un Global External Application Load Balancer está recibiendo tráfico malicioso desde una dirección IP específica. ¿Dónde debes adjuntar una política de seguridad de Google Cloud Armor para bloquear esa IP con HTTP 403 en el borde?',
        options: [
          'Directamente en la tarjeta de red (NIC) de cada instancia de Compute Engine.',
          'En el Backend Service asociado al Application Load Balancer.',
          'En la tabla de rutas por defecto de la red VPC.',
          'En la configuración de Cloud NAT de la región.',
        ],
        correctIndex: 1,
        explanation:
          'Las políticas de seguridad de Google Cloud Armor se vinculan al Backend Service del balanceador externo para filtrar y denegar tráfico malicioso en los Google Front Ends antes de que llegue a la VPC.',
        examTrapTip:
          'Cloud Armor opera en el borde global sobre Backend Services externos, no sobre VMs individuales ni Cloud NAT.',
      },
      {
        id: 'secnet-q3',
        question:
          'Has configurado un Internal Load Balancer con dos Managed Instance Groups en la misma región, pero el balanceador marca todas las instancias como UNHEALTHY y no enruta tráfico. ¿Cuál es la causa más probable?',
        options: [
          'Las instancias no tienen direcciones IP externas efímeras.',
          'Falta una regla de firewall de ingreso que permita los rangos de Google Health Checks (130.211.0.0/22 y 35.191.0.0/16).',
          'Cloud Armor está bloqueando el tráfico RFC 1918 por defecto.',
          'Los dos Managed Instance Groups deben estar en regiones distintas.',
        ],
        correctIndex: 1,
        explanation:
          'Los sondeos de salud de Google Cloud provienen de 130.211.0.0/22 y 35.191.0.0/16. Si el cortafuegos de la VPC bloquea estos rangos, los backends se marcan como UNHEALTHY.',
        examTrapTip:
          'Recuerda siempre permitir 130.211.0.0/22 y 35.191.0.0/16 en el puerto de la aplicación al crear cualquier balanceador.',
      },
      {
        id: 'secnet-q4',
        question:
          'En un entorno de producción con múltiples ingenieros que poseen el rol Compute Instance Admin, necesitas garantizar que solo las VMs autorizadas por el equipo de seguridad reciban tráfico hacia la base de datos interna. ¿Qué mecanismo de destino debes usar en las reglas de firewall?',
        options: [
          'Network Tags aplicados libremente en la consola.',
          'Target Service Accounts vinculados a las instancias mediante IAM.',
          'Reglas de firewall sin destino (All instances in the network).',
          'Prioridad 65535 en la regla de ingreso.',
        ],
        correctIndex: 1,
        explanation:
          'Usar Target Service Accounts en las reglas de firewall ofrece control basado en identidad IAM: un usuario no puede suplantar la regla simplemente editando una etiqueta de red en la VM.',
        examTrapTip:
          'Network Tags = conveniencia operativa; Service Accounts = seguridad gobernada por IAM (iam.serviceAccounts.actAs).',
      },
    ],
    glossary: [
      {
        term: 'BeyondCorp Enterprise (BCE)',
        definition:
          'Plataforma Zero Trust de Google Cloud que integra Identity-Aware Proxy (IAP) y controles de contexto para otorgar acceso seguro sin VPN tradicional.',
      },
      {
        term: 'IAP TCP Forwarding',
        definition:
          'Capacidad de Identity-Aware Proxy para encapsular tráfico SSH y RDP sobre HTTPS desde el rango 35.235.240.0/20 hacia VMs sin IP pública.',
      },
      {
        term: 'Google Cloud Armor',
        definition:
          'Servicio de seguridad perimetral y WAF que protege aplicaciones detrás de balanceadores externos contra DDoS, inyecciones OWASP y tráfico de IPs denegadas.',
      },
      {
        term: 'Network Tags',
        definition:
          'Atributos de texto asignados a instancias de Compute Engine para aplicar reglas de firewall y rutas personalizadas de forma selectiva.',
      },
      {
        term: 'Internal Load Balancer',
        definition:
          'Balanceador regional de tráfico privado que distribuye solicitudes entre backends (como MIGs) dentro de una VPC sin exponer IPs públicas a internet.',
      },
      {
        term: 'Managed Instance Group (MIG)',
        definition:
          'Conjunto de instancias VM idénticas creadas a partir de un Instance Template que soportan autoescalado, auto-reparación y balanceo de carga.',
      },
    ],
  },
  {
    id: 'gcp-course-645',
    slug: 'implement-cloud-security-fundamentals-google-cloud',
    templateId: '645',
    title: 'Implement Cloud Security Fundamentals on Google Cloud',
    shortDescription:
      'Curso intermedio de seguridad cloud sobre IAM, cuentas de servicio, conectividad privada, IAP, Cloud KMS y Kubernetes privado. Esta guía incorpora los siete laboratorios guiados y la guía de las cinco tareas del Challenge Lab.',
    duration: '7 labs guiados + Challenge Lab',
    level: 'Intermedio / Skill Badge',
    category: 'Security & IAM',
    badge: 'Google Cloud Skill Badge Course',
    overview:
      'Guía del curso 645: el primer laboratorio, Manage Access Control with IAM (GSP064, Skills ID 593316), practica roles básicos de proyecto y permisos específicos de Cloud Storage con dos identidades. El segundo, IAM Custom Roles (GSP190, Skills ID 593317), crea, actualiza, deshabilita, elimina y restaura roles personalizados con gcloud. El tercero, Service Accounts and Roles: Fundamentals (GSP199, Skills ID 593318), crea cuentas de servicio, les concede roles y las asocia a una VM para consultar BigQuery. El cuarto, VPC Network Peering (Skills ID 593319), conecta dos redes en proyectos distintos. El quinto, Authenticate Users with Identity-Aware Proxy (593320), protege una app de Cloud Run con IAP y verifica la identidad con JWT. El sexto, Getting Started with Cloud KMS (593321), cifra datos con claves KMS y revisa Cloud Audit Logs. El séptimo, Setting up a Private Kubernetes Cluster (593322), crea clústeres GKE privados. El Challenge Lab 593323 (GSP342) es la evaluación requerida para la insignia: despliega un clúster GKE privado con cuenta de servicio de mínimo privilegio y lo valida desde orca-jumphost; la guía incluye las cinco tareas con comandos y marcadores para los valores de tu sesión.',
    quizDisclaimer:
      'Estas 14 preguntas son una autoevaluación de práctica creada para esta guía; no son preguntas ni respuestas oficiales de Google Skills.',
    classificationMatrix: [
      {
        lbType: 'Cloud IAM',
        layer: 'Identity and Access Management',
        scope: 'Organización, proyecto y recurso',
        trafficScheme: 'Políticas IAM basadas en principal, rol y recurso',
        architecture:
          'Roles básicos para permisos amplios y roles predefinidos para acceso específico',
        useCase:
          'Separar la administración del proyecto del acceso de lectura a objetos en Cloud Storage.',
      },
      {
        lbType: 'Roles personalizados de IAM',
        layer: 'Identity and Access Management',
        scope: 'Proyecto u organización',
        trafficScheme: 'Roles definidos por el cliente con permisos seleccionados',
        architecture:
          'Conjunto de permisos con etapa (ALPHA, BETA, GA, DEPRECATED, DISABLED) y etag para control de concurrencia',
        useCase:
          'Aplicar mínimo privilegio cuando ningún rol predefinido ofrece exactamente los permisos necesarios.',
      },
      {
        lbType: 'Cuentas de servicio',
        layer: 'Identity and Access Management',
        scope: 'Proyecto (hasta 98 adicionales a las dos automáticas)',
        trafficScheme: 'Aplicación o VM → cuenta de servicio → API de Google Cloud',
        architecture:
          'Identidad para cargas de trabajo: recibe roles como miembro (serviceAccount:correo) y también es un recurso sobre el que se concede quién puede usarla',
        useCase:
          'Que una VM consulte BigQuery con roles mínimos, sin credenciales de usuario en el código.',
      },
      {
        lbType: 'VPC Network Peering',
        layer: 'Conectividad privada',
        scope: 'Entre dos redes VPC (mismo o distinto proyecto u organización)',
        trafficScheme: 'IP internas entre redes emparejadas; malla completa entre VM',
        architecture:
          'Cada administrador configura su lado del peering (peer-ab y peer-ba); el estado pasa de INACTIVE a ACTIVE cuando ambos coinciden y se intercambian rutas',
        useCase:
          'Ofrecer servicios en privado entre dominios administrativos con menor latencia que IP públicas o VPN.',
      },
      {
        lbType: 'Identity-Aware Proxy (IAP)',
        layer: 'Acceso a aplicaciones',
        scope: 'Aplicaciones web (Cloud Run, App Engine, Compute Engine)',
        trafficScheme: 'Usuario → IAP (autentica y autoriza) → aplicación',
        architecture:
          'Rol IAP-secured Web App User por usuario; cabeceras X-Goog-Authenticated-User-* y X-Goog-IAP-JWT-Assertion firmada para verificación',
        useCase:
          'Restringir una app a usuarios elegidos sin programar autenticación y evitar la suplantación de la identidad.',
      },
      {
        lbType: 'Cloud KMS',
        layer: 'Cifrado y claves',
        scope: 'Proyecto > ubicación > KeyRing > CryptoKey',
        trafficScheme: 'Aplicación → API encrypt/decrypt de KMS',
        architecture:
          'cloudkms.admin administra claves; cloudkms.cryptoKeyEncrypterDecrypter las usa; la jerarquía hereda permisos hacia abajo',
        useCase:
          'Cifrar documentos antes de guardarlos y auditar el uso de claves con Cloud Audit Logs.',
      },
      {
        lbType: 'Clúster GKE privado',
        layer: 'Contenedores y red',
        scope: 'Clúster de GKE en una VPC',
        trafficScheme: 'Nodos con IP privadas; plano de control accesible solo desde rangos autorizados',
        architecture:
          '--enable-private-nodes, --master-ipv4-cidr /28, --enable-ip-alias y redes autorizadas para el maestro; Private Google Access para llegar a las API',
        useCase:
          'Aislar cargas de trabajo de Internet público y limitar quién administra el clúster.',
      },
    ],
    labs: [
      {
        id: 'cloudsec-lab-1-593316',
        labNumber: 1,
        title: 'Manage Access Control with IAM',
        durationMinutes: 15,
        type: 'guided',
        description:
          'GSP064 (Skills ID 593316): compara los roles Owner y Viewer con dos identidades, revoca el acceso general al proyecto y concede acceso específico a objetos de Cloud Storage.',
        keyConcepts: [
          'Principal + rol + recurso forman la base de las políticas de IAM.',
          'Los roles básicos (Browser, Viewer, Editor y Owner) abarcan permisos a nivel de proyecto.',
          'Las políticas IAM son aditivas y sus cambios pueden tardar hasta 80 segundos en propagarse.',
          'roles/storage.objectViewer concede lectura de objetos sin volver a asignar el rol amplio roles/viewer.',
        ],
        steps: [
          {
            id: 'cloudsec-l1-s1',
            stepNumber: 1,
            title: 'Comparar las identidades y los roles básicos de IAM',
            description:
              'Abre sesiones separadas como Username 1 (Owner) y Username 2 (Viewer). En IAM & Admin, compara Browser, Viewer, Editor y Owner; el Viewer no puede conceder roles porque carece de resourcemanager.projects.setIamPolicy.',
            command:
              'gcloud projects get-iam-policy "$GOOGLE_CLOUD_PROJECT" --format="table(bindings.role,bindings.members)"',
            tip: 'Ejecuta el comando con Username 1. Usa la consola con Username 2 para confirmar que Grant access está deshabilitado.',
          },
          {
            id: 'cloudsec-l1-s2',
            stepNumber: 2,
            title: 'Crear un bucket multi-región y subir sample.txt',
            description:
              'Con Username 1, crea un bucket con nombre globalmente único en la ubicación multi-región US y sube sample.txt. El bloque usa Cloud Shell como alternativa al flujo de la consola.',
            command:
              'BUCKET_NAME="${GOOGLE_CLOUD_PROJECT}-iam-lab-$(date +%s)"\nprintf "IAM lab sample\\n" > sample.txt\ngcloud storage buckets create "gs://${BUCKET_NAME}" --location=US\ngcloud storage cp sample.txt "gs://${BUCKET_NAME}/sample.txt"\nprintf "Bucket: %s\\n" "$BUCKET_NAME"',
            tip: 'Anota el nombre impreso como Bucket: ...; lo necesitarás en las sesiones de Username 2. En la consola también puedes crear el bucket y cargar cualquier archivo .txt o .html, renombrándolo a sample.txt.',
          },
          {
            id: 'cloudsec-l1-s3',
            stepNumber: 3,
            title: 'Verificar el acceso heredado de Viewer',
            description:
              'Con Username 2, abre Cloud Storage y confirma que puede ver el bucket. También puedes listar su objeto desde Cloud Shell.',
            command: 'gcloud storage ls "gs://<BUCKET_NAME>/"',
            tip: 'Sustituye <BUCKET_NAME> por el nombre anotado en el paso anterior. El rol de proyecto roles/viewer permite consultar los recursos antes de revocar el acceso.',
          },
          {
            id: 'cloudsec-l1-s4',
            stepNumber: 4,
            title: 'Revocar el rol Viewer de Username 2',
            description:
              'Con Username 1, elimina la vinculación roles/viewer desde IAM & Admin. El comando equivalente revoca ese rol a nivel de proyecto.',
            command:
              'gcloud projects remove-iam-policy-binding "$GOOGLE_CLOUD_PROJECT" \\\n  --member="user:<USERNAME_2_EMAIL>" \\\n  --role="roles/viewer"',
            tip: 'Reemplaza <USERNAME_2_EMAIL> por la dirección exacta del panel del laboratorio. Ejecuta como Username 1, no como Viewer.',
          },
          {
            id: 'cloudsec-l1-s5',
            stepNumber: 5,
            title: 'Confirmar que la revocación se propagó',
            description:
              'Con Username 2, vuelve a Cloud Storage o ejecuta el comando para confirmar que ya no puede listar el bucket.',
            command: 'gcloud storage ls "gs://<BUCKET_NAME>/"',
            tip: 'Se espera un error de permisos. La propagación puede tardar hasta 80 segundos; si aún funciona, espera hasta dos minutos y vuelve a intentar.',
          },
          {
            id: 'cloudsec-l1-s6',
            stepNumber: 6,
            title: 'Conceder el rol específico Storage Object Viewer',
            description:
              'Con Username 1, asigna a Username 2 el rol predefinido roles/storage.objectViewer para permitir lectura de objetos sin restaurar su acceso general al proyecto.',
            command:
              'gcloud projects add-iam-policy-binding "$GOOGLE_CLOUD_PROJECT" \\\n  --member="user:<USERNAME_2_EMAIL>" \\\n  --role="roles/storage.objectViewer"',
            tip: 'Si recibes un error al guardar la política, espera unos minutos y repite: las identidades y permisos del laboratorio pueden tardar en estar disponibles.',
          },
          {
            id: 'cloudsec-l1-s7',
            stepNumber: 7,
            title: 'Verificar lectura de objetos con Username 2',
            description:
              'Desde Cloud Shell de Username 2, lista los objetos del bucket. Debe aparecer sample.txt aunque Username 2 ya no tenga el rol Viewer del proyecto.',
            command: 'gcloud storage ls "gs://<BUCKET_NAME>/"',
            tip: 'Sustituye <BUCKET_NAME> por el valor anotado y espera la propagación si recibes temporalmente AccessDeniedException.',
          },
        ],
      },
      {
        id: 'cloudsec-lab-2-593317',
        labNumber: 2,
        title: 'IAM Custom Roles',
        durationMinutes: 15,
        type: 'guided',
        description:
          'GSP190 (Skills ID 593317): consulta permisos y roles otorgables, crea roles personalizados con YAML y con flags, los lista, actualiza (con etag), deshabilita, elimina y restaura desde Cloud Shell.',
        keyConcepts: [
          'Los roles predefinidos los mantiene Google; los personalizados los mantiene el cliente y no se actualizan solos con nuevos permisos.',
          'Crear roles personalizados requiere iam.roles.create (Owner, roles/iam.roleAdmin o roles/iam.organizationRoleAdmin).',
          'Un rol personalizado se define a nivel de proyecto (--project) o de organización (--organization).',
          'El etag evita sobrescribir cambios concurrentes: la actualización solo se escribe si coincide con el valor actual.',
          'Un rol deshabilitado (--stage DISABLED) inactiva sus vinculaciones; un rol eliminado se puede restaurar durante 7 días.',
        ],
        steps: [
          {
            id: 'cloudsec-l2-s1',
            stepNumber: 1,
            title: 'Ver los permisos disponibles para un recurso',
            description:
              'Abre Cloud Shell y lista los permisos que se pueden usar en roles personalizados dentro del proyecto. Los resultados indican la etapa (stage) y, en su caso, customRolesSupportLevel.',
            command:
              'gcloud iam list-testable-permissions //cloudresourcemanager.googleapis.com/projects/$DEVSHELL_PROJECT_ID',
            tip: 'La salida es larga; filtra con grep, por ejemplo "| grep appengine.versions", para ubicar un permiso concreto.',
          },
          {
            id: 'cloudsec-l2-s2',
            stepNumber: 2,
            title: 'Obtener los metadatos de un rol',
            description:
              'Consulta el ID, los permisos incluidos, la etapa y el etag de un rol predefinido o personalizado antes de basar un rol nuevo en él.',
            command: 'gcloud iam roles describe roles/viewer',
            tip: 'Para un rol personalizado usa el nombre corto con --project, como en "gcloud iam roles describe editor --project $DEVSHELL_PROJECT_ID".',
          },
          {
            id: 'cloudsec-l2-s3',
            stepNumber: 3,
            title: 'Ver los roles otorgables sobre un recurso',
            description:
              'Lista todos los roles que se pueden asignar sobre el proyecto, con su nombre y título.',
            command:
              'gcloud iam list-grantable-roles //cloudresourcemanager.googleapis.com/projects/$DEVSHELL_PROJECT_ID',
            tip: 'Distingue permisos (list-testable-permissions) de roles (list-grantable-roles).',
          },
          {
            id: 'cloudsec-l2-s4',
            stepNumber: 4,
            title: 'Crear un rol personalizado con un archivo YAML',
            description:
              'Define role-definition.yaml con título, descripción, stage e includedPermissions, y crea el rol editor a nivel de proyecto.',
            command:
              'cat > role-definition.yaml <<\'EOF\'\ntitle: "Role Editor"\ndescription: "Edit access for App Versions"\nstage: "ALPHA"\nincludedPermissions:\n- appengine.versions.create\n- appengine.versions.delete\nEOF\n\ngcloud iam roles create editor --project $DEVSHELL_PROJECT_ID --file role-definition.yaml',
            tip: 'El laboratorio usa nano; el heredoc genera el mismo archivo. Salida esperada: Created role [editor].',
          },
          {
            id: 'cloudsec-l2-s5',
            stepNumber: 5,
            title: 'Crear un rol personalizado con flags',
            description:
              'Crea el rol viewer indicando título, descripción, permisos y etapa directamente en la línea de comandos.',
            command:
              'gcloud iam roles create viewer --project $DEVSHELL_PROJECT_ID \\\n  --title "Role Viewer" --description "Custom role description." \\\n  --permissions compute.instances.get,compute.instances.list --stage ALPHA',
            tip: 'Las listas de permisos van separadas por comas y sin espacios.',
          },
          {
            id: 'cloudsec-l2-s6',
            stepNumber: 6,
            title: 'Listar los roles personalizados y predefinidos',
            description:
              'Lista los roles personalizados del proyecto y después los roles predefinidos. Con --show-deleted también aparecen los roles eliminados.',
            command:
              'gcloud iam roles list --project $DEVSHELL_PROJECT_ID\ngcloud iam roles list',
            tip: 'Usa --organization [ORGANIZATION_ID] para roles personalizados a nivel de organización.',
          },
          {
            id: 'cloudsec-l2-s7',
            stepNumber: 7,
            title: 'Actualizar un rol con un archivo YAML (etag)',
            description:
              'Describe el rol editor, guarda la salida en new-role-definition.yaml, añade storage.buckets.get y storage.buckets.list en includedPermissions y aplica el archivo. El etag del archivo debe coincidir con el actual.',
            command:
              'gcloud iam roles describe editor --project $DEVSHELL_PROJECT_ID > new-role-definition.yaml\nsed -i \'/- appengine.versions.delete/a - storage.buckets.get\\n- storage.buckets.list\' new-role-definition.yaml\ngcloud iam roles update editor --project $DEVSHELL_PROJECT_ID \\\n  --file new-role-definition.yaml',
            tip: 'Revisa el archivo con "cat new-role-definition.yaml" antes de actualizar. Si el etag cambió, vuelve a ejecutar describe.',
          },
          {
            id: 'cloudsec-l2-s8',
            stepNumber: 8,
            title: 'Actualizar un rol con flags',
            description:
              'Agrega permisos de Cloud Storage al rol viewer con --add-permissions (también existen --remove-permissions y --permissions para reemplazar la lista).',
            command:
              'gcloud iam roles update viewer --project $DEVSHELL_PROJECT_ID \\\n  --add-permissions storage.buckets.get,storage.buckets.list',
            tip: 'La respuesta muestra el nuevo etag y la lista completa de includedPermissions.',
          },
          {
            id: 'cloudsec-l2-s9',
            stepNumber: 9,
            title: 'Deshabilitar un rol personalizado',
            description:
              'Cambia la etapa del rol viewer a DISABLED. Sus vinculaciones se inactivan y no conceden permisos aunque estén asignadas.',
            command:
              'gcloud iam roles update viewer --project $DEVSHELL_PROJECT_ID \\\n  --stage DISABLED',
            tip: 'Para retirar un rol gradualmente usa la etapa DEPRECATED con un deprecation_message que indique el rol alternativo.',
          },
          {
            id: 'cloudsec-l2-s10',
            stepNumber: 10,
            title: 'Eliminar un rol personalizado',
            description:
              'Elimina el rol viewer. Las vinculaciones existentes permanecen, pero inactivas.',
            command:
              'gcloud iam roles delete viewer --project $DEVSHELL_PROJECT_ID',
            tip: 'Se puede restaurar durante 7 días; luego inicia una eliminación permanente de 30 días y el ID vuelve a estar disponible a los 37 días.',
          },
          {
            id: 'cloudsec-l2-s11',
            stepNumber: 11,
            title: 'Restaurar un rol personalizado',
            description:
              'Dentro de la ventana de 7 días, restaura el rol eliminado.',
            command:
              'gcloud iam roles undelete viewer --project $DEVSHELL_PROJECT_ID',
            tip: 'Tras restaurarlo, el rol vuelve con la etapa DISABLED que tenía; cámbiala si quieres reactivarlo.',
          },
        ],
      },
      {
        id: 'cloudsec-lab-3-593318',
        labNumber: 3,
        title: 'Service Accounts and Roles: Fundamentals',
        durationMinutes: 15,
        type: 'guided',
        description:
          'GSP199 (Skills ID 593318): crea una cuenta de servicio desde Cloud Shell y le concede roles/storage.admin; luego crea bigquery-qwiklab con roles de BigQuery, la asocia a una VM de Compute Engine y consulta un dataset público con la biblioteca cliente de Python.',
        keyConcepts: [
          'Una cuenta de servicio es una identidad de aplicaciones o VM, no de personas; sirve para conexiones seguras a las API de Google Cloud.',
          'Cada proyecto recibe automáticamente una cuenta de servicio de Compute Engine y una de App Engine, y se pueden crear hasta 98 adicionales.',
          'Una cuenta de servicio puede ser identidad (principal que recibe roles sobre un recurso) o recurso (sobre el que un usuario recibe un rol, por ejemplo para poder usarla).',
          'Hay tres tipos de roles: básicos (Owner, Editor, Viewer), predefinidos (granulares, mantenidos por Google) y personalizados.',
          'La VM usa los permisos de la cuenta de servicio asociada: bigquery-qwiklab con BigQuery Data Viewer y BigQuery User consulta datos sin credenciales en el código.',
          'No se debe quitar ni cambiar el rol de las cuentas de servicio que Google administra en el proyecto, porque los servicios de Google dependen de ellas.',
        ],
        steps: [
          {
            id: 'cloudsec-l3-s1',
            stepNumber: 1,
            title: 'Crear una cuenta de servicio',
            description:
              'En Cloud Shell crea la cuenta my-sa-123 con un nombre para mostrar. La salida confirma "Created service account [my-sa-123]".',
            command:
              'gcloud iam service-accounts create my-sa-123 --display-name "my service account"',
            tip: 'El correo resultante es my-sa-123@PROJECT_ID.iam.gserviceaccount.com; se usa como miembro en las vinculaciones IAM.',
          },
          {
            id: 'cloudsec-l3-s2',
            stepNumber: 2,
            title: 'Conceder un rol a la cuenta de servicio',
            description:
              'Vincula la cuenta de servicio como miembro del proyecto con roles/storage.admin. La salida lista las vinculaciones del proyecto, incluida la nueva.',
            command:
              'gcloud projects add-iam-policy-binding $DEVSHELL_PROJECT_ID \\\n  --member serviceAccount:my-sa-123@$DEVSHELL_PROJECT_ID.iam.gserviceaccount.com \\\n  --role roles/storage.admin \\\n  --condition=None',
            tip: 'Pulsa "Check my progress" para validar el objetivo Create and Manage Service Accounts.',
          },
          {
            id: 'cloudsec-l3-s3',
            stepNumber: 3,
            title: 'Crear la cuenta bigquery-qwiklab desde la consola',
            description:
              'En IAM y administración > Cuentas de servicio, pulsa Crear cuenta de servicio, nómbrala bigquery-qwiklab, pulsa Crear y continuar, añade los roles BigQuery Data Viewer y BigQuery User, y termina con Continuar y Listo.',
            tip: 'Estos dos roles bastan para consultar datos y ejecutar trabajos de consulta; es mínimo privilegio frente a un rol básico.',
          },
          {
            id: 'cloudsec-l3-s4',
            stepNumber: 4,
            title: 'Crear la VM bigquery-instance con esa cuenta',
            description:
              'En Compute Engine > Instancias de VM, crea la instancia bigquery-instance (serie E2, tipo e2-medium, imagen de arranque Debian). En Seguridad, selecciona bigquery-qwiklab como cuenta de servicio y pulsa Crear.',
            tip: 'Si la cuenta no aparece en la lista, escribe su nombre en el filtro. Respeta los valores exactos del panel del laboratorio.',
          },
          {
            id: 'cloudsec-l3-s5',
            stepNumber: 5,
            title: 'Conectar por SSH e instalar dependencias',
            description:
              'Conéctate a bigquery-instance con el botón SSH (puedes elegir Connect without Identity-Aware Proxy), crea un entorno virtual de Python e instala las bibliotecas necesarias.',
            command:
              'sudo apt update && sudo apt install -y python3 python3-pip python3-venv\npython3 -m venv myvenv\nsource myvenv/bin/activate\nsudo apt-get update\nsudo apt-get install -y git python3-pip\npip3 install --upgrade pip\npip3 install google-cloud-bigquery pyarrow pandas db-dtypes',
            tip: 'El manual ejecuta cada pip3 install por separado; instalarlos juntos produce el mismo resultado.',
          },
          {
            id: 'cloudsec-l3-s6',
            stepNumber: 6,
            title: 'Crear query.py con la cuenta de servicio',
            description:
              'Crea query.py con credenciales de compute_engine.Credentials (service_account_email de bigquery-qwiklab) y una consulta sobre publicdata.samples.natality que agrupa por año los nacimientos posteriores a 2000. Sustituye YOUR_SERVICE_ACCOUNT y el ID de proyecto antes de ejecutar.',
            command:
              'cat > query.py <<\'EOF\'\nfrom google.auth import compute_engine\nfrom google.cloud import bigquery\n\ncredentials = compute_engine.Credentials(\n    service_account_email=\'YOUR_SERVICE_ACCOUNT\')\n\nquery = \'\'\'\nSELECT year, COUNT(1) as num_babies\nFROM publicdata.samples.natality\nWHERE year > 2000\nGROUP BY year\n\'\'\'\n\nclient = bigquery.Client(\n    project=\'Your Project ID\',\n    credentials=credentials)\nprint(client.query(query).to_dataframe())\nEOF\nsed -i -e "s/Your Project ID/$(gcloud config get-value project)/g" query.py\nsed -i -e "s/YOUR_SERVICE_ACCOUNT/bigquery-qwiklab@$(gcloud config get-value project).iam.gserviceaccount.com/g" query.py\ncat query.py',
            tip: 'El manual genera el archivo con echo y sed; este bloque es equivalente. Verifica con cat que el correo de la cuenta y el proyecto quedaron correctos.',
          },
          {
            id: 'cloudsec-l3-s7',
            stepNumber: 7,
            title: 'Ejecutar la consulta',
            description:
              'Ejecuta el script. La aplicación usa los permisos de la cuenta de servicio asociada a la VM y devuelve una tabla con año y num_babies (ocho filas, con valores cercanos a 4 millones por año).',
            command: 'python3 query.py',
            validationRule:
              'Debe imprimir las filas year y num_babies; luego pulsa "Check my progress" en Access BigQuery using a Service Account.',
            tip: 'El orden de las filas puede variar; lo importante es que los nacimientos por año coincidan.',
          },
        ],
      },
      {
        id: 'cloudsec-lab-4-593319',
        labNumber: 4,
        title: 'VPC Network Peering',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 593319: crea una red personalizada con subred, VM y firewall en cada uno de los dos proyectos del laboratorio, configura el peering en ambos lados (peer-ab y peer-ba) y prueba la conectividad con ping a la IP interna.',
        keyConcepts: [
          'VPC Network Peering da conectividad privada entre dos redes VPC, aunque pertenezcan a proyectos u organizaciones distintas.',
          'Ventajas frente a IP externas o VPN: menor latencia, los servicios no se exponen a Internet y el tráfico por IP interna ahorra costos de salida.',
          'El peering requiere configuración en ambos lados; con un solo lado queda INACTIVE ("Waiting for the connection to be created").',
          'Cuando ambos coinciden pasa a ACTIVE: hay malla completa entre VM y acceso a puntos de balanceo interno del otro lado.',
          'Los rangos de subred de las redes emparejadas no pueden solaparse (10.0.0.0/16 y 10.8.0.0/16 en el laboratorio).',
          'Las rutas de peering son implícitas: aparecen en routes list con next hop peer-ab, sin recurso de ruta propio.',
        ],
        steps: [
          {
            id: 'cloudsec-l4-s1',
            stepNumber: 1,
            title: 'Fijar el proyecto en cada pestaña de Cloud Shell',
            description:
              'Abre dos pestañas de Cloud Shell. En la primera establece el proyecto 1 y en la segunda el proyecto 2, con los IDs del panel del laboratorio.',
            command:
              'gcloud config set project PROJECT_ID_1   # pestaña 1\ngcloud config set project PROJECT_ID_2   # pestaña 2',
            tip: 'Si te equivocas de pestaña, los recursos se crean en el proyecto equivocado y el peering no cuadra.',
          },
          {
            id: 'cloudsec-l4-s2',
            stepNumber: 2,
            title: 'Crear red, subred, VM y firewall en el proyecto A',
            description:
              'En la pestaña 1 crea network-a (modo custom), la subred network-a-subnet 10.0.0.0/16, la VM vm-a (e2-small) y la regla network-a-fw que permite tcp:22 e icmp.',
            command:
              'gcloud compute networks create network-a --subnet-mode custom\ngcloud compute networks subnets create network-a-subnet --network network-a \\\n  --range 10.0.0.0/16 --region REGION_1\ngcloud compute instances create vm-a --zone ZONE_1 --network network-a \\\n  --subnet network-a-subnet --machine-type e2-small\ngcloud compute firewall-rules create network-a-fw --network network-a --allow tcp:22,icmp',
            tip: 'Pulsa "Check my progress" para validar el objetivo de la red del proyecto A.',
          },
          {
            id: 'cloudsec-l4-s3',
            stepNumber: 3,
            title: 'Crear red, subred, VM y firewall en el proyecto B',
            description:
              'En la pestaña 2 repite el patrón con network-b, la subred network-b-subnet 10.8.0.0/16, la VM vm-b y la regla network-b-fw.',
            command:
              'gcloud compute networks create network-b --subnet-mode custom\ngcloud compute networks subnets create network-b-subnet --network network-b \\\n  --range 10.8.0.0/16 --region REGION_2\ngcloud compute instances create vm-b --zone ZONE_2 --network network-b \\\n  --subnet network-b-subnet --machine-type e2-small\ngcloud compute firewall-rules create network-b-fw --network network-b --allow tcp:22,icmp',
            tip: 'Los rangos no deben solaparse: 10.0.0.0/16 frente a 10.8.0.0/16.',
          },
          {
            id: 'cloudsec-l4-s4',
            stepNumber: 4,
            title: 'Configurar el peering desde network-a',
            description:
              'En la consola, con el proyecto 1 seleccionado, abre Red de VPC > Intercambio de tráfico entre redes de VPC > Crear conexión. Nombre peer-ab, red network-a, y en "Peered VPC network" elige En otro proyecto con el ID del proyecto 2 y la red network-b. El estado queda INACTIVE.',
            tip: 'Mientras el otro lado no exista verás "Waiting for the connection to be created by network-b".',
          },
          {
            id: 'cloudsec-l4-s5',
            stepNumber: 5,
            title: 'Configurar el peering desde network-b y revisar rutas',
            description:
              'Con el proyecto 2 seleccionado crea peer-ba apuntando a network-a en el proyecto 1. Ambos pasan a ACTIVE. En Cloud Shell del proyecto 1 lista las rutas y busca la de 10.8.0.0/16 con next hop peer-ab.',
            command: 'gcloud compute routes list --project PROJECT_ID_1',
            tip: 'Las rutas de peering son implícitas y no tienen recurso de ruta propio.',
          },
          {
            id: 'cloudsec-l4-s6',
            stepNumber: 6,
            title: 'Probar la conectividad entre vm-b y vm-a',
            description:
              'En el proyecto 1 copia la IP interna de vm-a. En el proyecto 2 abre SSH en vm-b y ejecuta ping contra esa IP; debe responder.',
            command: 'ping -c 3 INTERNAL_IP_OF_VM_A',
            validationRule:
              'El ping desde vm-b a la IP interna de vm-a recibe respuesta.',
            tip: 'Si no responde, confirma que ambos peerings están ACTIVE y que network-a-fw permite icmp.',
          },
        ],
      },
      {
        id: 'cloudsec-lab-5-593320',
        labNumber: 5,
        title: 'Authenticate Users with Identity-Aware Proxy',
        durationMinutes: 60,
        type: 'guided',
        description:
          'Skills ID 593320: despliega en Cloud Run una app en Python, la protege con IAP, lee la identidad del usuario desde las cabeceras que IAP añade, demuestra que pueden falsificarse si IAP se desactiva y las verifica con la aserción JWT firmada.',
        keyConcepts: [
          'IAP intercepta las solicitudes web, autentica al usuario con Google Identity y solo deja pasar a quienes tengan el rol de acceso.',
          'Para restringir el acceso a usuarios elegidos no hay que cambiar la aplicación.',
          'IAP añade las cabeceras X-Goog-Authenticated-User-Email y X-Goog-Authenticated-User-ID, con prefijo accounts.google.com:.',
          'Sin verificación criptográfica, un curl con una cabecera falsa suplanta la identidad cuando IAP está apagado o se evita.',
          'X-Goog-IAP-JWT-Assertion contiene los datos de identidad firmados (ES256); la app valida firma y audiencia (IAP_AUDIENCE = Client ID).',
          'El agente de servicio de IAP necesita roles/run.invoker sobre el servicio de Cloud Run.',
        ],
        steps: [
          {
            id: 'cloudsec-l5-s1',
            stepNumber: 1,
            title: 'Descargar el código de la práctica',
            description:
              'En Cloud Shell copia el zip del laboratorio desde el bucket del proyecto, descomprímelo y entra a la carpeta. Cada paso del laboratorio tiene su subcarpeta.',
            command:
              'gcloud storage cp gs://PROJECT_ID-bucket/user-authentication-with-iap.zip .\nunzip user-authentication-with-iap.zip\ncd user-authentication-with-iap',
            tip: 'Sustituye PROJECT_ID por el ID del panel del laboratorio.',
          },
          {
            id: 'cloudsec-l5-s2',
            stepNumber: 2,
            title: 'Desplegar la app 1-HelloWorld en Cloud Run',
            description:
              'Entra a 1-HelloWorld, revisa los archivos (app Python, plantillas y requirements.txt) sin modificarlos y despliega permitiendo acceso sin autenticar por ahora. Acepta habilitar APIs y crear el repositorio de Artifact Registry si se solicita.',
            command:
              'cd 1-HelloWorld\ngcloud run deploy user-auth-lab --source . --allow-unauthenticated --region=REGION\ngcloud run services describe user-auth-lab --region=REGION --format=\'value(status.url)\'',
            tip: 'La segunda orden imprime la URL del servicio; ábrela en una pestaña nueva.',
          },
          {
            id: 'cloudsec-l5-s3',
            stepNumber: 3,
            title: 'Activar IAP y autorizar a tu usuario',
            description:
              'En Seguridad > Identity-Aware Proxy activa el interruptor del servicio de Cloud Run. Recarga la app: se deniega el acceso. Selecciona el servicio, añade tu correo de estudiante como principal con el rol IAP-secured Web App User y vuelve a cargar.',
            tip: 'El cambio tarda cerca de un minuto. Si sigue denegado, abre la URL con /_gcp_iap/clear_login_cookie al final y vuelve a iniciar sesión.',
          },
          {
            id: 'cloudsec-l5-s4',
            stepNumber: 4,
            title: 'Leer la identidad del usuario (2-HelloUser)',
            description:
              'Cambia a 2-HelloUser y vuelve a desplegar. La app lee las cabeceras X-Goog-Authenticated-User-Email y X-Goog-Authenticated-User-ID y las muestra; ambas llevan el prefijo accounts.google.com:.',
            command:
              'cd ~/user-authentication-with-iap/2-HelloUser\ngcloud run deploy user-auth-lab --source . --region=REGION',
            tip: 'Refresca la página si aún no ves tu correo e ID persistente.',
          },
          {
            id: 'cloudsec-l5-s5',
            stepNumber: 5,
            title: 'Apagar IAP y demostrar la suplantación',
            description:
              'Desactiva IAP en el servicio y refresca: la app ya no muestra datos. Desde Cloud Shell envía una cabecera falsa con curl y comprueba que la app la acepta ("Hello, totally fake email!").',
            command:
              'curl --max-time 10 -X GET YOUR_URL -H "X-Goog-Authenticated-User-Email: totally fake email"',
            tip: 'La app no puede saber si IAP fue apagado o evitado; por eso existe la verificación criptográfica.',
          },
          {
            id: 'cloudsec-l5-s6',
            stepNumber: 6,
            title: 'Desplegar la versión con verificación (3-HelloVerifiedUser)',
            description:
              'En la página de IAP copia el Client ID del servicio (acciones > Get OAuth client). Despliega 3-HelloVerifiedUser con la variable IAP_AUDIENCE igual a ese valor. La app decodifica la cabecera X-Goog-IAP-JWT-Assertion con ES256, las claves públicas de Google y la audiencia.',
            command:
              'cd ~/user-authentication-with-iap/3-HelloVerifiedUser\ngcloud run deploy user-auth-lab --source . --set-env-vars IAP_AUDIENCE="YOUR_CLIENT_ID" --region=REGION',
            tip: 'Con IAP apagado la página debe mostrar datos vacíos o inválidos, porque nadie puede firmar sin las claves privadas de Google.',
          },
          {
            id: 'cloudsec-l5-s7',
            stepNumber: 7,
            title: 'Reactivar IAP y permitir al agente de servicio invocar Cloud Run',
            description:
              'Activa IAP otra vez y concede roles/run.invoker al agente de servicio de IAP (service-NUMERO_PROYECTO@gcp-sa-iap.iam.gserviceaccount.com). Refresca la página: ahora se muestran el correo y el ID verificados, sin el prefijo accounts.google.com:.',
            command:
              'gcloud run services add-iam-policy-binding user-auth-lab \\\n  --member="serviceAccount:service-$(gcloud projects describe PROJECT_ID --format=\'value(projectNumber)\')@gcp-sa-iap.iam.gserviceaccount.com" \\\n  --role="roles/run.invoker" \\\n  --region=REGION',
            validationRule:
              'La página muestra el correo y el ID verificados criptográficamente.',
            tip: 'Si IAP se apaga o se evita, los datos verificados faltan o son inválidos.',
          },
        ],
      },
      {
        id: 'cloudsec-lab-6-593321',
        labNumber: 6,
        title: 'Getting Started with Cloud KMS',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 593321: crea un bucket, un KeyRing y una CryptoKey, cifra y descifra un archivo con la API REST de KMS, concede permisos IAM, cifra por lotes un directorio, lo sube a Cloud Storage y revisa los registros de auditoría.',
        keyConcepts: [
          'Cloud KMS es el servicio de administración de claves criptográficas de Google Cloud.',
          'Jerarquía: proyecto > ubicación > KeyRing > CryptoKey; los KeyRings agrupan claves (por ejemplo por entorno).',
          'cloudkms.admin administra los recursos (crear, modificar, deshabilitar, destruir claves); cloudkms.cryptoKeyEncrypterDecrypter solo permite cifrar y descifrar.',
          'Los permisos se heredan hacia abajo: un rol en el KeyRing aplica a sus CryptoKeys; ser admin no permite cifrar sin el rol de usar la clave.',
          'La API encrypt exige el texto en base64 y devuelve un ciphertext distinto en cada llamada; el descifrado no necesita indicar la versión de la clave.',
          'Cloud Audit Logs (Admin Activity y Data Access) responden quién hizo qué, dónde y cuándo con las claves.',
        ],
        steps: [
          {
            id: 'cloudsec-l6-s1',
            stepNumber: 1,
            title: 'Crear el bucket del laboratorio',
            description:
              'Define la variable con el nombre del bucket (PROJECT_ID-kms_lab) y créalo. Esto comprueba que gcloud storage funciona y que tienes permiso de escritura.',
            command:
              'BUCKET_NAME="PROJECT_ID-kms_lab"\ngcloud storage buckets create gs://${BUCKET_NAME}',
            tip: 'Pulsa "Check my progress" para validar la creación del bucket.',
          },
          {
            id: 'cloudsec-l6-s2',
            stepNumber: 2,
            title: 'Revisar los datos de ejemplo',
            description:
              'Descarga 1.txt del bucket de datos del laboratorio y muéstralo. Es un documento financiero ficticio en texto plano.',
            command:
              'gcloud storage cp gs://${GOOGLE_CLOUD_PROJECT}-kms-lab-data/finance-dept/inbox/1.txt .\ncat 1.txt',
            tip: 'La salida esperada es "Content: This is a sample financial document for encryption (File 1)."',
          },
          {
            id: 'cloudsec-l6-s3',
            stepNumber: 3,
            title: 'Habilitar Cloud KMS',
            description:
              'El entorno ya lo tiene habilitado; el comando lo verifica y no produce salida.',
            command: 'gcloud services enable cloudkms.googleapis.com',
            tip: 'Normalmente primero hay que habilitar la API de cada servicio que se vaya a usar.',
          },
          {
            id: 'cloudsec-l6-s4',
            stepNumber: 4,
            title: 'Crear el KeyRing y la CryptoKey',
            description:
              'Crea el KeyRing labkey en la ubicación global y la clave qwiklab con propósito de cifrado simétrico.',
            command:
              'KEYRING_NAME=labkey\nCRYPTOKEY_NAME=qwiklab\ngcloud kms keyrings create $KEYRING_NAME --location global\ngcloud kms keys create $CRYPTOKEY_NAME --location global \\\n  --keyring $KEYRING_NAME \\\n  --purpose encryption',
            tip: 'Puedes verlos en Seguridad > Administración de claves de la consola.',
          },
          {
            id: 'cloudsec-l6-s5',
            stepNumber: 5,
            title: 'Cifrar y descifrar 1.txt con la API REST',
            description:
              'Codifica el archivo en base64, llama a :encrypt, guarda el ciphertext en 1.encrypted, verifica con :decrypt y sube el archivo cifrado al bucket.',
            command:
              'set -o pipefail\nPLAINTEXT=$(cat 1.txt | base64 -w0)\ncurl --max-time 10 -fsS "https://cloudkms.googleapis.com/v1/projects/$DEVSHELL_PROJECT_ID/locations/global/keyRings/$KEYRING_NAME/cryptoKeys/$CRYPTOKEY_NAME:encrypt" \\\n  -d "{\\"plaintext\\":\\"$PLAINTEXT\\"}" \\\n  -H "Authorization:Bearer $(gcloud auth application-default print-access-token)" \\\n  -H "Content-Type:application/json" | jq .ciphertext -r > 1.encrypted\ncurl --max-time 10 -fsS "https://cloudkms.googleapis.com/v1/projects/$DEVSHELL_PROJECT_ID/locations/global/keyRings/$KEYRING_NAME/cryptoKeys/$CRYPTOKEY_NAME:decrypt" \\\n  -d "{\\"ciphertext\\":\\"$(cat 1.encrypted)\\"}" \\\n  -H "Authorization:Bearer $(gcloud auth application-default print-access-token)" \\\n  -H "Content-Type:application/json" | jq .plaintext -r | base64 -d\ngcloud storage cp 1.encrypted gs://${BUCKET_NAME}',
            tip: 'El manual usa curl -v; aquí se usa -s para silenciar el detalle. Encrypt devuelve un resultado distinto cada vez aunque el texto y la clave sean los mismos.',
          },
          {
            id: 'cloudsec-l6-s6',
            stepNumber: 6,
            title: 'Configurar permisos IAM de KMS',
            description:
              'Obtén el usuario actual y concédele en el KeyRing el rol de administrar (cloudkms.admin) y el de usar las claves (cloudkms.cryptoKeyEncrypterDecrypter). Puedes ver los permisos en el panel de información del KeyRing.',
            command:
              'USER_EMAIL=$(gcloud auth list --limit=1 2>/dev/null | grep \'@\' | awk \'{print $2}\')\ngcloud kms keyrings add-iam-policy-binding $KEYRING_NAME \\\n  --location global --member user:$USER_EMAIL --role roles/cloudkms.admin\ngcloud kms keyrings add-iam-policy-binding $KEYRING_NAME \\\n  --location global --member user:$USER_EMAIL --role roles/cloudkms.cryptoKeyEncrypterDecrypter',
            tip: 'Administrar claves no autoriza a cifrar o descifrar: son permisos distintos.',
          },
          {
            id: 'cloudsec-l6-s7',
            stepNumber: 7,
            title: 'Respaldar un directorio completo cifrado',
            description:
              'Copia la carpeta finance-dept, cifra cada archivo con un bucle que llama a :encrypt y sube los .encrypted a gs://BUCKET/finance-dept/inbox.',
            command:
              'set -o pipefail\ngcloud storage cp -r gs://${GOOGLE_CLOUD_PROJECT}-kms-lab-data/finance-dept .\nMYDIR=finance-dept\nFILES=$(find $MYDIR -type f -not -name "*.encrypted")\nfor file in $FILES; do\n  PLAINTEXT=$(cat $file | base64 -w0)\n  curl --max-time 10 -fsS "https://cloudkms.googleapis.com/v1/projects/$DEVSHELL_PROJECT_ID/locations/global/keyRings/$KEYRING_NAME/cryptoKeys/$CRYPTOKEY_NAME:encrypt" \\\n    -d "{\\"plaintext\\":\\"$PLAINTEXT\\"}" \\\n    -H "Authorization:Bearer $(gcloud auth application-default print-access-token)" \\\n    -H "Content-Type:application/json" | jq .ciphertext -r > $file.encrypted\ndone\ngcloud storage cp finance-dept/inbox/*.encrypted gs://${BUCKET_NAME}/finance-dept/inbox',
            tip: 'Cloud Storage ofrece cifrado con claves administradas por el cliente (CMEK) con rotación; este ejemplo es solo demostrativo.',
          },
          {
            id: 'cloudsec-l6-s8',
            stepNumber: 8,
            title: 'Revisar Cloud Audit Logs',
            description:
              'En el Explorador de registros revisa los registros de creación y modificación del KeyRing. Admin Activity y Data Access responden quién hizo qué, dónde y cuándo.',
            tip: 'Esta práctica incluye además una pregunta de conocimiento en el laboratorio; respóndela tú.',
          },
        ],
      },
      {
        id: 'cloudsec-lab-7-593322',
        labNumber: 7,
        title: 'Setting up a Private Kubernetes Cluster',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 593322: crea un clúster GKE privado con subred automática, habilita redes autorizadas del maestro, verifica que los nodos no tienen IP externas, elimina el clúster y crea otro con subred personalizada y rangos secundarios.',
        keyConcepts: [
          'En un clúster privado el plano de control no es accesible desde Internet y los nodos solo tienen IP privadas.',
          'Requiere --enable-private-nodes, un CIDR /28 para el maestro (--master-ipv4-cidr) y alias de IP (--enable-ip-alias).',
          'Con --create-subnetwork "" GKE crea la subred, con rangos secundarios para pods y servicios.',
          'Private Google Access permite que nodos sin IP pública lleguen a las API y servicios de Google.',
          'Por defecto solo acceden al maestro los rangos de la subred y el secundario de pods; el resto se autoriza con --master-authorized-networks.',
          'Una subred personalizada necesita rango primario y dos secundarios (pods y servicios), creados con --secondary-range.',
        ],
        steps: [
          {
            id: 'cloudsec-l7-s1',
            stepNumber: 1,
            title: 'Fijar región y zona',
            description:
              'Define la zona de cómputo y las variables REGION y ZONE con los valores del panel del laboratorio.',
            command:
              'gcloud config set compute/zone ZONE\nexport REGION=REGION\nexport ZONE=ZONE',
            tip: 'En Cloud Shell debes repetirlo en cada sesión o reconexión.',
          },
          {
            id: 'cloudsec-l7-s2',
            stepNumber: 2,
            title: 'Crear el clúster privado con subred automática',
            description:
              'Crea private-cluster con nodos privados, CIDR de maestro 172.16.0.16/28, alias de IP y subred creada automáticamente.',
            command:
              'gcloud beta container clusters create private-cluster \\\n  --enable-private-nodes \\\n  --master-ipv4-cidr 172.16.0.16/28 \\\n  --enable-ip-alias \\\n  --create-subnetwork "" \\\n  --machine-type e2-medium',
            tip: 'Pulsa "Check my progress" para validar el clúster privado.',
          },
          {
            id: 'cloudsec-l7-s3',
            stepNumber: 3,
            title: 'Revisar la subred y sus rangos secundarios',
            description:
              'Lista las subredes de la red default, localiza gke-private-cluster-subnet-XXXX y descríbela. Verás el rango primario (nodos), los secundarios de pods y servicios, y privateIpGoogleAccess: true.',
            command:
              'gcloud compute networks subnets list --network default\ngcloud compute networks subnets describe SUBNET_NAME --region=$REGION',
            tip: 'Private Google Access permite a los nodos sin IP externa hablar con las API de Google.',
          },
          {
            id: 'cloudsec-l7-s4',
            stepNumber: 4,
            title: 'Crear la VM de origen y autorizar su IP externa',
            description:
              'Crea source-instance con alcance cloud-platform, obtén su natIP y autorízala como red del maestro con máscara /32.',
            command:
              'gcloud compute instances create source-instance --zone=$ZONE --machine-type=e2-medium --scopes \'https://www.googleapis.com/auth/cloud-platform\'\ngcloud compute instances describe source-instance --zone=$ZONE | grep natIP\ngcloud container clusters update private-cluster \\\n  --enable-master-authorized-networks \\\n  --master-authorized-networks MY_EXTERNAL_IP/32',
            tip: 'Un /32 autoriza una única IP; en producción usa el CIDR de tu red.',
          },
          {
            id: 'cloudsec-l7-s5',
            stepNumber: 5,
            title: 'Verificar que los nodos no tienen IP externa',
            description:
              'Conéctate por SSH a source-instance, instala kubectl y el plugin de autenticación, obtén credenciales y revisa que los nodos solo tienen InternalIP.',
            command:
              'gcloud compute ssh source-instance --zone=$ZONE\nsudo apt-get install kubectl\nsudo apt-get install google-cloud-cli-gke-gcloud-auth-plugin\ngcloud container clusters get-credentials private-cluster --zone=$ZONE\nkubectl get nodes --output yaml | grep -A4 addresses\nkubectl get nodes --output wide\nexit',
            validationRule:
              'La columna EXTERNAL-IP aparece vacía y solo se ven direcciones InternalIP.',
            tip: 'Si falla, comprueba que ZONE está exportada en esa sesión SSH.',
          },
          {
            id: 'cloudsec-l7-s6',
            stepNumber: 6,
            title: 'Eliminar el clúster',
            description:
              'Borra private-cluster para crear el siguiente con subred personalizada.',
            command: 'gcloud container clusters delete private-cluster --zone=$ZONE',
            tip: 'Pulsa "Check my progress" para validar la limpieza.',
          },
          {
            id: 'cloudsec-l7-s7',
            stepNumber: 7,
            title: 'Crear la subred personalizada',
            description:
              'Crea my-subnet (10.0.4.0/22) con Private Google Access y dos rangos secundarios: my-svc-range 10.0.32.0/20 y my-pod-range 10.4.0.0/14.',
            command:
              'gcloud compute networks subnets create my-subnet \\\n  --network default \\\n  --range 10.0.4.0/22 \\\n  --enable-private-ip-google-access \\\n  --region=$REGION \\\n  --secondary-range my-svc-range=10.0.32.0/20,my-pod-range=10.4.0.0/14',
            tip: 'Los rangos secundarios no deben solaparse con otros rangos de la red.',
          },
          {
            id: 'cloudsec-l7-s8',
            stepNumber: 8,
            title: 'Crear private-cluster2 sobre esa subred y autorizar la VM',
            description:
              'Crea el clúster con --subnetwork y los nombres de los rangos secundarios (maestro 172.16.0.32/28), autoriza la IP de source-instance y verifica desde SSH que los nodos no tienen IP externa.',
            command:
              'gcloud beta container clusters create private-cluster2 \\\n  --enable-private-nodes \\\n  --enable-ip-alias \\\n  --master-ipv4-cidr 172.16.0.32/28 \\\n  --subnetwork my-subnet \\\n  --services-secondary-range-name my-svc-range \\\n  --cluster-secondary-range-name my-pod-range \\\n  --zone=$ZONE \\\n  --machine-type e2-medium\ngcloud container clusters update private-cluster2 \\\n  --enable-master-authorized-networks \\\n  --zone=$ZONE \\\n  --master-authorized-networks MY_EXTERNAL_IP/32',
            validationRule:
              'Desde source-instance, get-credentials de private-cluster2 y kubectl get nodes muestran nodos sin IP externa.',
            tip: 'Cada bloque tiene su "Check my progress"; no los omitas.',
          },
        ],
      },
      {
        id: 'cloudsec-lab-8-593323',
        labNumber: 8,
        title: 'Implement Cloud Security Fundamentals on Google Cloud: Challenge Lab (GSP342)',
        durationMinutes: 90,
        type: 'challenge',
        description:
          'Skills ID 593323 (manual actualizado el 9 de noviembre de 2026): escenario del equipo Orca de Jooli Inc. Debes desplegar un clúster GKE privado con una cuenta de servicio de mínimo privilegio y validarlo desde orca-jumphost. Se califica automáticamente y exige completar las cinco tareas dentro del tiempo. Los valores concretos (proyecto, región, zona, rol, cuenta, nombre del clúster) cambian en cada sesión: esta guía usa marcadores en mayúsculas.',
        keyConcepts: [
          'Tarea 1: revisar el rol personalizado precreado (no se crea con gcloud iam roles create) y anotar su ruta projects/PROJECT_ID/roles/ROL.',
          'Tarea 2: confirmar que la cuenta de servicio dedicada ya existe; no se crea.',
          'Tarea 3: vincular roles/monitoring.viewer, roles/monitoring.metricWriter, roles/logging.logWriter y el rol personalizado a esa cuenta, usando --condition=None.',
          'Tarea 4: clúster GKE Standard zonal, 1 nodo, pd-standard de 50 GB, en orca-build-vpc / orca-build-subnet, con nodos privados, endpoint privado, alias IP y redes autorizadas.',
          'Tarea 5: desde orca-jumphost, con --internal-ip y gke-gcloud-auth-plugin, desplegar hello-server con kubectl.',
          'Todos los objetos nuevos llevan el prefijo orca- y se usan la región y la zona del panel; los valores concretos cambian en cada sesión.',
        ],
        steps: [
          {
            id: 'cloudsec-l8-s1',
            stepNumber: 1,
            title: 'Abrir Cloud Shell y anotar los valores del panel',
            description:
              'Inicia el laboratorio y copia del panel el Project ID, la región, la zona, el nombre del rol personalizado, el correo de la cuenta de servicio y el nombre del clúster. Todos los objetos nuevos deben llevar el prefijo orca-.',
            command:
              'gcloud config list project\ngcloud config set compute/region REGION\ngcloud config set compute/zone ZONE',
            tip: 'Los valores cambian en cada sesión: reemplaza REGION, ZONE y los demás marcadores por los de tu panel.',
          },
          {
            id: 'cloudsec-l8-s2',
            stepNumber: 2,
            title: 'Tarea 1: revisar el rol personalizado',
            description:
              'El rol ya existe: no ejecutes gcloud iam roles create. Descríbelo y confirma que incluye storage.buckets.get, storage.objects.get, storage.objects.list, storage.objects.update y storage.objects.create. Anota la ruta completa projects/PROJECT_ID/roles/ROL.',
            command:
              'gcloud iam roles describe CUSTOM_SECURITY_ROLE --project=PROJECT_ID',
            validationRule:
              'includedPermissions lista los cinco permisos de Cloud Storage.',
            tip: 'Pulsa Check my progress tras confirmar el rol.',
          },
          {
            id: 'cloudsec-l8-s3',
            stepNumber: 3,
            title: 'Tarea 2: verificar la cuenta de servicio del clúster',
            description:
              'La cuenta de servicio dedicada también está precreada: no ejecutes gcloud iam service-accounts create. Confirma que existe antes de vincularle roles.',
            command:
              'gcloud iam service-accounts list',
            validationRule:
              'Aparece SERVICE_ACCOUNT@PROJECT_ID.iam.gserviceaccount.com.',
            tip: 'Pulsa Check my progress tras confirmarla.',
          },
          {
            id: 'cloudsec-l8-s4',
            stepNumber: 4,
            title: 'Tarea 3: vincular los cuatro roles a la cuenta de servicio',
            description:
              'Vincula a nivel de proyecto los tres roles integrados de monitoreo y logging más el rol personalizado. Para el rol personalizado usa la ruta completa projects/PROJECT_ID/roles/ROL, no roles/ROL. Agrega --condition=None porque la política del proyecto tiene vinculaciones condicionales.',
            command:
              'for ROLE in roles/monitoring.viewer roles/monitoring.metricWriter roles/logging.logWriter projects/PROJECT_ID/roles/CUSTOM_SECURITY_ROLE; do\n  gcloud projects add-iam-policy-binding PROJECT_ID \\\n    --member="serviceAccount:SERVICE_ACCOUNT@PROJECT_ID.iam.gserviceaccount.com" \\\n    --role="$ROLE" --condition=None\ndone',
            validationRule:
              'gcloud projects get-iam-policy PROJECT_ID muestra los cuatro roles para la cuenta.',
            tip: 'Usar roles/ROL_PERSONALIZADO devuelve INVALID_ARGUMENT: el prefijo roles/ es solo de roles predefinidos.',
          },
          {
            id: 'cloudsec-l8-s5',
            stepNumber: 5,
            title: 'Obtener la IP interna de orca-jumphost',
            description:
              'Necesitas la IP interna de la VM para autorizarla en el clúster con máscara /32. El clúster usa endpoint privado, así que solo se administra desde la VPC mediante la jumphost.',
            command:
              'gcloud compute instances describe orca-jumphost --zone=ZONE \\\n  --format="get(networkInterfaces[0].networkIP)"',
            tip: 'Usa /32 para autorizar únicamente esa instancia.',
          },
          {
            id: 'cloudsec-l8-s6',
            stepNumber: 6,
            title: 'Tarea 4: crear el clúster privado',
            description:
              'Crea un clúster GKE Standard zonal (no Autopilot ni regional) con 1 nodo, disco pd-standard de 50 GB, en orca-build-vpc y orca-build-subnet, con la cuenta de servicio dedicada. Habilita nodos privados, endpoint privado, alias IP y redes autorizadas con la IP de la jumphost y un rango /28 para el plano de control.',
            command:
              'gcloud container clusters create CLUSTER_NAME \\\n  --zone=ZONE \\\n  --num-nodes=1 --disk-type=pd-standard --disk-size=50 \\\n  --network=orca-build-vpc --subnetwork=orca-build-subnet \\\n  --service-account=SERVICE_ACCOUNT@PROJECT_ID.iam.gserviceaccount.com \\\n  --enable-master-authorized-networks \\\n  --master-authorized-networks=JUMPHOST_INTERNAL_IP/32 \\\n  --enable-ip-alias --enable-private-nodes --enable-private-endpoint \\\n  --master-ipv4-cidr=172.16.0.0/28',
            validationRule:
              'Pulsa Check my progress cuando el clúster esté en estado RUNNING.',
            tip: 'El nombre del clúster lleva prefijo orca-. Evita Autopilot, regional o los 3 nodos por defecto: pueden agotar la cuota.',
          },
          {
            id: 'cloudsec-l8-s7',
            stepNumber: 7,
            title: 'Tarea 5: conectar a orca-jumphost e instalar el plugin de autenticación',
            description:
              'Entra por SSH a la jumphost con las credenciales preconfiguradas de la VM (no ejecutes gcloud auth login dentro). Instala kubectl y gke-gcloud-auth-plugin, activa USE_GKE_GCLOUD_AUTH_PLUGIN y obtén credenciales con --internal-ip.',
            command:
              'gcloud compute ssh orca-jumphost --zone=ZONE\n# Dentro de orca-jumphost:\nsudo apt-get update && sudo apt-get install -y kubectl google-cloud-cli-gke-gcloud-auth-plugin\necho "export USE_GKE_GCLOUD_AUTH_PLUGIN=True" >> ~/.bashrc\nsource ~/.bashrc\ngcloud container clusters get-credentials CLUSTER_NAME --internal-ip --project=PROJECT_ID --zone ZONE',
            tip: 'Sin --internal-ip no se alcanza el endpoint privado desde la jumphost.',
          },
          {
            id: 'cloudsec-l8-s8',
            stepNumber: 8,
            title: 'Tarea 5: desplegar la aplicación de prueba',
            description:
              'Desde orca-jumphost despliega la aplicación demo, que escucha en el puerto 8080, y verifica que el pod quede en ejecución. Pulsa Check my progress.',
            command:
              'kubectl create deployment hello-server --image=gcr.io/google-samples/hello-app:1.0\nkubectl get pods',
            validationRule:
              'kubectl get pods muestra hello-server en Running.',
            tip: 'Si kubectl no conecta, revisa que la IP interna esté en las redes autorizadas y que el plugin esté instalado.',
          },
        ],
      },
    ],
    healthCheckRanges: [],
    examTraps: [
      {
        trap: 'Esperar que un rol personalizado se actualice solo con nuevos permisos',
        solution:
          'Google mantiene los roles predefinidos; los roles personalizados no se actualizan automáticamente y debes añadir los permisos nuevos tú mismo.',
      },
      {
        trap: 'Creer que eliminar o deshabilitar un rol personalizado borra sus vinculaciones',
        solution:
          'Las vinculaciones permanecen pero quedan inactivas; el rol eliminado se puede restaurar con undelete durante 7 días.',
      },
      {
        trap: 'Actualizar un rol personalizado sin considerar el etag',
        solution:
          'El etag protege contra sobrescrituras concurrentes: obtén la definición vigente con describe y reutiliza su etag al actualizar con --file.',
      },
      {
        trap: 'Confundir roles/viewer con roles/storage.objectViewer',
        solution:
          'roles/viewer concede lectura amplia de recursos del proyecto; roles/storage.objectViewer se limita a lectura de objetos dentro del alcance donde se asigna.',
      },
      {
        trap: 'Asumir que un cambio de IAM es instantáneo',
        solution:
          'La evaluación de políticas es eventualmente consistente: espera hasta 80 segundos (o dos minutos según el laboratorio) antes de concluir que una revocación no funcionó.',
      },
      {
        trap: 'Usar una identidad Viewer para modificar la política del proyecto',
        solution:
          'Se requiere resourcemanager.projects.setIamPolicy; en este laboratorio Username 1 (Owner) administra IAM y Username 2 verifica el acceso limitado.',
      },
      {
        trap: 'Tratar la cuenta de servicio solo como identidad',
        solution:
          'También es un recurso: puedes dar a un usuario un rol sobre la cuenta de servicio para controlar quién puede usarla o arrancar la VM que corre con ella.',
      },
      {
        trap: 'Dar roles amplios (Editor u Owner) a la cuenta de servicio de una VM',
        solution:
          'Asigna roles predefinidos mínimos, como BigQuery Data Viewer y BigQuery User para consultar datos.',
      },
      {
        trap: 'Quitar o cambiar el rol de las cuentas de servicio administradas por Google',
        solution:
          'Los servicios de Google dependen de ellas; no elimines ni modifiques su rol en el proyecto.',
      },
      {
        trap: 'Configurar el peering solo en una de las dos redes',
        solution:
          'El peering requiere configuración en ambos lados; con uno solo queda INACTIVE y no se intercambian rutas.',
      },
      {
        trap: 'Emparejar redes con rangos de subred solapados',
        solution:
          'Los rangos IP de las redes emparejadas no pueden solaparse; planifica CIDR distintos (10.0.0.0/16 y 10.8.0.0/16).',
      },
      {
        trap: 'Confiar en las cabeceras X-Goog-Authenticated-User-* sin verificarlas',
        solution:
          'Si IAP se apaga o se evita, cualquiera puede enviar esas cabeceras; verifica la aserción X-Goog-IAP-JWT-Assertion (firma y audiencia).',
      },
      {
        trap: 'Pensar que cloudkms.admin permite cifrar y descifrar',
        solution:
          'Administrar claves y usarlas son permisos separados; para cifrar se necesita cloudkms.cryptoKeyEncrypterDecrypter.',
      },
      {
        trap: 'Enviar texto plano a la API encrypt de KMS',
        solution:
          'El plaintext debe ir codificado en base64 y, al descifrar, debes decodificar el resultado de base64.',
      },
      {
        trap: 'Olvidar autorizar tu IP en un clúster GKE privado',
        solution:
          'El maestro no es público: autoriza rangos con --master-authorized-networks (un /32 para una IP) o no podrás usar kubectl desde fuera.',
      },
      {
        trap: 'Usar una máscara distinta de /28 para el CIDR del maestro',
        solution:
          'El rango del plano de control privado debe ser un bloque /28 que no solape con otros rangos de la VPC.',
      },
    ],
    quiz: [
      {
        id: 'cloudsec-q1',
        question:
          '¿Qué permiso explica que Username 2, con roles/viewer, no pueda conceder roles desde IAM?',
        options: [
          'storage.objects.list',
          'resourcemanager.projects.setIamPolicy',
          'compute.instances.start',
          'iam.serviceAccounts.actAs',
        ],
        correctIndex: 1,
        explanation:
          'Cambiar la política IAM requiere resourcemanager.projects.setIamPolicy, que no forma parte del rol Viewer.',
      },
      {
        id: 'cloudsec-q2',
        question:
          'Después de retirar roles/viewer, ¿qué rol permite a Username 2 leer objetos de Cloud Storage con menor privilegio?',
        options: [
          'roles/editor',
          'roles/owner',
          'roles/storage.objectViewer',
          'roles/browser',
        ],
        correctIndex: 2,
        explanation:
          'Storage Object Viewer ofrece permisos de lectura de objetos en Cloud Storage sin restaurar el rol Viewer a nivel de proyecto.',
      },
      {
        id: 'cloudsec-q3',
        question:
          '¿Qué debes hacer si la consola todavía permite acceso inmediatamente después de revocar Viewer?',
        options: [
          'Asignar Owner y quitarlo enseguida',
          'Esperar la propagación de IAM y volver a verificar',
          'Eliminar el proyecto',
          'Cambiar la región del bucket',
        ],
        correctIndex: 1,
        explanation:
          'Los cambios de política pueden tardar hasta 80 segundos en propagarse; el laboratorio recomienda esperar hasta dos minutos antes de volver a comprobar.',
      },
      {
        id: 'cloudsec-q4',
        question:
          '¿Qué describe mejor roles/browser frente a roles/viewer?',
        options: [
          'Browser permite explorar la jerarquía, pero no ver los recursos internos del proyecto.',
          'Browser permite modificar recursos y Viewer los elimina.',
          'Ambos conceden administración de políticas IAM.',
          'Viewer solo permite iniciar VMs.',
        ],
        correctIndex: 0,
        explanation:
          'roles/browser se limita a explorar la jerarquía de recursos; roles/viewer permite acciones de lectura sobre recursos existentes.',
      },
      {
        id: 'cloudsec-q5',
        question:
          '¿Qué comando crea un rol personalizado a nivel de proyecto a partir de un archivo YAML?',
        options: [
          'gcloud iam roles create editor --project $DEVSHELL_PROJECT_ID --file role-definition.yaml',
          'gcloud iam list-grantable-roles role-definition.yaml',
          'gcloud projects add-iam-policy-binding --file role-definition.yaml',
          'gcloud iam roles undelete editor --file role-definition.yaml',
        ],
        correctIndex: 0,
        explanation:
          'gcloud iam roles create acepta --file con la definición y requiere --project o --organization para fijar el nivel del rol.',
      },
      {
        id: 'cloudsec-q6',
        question:
          '¿Para qué sirve el campo etag al actualizar un rol personalizado?',
        options: [
          'Para cifrar los permisos del rol',
          'Para verificar que el rol no cambió desde la última lectura y evitar sobrescrituras concurrentes',
          'Para asignar el rol a un grupo',
          'Para cambiar la etapa del rol a GA',
        ],
        correctIndex: 1,
        explanation:
          'IAM compara el etag de la solicitud con el vigente y solo escribe el cambio si coinciden.',
      },
      {
        id: 'cloudsec-q7',
        question:
          '¿Cómo deshabilitas un rol personalizado sin eliminarlo?',
        options: [
          'gcloud iam roles update ROLE --stage DISABLED',
          'gcloud iam roles delete ROLE',
          'gcloud iam roles describe ROLE --disable',
          'Quitando todos los permisos con --remove-permissions',
        ],
        correctIndex: 0,
        explanation:
          'Establecer --stage DISABLED inactiva las vinculaciones del rol; delete lo elimina y undelete solo funciona dentro de 7 días.',
      },
      {
        id: 'cloudsec-q8',
        question:
          'Una VM debe consultar datasets de BigQuery sin usar credenciales de usuario. ¿Qué configuración sigue el mínimo privilegio?',
        options: [
          'Asociar a la VM una cuenta de servicio con BigQuery Data Viewer y BigQuery User',
          'Asociar la cuenta de servicio de Compute Engine con el rol Owner',
          'Copiar en la VM la clave de un usuario administrador',
          'Dar roles/editor al proyecto completo a todos los usuarios',
        ],
        correctIndex: 0,
        explanation:
          'La VM adopta los permisos de su cuenta de servicio; los roles predefinidos de BigQuery limitan lo que puede hacer.',
      },
      {
        id: 'cloudsec-q9',
        question:
          '¿Cómo puedes controlar quién puede usar o arrancar una VM que corre con una cuenta de servicio?',
        options: [
          'Concediendo a un usuario un rol sobre la cuenta de servicio, tratada como recurso',
          'Eliminando la cuenta de servicio de la VM',
          'Cambiando la etapa de la cuenta a DISABLED',
          'No es posible: solo se controla con firewall',
        ],
        correctIndex: 0,
        explanation:
          'Una cuenta de servicio es a la vez identidad (recibe roles) y recurso (sobre ella se conceden roles a otros).',
      },
      {
        id: 'cloudsec-q10',
        question:
          'Dos VPC en proyectos distintos deben comunicarse por IP interna. peer-ab existe en network-a, pero no hay conexión en network-b. ¿Cuál es el estado?',
        options: [
          'ACTIVE, porque basta un lado',
          'INACTIVE, esperando que network-b cree su conexión',
          'Se crea automáticamente el lado faltante',
          'Se usa VPN en su lugar',
        ],
        correctIndex: 1,
        explanation:
          'El peering se activa solo cuando ambos administradores configuran su lado; hasta entonces permanece INACTIVE.',
      },
      {
        id: 'cloudsec-q11',
        question:
          'Una app en Cloud Run detrás de IAP debe confiar en la identidad del usuario aunque IAP pudiera evitarse. ¿Qué debe hacer?',
        options: [
          'Confiar en X-Goog-Authenticated-User-Email',
          'Verificar la firma y la audiencia de X-Goog-IAP-JWT-Assertion',
          'Pedir el correo en un formulario',
          'Permitir allUsers',
        ],
        correctIndex: 1,
        explanation:
          'La aserción JWT está firmada por Google; validarla evita la suplantación con cabeceras falsas.',
      },
      {
        id: 'cloudsec-q12',
        question:
          'Un usuario debe poder cifrar y descifrar con una clave de KMS sin poder administrarla. ¿Qué rol le asignas en el KeyRing?',
        options: [
          'roles/cloudkms.admin',
          'roles/cloudkms.cryptoKeyEncrypterDecrypter',
          'roles/owner',
          'roles/viewer',
        ],
        correctIndex: 1,
        explanation:
          'Encrypter/Decrypter solo permite usar la clave; cloudkms.admin administra los recursos pero no cifra.',
      },
      {
        id: 'cloudsec-q13',
        question:
          '¿Qué opciones son necesarias al crear un clúster GKE privado con subred automática?',
        options: [
          '--enable-private-nodes, --master-ipv4-cidr /28 y --enable-ip-alias',
          '--enable-legacy-abac y --no-enable-ip-alias',
          'Solo --zone',
          '--enable-public-endpoint con 0.0.0.0/0',
        ],
        correctIndex: 0,
        explanation:
          'El clúster privado requiere nodos privados, un /28 para el maestro y alias de IP.',
      },
      {
        id: 'cloudsec-q14',
        question:
          'Quieres ejecutar kubectl desde una VM con IP externa contra un clúster privado. ¿Qué haces?',
        options: [
          'Autorizar la IP de la VM como red autorizada del maestro',
          'Dar IP pública a todos los nodos',
          'Deshabilitar Private Google Access',
          'Eliminar el CIDR del maestro',
        ],
        correctIndex: 0,
        explanation:
          '--master-authorized-networks permite el acceso a la API del maestro desde rangos concretos.',
      },
    ],
    glossary: [
      {
        term: 'Principal',
        definition:
          'Identidad (por ejemplo, un usuario o una cuenta de servicio) a la que una política IAM concede o deniega permisos.',
      },
      {
        term: 'Cuenta de servicio',
        definition:
          'Cuenta especial para aplicaciones y VM; autentica cargas de trabajo ante las API de Google Cloud y recibe roles como cualquier miembro.',
      },
      {
        term: 'Rol básico',
        definition:
          'Rol primitivo como Browser, Viewer, Editor u Owner, con permisos amplios aplicados generalmente a nivel de proyecto.',
      },
      {
        term: 'Rol predefinido',
        definition:
          'Conjunto de permisos administrado por Google y orientado a un servicio o función concreta, como roles/storage.objectViewer.',
      },
      {
        term: 'Propagación de IAM',
        definition:
          'Tiempo requerido para que un cambio de política se refleje en los servicios; el laboratorio indica hasta 80 segundos.',
      },
      {
        term: 'Rol personalizado',
        definition:
          'Rol definido por el cliente que agrupa permisos compatibles a nivel de proyecto u organización; Google no lo actualiza automáticamente.',
      },
      {
        term: 'etag',
        definition:
          'Valor de versión de un rol o política que permite detectar cambios concurrentes antes de escribir una actualización.',
      },
      {
        term: 'Etapa del rol (stage)',
        definition:
          'Estado del ciclo de vida de un rol personalizado: ALPHA, BETA, GA, DEPRECATED o DISABLED.',
      },
      {
        term: 'VPC Network Peering',
        definition:
          'Conexión privada entre dos redes VPC que intercambia rutas por IP interna; debe configurarse en ambos lados.',
      },
      {
        term: 'Identity-Aware Proxy (IAP)',
        definition:
          'Servicio que autentica y autoriza a los usuarios antes de que lleguen a la aplicación y le entrega su identidad en cabeceras.',
      },
      {
        term: 'Aserción JWT de IAP',
        definition:
          'Cabecera X-Goog-IAP-JWT-Assertion con la identidad firmada, verificable con las claves públicas de Google y la audiencia (Client ID).',
      },
      {
        term: 'KeyRing y CryptoKey',
        definition:
          'En Cloud KMS, el KeyRing agrupa CryptoKeys en una ubicación; la CryptoKey es la clave que cifra y descifra.',
      },
      {
        term: 'Clúster privado de GKE',
        definition:
          'Clúster cuyos nodos tienen solo IP privadas y cuyo maestro se limita a rangos autorizados.',
      },
      {
        term: 'Redes autorizadas del maestro',
        definition:
          'Lista de rangos CIDR con permiso de acceder a la API del plano de control, configurada con --master-authorized-networks.',
      },
    ],
  },
  {
    id: 'gcp-course-1586',
    slug: 'create-your-first-gemini-application',
    templateId: '1586',
    title: 'Create Your First Gemini Application',
    shortDescription:
      'Skill Badge introductorio del programa Gemini Agent Ready (GEAR): crea una aplicación Gemini Enterprise, conecta Google Drive, Google Calendar y Cloud Storage, y explora Idea Generation, Deep Research y NotebookLM. La lección es una demostración en video más una simulación; la evaluación se resuelve en Skills Google.',
    duration: '1 hora',
    level: 'Introductorio / Skill Badge',
    category: 'Gemini & AI Agents',
    badge: 'Google Cloud Skill Badge Course',
    overview:
      'Guía del curso 1586 de la ruta Introduction to Agents and Google’s Agent Ecosystem (Path 3546). Consta de una lección (Create Your First Gemini Enterprise Application), una evaluación requerida, la insignia y una encuesta. La lección contiene una demostración en video y una simulación guiada de 56 pantallas, no un laboratorio con proyecto real: se crea una app en la consola, se conectan tres almacenes de datos y se prueban el asistente, Idea Generation, Deep Research y NotebookLM. Los pasos de esta guía provienen del paquete oficial de la lección; las preguntas del quiz de esta guía son de práctica propia, no las de la evaluación oficial.',
    videos: [
      {
        id: 'gemini-app-vid-1',
        title: 'Create Your First Gemini Enterprise Application',
        moduleName: 'Lección 1: Demostración y Simulación (Documento 698178)',
        youtubeUrl: 'https://www.youtube.com/watch?v=_Ol1uUa6QQ8',
        youtubeId: '_Ol1uUa6QQ8',
        duration: 'Demostración oficial',
        summary:
          'Demostración oficial en video de Qwiklabs-Courses incluida en el documento 698178 (paquete T-GEAPLAB-B) junto con la simulación interactiva de 56 pantallas. Recorre la creación de la aplicación Symbol Foods Marketing Team en Gemini Enterprise, la configuración inicial de Workforce Identity, la conexión de Google Drive, Google Calendar y Cloud Storage, el análisis multimodal de un gráfico circular, Idea Generation, Deep Research y la generación de un Video Overview en NotebookLM.',
        keyTakeaways: [
          'Alternativa accesible oficial: la simulación de 56 pantallas no es navegable solo con teclado, por lo que el video de demostración y su transcripción cubren el flujo completo.',
          'Orden obligatorio de puesta en marcha: primero confirmar la identidad (Google Identity / Workforce Identity) y después conectar los data stores.',
          'Al conectar Cloud Storage para documentos no estructurados (PDF, HTML, TXT) de carga única se usa Documents + One time; para fuentes con cambios semanales se usa sincronización periódica.',
          'Idea Generation y Deep Research redactan un plan editable previo a la ejecución; NotebookLM (Gemini Notebook) responde con grounding estricto sobre sus fuentes y genera Video Overview en Studio.',
        ],
      },
    ],
    classificationMatrix: [
      {
        lbType: 'Gemini Enterprise',
        layer: 'Aplicación de IA generativa empresarial',
        scope: 'Organización y almacenes de datos conectados',
        trafficScheme: 'Consultas del usuario sobre datos internos y externos',
        architecture:
          'App creada desde la consola con Google Identity (Workforce Identity) y tres almacenes: Google Drive, Google Calendar y Cloud Storage',
        useCase:
          'Buscar y analizar información dispersa desde una sola aplicación con respuestas contextuales.',
      },
      {
        lbType: 'Idea Generation y Deep Research',
        layer: 'Agentes prediseñados',
        scope: 'Tarea de ideación o investigación',
        trafficScheme: 'Prompt → plan para revisión → Start session / Start research',
        architecture:
          'Idea Generation usa un equipo de agentes que planifican, generan y evalúan ideas; Deep Research redacta un plan, investiga y entrega un informe con resumen en audio',
        useCase:
          'Generar campañas o ideas y producir informes de análisis profundo sobre temas complejos.',
      },
      {
        lbType: 'NotebookLM (Gemini Notebook)',
        layer: 'Análisis enfocado sobre fuentes propias',
        scope: 'Fuentes elegidas: Drive, URLs, YouTube, texto o archivos',
        trafficScheme: 'Preguntas sobre las fuentes y generación en Studio',
        architecture:
          'Cuaderno con notas guardadas y pestaña Studio para audio, video, mapas mentales e informes',
        useCase: 'Transformar contenido fuente en formatos dinámicos, como un Video Overview.',
      },
      {
        lbType: 'Tipos de data store',
        layer: 'Ingesta de datos',
        scope: 'Un data store contiene un solo tipo de dato',
        trafficScheme: 'Cloud Storage, BigQuery o Google Drive → data store → app (búsqueda combinada o blended)',
        architecture:
          'No estructurado: archivos HTML, PDF con texto embebido y TXT (PPTX y DOCX en Preview). Estructurado: filas o JSON con esquema autodetectado u opcional; los metadatos permiten filtrar por campos como precio o stock. Terceros (Jira, Salesforce, Confluence, SharePoint, Slack): un data store por entidad.',
        useCase:
          'Elegir el tipo de dato según lo que debe poder consultarse: texto libre (RAG) frente a campos filtrables.',
      },
      {
        lbType: 'Frecuencia de sincronización',
        layer: 'Actualización de datos',
        scope: 'Por conector y por data store',
        trafficScheme: 'One time (carga única), periódica (programada) o streaming (continua)',
        architecture:
          'En conectores de terceros hay full sync (reemplaza todo el contenido, incluye borrados e identidades) e incremental sync (solo altas y cambios; por defecto cada 3 horas; debe ser más frecuente que el full sync). Entidades: cada 3 h, 6 h, 12 h, 1, 3, 5 o 7 días; identidades desde cada 30 min.',
        useCase:
          'Una carga única sirve para archivos estáticos; datos que cambian cada semana necesitan una sincronización recurrente.',
      },
      {
        lbType: 'Identidad y control de acceso (ACL)',
        layer: 'Seguridad y autenticación',
        scope: 'Organización completa (workforce)',
        trafficScheme: 'Usuario → proveedor de identidad → consulta → resultados filtrados por permisos',
        architecture:
          'Google Identity o Workforce Identity Federation (Microsoft Entra ID, Okta) con un pool en ubicación global. Gemini Enterprise respeta las ACL del sistema de origen y nunca amplía permisos; la opción de control de acceso se elige al crear el data store y no se puede cambiar después.',
        useCase:
          'Garantizar que cada empleado vea solo lo que ya tiene permitido ver en Drive u otras fuentes.',
      },
      {
        lbType: 'NotebookLM frente a Deep Research frente a búsqueda general',
        layer: 'Elección de herramienta',
        scope: 'Fuentes cerradas, web abierta o datos de la empresa',
        trafficScheme: 'Pregunta → fuentes del cuaderno (grounding estricto) | plan → web externa | búsqueda en data stores',
        architecture:
          'NotebookLM responde solo con las fuentes cargadas, cita cada afirmación y no navega la web; Deep Research planifica, busca en muchos sitios y entrega un informe largo con citas; la búsqueda general consulta los data stores conectados; el asistente puede analizar archivos subidos como imágenes.',
        useCase:
          'Resumir solo mis archivos (NotebookLM), investigar tendencias externas (Deep Research) o buscar documentos internos (búsqueda).',
      },
    ],
    labs: [
      {
        id: 'gemini-app-lab-1',
        labNumber: 1,
        title: 'Create Your First Gemini Enterprise Application',
        durationMinutes: 60,
        type: 'guided',
        description:
          'Lección oficial (documento 698178, paquete T-GEAPLAB-B): demostración en video y simulación guiada de 56 pantallas. Se practica en una simulación, no en un proyecto real de Google Cloud, y no usa comandos gcloud.',
        keyConcepts: [
          'Una app de Gemini Enterprise se crea desde la consola de Google Cloud y requiere configurar el proveedor de identidad antes de compartirla.',
          'En Cloud Storage se elige Documents para archivos no estructurados (PDF, HTML, TXT) y sincronización One time si se ingestan una sola vez.',
          'Idea Generation y Deep Research muestran primero un plan que se revisa antes de iniciar la sesión o la investigación.',
          'NotebookLM acepta Google Docs, URLs, videos de YouTube, texto y archivos, y Studio genera audio, video, mapas mentales e informes.',
          'Profundización: un data store contiene un solo tipo de dato (estructurado, no estructurado o de terceros) y un app puede combinar varios mediante búsqueda combinada (blended search).',
          'Profundización: los metadatos estructurados asociados a documentos habilitan filtros y facetas; sin ellos, solo hay búsqueda semántica sobre el texto.',
          'Profundización: el control de acceso refleja las ACL de la fuente; se define al crear el data store y no se puede activar ni desactivar después.',
          'Profundización: NotebookLM usa grounding estricto en sus fuentes (RAG con citas) y Deep Research investiga la web abierta con un plan revisable.',
        ],
        steps: [
          {
            id: 'gemini-app-l1-s1',
            stepNumber: 1,
            title: 'Crear la aplicación en la consola',
            description:
              'En la consola de Google Cloud busca Gemini Enterprise, selecciónalo, elige Create your first app, escribe un nombre (la demo usa Symbol Foods Marketing Team) y pulsa Create.',
          },
          {
            id: 'gemini-app-l1-s2',
            stepNumber: 2,
            title: 'Configurar la identidad',
            description:
              'Selecciona Setup identity, elige Google Identity como proveedor y pulsa Confirm Workforce Identity. Sin esto no puedes usar ni compartir la app con tu fuerza laboral.',
            tip: 'Primero la identidad, después los almacenes de datos.',
          },
          {
            id: 'gemini-app-l1-s3',
            stepNumber: 3,
            title: 'Conectar Google Drive',
            description:
              'Abre Connected data stores → New data store, elige la tarjeta de Google Drive, sincroniza todas las unidades compartidas de la organización, pulsa Continue, nombra el almacén y pulsa Create.',
          },
          {
            id: 'gemini-app-l1-s4',
            stepNumber: 4,
            title: 'Conectar Google Calendar',
            description:
              'Elige la tarjeta de Google Calendar, escribe un nombre para el conector (por ejemplo, Google Calendar) y pulsa Create.',
          },
          {
            id: 'gemini-app-l1-s5',
            stepNumber: 5,
            title: 'Conectar Cloud Storage',
            description:
              'Elige la tarjeta de Cloud Storage, tipo de dato Documents, frecuencia One time, usa Browse para seleccionar el bucket, pulsa Select y Continue, nombra el almacén y pulsa Create.',
            tip: 'Documents corresponde a archivos no estructurados (PDF, HTML, TXT); One time significa que los archivos se ingestan una sola vez.',
          },
          {
            id: 'gemini-app-l1-s6',
            stepNumber: 6,
            title: 'Abrir la app desde la página Overview',
            description:
              'Con tres almacenes conectados, vuelve a Overview y selecciona la URL única de la app, que también sirve para compartirla con tu fuerza laboral.',
          },
          {
            id: 'gemini-app-l1-s7',
            stepNumber: 7,
            title: 'Probar el asistente con datos internos',
            description:
              'Escribe un prompt como "Give me an update on our latest marketing data". Luego inicia un chat nuevo, abre Enhance your conversation, selecciona Search internal sources y pide "Summarize the customer sentiment pie chart" (prompt multimodal).',
          },
          {
            id: 'gemini-app-l1-s8',
            stepNumber: 8,
            title: 'Usar Idea Generation',
            description:
              'Ve a Idea Generation, escribe un prompt de lluvia de ideas (la demo usa una campaña de marketing para clientes Gen-Z), revisa el plan generado y pulsa Start session para que el equipo de agentes genere ideas.',
          },
          {
            id: 'gemini-app-l1-s9',
            stepNumber: 9,
            title: 'Usar Deep Research',
            description:
              'Ve a Deep Research, escribe el prompt, revisa o modifica el plan de investigación y pulsa Start research. Tras unos minutos obtienes un informe completo y un resumen en audio.',
          },
          {
            id: 'gemini-app-l1-s10',
            stepNumber: 10,
            title: 'Crear un cuaderno en NotebookLM',
            description:
              'Desde la sección fijada abre NotebookLM (en la simulación aparece como Gemini Notebook), crea un cuaderno nuevo y añade fuentes: Google Docs, URLs, YouTube, texto o archivos. Guarda respuestas como notas.',
          },
          {
            id: 'gemini-app-l1-s11',
            stepNumber: 11,
            title: 'Generar un Video Overview en Studio',
            description:
              'Ve a la pestaña Studio, que transforma las fuentes en audio, videos, mapas mentales e informes, y selecciona Video Overview. Tras unos minutos tendrás una presentación en video.',
          },
          {
            id: 'gemini-app-l1-s12',
            stepNumber: 12,
            title: 'Aprobar la evaluación y reclamar la insignia',
            description:
              'Después de la lección abre el Assessment (quiz 698179), requerido para la insignia. Al completarlo se habilita Claim credential y la encuesta final.',
          },
        ],
      },
    ],
    healthCheckRanges: [],
    examTraps: [
      {
        trap: 'Asumir que este curso forma parte de los dominios del examen ACE.',
        solution:
          'Pertenece al programa Gemini Agent Ready (GEAR); úsalo como complemento y prioriza los dominios ACE en el estudio.',
      },
      {
        trap: 'Conectar almacenes de datos antes de configurar la identidad.',
        solution:
          'La demostración configura primero Google Identity (Confirm Workforce Identity) y solo después conecta Drive, Calendar y Cloud Storage.',
      },
      {
        trap: 'Elegir sincronización continua o tipo de dato equivocado al importar de Cloud Storage.',
        solution:
          'Para PDF, HTML y TXT que se ingestan una vez, elige Documents y One time.',
      },
      {
        trap: 'Iniciar Idea Generation o Deep Research sin revisar el plan.',
        solution:
          'Ambos agentes muestran un plan: revísalo o modifícalo y solo entonces pulsa Start session o Start research.',
      },
      {
        trap: 'Pensar que un data store puede mezclar PDF con tablas de precios.',
        solution:
          'Un data store contiene un solo tipo de dato; si necesitas filtrar por campos, los metadatos deben viajar como datos estructurados asociados a los documentos.',
      },
      {
        trap: 'Creer que una carga única se mantiene actualizada.',
        solution:
          'One time importa una vez; para contenido que cambia, usa sincronización periódica y recuerda que en conectores el incremental debe ser más frecuente que el full.',
      },
      {
        trap: 'Esperar que Gemini Notebook complete con la web o con Drive lo que falta en sus fuentes.',
        solution:
          'Responde solo con lo cargado en el cuaderno; para información externa usa Deep Research o la búsqueda general.',
      },
      {
        trap: 'Suponer que conectar un Drive compartido expone documentos privados.',
        solution:
          'Gemini Enterprise respeta las ACL de la fuente y nunca otorga permisos adicionales; el acceso se define al crear el data store.',
      },
    ],
    quiz: [
      {
        id: 'gemini-app-q1',
        question:
          '¿Qué debes configurar antes de usar y compartir la app de Gemini Enterprise con tu fuerza laboral?',
        options: [
          'El proveedor de identidad (Google Identity / Confirm Workforce Identity)',
          'Una red VPC privada',
          'Un balanceador de carga global',
          'Una clave de cifrado administrada por el cliente',
        ],
        correctIndex: 0,
        explanation:
          'La demostración configura primero la identidad con Setup identity y Confirm Workforce Identity, y después conecta los almacenes de datos.',
      },
      {
        id: 'gemini-app-q2',
        question:
          '¿Qué opciones eliges para importar una sola vez PDF, HTML y TXT desde un bucket de Cloud Storage?',
        options: [
          'Documents y One time',
          'Structured data y Periodic',
          'Media y Continuous',
          'Website y Real time',
        ],
        correctIndex: 0,
        explanation:
          'Documents se usa para archivos no estructurados (PDF, HTML, TXT) y One time para ingestarlos una sola vez.',
      },
      {
        id: 'gemini-app-q3',
        question:
          '¿Qué herramienta transforma fuentes propias en audio, video, mapas mentales e informes desde la pestaña Studio?',
        options: [
          'Deep Research',
          'Idea Generation',
          'NotebookLM (Gemini Notebook)',
          'Cloud Monitoring',
        ],
        correctIndex: 2,
        explanation:
          'Studio de NotebookLM convierte el contenido fuente en formatos dinámicos, como un Video Overview.',
      },
      {
        id: 'gemini-app-q4',
        question:
          '¿Qué pulsas en Deep Research después de revisar el plan de investigación?',
        options: ['Start research', 'Confirm Workforce Identity', 'Create', 'Search internal sources'],
        correctIndex: 0,
        explanation:
          'Deep Research redacta un plan; tras revisarlo o modificarlo se pulsa Start research, y se genera un informe con resumen en audio.',
      },
      {
        id: 'gemini-app-q5',
        question:
          'Al conectar unidades compartidas de Google Drive a Gemini Enterprise, ¿qué ocurre con los archivos privados que un empleado no tiene compartidos?',
        options: [
          'Solo puede consultar los documentos a los que ya tenía acceso mediante las ACL de origen',
          'Todos los archivos indexados pasan a ser legibles por cualquier usuario con la URL de la app',
          'El equipo de TI debe reasignar manualmente los permisos de cada documento después de indexarlo',
          'Google Drive desactiva sus permisos internos mientras dure la sincronización',
        ],
        correctIndex: 0,
        explanation:
          'Gemini Enterprise respeta las listas de control de acceso (ACL) del sistema de origen y nunca amplía permisos.',
        examTrapTip:
          'El control de acceso se define al crear el data store y no puede activarse ni desactivarse después.',
      },
      {
        id: 'gemini-app-q6',
        question:
          'Si un bucket de Cloud Storage recibe reportes semanales nuevos, ¿qué frecuencia de sincronización mantiene actualizada la aplicación?',
        options: ['One time', 'Periodic', 'Manual sin conector', 'Blended search'],
        correctIndex: 1,
        explanation:
          'Los datos que cambian cada semana requieren una sincronización periódica (Periodic); One time ingesta los archivos una sola vez.',
      },
      {
        id: 'gemini-app-q7',
        question:
          'Si consultas en Gemini Notebook (NotebookLM) sobre un dato que no aparece en ninguna de las fuentes subidas al cuaderno, ¿cómo responde?',
        options: [
          'Busca automáticamente en todo tu Google Drive corporativo',
          'Navega la web abierta para completar la información faltante',
          'Responde únicamente con base en el contenido de los documentos cargados en ese cuaderno',
          'Conecta automáticamente Google Calendar como nueva fuente',
        ],
        correctIndex: 2,
        explanation:
          'NotebookLM opera con grounding estricto sobre el conjunto cerrado de fuentes cargadas en el cuaderno y cita cada afirmación.',
      },
      {
        id: 'gemini-app-q8',
        question:
          '¿Qué tipo de importación debes elegir si tienes descripciones de productos en PDF junto con metadatos estructurados (precio y stock) para filtrar búsquedas?',
        options: [
          'Documents',
          'Documents with Metadata (RAG)',
          'Tabular/E-commerce',
          'Media/Catalog Assets',
        ],
        correctIndex: 1,
        explanation:
          'Documents with Metadata (RAG) combina documentos no estructurados con metadatos estructurados por documento para habilitar filtros y facetas.',
        examTrapTip:
          'No confundas Tabular/E-commerce con archivos PDF acompañados de metadatos filtrables.',
      },
      {
        id: 'gemini-app-q9',
        question:
          '¿Cómo puedes extraer rápidamente las conclusiones principales de un gráfico circular guardado como imagen PNG en Gemini Enterprise?',
        options: [
          'Pedir directamente al asistente de IA que resuma el gráfico circular',
          'Transcribir manualmente los porcentajes a una hoja de cálculo y crear un data store',
          'Ejecutar Deep Research sobre tendencias de diseño de gráficos',
          'Buscar la reunión en el conector de Google Calendar',
        ],
        correctIndex: 0,
        explanation:
          'El asistente de Gemini Enterprise admite consultas multimodales sobre imágenes subidas directamente en la conversación.',
      },
    ],
    glossary: [
      {
        term: 'Gemini Enterprise',
        definition:
          'Aplicación de Gemini para entornos empresariales que, según el curso, conecta diversas fuentes de datos para búsqueda y análisis.',
      },
      {
        term: 'Deep Research',
        definition:
          'Capacidad de agentes de investigación en profundidad mencionada como parte de las funciones avanzadas del curso.',
      },
      {
        term: 'Ideación multiagente',
        definition:
          'Uso de varios agentes para generar ideas, mencionado en la descripción oficial del curso.',
      },
      {
        term: 'Gemini Notebook',
        definition:
          'Cuaderno de análisis enfocado sobre fuentes elegidas; la ficha en español lo nombra NotebookLM.',
      },
      {
        term: 'GEAR (Gemini Agent Ready)',
        definition:
          'Programa de Google para aprender sobre agentes Gemini; el curso invita a explorar su contenido adicional.',
      },
      {
        term: 'Data store',
        definition:
          'Entidad que contiene los datos ingeridos desde una fuente propia (Cloud Storage, BigQuery, Drive) o de terceros; contiene un solo tipo de dato.',
      },
      {
        term: 'Blended search',
        definition:
          'Conexión de varios data stores a una misma app para buscar a la vez en distintas fuentes y tipos de dato.',
      },
      {
        term: 'Documento (en un data store)',
        definition:
          'Registro de un data store: una fila o JSON en datos estructurados, un archivo HTML, PDF o TXT en no estructurados, o una entidad en terceros.',
      },
      {
        term: 'Full sync e incremental sync',
        definition:
          'El full sync reemplaza todo el contenido, incluidos borrados e identidades; el incremental solo trae altas y cambios y no sincroniza identidades ni borrados.',
      },
      {
        term: 'Workforce Identity Federation',
        definition:
          'Federación de identidad de la fuerza laboral (por ejemplo Microsoft Entra ID u Okta) mediante un pool ubicado en global.',
      },
      {
        term: 'ACL (lista de control de acceso)',
        definition:
          'Permisos del sistema de origen que Gemini Enterprise respeta para decidir qué resultados ve cada usuario.',
      },
      {
        term: 'Grounding (fundamentación)',
        definition:
          'Responder basándose únicamente en fuentes concretas; en NotebookLM significa usar solo los documentos cargados, con citas.',
      },
      {
        term: 'RAG (generación aumentada por recuperación)',
        definition:
          'Técnica que recupera fragmentos relevantes de las fuentes y los usa como contexto para generar la respuesta.',
      },
    ],
  },
  {
    id: 'gcp-course-49',
    slug: 'essential-google-cloud-infrastructure-core-services',
    templateId: '49',
    title: 'Essential Google Cloud Infrastructure: Core Services',
    shortDescription:
      'Curso on-demand sobre IAM, Cloud Storage, bases de datos administradas (Cloud SQL, Spanner, AlloyDB, Firestore, Bigtable, Memorystore), administración de recursos y facturación, y observabilidad en Google Cloud.',
    duration: '8 horas 15 minutos',
    level: 'Intermedio',
    category: 'Core Infrastructure',
    badge: 'Google Cloud Course',
    overview:
      'Guía del curso 49 del plan ACE10-GETCERT (Semana 3). Google Skills lo lista con 5 laboratorio(s), 4 cuestionario(s) y 50 lección(es) en video; duración 8 horas 15 minutos. Esta guía mapea los laboratorios y sus objetivos; no incluye soluciones ni claves oficiales de los cuestionarios, que deben consultarse en la plataforma. La lista completa de lecciones está en la wiki.',
    classificationMatrix: [
      {
        lbType: 'Exploring IAM',
        layer: 'Lab 691090',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this lab you will rehearse several activities associated with Identity and Access Management.',
        useCase: 'Práctica del curso Essential Google Cloud Infrastructure: Core Services',
      },
      {
        lbType: 'Create and Manage Cloud Storage Buckets and Encryption',
        layer: 'Lab 691100',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this lab you create and use Cloud Storage buckets and exercise many of the advanced features including restricting access with Access Lists, implementing ver',
        useCase: 'Práctica del curso Essential Google Cloud Infrastructure: Core Services',
      },
      {
        lbType: 'Configure Cloud SQL',
        layer: 'Lab 691104',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this lab you create a Cloud SQL instance and a client VM instance. Then configure encrypted access using SSL certificates.',
        useCase: 'Práctica del curso Essential Google Cloud Infrastructure: Core Services',
      },
      {
        lbType: 'Examine Billing data with BigQuery',
        layer: 'Lab 691120',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this lab you will create datasets and tables, import data from billing reports, and conduct a variety of queries on the data using BigQuery.',
        useCase: 'Práctica del curso Essential Google Cloud Infrastructure: Core Services',
      },
      {
        lbType: 'Monitor Resources with Google Cloud Observability',
        layer: 'Lab 691128',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this lab you learn how to use Cloud Monitoring to gain insight into applications that run on Google Cloud Platform.',
        useCase: 'Práctica del curso Essential Google Cloud Infrastructure: Core Services',
      },
    ],
    labs: [
      {
        id: 'core-lab-1-691090',
        labNumber: 1,
        title: 'Exploring IAM',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 691090: In this lab you will rehearse several activities associated with Identity and Access Management.',
        keyConcepts: [
          'In this lab you will rehearse several activities associated with Identity and Access Management.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'core-l1-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/49/labs/691090 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'core-l1-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: In this lab you will rehearse several activities associated with Identity and Access Management.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'core-l1-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'core-lab-2-691100',
        labNumber: 2,
        title: 'Create and Manage Cloud Storage Buckets and Encryption',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 691100: In this lab you create and use Cloud Storage buckets and exercise many of the advanced features including restricting access with Access Lists, implementing version control, loading and managing your own encryption keys, directory synch and more.',
        keyConcepts: [
          'In this lab you create and use Cloud Storage buckets and exercise many of the advanced features including restricting access with Access Lists, implementing version control, loading and managing your own encryption keys, directory synch and more.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'core-l2-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/49/labs/691100 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'core-l2-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: In this lab you create and use Cloud Storage buckets and exercise many of the advanced features including restricting access with Access Lists, implementing version control, loading and managing your own encryption keys, directory synch and more.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'core-l2-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'core-lab-3-691104',
        labNumber: 3,
        title: 'Configure Cloud SQL',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 691104: In this lab you create a Cloud SQL instance and a client VM instance. Then configure encrypted access using SSL certificates.',
        keyConcepts: [
          'In this lab you create a Cloud SQL instance and a client VM instance. Then configure encrypted access using SSL certificates.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'core-l3-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/49/labs/691104 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'core-l3-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: In this lab you create a Cloud SQL instance and a client VM instance. Then configure encrypted access using SSL certificates.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'core-l3-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'core-lab-4-691120',
        labNumber: 4,
        title: 'Examine Billing data with BigQuery',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 691120: In this lab you will create datasets and tables, import data from billing reports, and conduct a variety of queries on the data using BigQuery.',
        keyConcepts: [
          'In this lab you will create datasets and tables, import data from billing reports, and conduct a variety of queries on the data using BigQuery.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'core-l4-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/49/labs/691120 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'core-l4-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: In this lab you will create datasets and tables, import data from billing reports, and conduct a variety of queries on the data using BigQuery.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'core-l4-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'core-lab-5-691128',
        labNumber: 5,
        title: 'Monitor Resources with Google Cloud Observability',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 691128: In this lab you learn how to use Cloud Monitoring to gain insight into applications that run on Google Cloud Platform.',
        keyConcepts: [
          'In this lab you learn how to use Cloud Monitoring to gain insight into applications that run on Google Cloud Platform.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'core-l5-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/49/labs/691128 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'core-l5-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: In this lab you learn how to use Cloud Monitoring to gain insight into applications that run on Google Cloud Platform.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'core-l5-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
    ],
    healthCheckRanges: [],
    examTraps: [
      { trap: 'Asignar roles básicos (Owner/Editor/Viewer) cuando basta un rol predefinido', solution: 'Aplica mínimo privilegio con roles predefinidos o personalizados y concédelos al nivel más bajo posible de la jerarquía.' },
      { trap: 'Elegir una clase de almacenamiento solo por precio por GB', solution: 'Considera la frecuencia de acceso y las tarifas de recuperación: Standard, Nearline, Coldline y Archive.' },
      { trap: 'Confundir cuotas con presupuestos', solution: 'Las cuotas limitan el uso de recursos; los presupuestos y alertas de facturación solo notifican el gasto.' },
    ],
    quizDisclaimer:
      'Estas preguntas son una autoevaluación de práctica creada para esta guía; no son preguntas ni respuestas oficiales de Google Skills.',
    quiz: [
      {
        id: 'q49-1',
        question: 'Necesitas que un equipo lea objetos de un bucket sin poder modificarlos. ¿Qué aplicas?',
        options: ['Roles/storage.objectViewer en el bucket', 'roles/owner en el proyecto', 'roles/editor en el proyecto', 'Una clave de cuenta de servicio compartida'],
        correctIndex: 0,
        explanation: 'El rol predefinido objectViewer concede lectura de objetos con mínimo privilegio y al nivel más bajo posible.',
      },
      {
        id: 'q49-2',
        question: '¿Qué clase de Cloud Storage conviene para datos que se acceden menos de una vez al año?',
        options: ['Standard', 'Nearline', 'Coldline', 'Archive'],
        correctIndex: 3,
        explanation: 'Archive es la clase de menor costo de almacenamiento para acceso muy raro.',
      },
      {
        id: 'q49-3',
        question: '¿Qué herramienta notifica cuando el gasto supera un umbral?',
        options: ['Cuotas', 'Presupuestos y alertas de facturación', 'Cloud Armor', 'Etiquetas'],
        correctIndex: 1,
        explanation: 'Los presupuestos envían alertas; las cuotas limitan el uso y no son una alerta de gasto.',
      },
      {
        id: 'q49-4',
        question: '¿Qué servicio muestra métricas y paneles de tus VMs?',
        options: ['Cloud Monitoring', 'Cloud Build', 'Cloud DNS', 'Cloud NAT'],
        correctIndex: 0,
        explanation: 'Cloud Monitoring, parte de Google Cloud Observability, recopila métricas y crea alertas.',
      },
    ],
    glossary: [
      { term: 'IAM', definition: 'Sistema que define quién (principal) puede hacer qué (rol) sobre qué recurso.' },
      { term: 'Cuenta de servicio', definition: 'Identidad no humana para que aplicaciones y VMs llamen a las APIs de Google Cloud.' },
      { term: 'Cloud Monitoring', definition: 'Servicio de Google Cloud Observability que recopila métricas, paneles y alertas.' },
    ],
  },
  {
    id: 'gcp-course-178',
    slug: 'elastic-google-cloud-infrastructure-scaling-and-automation',
    templateId: '178',
    title: 'Elastic Google Cloud Infrastructure: Scaling and Automation',
    shortDescription:
      'Curso on-demand sobre interconexión de redes (HA VPN), balanceo de carga y autoscaling, automatización con Terraform y servicios administrados.',
    duration: '7 horas',
    level: 'Intermedio',
    category: 'Networking & Automation',
    badge: 'Google Cloud Course',
    overview:
      'Guía del curso 178 del plan ACE10-GETCERT (Semana 4). Google Skills lo lista con 4 laboratorio(s), 4 cuestionario(s) y 39 lección(es) en video; duración 7 horas. Esta guía mapea los laboratorios y sus objetivos; no incluye soluciones ni claves oficiales de los cuestionarios, que deben consultarse en la plataforma. La lista completa de lecciones está en la wiki.',
    classificationMatrix: [
      {
        lbType: 'Configure Google Cloud HA VPN',
        layer: 'Lab 691298',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'Set up two VPCs and add a cloud HA-VPN gateway in each, then run two tunnels from each VPN gateway to demonstrate the HA-VPN gateway configuration for 99.99% SL',
        useCase: 'Práctica del curso Elastic Google Cloud Infrastructure: Scaling and Automation',
      },
      {
        lbType: 'Configure an Application Load Balancer with Autoscaling',
        layer: 'Lab 691313',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this lab, you configure an Application Load Balancer (HTTP). Then, you stress test the Load Balancer to demonstrate global load balancing and autoscaling.',
        useCase: 'Práctica del curso Elastic Google Cloud Infrastructure: Scaling and Automation',
      },
      {
        lbType: 'Configure an Internal Network Load Balancer',
        layer: 'Lab 691318',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this lab, you create two managed instance groups in the same region. Then, you configure an Internal Network Load Balancer with the instances groups as the b',
        useCase: 'Práctica del curso Elastic Google Cloud Infrastructure: Scaling and Automation',
      },
      {
        lbType: 'Automating the Deployment of Infrastructure Using Terraform',
        layer: 'Lab 691326',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this lab, you create a Terraform configuration with a module to automate the deployment of GCP infrastructure.',
        useCase: 'Práctica del curso Elastic Google Cloud Infrastructure: Scaling and Automation',
      },
    ],
    labs: [
      {
        id: 'elastic-lab-1-691298',
        labNumber: 1,
        title: 'Configure Google Cloud HA VPN',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 691298: Set up two VPCs and add a cloud HA-VPN gateway in each, then run two tunnels from each VPN gateway to demonstrate the HA-VPN gateway configuration for 99.99% SLA.',
        keyConcepts: [
          'Set up two VPCs and add a cloud HA-VPN gateway in each, then run two tunnels from each VPN gateway to demonstrate the HA-VPN gateway configuration for 99.99% SLA.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'elastic-l1-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/178/labs/691298 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'elastic-l1-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: Set up two VPCs and add a cloud HA-VPN gateway in each, then run two tunnels from each VPN gateway to demonstrate the HA-VPN gateway configuration for 99.99% SLA.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'elastic-l1-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'elastic-lab-2-691313',
        labNumber: 2,
        title: 'Configure an Application Load Balancer with Autoscaling',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 691313: In this lab, you configure an Application Load Balancer (HTTP). Then, you stress test the Load Balancer to demonstrate global load balancing and autoscaling.',
        keyConcepts: [
          'In this lab, you configure an Application Load Balancer (HTTP). Then, you stress test the Load Balancer to demonstrate global load balancing and autoscaling.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'elastic-l2-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/178/labs/691313 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'elastic-l2-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: In this lab, you configure an Application Load Balancer (HTTP). Then, you stress test the Load Balancer to demonstrate global load balancing and autoscaling.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'elastic-l2-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'elastic-lab-3-691318',
        labNumber: 3,
        title: 'Configure an Internal Network Load Balancer',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 691318: In this lab, you create two managed instance groups in the same region. Then, you configure an Internal Network Load Balancer with the instances groups as the backends.',
        keyConcepts: [
          'In this lab, you create two managed instance groups in the same region. Then, you configure an Internal Network Load Balancer with the instances groups as the backends.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'elastic-l3-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/178/labs/691318 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'elastic-l3-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: In this lab, you create two managed instance groups in the same region. Then, you configure an Internal Network Load Balancer with the instances groups as the backends.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'elastic-l3-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'elastic-lab-4-691326',
        labNumber: 4,
        title: 'Automating the Deployment of Infrastructure Using Terraform',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 691326: In this lab, you create a Terraform configuration with a module to automate the deployment of GCP infrastructure.',
        keyConcepts: [
          'In this lab, you create a Terraform configuration with a module to automate the deployment of GCP infrastructure.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'elastic-l4-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/178/labs/691326 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'elastic-l4-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: In this lab, you create a Terraform configuration with a module to automate the deployment of GCP infrastructure.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'elastic-l4-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
    ],
    healthCheckRanges: [],
    examTraps: [
      { trap: 'Usar un solo túnel con Cloud VPN y esperar 99.99 % de SLA', solution: 'HA VPN exige dos túneles por gateway y la configuración redundante para alcanzar el 99.99 %.' },
      { trap: 'Olvidar las reglas de firewall para los health checks', solution: 'Permite los rangos de verificación de estado de Google hacia los backends o el balanceador marcará todo como no saludable.' },
      { trap: 'Escribir recursos a mano sin módulos ni estado', solution: 'Terraform usa módulos y estado para repetir despliegues de forma idempotente.' },
    ],
    quizDisclaimer:
      'Estas preguntas son una autoevaluación de práctica creada para esta guía; no son preguntas ni respuestas oficiales de Google Skills.',
    quiz: [
      {
        id: 'q178-1',
        question: '¿Cuántos túneles necesita HA VPN para el SLA de 99.99 %?',
        options: ['Uno por gateway', 'Dos por gateway con configuración redundante', 'Ninguno', 'Cuatro por proyecto'],
        correctIndex: 1,
        explanation: 'HA VPN requiere la configuración redundante con dos túneles por gateway.',
      },
      {
        id: 'q178-2',
        question: '¿Qué permite a un balanceador marcar backends como saludables?',
        options: ['Health checks permitidos por firewall', 'Etiquetas de costo', 'Reglas de cuota', 'Cloud NAT'],
        correctIndex: 0,
        explanation: 'Los health checks deben poder llegar a los backends mediante reglas de firewall.',
      },
      {
        id: 'q178-3',
        question: '¿Qué recurso escala VMs automáticamente según la carga?',
        options: ['Instancia única', 'Managed instance group con autoscaler', 'Disco persistente', 'Subred'],
        correctIndex: 1,
        explanation: 'El autoscaler de un MIG ajusta el número de VMs.',
      },
      {
        id: 'q178-4',
        question: '¿Qué herramienta describe infraestructura como código?',
        options: ['Terraform', 'Cloud Shell', 'kubectl', 'bq'],
        correctIndex: 0,
        explanation: 'Terraform declara recursos y los aplica de forma repetible.',
      },
    ],
    glossary: [
      { term: 'HA VPN', definition: 'Gateway de VPN con dos interfaces que ofrece 99.99 % de SLA con configuración redundante.' },
      { term: 'Managed instance group', definition: 'Grupo de VMs idénticas con autoscaling y autorreparación.' },
      { term: 'Terraform', definition: 'Herramienta de infraestructura como código que declara y aplica recursos.' },
    ],
  },
  {
    id: 'gcp-course-41',
    slug: 'reliable-google-cloud-infrastructure-design-and-process',
    templateId: '41',
    title: 'Google Cloud Architecture: Design Principles',
    shortDescription:
      'Curso sobre diseño de arquitecturas confiables: entrega continua con Cloud Deploy, cifrado con Cloud KMS, Application Load Balancer con Cloud Armor, optimización de costos en GKE y perfilado con Cloud Profiler.',
    duration: '5 horas',
    level: 'Intermedio',
    category: 'Architecture & Reliability',
    badge: 'Google Cloud Course',
    overview:
      'Guía del curso 41 del plan ACE10-GETCERT (Semana 5). Google Skills lo lista con 5 laboratorio(s), 7 cuestionario(s) y 0 lección(es) en video; duración 5 horas. El plan ACE10 lo llama «Reliable Google Cloud Infrastructure: Design and Process»; Google Skills lo muestra hoy como «Google Cloud Architecture: Design Principles» (plantilla 41). Esta guía mapea los laboratorios y sus objetivos; no incluye soluciones ni claves oficiales de los cuestionarios, que deben consultarse en la plataforma. La lista completa de lecciones está en la wiki.',
    classificationMatrix: [
      {
        lbType: 'Continuous Delivery with Google Cloud Deploy',
        layer: 'Lab 686564',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'Create a delivery pipeline using Google Cloud Deploy, create a release for a basic application, and promote the application through a series of Google Kubernete',
        useCase: 'Práctica del curso Google Cloud Architecture: Design Principles',
      },
      {
        lbType: 'Getting Started with Cloud KMS',
        layer: 'Lab 686575',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this lab, you work with advanced features of Google Cloud Security and Privacy APIs, including setting up a secure Cloud Storage bucket, managing keys and en',
        useCase: 'Práctica del curso Google Cloud Architecture: Design Principles',
      },
      {
        lbType: 'Configure an Application Load Balancer with Google Cloud Armor',
        layer: 'Lab 686583',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'Configure an Application Load Balancer with global backends, stress test the Load Balancer, and denylist the stress test IP with Google Cloud Armor.',
        useCase: 'Práctica del curso Google Cloud Architecture: Design Principles',
      },
      {
        lbType: 'Exploring Cost-optimization for GKE Virtual Machines',
        layer: 'Lab 686594',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this hands-on lab, you\'ll learn how to determine and select the the most cost effective machine type for a GKE application. You will also explore the pros an',
        useCase: 'Práctica del curso Google Cloud Architecture: Design Principles',
      },
      {
        lbType: 'Optimizing Applications Using Cloud Profiler',
        layer: 'Lab 686604',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this lab, you will learn how to use the Cloud Operations Tracing and Profiler tools to diagnose and correct application latencies.',
        useCase: 'Práctica del curso Google Cloud Architecture: Design Principles',
      },
    ],
    labs: [
      {
        id: 'reliable-lab-1-686564',
        labNumber: 1,
        title: 'Continuous Delivery with Google Cloud Deploy',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 686564: Create a delivery pipeline using Google Cloud Deploy, create a release for a basic application, and promote the application through a series of Google Kubernetes Engine targets',
        keyConcepts: [
          'Create a delivery pipeline using Google Cloud Deploy, create a release for a basic application, and promote the application through a series of Google Kubernetes Engine targets',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'reliable-l1-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/41/labs/686564 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'reliable-l1-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: Create a delivery pipeline using Google Cloud Deploy, create a release for a basic application, and promote the application through a series of Google Kubernetes Engine targets',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'reliable-l1-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'reliable-lab-2-686575',
        labNumber: 2,
        title: 'Getting Started with Cloud KMS',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 686575: In this lab, you work with advanced features of Google Cloud Security and Privacy APIs, including setting up a secure Cloud Storage bucket, managing keys and encrypted data using Key Management Storage, and viewing Cloud Storage audit logs.',
        keyConcepts: [
          'In this lab, you work with advanced features of Google Cloud Security and Privacy APIs, including setting up a secure Cloud Storage bucket, managing keys and encrypted data using Key Management Storage, and viewing Cloud Storage audit logs.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'reliable-l2-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/41/labs/686575 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'reliable-l2-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: In this lab, you work with advanced features of Google Cloud Security and Privacy APIs, including setting up a secure Cloud Storage bucket, managing keys and encrypted data using Key Management Storage, and viewing Cloud Storage audit logs.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'reliable-l2-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'reliable-lab-3-686583',
        labNumber: 3,
        title: 'Configure an Application Load Balancer with Google Cloud Armor',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 686583: Configure an Application Load Balancer with global backends, stress test the Load Balancer, and denylist the stress test IP with Google Cloud Armor.',
        keyConcepts: [
          'Configure an Application Load Balancer with global backends, stress test the Load Balancer, and denylist the stress test IP with Google Cloud Armor.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'reliable-l3-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/41/labs/686583 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'reliable-l3-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: Configure an Application Load Balancer with global backends, stress test the Load Balancer, and denylist the stress test IP with Google Cloud Armor.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'reliable-l3-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'reliable-lab-4-686594',
        labNumber: 4,
        title: 'Exploring Cost-optimization for GKE Virtual Machines',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 686594: In this hands-on lab, you\'ll learn how to determine and select the the most cost effective machine type for a GKE application. You will also explore the pros and cons of a multi-zonal cluster.',
        keyConcepts: [
          'In this hands-on lab, you\'ll learn how to determine and select the the most cost effective machine type for a GKE application. You will also explore the pros and cons of a multi-zonal cluster.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'reliable-l4-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/41/labs/686594 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'reliable-l4-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: In this hands-on lab, you\'ll learn how to determine and select the the most cost effective machine type for a GKE application. You will also explore the pros and cons of a multi-zonal cluster.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'reliable-l4-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'reliable-lab-5-686604',
        labNumber: 5,
        title: 'Optimizing Applications Using Cloud Profiler',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 686604: In this lab, you will learn how to use the Cloud Operations Tracing and Profiler tools to diagnose and correct application latencies.',
        keyConcepts: [
          'In this lab, you will learn how to use the Cloud Operations Tracing and Profiler tools to diagnose and correct application latencies.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'reliable-l5-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/41/labs/686604 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'reliable-l5-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: In this lab, you will learn how to use the Cloud Operations Tracing and Profiler tools to diagnose and correct application latencies.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'reliable-l5-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
    ],
    healthCheckRanges: [],
    examTraps: [
      { trap: 'Diseñar sin SLI/SLO medibles', solution: 'Define los requisitos como KPIs, SLIs y SLOs para decidir arquitectura y alertas.' },
      { trap: 'Exponer el balanceador sin protección en el borde', solution: 'Combina el Application Load Balancer con Cloud Armor para allowlist/denylist y mitigación de ataques.' },
      { trap: 'Elegir tipo de máquina por intuición', solution: 'Usa recomendaciones y pruebas de costo-rendimiento antes de fijar el tipo de VM en GKE.' },
    ],
    quizDisclaimer:
      'Estas preguntas son una autoevaluación de práctica creada para esta guía; no son preguntas ni respuestas oficiales de Google Skills.',
    quiz: [
      {
        id: 'q41-1',
        question: '¿Qué define un SLO?',
        options: ['Un contrato legal', 'Una meta medible de un SLI', 'Un tipo de VM', 'Una región'],
        correctIndex: 1,
        explanation: 'El SLO es la meta sobre un indicador de nivel de servicio.',
      },
      {
        id: 'q41-2',
        question: '¿Qué servicio protege un Application Load Balancer en el borde?',
        options: ['Cloud Armor', 'Cloud Deploy', 'Cloud KMS', 'Cloud Profiler'],
        correctIndex: 0,
        explanation: 'Cloud Armor aplica políticas de seguridad y mitiga ataques en el borde.',
      },
      {
        id: 'q41-3',
        question: '¿Qué servicio promueve un release entre entornos con pipelines?',
        options: ['Cloud Deploy', 'Cloud DNS', 'Filestore', 'Cloud NAT'],
        correctIndex: 0,
        explanation: 'Cloud Deploy automatiza la entrega continua.',
      },
      {
        id: 'q41-4',
        question: '¿Qué servicio gestiona claves de cifrado?',
        options: ['Cloud KMS', 'Cloud Trace', 'Pub/Sub', 'Cloud Run'],
        correctIndex: 0,
        explanation: 'Cloud KMS crea y administra claves criptográficas.',
      },
    ],
    glossary: [
      { term: 'SLO', definition: 'Objetivo de nivel de servicio: meta medible de un SLI.' },
      { term: 'Cloud Deploy', definition: 'Servicio de entrega continua con pipelines y promoción entre destinos.' },
      { term: 'Cloud Armor', definition: 'Servicio de seguridad de borde (WAF y DDoS) para balanceadores.' },
    ],
  },
  {
    id: 'gcp-course-2',
    slug: 'getting-started-with-google-kubernetes-engine',
    templateId: '2',
    title: 'Getting Started with Google Kubernetes Engine',
    shortDescription:
      'Curso introductorio de GKE: consola y Cloud Shell, Cloud Build, clústeres Autopilot, contenedores en GKE y operación con kubectl.',
    duration: '5 horas 45 minutos',
    level: 'Intermedio',
    category: 'Containers & GKE',
    badge: 'Google Cloud Course',
    overview:
      'Guía del curso 2 del plan ACE10-GETCERT (Semana 6). Google Skills lo lista con 5 laboratorio(s), 4 cuestionario(s) y 28 lección(es) en video; duración 5 horas 45 minutos. Esta guía mapea los laboratorios y sus objetivos; no incluye soluciones ni claves oficiales de los cuestionarios, que deben consultarse en la plataforma. La lista completa de lecciones está en la wiki.',
    classificationMatrix: [
      {
        lbType: 'Accessing the Google Cloud Console and Cloud Shell',
        layer: 'Lab 686852',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: '"Architecting with Google Kubernetes Engine: Introduction to Google Cloud"',
        useCase: 'Práctica del curso Getting Started with Google Kubernetes Engine',
      },
      {
        lbType: 'Working with Cloud Build',
        layer: 'Lab 686858',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: '"Architecting with Google Kubernetes Engine: Working with Cloud Build"',
        useCase: 'Práctica del curso Getting Started with Google Kubernetes Engine',
      },
      {
        lbType: 'Deploying GKE Autopilot Clusters',
        layer: 'Lab 686866',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: '"Getting Started with Google Kubernetes Engine: Creating a GKE Autopilot Cluster via Google Cloud Console"',
        useCase: 'Práctica del curso Getting Started with Google Kubernetes Engine',
      },
      {
        lbType: 'Running a Containerized App on Google Kubernetes Engine',
        layer: 'Lab 686871',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'Containers are becoming a popular way to run and scale applications across multiple cloud providers or on both cloud and on premise hardware. This lab provides ',
        useCase: 'Práctica del curso Getting Started with Google Kubernetes Engine',
      },
      {
        lbType: 'Deploying GKE Autopilot Clusters from Cloud Shell',
        layer: 'Lab 686877',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this lab, you deploy a GKE Autopilot cluster using Cloud Shell, manage workloads with kubectl, and inspect and troubleshoot live Pods.',
        useCase: 'Práctica del curso Getting Started with Google Kubernetes Engine',
      },
    ],
    labs: [
      {
        id: 'gke-lab-1-686852',
        labNumber: 1,
        title: 'Accessing the Google Cloud Console and Cloud Shell',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 686852: "Architecting with Google Kubernetes Engine: Introduction to Google Cloud"',
        keyConcepts: [
          '"Architecting with Google Kubernetes Engine: Introduction to Google Cloud"',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'gke-l1-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/2/labs/686852 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'gke-l1-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: "Architecting with Google Kubernetes Engine: Introduction to Google Cloud"',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'gke-l1-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'gke-lab-2-686858',
        labNumber: 2,
        title: 'Working with Cloud Build',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 686858: "Architecting with Google Kubernetes Engine: Working with Cloud Build"',
        keyConcepts: [
          '"Architecting with Google Kubernetes Engine: Working with Cloud Build"',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'gke-l2-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/2/labs/686858 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'gke-l2-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: "Architecting with Google Kubernetes Engine: Working with Cloud Build"',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'gke-l2-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'gke-lab-3-686866',
        labNumber: 3,
        title: 'Deploying GKE Autopilot Clusters',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 686866: "Getting Started with Google Kubernetes Engine: Creating a GKE Autopilot Cluster via Google Cloud Console"',
        keyConcepts: [
          '"Getting Started with Google Kubernetes Engine: Creating a GKE Autopilot Cluster via Google Cloud Console"',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'gke-l3-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/2/labs/686866 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'gke-l3-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: "Getting Started with Google Kubernetes Engine: Creating a GKE Autopilot Cluster via Google Cloud Console"',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'gke-l3-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'gke-lab-4-686871',
        labNumber: 4,
        title: 'Running a Containerized App on Google Kubernetes Engine',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 686871: Containers are becoming a popular way to run and scale applications across multiple cloud providers or on both cloud and on premise hardware. This lab provides a quick introduction to running a website on Google Container Engine using Docker.',
        keyConcepts: [
          'Containers are becoming a popular way to run and scale applications across multiple cloud providers or on both cloud and on premise hardware. This lab provides a quick introduction to running a website on Google Container Engine using Docker.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'gke-l4-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/2/labs/686871 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'gke-l4-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: Containers are becoming a popular way to run and scale applications across multiple cloud providers or on both cloud and on premise hardware. This lab provides a quick introduction to running a website on Google Container Engine using Docker.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'gke-l4-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'gke-lab-5-686877',
        labNumber: 5,
        title: 'Deploying GKE Autopilot Clusters from Cloud Shell',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 686877: In this lab, you deploy a GKE Autopilot cluster using Cloud Shell, manage workloads with kubectl, and inspect and troubleshoot live Pods.',
        keyConcepts: [
          'In this lab, you deploy a GKE Autopilot cluster using Cloud Shell, manage workloads with kubectl, and inspect and troubleshoot live Pods.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'gke-l5-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/2/labs/686877 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'gke-l5-s2',
            stepNumber: 2,
            title: 'Seguir las instrucciones del laboratorio',
            description:
              'Completa las tareas indicadas: In this lab, you deploy a GKE Autopilot cluster using Cloud Shell, manage workloads with kubectl, and inspect and troubleshoot live Pods.',
            tip: 'Esta guía documenta el objetivo; los comandos exactos dependen de los valores de tu sesión y se toman del manual oficial.',
          },
          {
            id: 'gke-l5-s3',
            stepNumber: 3,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
    ],
    healthCheckRanges: [],
    examTraps: [
      { trap: 'Confundir Autopilot con Standard', solution: 'En Autopilot Google administra los nodos y cobras por recursos solicitados por los pods; en Standard administras los node pools.' },
      { trap: 'Pensar que un pod es un contenedor único y permanente', solution: 'Un pod puede tener varios contenedores y es efímero; usa Deployments para mantener réplicas.' },
      { trap: 'Ejecutar kubectl sin credenciales del clúster', solution: 'Primero ejecuta gcloud container clusters get-credentials.' },
    ],
    quizDisclaimer:
      'Estas preguntas son una autoevaluación de práctica creada para esta guía; no son preguntas ni respuestas oficiales de Google Skills.',
    quiz: [
      {
        id: 'q2-1',
        question: '¿Qué modo de GKE administra los nodos por ti?',
        options: ['Standard', 'Autopilot', 'Zonal', 'Privado'],
        correctIndex: 1,
        explanation: 'En Autopilot Google administra la infraestructura de nodos.',
      },
      {
        id: 'q2-2',
        question: '¿Qué comando obtiene credenciales para kubectl?',
        options: ['gcloud container clusters get-credentials', 'kubectl login', 'gcloud compute ssh', 'docker pull'],
        correctIndex: 0,
        explanation: 'get-credentials configura kubeconfig para el clúster.',
      },
      {
        id: 'q2-3',
        question: '¿Qué objeto mantiene un número deseado de réplicas de pods?',
        options: ['Deployment', 'Namespace', 'Secret', 'Node'],
        correctIndex: 0,
        explanation: 'Un Deployment gestiona réplicas y actualizaciones.',
      },
      {
        id: 'q2-4',
        question: '¿Qué servicio construye imágenes de contenedor en Google Cloud?',
        options: ['Cloud Build', 'Cloud Storage', 'Cloud Scheduler', 'Cloud NAT'],
        correctIndex: 0,
        explanation: 'Cloud Build compila y publica imágenes.',
      },
    ],
    glossary: [
      { term: 'GKE', definition: 'Kubernetes administrado de Google Cloud.' },
      { term: 'Autopilot', definition: 'Modo de GKE donde Google administra la infraestructura de nodos.' },
      { term: 'Deployment', definition: 'Objeto de Kubernetes que mantiene un número deseado de réplicas de pods.' },
    ],
  },
  {
    id: 'gcp-course-636',
    slug: 'build-infrastructure-with-terraform-on-google-cloud',
    templateId: '636',
    title: 'Build Infrastructure with Terraform on Google Cloud',
    shortDescription:
      'Skill badge de Terraform: fundamentos, infraestructura como código, módulos, manejo del estado (local y remoto) y un Challenge Lab.',
    duration: '1 hora 45 minutos',
    level: 'Intermedio / Skill Badge',
    category: 'Infrastructure as Code',
    badge: 'Google Cloud Skill Badge Course',
    overview:
      'Guía del curso 636 del plan ACE10-GETCERT (Semana 6). Google Skills lo lista con 5 laboratorio(s), 0 cuestionario(s) y 0 lección(es) en video; duración 1 hora 45 minutos. Esta guía mapea los laboratorios y sus objetivos; no incluye soluciones ni claves oficiales de los cuestionarios, que deben consultarse en la plataforma. La lista completa de lecciones está en la wiki.',
    classificationMatrix: [
      {
        lbType: 'Terraform Fundamentals',
        layer: 'Lab 592696',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this hands-on-lab you will create infrastructure, a virtual machine, using Terraform in the cloud environment.',
        useCase: 'Práctica del curso Build Infrastructure with Terraform on Google Cloud',
      },
      {
        lbType: 'Infrastructure as Code with Terraform',
        layer: 'Lab 592697',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this hands-on lab you will build, change, provision, and destroy infrastructure using Terraform in the cloud environment.',
        useCase: 'Práctica del curso Build Infrastructure with Terraform on Google Cloud',
      },
      {
        lbType: 'Interact with Terraform Modules',
        layer: 'Lab 592698',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this hands-on lab you will create and use Terraform modules to organize your cloud configuration.',
        useCase: 'Práctica del curso Build Infrastructure with Terraform on Google Cloud',
      },
      {
        lbType: 'Manage Terraform State',
        layer: 'Lab 592699',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'This hands-on lab explores how to import existing infrastructure, write Terraform configuration that matches that infrastructure, and manipulate state storage w',
        useCase: 'Práctica del curso Build Infrastructure with Terraform on Google Cloud',
      },
      {
        lbType: 'Build Infrastructure with Terraform on Google Cloud: Challenge Lab',
        layer: 'Lab 592700',
        scope: 'Challenge',
        trafficScheme: 'No aplica',
        architecture: 'In this challenge lab, you will be tested on your knowledge to import, create, destroy, and update infrastructure using Terraform.',
        useCase: 'Práctica del curso Build Infrastructure with Terraform on Google Cloud',
      },
    ],
    labs: [
      {
        id: 'tf-lab-1-592696',
        labNumber: 1,
        title: 'Terraform Fundamentals',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 592696: In this hands-on-lab you will create infrastructure, a virtual machine, using Terraform in the cloud environment.',
        keyConcepts: [
          'In this hands-on-lab you will create infrastructure, a virtual machine, using Terraform in the cloud environment.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'tf-l1-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/636/labs/592696 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'tf-l1-s2',
            stepNumber: 2,
            title: 'Tarea 1: Install Terraform',
            description: 'To configure the HashiCorp repository and install Terraform, and to ensure that this installation persists across future sessions, run the following commands in the Cloud Shell terminal:',
            command: 'cat <<\'EOF\' > ~/.customize_environment\n# Set up HashiCorp repository and install Terraform\nwget -O - https://apt.releases.hashicorp.com/gpg | sudo gpg --dearmor -o /usr/share/keyrings/hashicorp-archive-keyring.gpg\necho "deb [arch=$(dpkg --print-architecture) signed-by=/usr/share/keyrings/hashicorp-archive-keyring.gpg] https://apt.releases.hashicorp.com $(grep -oP \'(?<=UBUNTU_CODENAME=).*\' /etc/os-release || lsb_release -cs) main" | sudo tee /etc/apt/sources.list.d/hashicorp.list\nsudo apt update && sudo apt install -y terraform\nEOF\nbash ~/.customize_environment',
            tip: 'Terraform is not pre-installed in Cloud Shell. You must install the Terraform CLI and configure it to persist across your Cloud Shell sessions.',
          },
          {
            id: 'tf-l1-s3',
            stepNumber: 3,
            title: 'Tarea 1: Install Terraform',
            description: 'To verify that Terraform has been installed correctly, run:',
            command: 'terraform --version',
          },
          {
            id: 'tf-l1-s4',
            stepNumber: 4,
            title: 'Tarea 1: Install Terraform',
            description: 'The output should show the installed version (v1.5.7 or later):',
            command: 'Terraform v1.9.0',
          },
          {
            id: 'tf-l1-s5',
            stepNumber: 5,
            title: 'Tarea 2: Configuration',
            description: 'In Cloud Shell, create an empty configuration file named instance.tf with the following command:',
            command: 'touch instance.tf',
            tip: 'With Terraform installed, you can immediately start creating some infrastructure. The set of files used to describe infrastructure in Terraform is simply known as a Terraform configuration. In this section, you will write your first configuration to launch a single VM instance. The format of the configuration files can be found in the Terraform Language Documentation. We recommend using JSON for creating configuration files.',
          },
          {
            id: 'tf-l1-s6',
            stepNumber: 6,
            title: 'Tarea 2: Configuration',
            description: 'Click the instance.tf file and add the following content in it:',
            command: 'resource "google_compute_instance" "default" {\n  project      = "<Project ID>"\n  zone         = "<zone>"\n  name         = "terraform"\n  machine_type = "e2-medium"\n  boot_disk {\n    initialize_params {\n      image = "<Debian image ID>"\n    }\n  }\n  network_interface {\n    network = "default"\n    access_config {\n    }\n  }\n}',
            tip: 'Click Open Editor on the Cloud Shell toolbar. To switch between Cloud Shell and the code editor, click Open Editor or Open Terminal as required, or click Open in a new window to leave the Editor open in a separate tab. Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l1-s7',
            stepNumber: 7,
            title: 'Tarea 2: Configuration',
            description: 'In the Cloud Shell Terminal, run the following code to verify that your new file has been added and that there are no other *.tf files in your directory, as Terraform loads all .tf files:',
            command: 'ls',
            tip: 'This is a complete configuration that Terraform is ready to apply. The general structure should be intuitive and straightforward. The "resource" block in the instance.tf file defines a resource that exists within the infrastructure. A resource might be a physical component such as a VM instance. The resource block has two strings before opening the block: the resource type and the resource name. For this lab, the resource type is google_compute_i',
          },
          {
            id: 'tf-l1-s8',
            stepNumber: 8,
            title: 'Tarea 2: Initialization',
            description: 'Download and install the provider binary:',
            command: 'terraform init',
            tip: 'The first command to run for a new configuration—or after checking out an existing configuration from version control—is terraform init. This will initialize various local settings and data that will be used by subsequent commands. Terraform uses a plugin-based architecture to support the numerous infrastructure and service providers available. Each "provider" is its own encapsulated binary that is distributed separately from Terraform itself. Th',
          },
          {
            id: 'tf-l1-s9',
            stepNumber: 9,
            title: 'Tarea 2: Initialization',
            description: 'The Google provider plugin is downloaded and installed in a subdirectory of the current working directory, along with various other book keeping files. You will see an "Initializing provider plugins" message. Terraform knows that you\'re running from a Google project, and it is getting Google resources.',
            command: 'Installing hashicorp/google v6.47.0...',
          },
          {
            id: 'tf-l1-s10',
            stepNumber: 10,
            title: 'Tarea 2: Initialization',
            description: 'Create an execution plan:',
            command: 'terraform plan',
            tip: 'The output specifies which version of the plugin is being installed and suggests that you specify this version in future configuration files to ensure that terraform init will install a compatible version.',
          },
          {
            id: 'tf-l1-s11',
            stepNumber: 11,
            title: 'Tarea 2: Apply changes',
            description: 'In the same directory as the instance.tf file you created, run this command:',
            command: 'terraform apply',
            tip: 'Terraform performs a refresh, unless explicitly disabled, and then determines what actions are necessary to achieve the desired state specified in the configuration files. This command is a convenient way to check whether the execution plan for a set of changes matches your expectations without making any changes to real resources or to the state. For example, you might run this command before committing a change to version control, to create con',
          },
          {
            id: 'tf-l1-s12',
            stepNumber: 12,
            title: 'Tarea 2: Apply changes',
            description: 'Example output:',
            command: 'An execution plan has been generated and is shown below.\nResource actions are indicated with the following symbols:\n  + create\n\nTerraform will perform the following actions:\n\n  # google_compute_instance.default will be created\n  + resource "google_compute_instance" "default" {\n      + can_ip_forward       = false\n      + cpu_platform         = (known after apply)\n      + deletion_protection  = false\n      + guest_accelerator    = (known after apply)\n      + id                   = (known after apply)\n      + instance_id          = (known after apply)\n      + label_fingerprint    = (known after apply)\n      + machine_type         = "e2-medium"\n      + metadata_fingerprint = (known after apply)\n      + name                 = "terraform"\n      + project              = "qwiklabs-gcp-42390cc9da8a4c4b"\n      + self_link            = (known after apply)\n      + tags_fingerprint     = (known after apply)\n      + zone                 = "us-west1-c"\n\n      + boot_disk {\n          + auto_delete                = true\n          + device_name                = (known after apply)\n          + disk_encryption_key_sha256 = (known after apply)\n          + kms_key_self_link          = (known after apply)\n          + source                     = (known after apply)\n\n          + initialize_params {\n              + image  = "<Debian image ID>"\n              + labels = (known after apply)\n              + size   = (known after apply)\n              + type   = (known after apply)\n            }\n        }\n\n      + network_interface {\n          + address            = (known after apply)\n          + name               = (known after apply)\n          + network            = "default"\n          + network_ip         = (known after apply)\n          + subnetwork         = (known after apply)\n          + subnetwork_project = (known after apply)\n\n          + access_config {\n              + assigned_nat_ip = (known after apply)\n              + nat_ip          = (known after apply)\n              + network_tier    = (known after apply)\n            }\n        }\n\n      + scheduling {\n          + automatic_restart   = (known after apply)\n          + on_host_maintenance = (known after apply)\n          + preemptible         = (known after apply)\n\n          + node_affinities {\n              + key      = (known after apply)\n              + operator = (known after apply)\n              + values   = (known after apply)\n            }\n        }\n\n    }\n\nPlan: 1 to add, 0 to change, 0 to destroy.\n\nDo you want to perform these actions? Terraform will perform the actions described above. Only \'yes\' will be accepted to approve.\n\nEnter a value:',
            tip: 'The resulting output shows the Execution Plan, which describes the actions Terraform will take in order to change real infrastructure to match the configuration. The output format is similar to the diff format generated by tools like Git. There is a + next to google_compute_instance.terraform, which means that Terraform will create this resource. Following that are the attributes that will be set. When the value displayed is <computed>, it means  Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l1-s13',
            stepNumber: 13,
            title: 'Tarea 2: Apply changes',
            description: 'In Cloud Shell, run the following command to inspect the current state:',
            command: 'terraform show',
            tip: 'If the plan was created successfully, Terraform now pauses and waits for approval before proceeding. In a production environment, if anything in the Execution Plan seems incorrect or dangerous, it\'s safe to cancel at this point and no changes have yet been made to your infrastructure. In this case the plan looks acceptable, so type yes at the confirmation prompt to proceed, and press Enter. Executing the plan takes a few minutes because Terraform',
          },
          {
            id: 'tf-l1-s14',
            stepNumber: 14,
            title: 'Tarea 2: Apply changes',
            description: 'Example output:',
            command: '# google_compute_instance.default:\nresource "google_compute_instance" "default" {\n    can_ip_forward       = false\n    cpu_platform         = "Intel Haswell"\n    deletion_protection  = false\n    guest_accelerator    = []\n    id                   = "terraform"\n    instance_id          = "3408292216444307052"\n    label_fingerprint    = "42WmSpB8rSM="\n    machine_type         = "e2-medium"\n    metadata_fingerprint = "s6I5s2tjfKw="\n    name                 = "terraform"\n    project              = "qwiklabs-gcp-42390cc9da8a4c4b"\n    self_link            = "https://www.googleapis.com/compute/v1/projects/qwiklabs-gcp-42390cc9da8a4c4b/zones/<VALOR>/instances/terraform"\n    tags_fingerprint     = "42WmSpB8rSM="\n    zone                 = "<VALOR>"\n\n    boot_disk {\n        auto_delete = true\n        device_name = "persistent-disk-0"\n        source      = "https://www.googleapis.com/compute/v1/projects/qwiklabs-gcp-42390cc9da8a4c4b/zones/<VALOR>/disks/terraform"\n\n....',
            tip: 'Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l1-s15',
            stepNumber: 15,
            title: 'Tarea 3: Test your understanding',
            description: 'The following multiple-choice questions should reinforce your understanding of this lab\'s concepts. Answer them to the best of your abilities.',
          },
          {
            id: 'tf-l1-s16',
            stepNumber: 16,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'tf-lab-2-592697',
        labNumber: 2,
        title: 'Infrastructure as Code with Terraform',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 592697: In this hands-on lab you will build, change, provision, and destroy infrastructure using Terraform in the cloud environment.',
        keyConcepts: [
          'In this hands-on lab you will build, change, provision, and destroy infrastructure using Terraform in the cloud environment.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'tf-l2-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/636/labs/592697 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'tf-l2-s2',
            stepNumber: 2,
            title: 'Tarea 1: Build infrastructure',
            description: 'Create the main.tf file:',
            command: 'touch main.tf',
            tip: 'Start by creating your example configuration to a file named main.tf. Terraform recognizes files ending in .tf or .tf.json as configuration files and loads them when it runs.',
          },
          {
            id: 'tf-l2-s3',
            stepNumber: 3,
            title: 'Tarea 1: Build infrastructure',
            description: 'In the Editor, add the following content to the main.tf file.',
            command: 'terraform {\n  required_providers {\n    google = {\n      source = "hashicorp/google"\n      version = "3.5.0"\n    }\n  }\n}\n\nprovider "google" {\n\n  project = "<PROJECT ID>"\n  region  = "<REGION>"\n  zone    = "<ZONE>"\n}\n\nresource "google_compute_network" "vpc_network" {\n  name = "terraform-network"\n}',
            tip: 'Click the Open Editor button on the toolbar of Cloud Shell. (You can switch between Cloud Shell and the code editor by using the Open Editor and Open Terminal icons as required, or click the Open in new window button to leave the Editor open in a separate tab). Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l2-s4',
            stepNumber: 4,
            title: 'Tarea 1: Initialization',
            description: 'In the Cloud Shell terminal (click Open Terminal if needed), initialize your new Terraform configuration:',
            command: 'terraform init',
            tip: 'The terraform {} block is required so Terraform knows which provider to download from the Terraform Registry. In the configuration above, the google provider\'s source is defined as hashicorp/google which is shorthand for registry.terraform.io/hashicorp/google. You can also assign a version to each provider defined in the required_providers block. The version argument is optional, but recommended. It is used to constrain the provider to a specific',
          },
          {
            id: 'tf-l2-s5',
            stepNumber: 5,
            title: 'Tarea 1: Creating resources',
            description: 'Apply you configuration now by running the command terraform apply:',
            command: 'terraform apply',
          },
          {
            id: 'tf-l2-s6',
            stepNumber: 6,
            title: 'Tarea 1: Creating resources',
            description: 'Executing the plan takes a few minutes since Terraform waits for the network to be created successfully:',
            command: '# ...\n  Enter a value: yes\n\ngoogle_compute_network.vpc_network: Creating...\ngoogle_compute_network.vpc_network: Still creating... [10s elapsed]\ngoogle_compute_network.vpc_network: Still creating... [20s elapsed]\ngoogle_compute_network.vpc_network: Still creating... [30s elapsed]\ngoogle_compute_network.vpc_network: Still creating... [40s elapsed]\ngoogle_compute_network.vpc_network: Still creating... [50s elapsed]\ngoogle_compute_network.vpc_network: Creation complete after 58s [id=terraform-network]\n\nApply complete! Resources: 1 added, 0 changed, 0 destroyed.',
            tip: 'The output has a + next to resource "google_compute_network" "vpc_network", meaning that Terraform will create this resource. Beneath that, it shows the attributes that will be set. When the value displayed is (known after apply), it means that the value won\'t be known until the resource is created. If the plan was created successfully, Terraform will now pause and wait for approval before proceeding. If anything in the plan seems incorrect or da',
          },
          {
            id: 'tf-l2-s7',
            stepNumber: 7,
            title: 'Tarea 1: Creating resources',
            description: 'In Cloud Shell, run the terraform show command to inspect the current state:',
            command: 'terraform show',
            tip: 'After this, Terraform is all done! You can go to the Cloud console to see the network you have provisioned. In the Google Cloud console, from the Navigation menu, navigate to VPC network. You should see the terraform-network has been provisioned.',
          },
          {
            id: 'tf-l2-s8',
            stepNumber: 8,
            title: 'Tarea 2: Add resources',
            description: 'In the Editor, add a compute instance resource to main.tf:',
            command: 'resource "google_compute_instance" "vm_instance" {\n  name         = "terraform-instance"\n  machine_type = "e2-micro"\n\n  boot_disk {\n    initialize_params {\n      image = "debian-cloud/<debian-12>"\n    }\n  }\n\n  network_interface {\n    network = google_compute_network.vpc_network.name\n    access_config {\n    }\n  }\n}',
            tip: 'In the previous section, you created basic infrastructure with Terraform: a VPC network. In this section, you\'re going to modify your configuration, and see how Terraform handles change. Infrastructure is continuously evolving, and Terraform was built to help manage and enact that change. As you change Terraform configurations, Terraform builds an execution plan that only modifies what is necessary to reach your desired state. By using Terraform  Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l2-s9',
            stepNumber: 9,
            title: 'Tarea 2: Add resources',
            description: 'Now run terraform apply to create the compute instance:',
            command: 'terraform apply',
            tip: 'This resource includes a few more arguments. The name and machine type are simple strings, but boot_disk and network_interface are more complex blocks. You can see all of the available options in the google_compute_instance documentation. For this example, your compute instance will use a Debian operating system, and will be connected to the VPC Network you created earlier. Notice how this configuration refers to the network\'s name property with ',
          },
          {
            id: 'tf-l2-s10',
            stepNumber: 10,
            title: 'Tarea 2: Changing resources',
            description: 'Add a tags argument to your vm_instance resource in the main.tf file so that it looks like this:',
            command: 'resource "google_compute_instance" "vm_instance" {\n  name         = "terraform-instance"\n  machine_type = "e2-micro"\n  tags         = ["web", "dev"] # Add this line\n  # ...\n}',
            tip: 'Once again, answer yes to the confirmation prompt. This is a fairly straightforward change - you added a "google_compute_instance" resource named "vm_instance" to your configuration, and Terraform created the resource in Google Cloud. In addition to creating resources, Terraform can also make changes to those resources.',
          },
          {
            id: 'tf-l2-s11',
            stepNumber: 11,
            title: 'Tarea 2: Changing resources',
            description: 'Run terraform apply again to update the instance:',
            command: 'terraform apply',
          },
          {
            id: 'tf-l2-s12',
            stepNumber: 12,
            title: 'Tarea 2: Destructive changes',
            description: 'Edit the boot_disk block inside the vm_instance resource in your main.tf configuration file and change it to the following:',
            command: 'boot_disk {\n    initialize_params {\n      image = "cos-cloud/cos-stable"\n    }\n  }',
            tip: 'The prefix ~ means that Terraform updates the resource in-place. Apply this change by responding yes, and Terraform adds the tags to your instance. A destructive change is a change that requires the provider to replace the existing resource rather than updating it. This usually happens because the cloud provider doesn\'t support updating the resource in the way described by your configuration. Changing the disk image of your instance is one exampl',
          },
          {
            id: 'tf-l2-s13',
            stepNumber: 13,
            title: 'Tarea 2: Destructive changes',
            description: 'Now run terraform apply again to explore how Terraform applies this change to the existing resources:',
            command: 'terraform apply',
          },
          {
            id: 'tf-l2-s14',
            stepNumber: 14,
            title: 'Tarea 2: Destroy infrastructure',
            description: 'Try the terraform destroy command. Answer yes when prompted to execute this plan and destroy the infrastructure:',
            command: 'terraform destroy',
            tip: 'The prefix -/+ means that Terraform will destroy and recreate the resource, rather than updating it in-place. While some attributes can be updated in-place (which are shown with the ~ prefix), changing the boot disk image for an instance requires recreating it. Terraform and the Google Cloud provider handle these details for you, and the execution plan makes it clear what Terraform will do. Additionally, the execution plan shows that the disk ima',
          },
          {
            id: 'tf-l2-s15',
            stepNumber: 15,
            title: 'Tarea 3: Create resource dependencies',
            description: 'Run the following command to recreate your network and instance:',
            command: 'terraform apply',
            tip: 'In this section, you learn more about resource dependencies and how to use resource parameters to share information about one resource with other resources. Real-world infrastructure has a diverse set of resources and resource types. Terraform configurations can contain multiple resources, multiple resource types, and these types can even span multiple providers. In this section, you are shown a basic example of how to configure multiple resource',
          },
          {
            id: 'tf-l2-s16',
            stepNumber: 16,
            title: 'Tarea 3: Assign a static IP address',
            description: 'Add the following to your main.tf configuration file to assign a static IP to the VM instance:',
            command: 'resource "google_compute_address" "vm_static_ip" {\n  name = "terraform-static-ip"\n}',
            tip: 'After you respond to the prompt with yes, the resources are created.',
          },
          {
            id: 'tf-l2-s17',
            stepNumber: 17,
            title: 'Tarea 3: Assign a static IP address',
            description: 'Next, run terraform plan:',
            command: 'terraform plan',
            tip: 'This should look familiar from the earlier example of adding a VM instance resource, except this time you\'re creating a "google_compute_address" resource type. This resource type allocates a reserved IP address to your project.',
          },
          {
            id: 'tf-l2-s18',
            stepNumber: 18,
            title: 'Tarea 3: Assign a static IP address',
            description: 'You can see what will be created with terraform plan:',
            command: '$ terraform plan\nRefreshing Terraform state in-memory prior to plan...\nThe refreshed state will be used to calculate this plan, but will not be\npersisted to local or remote state storage.\n\ngoogle_compute_network.vpc_network: Refreshing state... [id=terraform-network]\ngoogle_compute_instance.vm_instance: Refreshing state... [id=terraform-instance]\n\n------------------------------------------------------------------------\n\nAn execution plan has been generated and is shown below.\nResource actions are indicated with the following symbols:\n  + create\n\nTerraform will perform the following actions:\n\n  # google_compute_address.vm_static_ip will be created\n  + resource "google_compute_address" "vm_static_ip" {\n      + address            = (known after apply)\n      + address_type       = "EXTERNAL"\n      + creation_timestamp = (known after apply)\n      + id                 = (known after apply)\n      + name               = "terraform-static-ip"\n      + network_tier       = (known after apply)\n      + project            = (known after apply)\n      + region             = (known after apply)\n      + self_link          = (known after apply)\n      + subnetwork         = (known after apply)\n      + users              = (known after apply)\n    }\n\nPlan: 1 to add, 0 to change, 0 to destroy.\n\n------------------------------------------------------------------------\n\nNote: You didn\'t specify an "-out" parameter to save this plan, so Terraform can\'t guarantee that exactly these actions will be performed if\n"terraform apply" is subsequently run.',
          },
          {
            id: 'tf-l2-s19',
            stepNumber: 19,
            title: 'Tarea 3: Assign a static IP address',
            description: 'Update the network_interface configuration for your instance like so:',
            command: 'network_interface {\n    network = google_compute_network.vpc_network.self_link\n    access_config {\n      nat_ip = google_compute_address.vm_static_ip.address\n    }\n  }',
            tip: 'Unlike terraform apply, the plan command will only show what would be changed, and never actually apply the changes directly. Notice that the only change you have made so far is to add a static IP. Next, you need to attach the IP address to your instance.',
          },
          {
            id: 'tf-l2-s20',
            stepNumber: 20,
            title: 'Tarea 3: Assign a static IP address',
            description: 'Run terraform plan again, but this time, save the plan:',
            command: 'terraform plan -out static_ip',
            tip: 'The access_config block has several optional arguments, and in this case you\'ll set nat_ip to be the static IP address. When Terraform reads this configuration, it will: Ensure that vm_static_ip is created before vm_instance Save the properties of vm_static_ip in the state Set nat_ip to the value of the vm_static_ip.address property',
          },
          {
            id: 'tf-l2-s21',
            stepNumber: 21,
            title: 'Tarea 3: Assign a static IP address',
            description: 'Run terraform apply "static_ip" to see how Terraform plans to apply this change:',
            command: 'terraform apply "static_ip"',
            tip: 'Saving the plan this way ensures that you can apply exactly the same plan in the future. If you try to apply the file created by the plan, Terraform will first check to make sure the exact same set of changes will be made before applying the plan. In this case, you can see that Terraform will create a new google_compute_address and update the existing VM to use it.',
          },
          {
            id: 'tf-l2-s22',
            stepNumber: 22,
            title: 'Tarea 3: Explore implicit and explicit dependencies',
            description: 'Add a Cloud Storage bucket and an instance with an explicit dependency on the bucket by adding the following to main.tf:',
            command: '# New resource for the storage bucket our application will use.\nresource "google_storage_bucket" "example_bucket" {\n  name     = "<PROJECT_ID>"\n  location = "US"\n\n  website {\n    main_page_suffix = "index.html"\n    not_found_page   = "404.html"\n  }\n}\n\n# Create a new instance that uses the bucket\nresource "google_compute_instance" "another_instance" {\n  # Tells Terraform that this VM instance must be created only after the\n  # storage bucket has been created.\n  depends_on = [google_storage_bucket.example_bucket]\n\n  name         = "terraform-instance-2"\n  machine_type = "e2-micro"\n\n  boot_disk {\n    initialize_params {\n      image = "cos-cloud/cos-stable"\n    }\n  }\n\n  network_interface {\n    network = google_compute_network.vpc_network.self_link\n    access_config {\n    }\n  }\n}',
            tip: 'As shown above, Terraform created the static IP before modifying the VM instance. Due to the interpolation expression that passes the IP address to the instance\'s network interface configuration, Terraform is able to infer a dependency, and knows it must create the static IP before updating the instance. By studying the resource attributes used in interpolation expressions, Terraform can automatically infer when one resource depends on another. I Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l2-s23',
            stepNumber: 23,
            title: 'Tarea 3: Explore implicit and explicit dependencies',
            description: 'Now run terraform plan and terraform apply to see these changes in action:',
            command: 'terraform plan\nterraform apply',
            tip: 'You may wonder where in your configuration these resources should go. The order that resources are defined in a terraform configuration file has no effect on how Terraform applies your changes. Organize your configuration files in a way that makes the most sense for you and your team.',
          },
          {
            id: 'tf-l2-s24',
            stepNumber: 24,
            title: 'Tarea 4: Define a provisioner',
            description: 'To define a provisioner, modify the resource block defining the first vm_instance in your configuration to look like the following:',
            command: 'resource "google_compute_instance" "vm_instance" {\n  name         = "terraform-instance"\n  machine_type = "e2-micro"\n  tags         = ["web", "dev"]\n\n  provisioner "local-exec" {\n    command = "echo ${self.name}:  ${self.network_interface[0].access_config[0].nat_ip} >> ip_address.txt"\n  }\n\n  # ...\n}',
            tip: 'The compute instance you launched at this point is based on the Google image given, but has no additional software installed or configuration applied. Google Cloud allows customers to manage their own custom operating system images. This can be a great way to ensure that the instances you provision with Terraform are pre-configured based on your needs. Packer is the perfect tool for this and includes a builder for Google Cloud. Terraform uses pro',
          },
          {
            id: 'tf-l2-s25',
            stepNumber: 25,
            title: 'Tarea 4: Define a provisioner',
            description: 'Run terraform apply:',
            command: 'terraform apply',
            tip: 'This adds a provisioner block within the resource block. Multiple provisioner blocks can be added to define multiple provisioning steps. Terraform supports many provisioners, but for this example you are using the local-exec provisioner. The local-exec provisioner executes a command locally on the machine running Terraform, not the VM instance itself. You\'re using this provisioner versus the others so we don\'t have to worry about specifying any c',
          },
          {
            id: 'tf-l2-s26',
            stepNumber: 26,
            title: 'Tarea 4: Define a provisioner',
            description: 'Use terraform taint to tell Terraform to recreate the instance:',
            command: 'terraform taint google_compute_instance.vm_instance',
            tip: 'At this point, the output may be confusing at first. Terraform found nothing to do - and if you check, you\'ll find that there\'s no ip_address.txt file on your local machine. Terraform treats provisioners differently from other arguments. Provisioners only run when a resource is created, but adding a provisioner does not force that resource to be destroyed and recreated.',
          },
          {
            id: 'tf-l2-s27',
            stepNumber: 27,
            title: 'Tarea 4: Define a provisioner',
            description: 'Run terraform apply now:',
            command: 'terraform apply',
            tip: 'A tainted resource will be destroyed and recreated during the next apply.',
          },
          {
            id: 'tf-l2-s28',
            stepNumber: 28,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'tf-lab-3-592698',
        labNumber: 3,
        title: 'Interact with Terraform Modules',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 592698: In this hands-on lab you will create and use Terraform modules to organize your cloud configuration.',
        keyConcepts: [
          'In this hands-on lab you will create and use Terraform modules to organize your cloud configuration.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'tf-l3-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/636/labs/592698 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'tf-l3-s2',
            stepNumber: 2,
            title: 'Tarea 1: Create a Terraform configuration',
            description: 'To start, run the following commands in Cloud Shell to clone the example simple project from the Google Terraform modules GitHub repository and switch to the v6.0.1 branch:',
            command: 'git clone https://github.com/terraform-google-modules/terraform-google-network\ncd terraform-google-network\ngit checkout tags/v6.0.1 -b v6.0.1',
            tip: 'In this section, you use modules from the Terraform Registry to provision an example environment in Google Cloud. The concepts you use here are applicable to any modules from any source. Open the Terraform Registry page for the Terraform Network module in a new browser tab or window. The page looks like this: The page includes information about the module and a link to the source repository. The right side of the page includes a dropdown interfac',
          },
          {
            id: 'tf-l3-s3',
            stepNumber: 3,
            title: 'Tarea 1: Create a Terraform configuration',
            description: 'In the Editor, navigate to terraform-google-network/examples/simple_project, and open the main.tf file. Your main.tf configuration should look like this:',
            command: 'module "test-vpc-module" {\n  source       = "terraform-google-modules/network/google"\n  version      = "~> 6.0"\n  project_id   = var.project_id\n  network_name = "my-custom-mode-network"\n  mtu          = 1460\n\n  subnets = [\n    {\n      subnet_name   = "subnet-01"\n      subnet_ip     = "10.10.10.0/24"\n      subnet_region = "us-west1"\n    },\n    {\n      subnet_name           = "subnet-02"\n      subnet_ip             = "10.10.20.0/24"\n      subnet_region         = "us-west1"\n      subnet_private_access = "true"\n      subnet_flow_logs      = "true"\n    },\n    {\n      subnet_name               = "subnet-03"\n      subnet_ip                 = "10.10.30.0/24"\n      subnet_region             = "us-west1"\n      subnet_flow_logs          = "true"\n      subnet_flow_logs_interval = "INTERVAL_10_MIN"\n      subnet_flow_logs_sampling = 0.7\n      subnet_flow_logs_metadata = "INCLUDE_ALL_METADATA"\n      subnet_flow_logs_filter   = "false"\n    }\n  ]\n}',
            tip: 'This ensures that you\'re using the correct version number. On the Cloud Shell toolbar, click Open Editor.',
          },
          {
            id: 'tf-l3-s4',
            stepNumber: 4,
            title: 'Tarea 1: Define root input variables',
            description: 'Update the project_id variable to set the default value to your Project ID:',
            command: 'variable "project_id" {\n  description = "The project ID to host the network in"\n  default     = "<PROJECT_ID>"\n}',
            tip: 'This configuration includes one important block: module "test-vpc-module" defines a Virtual Private Cloud (VPC), which provides networking services for the rest of your infrastructure. Some input variables are required, which means that the module doesn\'t provide a default value; an explicit value must be provided in order for Terraform to run correctly. Within the module "test-vpc-module" block, review the input variables you are setting. Each o Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l3-s5',
            stepNumber: 5,
            title: 'Tarea 1: Define root input variables',
            description: 'In the variables.tf file, define the variable network_name and set the default value to example-vpc:',
            command: 'variable "network_name" {\n  description = "The name of the network to be created"\n  default     = "example-vpc"\n}',
          },
          {
            id: 'tf-l3-s6',
            stepNumber: 6,
            title: 'Tarea 1: Define root input variables',
            description: 'Your module should resemble the following:',
            command: 'module "test-vpc-module" {\n  source       = "terraform-google-modules/network/google"\n  version      = "~> 6.0"\n  project_id   = var.project_id\n  network_name = var.network_name\n  mtu          = 1460\n\n  subnets = [\n    {\n      subnet_name   = "subnet-01"\n      subnet_ip     = "10.10.10.0/24"\n      subnet_region = "<REGION>"\n    },\n    {\n      subnet_name           = "subnet-02"\n      subnet_ip             = "10.10.20.0/24"\n      subnet_region         = "<REGION>"\n      subnet_private_access = "true"\n      subnet_flow_logs      = "true"\n    },\n    {\n      subnet_name               = "subnet-03"\n      subnet_ip                 = "10.10.30.0/24"\n      subnet_region             = "<REGION>"\n      subnet_flow_logs          = "true"\n      subnet_flow_logs_interval = "INTERVAL_10_MIN"\n      subnet_flow_logs_sampling = 0.7\n      subnet_flow_logs_metadata = "INCLUDE_ALL_METADATA"\n      subnet_flow_logs_filter   = "false"\n    }\n  ]\n}',
            tip: 'In the main.tf file, update the test-vpc-module to use var.network_name and update the subnet region to . Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l3-s7',
            stepNumber: 7,
            title: 'Tarea 1: Define root output values',
            description: 'Navigate to the outputs.tf file inside of your configuration\'s directory. Verify that the file contains the following:',
            command: 'output "network_name" {\n  value       = module.test-vpc-module.network_name\n  description = "The name of the VPC being created"\n}\n\noutput "network_self_link" {\n  value       = module.test-vpc-module.network_self_link\n  description = "The URI of the VPC being created"\n}\n\noutput "project_id" {\n  value       = module.test-vpc-module.project_id\n  description = "VPC project id"\n}\n\noutput "subnets_names" {\n  value       = module.test-vpc-module.subnets_names\n  description = "The names of the subnets being created"\n}\n\noutput "subnets_ips" {\n  value       = module.test-vpc-module.subnets_ips\n  description = "The IP and cidrs of the subnets being created"\n}\n\noutput "subnets_regions" {\n  value       = module.test-vpc-module.subnets_regions\n  description = "The region where subnets will be created"\n}\n\noutput "subnets_private_access" {\n  value       = module.test-vpc-module.subnets_private_access\n  description = "Whether the subnets will have access to Google API\'s without a public IP"\n}\n\noutput "subnets_flow_logs" {\n  value       = module.test-vpc-module.subnets_flow_logs\n  description = "Whether the subnets will have VPC flow logs enabled"\n}\n\noutput "subnets_secondary_ranges" {\n  value       = module.test-vpc-module.subnets_secondary_ranges\n  description = "The secondary ranges associated with these subnets"\n}\n\noutput "route_names" {\n  value       = module.test-vpc-module.route_names\n  description = "The routes associated with this VPC"\n}',
            tip: 'Modules also have output values, which are defined within the module with the output keyword. You can access them by referring to module.<MODULE NAME>.<OUTPUT NAME>. Like input variables, module outputs are listed under the outputs tab in the Terraform Registry. Module outputs are usually either passed to other parts of your configuration or defined as outputs in your root module. This lab includes examples of both.',
          },
          {
            id: 'tf-l3-s8',
            stepNumber: 8,
            title: 'Tarea 1: Provision infrastructure',
            description: 'In Cloud Shell, navigate to your simple_project directory:',
            command: 'cd ~/terraform-google-network/examples/simple_project',
          },
          {
            id: 'tf-l3-s9',
            stepNumber: 9,
            title: 'Tarea 1: Provision infrastructure',
            description: 'Initialize your Terraform configuration:',
            command: 'terraform init',
          },
          {
            id: 'tf-l3-s10',
            stepNumber: 10,
            title: 'Tarea 1: Provision infrastructure',
            description: 'Create your VPC:',
            command: 'terraform apply',
          },
          {
            id: 'tf-l3-s11',
            stepNumber: 11,
            title: 'Tarea 1: Provision infrastructure',
            description: 'Output:',
            command: 'Outputs:\nnetwork_name = "example-vpc"\nnetwork_self_link = "https://www.googleapis.com/compute/v1/projects/qwiklabs-gcp-01-a68489b0625b/global/networks/example-vpc"\nproject_id = "<PROJECT_ID>"\nroute_names = []\nsubnets_flow_logs = [\n  false,\n  true,\n  true,\n]\nsubnets_ips = [\n  "10.10.10.0/24",\n  "10.10.20.0/24",\n  "10.10.30.0/24",\n]\nsubnets_names = [\n  "subnet-01",\n  "subnet-02",\n  "subnet-03",\n]\n....\n....',
            tip: 'To apply the changes and continue, respond to the prompt with yes. Great! You\'ve just used your first module. Your configuration\'s output should resemble the following. Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l3-s12',
            stepNumber: 12,
            title: 'Tarea 1: Clean up your infrastructure',
            description: 'Destroy the infrastructure you created:',
            command: 'terraform destroy',
            tip: 'When using a new module for the first time, you must run either terraform init or terraform get to install the module. When either of these commands is run, Terraform installs any new modules in the .terraform/modules directory within your configuration\'s working directory. For local modules, Terraform creates a symlink to the module\'s directory. Because of this, any changes to local modules are effective immediately, without your having to re-ru',
          },
          {
            id: 'tf-l3-s13',
            stepNumber: 13,
            title: 'Tarea 1: Clean up your infrastructure',
            description: 'Once you\'ve destroyed your resourced, delete the terraform-google-network folder.',
            command: 'cd ~\nrm -rd terraform-google-network -f',
            tip: 'Respond to the prompt with yes. Terraform destroys the infrastructure you created.',
          },
          {
            id: 'tf-l3-s14',
            stepNumber: 14,
            title: 'Tarea 2: Module structure',
            description: 'Terraform treats any local directory referenced in the source argument of a module block as a module. A typical file structure for a new module is:',
            command: '├── LICENSE\n├── README.md\n├── main.tf\n├── variables.tf\n├── outputs.tf',
            tip: 'In the last task, you used a module from the Terraform Registry to create a VPC network in Google Cloud. Although using existing Terraform modules correctly is an important skill, every Terraform practitioner also benefits from learning how to create modules. We recommend that you create every Terraform configuration with the assumption that it may be used as a module, because this helps you design your configurations to be flexible, reusable, an',
          },
          {
            id: 'tf-l3-s15',
            stepNumber: 15,
            title: 'Tarea 2: Create a module',
            description: 'Create the directory for your new module:',
            command: 'cd ~\ntouch main.tf\nmkdir -p modules/gcs-static-website-bucket',
            tip: 'Each of these files serves a purpose: LICENSE contains the license under which your module will be distributed. When you share your module, the LICENSE file will let people using it know the terms under which it has been made available. Terraform itself does not use this file. README.md contains documentation in markdown format that describes how to use your module. Terraform does not use this file, but services like the Terraform Registry and Gi',
          },
          {
            id: 'tf-l3-s16',
            stepNumber: 16,
            title: 'Tarea 2: Create a module',
            description: 'Navigate to the module directory and run the following commands to create three empty files:',
            command: 'cd modules/gcs-static-website-bucket\ntouch website.tf variables.tf outputs.tf',
          },
          {
            id: 'tf-l3-s17',
            stepNumber: 17,
            title: 'Tarea 2: Create a module',
            description: 'Inside the gcs-static-website-bucket directory, run the following command to create a file called README.md with the following content:',
            command: 'tee -a README.md <<EOF\n# GCS static website bucket\n\nThis module provisions Cloud Storage buckets configured for static website hosting.\nEOF',
          },
          {
            id: 'tf-l3-s18',
            stepNumber: 18,
            title: 'Tarea 2: Create a module',
            description: 'Create another file called LICENSE with the following content:',
            command: 'tee -a LICENSE <<EOF\nLicensed under the Apache License, Version 2.0 (the "License");\nyou may not use this file except in compliance with the License.\nYou may obtain a copy of the License at\n\n    http://www.apache.org/licenses/LICENSE-2.0\n\nUnless required by applicable law or agreed to in writing, software\ndistributed under the License is distributed on an "AS IS" BASIS,\nWITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.\nSee the License for the specific language governing permissions and\nlimitations under the License.\nEOF',
          },
          {
            id: 'tf-l3-s19',
            stepNumber: 19,
            title: 'Tarea 2: Create a module',
            description: 'Your current module directory structure should now look like this:',
            command: 'main.tf\nmodules/\n└── gcs-static-website-bucket\n    ├── LICENSE\n    ├── README.md\n    ├── website.tf\n    ├── outputs.tf\n    └── variables.tf',
          },
          {
            id: 'tf-l3-s20',
            stepNumber: 20,
            title: 'Tarea 2: Create a module',
            description: 'Add this Cloud Storage bucket resource to your website.tf file inside the modules/gcs-static-website-bucket directory:',
            command: 'resource "google_storage_bucket" "bucket" {\n  name               = var.name\n  project            = var.project_id\n  location           = var.location\n  storage_class      = var.storage_class\n  labels             = var.labels\n  force_destroy      = var.force_destroy\n  uniform_bucket_level_access = true\n\n  versioning {\n    enabled = var.versioning\n  }\n\n  dynamic "retention_policy" {\n    for_each = var.retention_policy == null ? [] : [var.retention_policy]\n    content {\n      is_locked        = var.retention_policy.is_locked\n      retention_period = var.retention_policy.retention_period\n    }\n  }\n\n  dynamic "encryption" {\n    for_each = var.encryption == null ? [] : [var.encryption]\n    content {\n      default_kms_key_name = var.encryption.default_kms_key_name\n    }\n  }\n\n  dynamic "lifecycle_rule" {\n    for_each = var.lifecycle_rules\n    content {\n      action {\n        type          = lifecycle_rule.value.action.type\n        storage_class = lookup(lifecycle_rule.value.action, "storage_class", null)\n      }\n      condition {\n        age                   = lookup(lifecycle_rule.value.condition, "age", null)\n        created_before        = lookup(lifecycle_rule.value.condition, "created_before", null)\n        with_state            = lookup(lifecycle_rule.value.condition, "with_state", null)\n        matches_storage_class = lookup(lifecycle_rule.value.condition, "matches_storage_class", null)\n        num_newer_versions    = lookup(lifecycle_rule.value.condition, "num_newer_versions", null)\n      }\n    }\n  }\n}',
          },
          {
            id: 'tf-l3-s21',
            stepNumber: 21,
            title: 'Tarea 2: Create a module',
            description: 'Navigate to the variables.tf file in your module and add the following code:',
            command: 'variable "name" {\n  description = "The name of the bucket."\n  type        = string\n}\n\nvariable "project_id" {\n  description = "The ID of the project to create the bucket in."\n  type        = string\n}\n\nvariable "location" {\n  description = "The location of the bucket."\n  type        = string\n}\n\nvariable "storage_class" {\n  description = "The Storage Class of the new bucket."\n  type        = string\n  default     = null\n}\n\nvariable "labels" {\n  description = "A set of key/value label pairs to assign to the bucket."\n  type        = map(string)\n  default     = null\n}\n\n\nvariable "bucket_policy_only" {\n  description = "Enables Bucket Policy Only access to a bucket."\n  type        = bool\n  default     = true\n}\n\nvariable "versioning" {\n  description = "While set to true, versioning is fully enabled for this bucket."\n  type        = bool\n  default     = true\n}\n\nvariable "force_destroy" {\n  description = "When deleting a bucket, this boolean option will delete all contained objects. If false, Terraform will fail to delete buckets which contain objects."\n  type        = bool\n  default     = true\n}\n\nvariable "iam_members" {\n  description = "The list of IAM members to grant permissions on the bucket."\n  type = list(object({\n    role   = string\n    member = string\n  }))\n  default = []\n}\n\nvariable "retention_policy" {\n  description = "Configuration of the bucket\'s data retention policy for how long objects in the bucket should be retained."\n  type = object({\n    is_locked        = bool\n    retention_period = number\n  })\n  default = null\n}\n\nvariable "encryption" {\n  description = "A Cloud KMS key that will be used to encrypt objects inserted into this bucket"\n  type = object({\n    default_kms_key_name = string\n  })\n  default = null\n}\n\nvariable "lifecycle_rules" {\n  description = "The bucket\'s Lifecycle Rules configuration."\n  type = list(object({\n    # Object with keys:\n    # - type - The type of the action of this Lifecycle Rule. Supported values: Delete and SetStorageClass.\n    # - storage_class - (Required if action type is SetStorageClass) The target Storage Class of objects affected by this Lifecycle Rule.\n    action = any\n\n    # Object with keys:\n    # - age - (Optional) Minimum age of an object in days to satisfy this condition.\n    # - created_before - (Optional) Creation date of an object in RFC 3339 (e.g. 2017-06-13) to satisfy this condition.\n    # - with_state - (Optional) Match to live and/or archived objects. Supported values include: "LIVE", "ARCHIVED", "ANY".\n    # - matches_storage_class - (Optional) Storage Class of objects to satisfy this condition. Supported values include: MULTI_REGIONAL, REGIONAL, NEARLINE, COLDLINE, STANDARD, DURABLE_REDUCED_AVAILABILITY.\n    # - num_newer_versions - (Optional) Relevant only for versioned objects. The number of newer versions of an object to satisfy this condition.\n    condition = any\n  }))\n  default = []\n}',
            tip: 'The provider documentation is on GitHub.',
          },
          {
            id: 'tf-l3-s22',
            stepNumber: 22,
            title: 'Tarea 2: Create a module',
            description: 'Add an output to your module in the outputs.tf file inside your module:',
            command: 'output "bucket" {\n  description = "The created storage bucket"\n  value       = google_storage_bucket.bucket\n}',
          },
          {
            id: 'tf-l3-s23',
            stepNumber: 23,
            title: 'Tarea 2: Create a module',
            description: 'Return to the main.tf in your root directory and add a reference to the new module:',
            command: 'module "gcs-static-website-bucket" {\n  source = "./modules/gcs-static-website-bucket"\n\n  name       = var.name\n  project_id = var.project_id\n  location   = "<REGION>"\n\n  lifecycle_rules = [{\n    action = {\n      type = "Delete"\n    }\n    condition = {\n      age        = 365\n      with_state = "ANY"\n    }\n  }]\n}',
            tip: 'Like variables, outputs in modules perform the same function as they do in the root module but are accessed in a different way. A module\'s outputs can be accessed as read-only attributes on the module object, which is available within the configuration that calls the module. Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l3-s24',
            stepNumber: 24,
            title: 'Tarea 2: Create a module',
            description: 'In your root directory, create an outputs.tf file for your root module:',
            command: 'cd ~\ntouch outputs.tf',
          },
          {
            id: 'tf-l3-s25',
            stepNumber: 25,
            title: 'Tarea 2: Create a module',
            description: 'Add the following code in the outputs.tf file:',
            command: 'output "bucket-name" {\n  description = "Bucket names."\n  value       = "module.gcs-static-website-bucket.bucket"\n}',
          },
          {
            id: 'tf-l3-s26',
            stepNumber: 26,
            title: 'Tarea 2: Create a module',
            description: 'In your root directory, create a variables.tf file:',
            command: 'touch variables.tf',
          },
          {
            id: 'tf-l3-s27',
            stepNumber: 27,
            title: 'Tarea 2: Create a module',
            description: 'Add the following code in the variables.tf file.',
            command: 'variable "project_id" {\n  description = "The ID of the project in which to provision resources."\n  type        = string\n  default     = "<PROJECT_ID>"\n}\n\nvariable "name" {\n  description = "Name of the buckets to create."\n  type        = string\n  default     = "<PROJECT_ID>"\n}',
            tip: 'Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l3-s28',
            stepNumber: 28,
            title: 'Tarea 2: Install the local module',
            description: 'Install the module:',
            command: 'terraform init',
            tip: 'Whenever you add a new module to a configuration, Terraform must install the module before it can be used. Both the terraform get and terraform init commands install and update modules. The terraform init command also initializes backends and installs plugins.',
          },
          {
            id: 'tf-l3-s29',
            stepNumber: 29,
            title: 'Tarea 2: Install the local module',
            description: 'Provision your bucket:',
            command: 'terraform apply',
          },
          {
            id: 'tf-l3-s30',
            stepNumber: 30,
            title: 'Tarea 2: Upload files to the bucket',
            description: 'Download the sample contents to your home directory:',
            command: 'cd ~\ncurl https://raw.githubusercontent.com/hashicorp/learn-terraform-modules/master/modules/aws-s3-static-website-bucket/www/index.html > index.html\ncurl https://raw.githubusercontent.com/hashicorp/learn-terraform-modules/blob/master/modules/aws-s3-static-website-bucket/www/error.html > error.html',
            tip: 'Respond yes to the prompt. Your bucket and other resources are provisioned. You have now configured and used your own module to create a static website. You may want to visit this static website. Right now there is nothing inside your bucket, so there is nothing to see at the website. In order to see any content, you need to upload objects to your bucket. You can upload the contents of the www directory in the GitHub repository.',
          },
          {
            id: 'tf-l3-s31',
            stepNumber: 31,
            title: 'Tarea 2: Upload files to the bucket',
            description: 'Copy the files over to the cloud storage bucket :',
            command: 'gcloud storage cp *.html gs://<PROJECT_ID>',
            tip: 'Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l3-s32',
            stepNumber: 32,
            title: 'Tarea 2: Clean up the website and infrastructure',
            description: 'Destroy your Terraform resources:',
            command: 'terraform destroy',
            tip: 'In a new tab in your browser, go to the website https://storage.cloud.google.com/YOUR-BUCKET-NAME/index.html, replacing YOUR-BUCKET-NAME with the name of your storage bucket . You should see a basic HTML web page that says Nothing to see here. Lastly, you clean up your project by destroying the infrastructure you just created.',
          },
          {
            id: 'tf-l3-s33',
            stepNumber: 33,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'tf-lab-4-592699',
        labNumber: 4,
        title: 'Manage Terraform State',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 592699: This hands-on lab explores how to import existing infrastructure, write Terraform configuration that matches that infrastructure, and manipulate state storage with Terraform.',
        keyConcepts: [
          'This hands-on lab explores how to import existing infrastructure, write Terraform configuration that matches that infrastructure, and manipulate state storage with Terraform.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'tf-l4-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/636/labs/592699 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'tf-l4-s2',
            stepNumber: 2,
            title: 'Tarea 1: Add a local backend',
            description: 'In the Cloud Shell terminal, create your main.tf configuration file:',
            command: 'touch main.tf',
            tip: 'A backend in Terraform determines how state is loaded and how an operation such as apply is executed. This abstraction enables non-local file state storage, remote execution, etc. By default, Terraform uses the "local" backend, which is the normal behavior of Terraform you\'re used to. This is the backend that was being invoked throughout the previous labs. Here are some of the benefits of backends: Working in a team: Backends can store their stat',
          },
          {
            id: 'tf-l4-s3',
            stepNumber: 3,
            title: 'Tarea 1: Add a local backend',
            description: 'Copy the following Cloud Storage bucket resource code into your main.tf configuration file.',
            command: 'provider "google" {\n  project     = "# REPLACE WITH YOUR PROJECT ID"\n  region      = "<REGION>"\n}\n\nresource "google_storage_bucket" "test-bucket-for-state" {\n  name        = "# REPLACE WITH YOUR PROJECT ID"\n  location    = "US"\n  uniform_bucket_level_access = true\n}',
            tip: 'On the Cloud Shell toolbar, click Open Editor. Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l4-s4',
            stepNumber: 4,
            title: 'Tarea 1: Add a local backend',
            description: 'The contents of the main.tf configuration file should now resemble the following.',
            command: 'provider "google" {\n  project     = "<PROJECT_ID>"\n  region      = "<REGION>"\n}\n\nresource "google_storage_bucket" "test-bucket-for-state" {\n  name        = "<BUCKET_NAME>"\n  location    = "US"\n  uniform_bucket_level_access = true\n}',
            tip: 'Replace # REPLACE WITH YOUR PROJECT ID in both the provider and google_storage_bucket blocks with your Project ID (). Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l4-s5',
            stepNumber: 5,
            title: 'Tarea 1: Add a local backend',
            description: 'Add a local backend to your main.tf file:',
            command: 'terraform {\n  backend "local" {\n    path = "terraform/state/terraform.tfstate"\n  }\n}',
            tip: 'Click File > Save but do not close the file. You can learn more about Cloud Storage resources from the Terraform documentation.',
          },
          {
            id: 'tf-l4-s6',
            stepNumber: 6,
            title: 'Tarea 1: Add a local backend',
            description: 'On the Cloud Shell toolbar, click Open Terminal, then run the following command to initialize Terraform:',
            command: 'terraform init',
            tip: 'This references a terraform.tfstate file in the terraform/state directory. To specify a different file path, change the path variable. The local backend stores state on the local filesystem, locks that state using system APIs, and performs operations locally. Terraform must initialize any configured backend before use. To do this, you must run terraform init. The terraform init command should be run by any member of your team on any Terraform con',
          },
          {
            id: 'tf-l4-s7',
            stepNumber: 7,
            title: 'Tarea 1: Add a local backend',
            description: 'Run the following command to apply the changes and enter yes at the prompt to confirm:',
            command: 'terraform apply',
          },
          {
            id: 'tf-l4-s8',
            stepNumber: 8,
            title: 'Tarea 1: Add a local backend',
            description: 'Run the following command to examine your state file:',
            command: 'terraform show',
            tip: 'The Cloud Shell Editor should now display the state file called terraform.tfstate in the terraform/state directory.',
          },
          {
            id: 'tf-l4-s9',
            stepNumber: 9,
            title: 'Tarea 1: Add a Cloud Storage backend',
            description: 'To change the existing local backend configuration, copy the following configuration into your file, replacing the local backend:',
            command: 'terraform {\n  backend "gcs" {\n    bucket  = "<BUCKET_NAME>"\n    prefix  = "terraform/state"\n  }\n}',
            tip: 'Your google_storage_bucket.test-bucket-for-state resource should display. A Cloud Storage backend stores the state as an object in a configurable prefix in a given bucket on Cloud Storage. This backend also supports state locking. This locks your state for all operations that could write state. This prevents others from acquiring the lock and potentially corrupting your state. State locking happens automatically on all operations that could write Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l4-s10',
            stepNumber: 10,
            title: 'Tarea 1: Add a Cloud Storage backend',
            description: 'Run the following command to initialize your backend again, this time to automatically migrate the state:',
            command: 'terraform init -migrate-state',
          },
          {
            id: 'tf-l4-s11',
            stepNumber: 11,
            title: 'Tarea 1: Refresh the state',
            description: 'Return to Cloud Shell and run the following command to update the state file:',
            command: 'terraform refresh',
            tip: 'Enter yes at the prompt to confirm. In the Cloud Console, in the Navigation menu, click Cloud Storage > Buckets. Click on your bucket and navigate to the file terraform/state/default.tfstate. Your state file now exists in a Cloud Storage bucket! The terraform refresh command is used to reconcile the state Terraform knows about (via its state file) with the real-world infrastructure. This can be used to detect any drift from the last-known state a',
          },
          {
            id: 'tf-l4-s12',
            stepNumber: 12,
            title: 'Tarea 1: Refresh the state',
            description: 'Run the following command to examine the updates:',
            command: 'terraform show',
          },
          {
            id: 'tf-l4-s13',
            stepNumber: 13,
            title: 'Tarea 1: Clean up your workspace',
            description: 'First, revert your backend to local so you can delete the storage bucket. Copy and replace the gcs configuration with the following:',
            command: 'terraform {\n  backend "local" {\n    path = "terraform/state/terraform.tfstate"\n  }\n}',
            tip: 'The "key" = "value" key-value pair should be displayed in the labels attribute of the configuration. Before continuing to the next task, you need to destroy your provisioned infrastructure.',
          },
          {
            id: 'tf-l4-s14',
            stepNumber: 14,
            title: 'Tarea 1: Clean up your workspace',
            description: 'Run the following command to initialize the local backend again:',
            command: 'terraform init -migrate-state',
          },
          {
            id: 'tf-l4-s15',
            stepNumber: 15,
            title: 'Tarea 1: Clean up your workspace',
            description: 'The contents of the main.tf configuration file should now resemble the following.',
            command: 'resource "google_storage_bucket" "test-bucket-for-state" {\n  name        = "<BUCKET_NAME>"\n  location    = "US"\n  uniform_bucket_level_access = true\n  force_destroy = true\n}',
            tip: 'Enter yes at the prompt to confirm. In the main.tf file, add the force_destroy = true argument to your google_storage_bucket resource. When you delete a bucket, this boolean option is used to delete all contained objects. If you try to delete a bucket that contains objects, Terraform fails that run. Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'tf-l4-s16',
            stepNumber: 16,
            title: 'Tarea 1: Clean up your workspace',
            description: 'Run the following command to apply the changes:',
            command: 'terraform apply',
          },
          {
            id: 'tf-l4-s17',
            stepNumber: 17,
            title: 'Tarea 1: Clean up your workspace',
            description: 'You can now successfully destroy your infrastructure. Run the following command:',
            command: 'terraform destroy',
            tip: 'Enter yes at the prompt to confirm.',
          },
          {
            id: 'tf-l4-s18',
            stepNumber: 18,
            title: 'Tarea 2: Create a Docker container',
            description: 'Run the following command to create a container named hashicorp-learn using the latest NGINX image from Docker Hub, and preview the container on the Cloud Shell virtual machine over port 80 (HTTP):',
            command: 'docker run --name hashicorp-learn --detach --publish 8080:80 nginx:latest',
            tip: 'In this section, you import an existing Docker container and image into an empty Terraform workspace. By doing so, you learn strategies and considerations for importing real-world infrastructure into Terraform. The default Terraform workflow involves creating and managing infrastructure entirely with Terraform. Write a Terraform configuration that defines the infrastructure you want to create. Review the Terraform plan to ensure that the configur',
          },
          {
            id: 'tf-l4-s19',
            stepNumber: 19,
            title: 'Tarea 2: Create a Docker container',
            description: 'Run the following command to verify that the container is running:',
            command: 'docker ps',
          },
          {
            id: 'tf-l4-s20',
            stepNumber: 20,
            title: 'Tarea 2: Import the container into Terraform',
            description: 'Run the following command to clone the example repository:',
            command: 'git clone https://github.com/hashicorp/learn-terraform-import.git',
            tip: 'In the Cloud Shell pane, click Web Preview, and then click Preview on port 8080. Cloud Shell opens the preview URL on its proxy service in a new browser window and displays the NGINX default index page. Now you have a Docker image and container to import into your workspace and manage with Terraform.',
          },
          {
            id: 'tf-l4-s21',
            stepNumber: 21,
            title: 'Tarea 2: Import the container into Terraform',
            description: 'Run the following command to change into that directory:',
            command: 'cd learn-terraform-import',
          },
          {
            id: 'tf-l4-s22',
            stepNumber: 22,
            title: 'Tarea 2: Import the container into Terraform',
            description: 'Update the provider version in the terraform.tf file:',
            command: 'sed -i \'s/version = "~> 3.0.2"/version = ">= 3.5"/\' terraform.tf',
          },
          {
            id: 'tf-l4-s23',
            stepNumber: 23,
            title: 'Tarea 2: Import the container into Terraform',
            description: 'Run the following command to initialize your Terraform workspace:',
            command: 'terraform init --upgrade',
            tip: 'This directory contains two Terraform configuration files that make up the configuration you use later in this guide: main.tf file configures the Docker provider. docker.tf file contains the configuration necessary to manage the Docker container you created in an earlier step.',
          },
          {
            id: 'tf-l4-s24',
            stepNumber: 24,
            title: 'Tarea 2: Import the container into Terraform',
            description: 'Find the provider: docker resource and comment out or delete the host argument:',
            command: 'provider "docker" {\n#   host    = "npipe:////.//pipe//docker_engine"\n}',
            tip: 'In the Cloud Shell Editor, navigate to learn-terraform-import/main.tf.',
          },
          {
            id: 'tf-l4-s25',
            stepNumber: 25,
            title: 'Tarea 2: Import the container into Terraform',
            description: 'Under the commented-out code, define an empty docker_container resource in your docker.tf file, which represents a Docker container with the Terraform resource ID docker_container.web:',
            command: 'resource "docker_container" "web" {}',
            tip: 'Next, navigate to learn-terraform-import/docker.tf.',
          },
          {
            id: 'tf-l4-s26',
            stepNumber: 26,
            title: 'Tarea 2: Import the container into Terraform',
            description: 'Find the name of the container you want to import—in this case, the container you created in the previous step:',
            command: 'docker ps',
          },
          {
            id: 'tf-l4-s27',
            stepNumber: 27,
            title: 'Tarea 2: Import the container into Terraform',
            description: 'Run the following terraform import command to attach the existing Docker container to the docker_container.web resource you just created. Terraform import requires this Terraform resource ID and the full Docker container ID. The command docker inspect -f {{.ID}} hashicorp-learn returns the full SHA256 container ID:',
            command: 'terraform import docker_container.web $(docker inspect -f {{.ID}} hashicorp-learn)',
          },
          {
            id: 'tf-l4-s28',
            stepNumber: 28,
            title: 'Tarea 2: Import the container into Terraform',
            description: 'Run the following command to verify that the container has been imported into your Terraform state:',
            command: 'terraform show',
          },
          {
            id: 'tf-l4-s29',
            stepNumber: 29,
            title: 'Tarea 2: Create the configuration',
            description: 'Run the following code:',
            command: 'terraform plan',
            tip: 'This state contains everything that Terraform knows about the Docker container you just imported. However, Terraform import does not create the configuration for the resource. You’ll need to create the Terraform configuration before you can use Terraform to manage this container.',
          },
          {
            id: 'tf-l4-s30',
            stepNumber: 30,
            title: 'Tarea 2: Create the configuration',
            description: 'Copy your Terraform state into your docker.tf file:',
            command: 'terraform show -no-color > docker.tf',
            tip: 'There are two approaches to update the configuration in docker.tf to match the state you imported. You can either accept the entire current state of the resource into your configuration as-is or select the required attributes into your configuration individually. Each of these approaches can be useful in different circumstances. Using the current state is often faster, but can result in an overly verbose configuration because every attribute is i',
          },
          {
            id: 'tf-l4-s31',
            stepNumber: 31,
            title: 'Tarea 2: Create the configuration',
            description: 'Run the following code:',
            command: 'terraform plan',
            tip: 'Inspect the docker.tf file to see that its contents have been replaced with the output of the terraform show command you just ran.',
          },
          {
            id: 'tf-l4-s32',
            stepNumber: 32,
            title: 'Tarea 2: Create the configuration',
            description: 'Output:',
            command: 'resource "docker_container" "web" {\n    image = "nginx:latest"\n    name  = "hashicorp-learn"\n    ports {\n        external = 8080\n        internal = 80\n        ip       = "0.0.0.0"\n        protocol = "tcp"\n    }\n}',
            tip: 'Terraform shows warnings and errors about a deprecated argument (\'links\'), and several read-only arguments (ip_address, network_data, gateway, ip_prefix_length, id). These read-only arguments are values that Terraform stores in its state for Docker containers but that it cannot set via configuration because they are managed internally by Docker. Terraform can set the links argument with configuration, but still displays a warning because it is de',
          },
          {
            id: 'tf-l4-s33',
            stepNumber: 33,
            title: 'Tarea 2: Create the configuration',
            description: 'Run the following to verify that the errors have been resolved:',
            command: 'terraform plan',
            tip: 'When importing real infrastructure, consult the provider documentation to learn what each argument does. This will help you to determine how to handle any errors or warnings from the plan step. For instance, the documentation for the links argument is in the Docker provider documentation.',
          },
          {
            id: 'tf-l4-s34',
            stepNumber: 34,
            title: 'Tarea 2: Create the configuration',
            description: 'Run the following command to apply the changes and finish the process of syncing your updated Terraform configuration and state with the Docker container they represent. Enter yes at the prompt to confirm.',
            command: 'terraform apply',
            tip: 'The plan should now execute successfully. Notice that the plan indicates that Terraform will update the container to add the attach, logs, must_run, and start attributes. Terraform uses these attributes to create Docker containers, but Docker doesn’t store them. As a result, terraform import didn’t load their values into state. When you plan and apply your configuration, the Docker provider will assign the default values for these attributes and ',
          },
          {
            id: 'tf-l4-s35',
            stepNumber: 35,
            title: 'Tarea 2: Create an image resource',
            description: 'To retrieve the image\'s tag name, run the following command, replacing <IMAGE-ID> with the image ID from docker.tf:',
            command: 'docker image inspect <IMAGE-ID> -f {{.RepoTags}}',
            tip: 'Now your configuration file, Terraform state, and the container are all in sync, and you can use Terraform to manage the Terraform container as you normally would. In some cases, you can bring resources under Terraform\'s control without using the terraform import command. This is often the case for resources that are defined by a single unique ID or tag, such as Docker images. In your docker.tf file, the docker_container.web resource specifies th',
          },
          {
            id: 'tf-l4-s36',
            stepNumber: 36,
            title: 'Tarea 2: Create an image resource',
            description: 'Add the following configuration to your docker.tf file to represent this image as a resource:',
            command: 'resource "docker_image" "nginx" {\n  name         = "nginx:latest"\n}',
          },
          {
            id: 'tf-l4-s37',
            stepNumber: 37,
            title: 'Tarea 2: Create an image resource',
            description: 'Run the following command to create an image resource in state. Enter yes at the prompt to confirm.',
            command: 'terraform apply',
          },
          {
            id: 'tf-l4-s38',
            stepNumber: 38,
            title: 'Tarea 2: Create an image resource',
            description: 'The contents of the docker.tf configuration file should now resemble the following.',
            command: 'resource "docker_container" "web" {\n    image             = docker_image.nginx.image_id\n    name              = "hashicorp-learn"\n    ports {\n        external = 8080\n        internal = 80\n        ip       = "0.0.0.0"\n        protocol = "tcp"\n    }\n}',
            tip: 'Change the image value for docker_container.web to reference the new image resource:',
          },
          {
            id: 'tf-l4-s39',
            stepNumber: 39,
            title: 'Tarea 2: Create an image resource',
            description: 'Run the following command to look for changes. Enter yes at the prompt to confirm.',
            command: 'terraform apply',
          },
          {
            id: 'tf-l4-s40',
            stepNumber: 40,
            title: 'Tarea 2: Manage the container with Terraform',
            description: 'In your docker.tf file, change the container\'s external port from 8080 to 8081:',
            command: 'resource "docker_container" "web" {\n  name  = "hashicorp-learn"\n  image = docker_image.nginx.image_id\n\n  ports {\n    external = 8081\n    internal = 80\n    ip       = "0.0.0.0"\n    protocol = "tcp"\n  }\n}',
            tip: 'Because docker_image.nginx.latest matches the hardcoded image ID you replaced, running terraform apply at this point shows no changes. Now that Terraform manages the Docker container, you can use Terraform to change the configuration.',
          },
          {
            id: 'tf-l4-s41',
            stepNumber: 41,
            title: 'Tarea 2: Manage the container with Terraform',
            description: 'Run the following to apply the change:',
            command: 'terraform apply',
          },
          {
            id: 'tf-l4-s42',
            stepNumber: 42,
            title: 'Tarea 2: Manage the container with Terraform',
            description: 'Run the following command to verify that the container has been replaced with a new one that has the new configuration:',
            command: 'docker ps',
            tip: 'Enter yes at the prompt to confirm. This causes Terraform to destroy and recreate the container with the new port configuration.',
          },
          {
            id: 'tf-l4-s43',
            stepNumber: 43,
            title: 'Tarea 2: Destroy the infrastructure',
            description: 'Run the following command to destroy the container and image:',
            command: 'terraform destroy',
            tip: 'Notice that the container ID has changed. Because changing the port configuration required destroying and recreating it, this is a completely new container. You have now imported your Docker container and the image used to create it into Terraform.',
          },
          {
            id: 'tf-l4-s44',
            stepNumber: 44,
            title: 'Tarea 2: Destroy the infrastructure',
            description: 'Run the following to validate that the container was destroyed:',
            command: 'docker ps --filter "name=hashicorp-learn"',
            tip: 'Enter yes at the prompt to confirm.',
          },
          {
            id: 'tf-l4-s45',
            stepNumber: 45,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'tf-lab-5-592700',
        labNumber: 5,
        title: 'Build Infrastructure with Terraform on Google Cloud: Challenge Lab',
        durationMinutes: 60,
        type: 'challenge',
        description:
          'Skills ID 592700: In this challenge lab, you will be tested on your knowledge to import, create, destroy, and update infrastructure using Terraform.',
        keyConcepts: [
          'In this challenge lab, you will be tested on your knowledge to import, create, destroy, and update infrastructure using Terraform.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'tf-l5-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/636/labs/592700 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'tf-l5-s2',
            stepNumber: 2,
            title: 'Tarea 1: Create the configuration files',
            description: 'In Cloud Shell, create your Terraform configuration files and a directory structure that resembles the following:',
            command: 'main.tf\nvariables.tf\nmodules/\n└── instances\n    ├── instances.tf\n    ├── outputs.tf\n    └── variables.tf\n└── storage\n    ├── storage.tf\n    ├── outputs.tf\n    └── variables.tf',
          },
          {
            id: 'tf-l5-s3',
            stepNumber: 3,
            title: 'Tarea 2: Import infrastructure',
            description: 'Next, write the resource configurations in the instances.tf file to match the pre-existing instances, specifying for the boot disk image. Name your instances tf-instance-1 and tf-instance-2. For the purposes of this lab, the resource configuration should be as minimal as possible. To accomplish this, you will only need to include the following additional arguments in your configuration: machine_type, boot_disk, netwo',
            command: 'metadata_startup_script = <<-EOT\n        #!/bin/bash\n    EOT\nallow_stopping_for_update = true',
            tip: 'In the Google Cloud Console, on the Navigation menu, click Compute Engine > VM Instances. Two instances named tf-instance-1 and tf-instance-2 have already been created for you. Import the existing instances into the instances module. To do this, you will need to follow these steps: First, add the module reference into the main.tf file then re-initialize Terraform.',
          },
          {
            id: 'tf-l5-s4',
            stepNumber: 4,
            title: 'Tarea 3: Configure a remote backend',
            description: 'Create a Cloud Storage bucket resource inside the storage module. For the bucket name, use . For the rest of the arguments, you can simply use: location = "US" force_destroy = true uniform_bucket_level_access = true Add the module reference to the main.tf file. Initialize the module and apply the changes to create the bucket using Terraform. Configure this storage bucket as the remote backend inside the main.tf file. Be sure to use the prefix terraform/state so it can be graded successfully. If you\'ve written the configuration correctly, upon init, Terraform will ask whether you want to copy the existing state data to the new backend. Type yes at the prompt.',
          },
          {
            id: 'tf-l5-s5',
            stepNumber: 5,
            title: 'Tarea 4: Modify and update infrastructure',
            description: 'Navigate to the instances module and modify the tf-instance-1 resource to use an e2-standard-2 machine type. Modify the tf-instance-2 resource to use an e2-standard-2 machine type. Add a third instance resource and name it . For this third resource, use an e2-standard-2 machine type and for the boot disk image. Make sure to change the machine type to e2-standard-2 for all three instances. Initialize Terraform and apply your changes.',
          },
          {
            id: 'tf-l5-s6',
            stepNumber: 6,
            title: 'Tarea 5: Destroy resources',
            description: 'Destroy the third instance by removing the resource from the configuration file. After removing it, initialize terraform and apply the changes.',
          },
          {
            id: 'tf-l5-s7',
            stepNumber: 7,
            title: 'Tarea 6: Use a module from the Registry',
            description: 'In the Terraform Registry, browse to the Network Module. Add this module to your main.tf file. Use the following configurations: Use version 10.0.0 (different versions might cause compatibility errors). Name the VPC , and use a global routing mode. Specify 2 subnets in the region, and name them subnet-01 and subnet-02. For the subnets arguments, you just need the Name, IP, and Region. Use the IP 10.10.10.0/24 for subnet-01, and 10.10.20.0/24 for subnet-02. You do not need any secondary ranges or routes associated with this VPC, so you can omit them from the configuration. Once you\'ve written the module configuration, initialize Terraform and run an apply to create the networks. Next, navigate to the instances.tf file and update the configuration resources to connect tf-instance-1 to subnet-01 and tf-instance-2 to subnet-02.',
          },
          {
            id: 'tf-l5-s8',
            stepNumber: 8,
            title: 'Tarea 7: Configure a firewall',
            description: 'Create a firewall rule resource in the main.tf file, and name it tf-firewall. This firewall rule should permit the network to allow ingress connections on all IP ranges (0.0.0.0/0) on TCP port 80. Make sure you add the source_ranges argument with the correct IP range (0.0.0.0/0). Initialize Terraform and apply your changes.',
          },
          {
            id: 'tf-l5-s9',
            stepNumber: 9,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
    ],
    healthCheckRanges: [],
    examTraps: [
      { trap: 'Editar recursos manualmente fuera de Terraform', solution: 'Provoca drift; importa el recurso o actualiza la configuración y aplica de nuevo.' },
      { trap: 'Perder el archivo de estado local', solution: 'Usa un backend remoto como Cloud Storage para compartir y proteger el estado.' },
      { trap: 'Omitir terraform plan', solution: 'Revisa el plan antes de apply para evitar destruir recursos por error.' },
    ],
    quizDisclaimer:
      'Estas preguntas son una autoevaluación de práctica creada para esta guía; no son preguntas ni respuestas oficiales de Google Skills.',
    quiz: [
      {
        id: 'q636-1',
        question: '¿Qué comando muestra los cambios antes de aplicarlos?',
        options: ['terraform plan', 'terraform init', 'terraform fmt', 'terraform login'],
        correctIndex: 0,
        explanation: 'plan calcula las diferencias sin aplicarlas.',
      },
      {
        id: 'q636-2',
        question: '¿Dónde conviene guardar el estado compartido?',
        options: ['En un backend remoto como Cloud Storage', 'En un correo', 'En el escritorio', 'En un commit público'],
        correctIndex: 0,
        explanation: 'El backend remoto comparte y protege el estado.',
      },
      {
        id: 'q636-3',
        question: '¿Qué comando incorpora un recurso existente al estado?',
        options: ['terraform import', 'terraform destroy', 'terraform validate', 'terraform output'],
        correctIndex: 0,
        explanation: 'import asocia un recurso real con la configuración.',
      },
      {
        id: 'q636-4',
        question: '¿Para qué sirven los módulos?',
        options: ['Reutilizar y organizar configuración', 'Cobrar menos', 'Crear proyectos', 'Cifrar discos'],
        correctIndex: 0,
        explanation: 'Los módulos encapsulan configuración reutilizable.',
      },
    ],
    glossary: [
      { term: 'State', definition: 'Archivo que mapea la configuración con los recursos reales.' },
      { term: 'Módulo', definition: 'Conjunto reutilizable de configuración de Terraform.' },
      { term: 'terraform import', definition: 'Comando que incorpora al estado un recurso ya existente.' },
    ],
  },
  {
    id: 'gcp-course-625',
    slug: 'develop-your-google-cloud-network',
    templateId: '625',
    title: 'Develop Your Google Cloud Network',
    shortDescription:
      'Skill badge que combina IAM, SQL con BigQuery y Cloud SQL, redes VPC, monitoreo de Compute Engine y despliegues en GKE, con un Challenge Lab.',
    duration: '1 hora 15 minutos',
    level: 'Intermedio / Skill Badge',
    category: 'Networking & Operations',
    badge: 'Google Cloud Skill Badge Course',
    overview:
      'Guía del curso 625 del plan ACE10-GETCERT (Semana 5). Google Skills lo lista con 6 laboratorio(s), 0 cuestionario(s) y 0 lección(es) en video; duración 1 hora 15 minutos. Esta guía mapea los laboratorios y sus objetivos; no incluye soluciones ni claves oficiales de los cuestionarios, que deben consultarse en la plataforma. La lista completa de lecciones está en la wiki.',
    classificationMatrix: [
      {
        lbType: 'Manage Access Control with IAM',
        layer: 'Lab 592701',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'Google Cloud IAM unifies access control for Cloud Platform services into a single system to present a consistent set of operations. Watch the short video Manage',
        useCase: 'Práctica del curso Develop Your Google Cloud Network',
      },
      {
        lbType: 'Introduction to SQL for BigQuery and Cloud SQL',
        layer: 'Lab 592702',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this lab, you learn fundamental SQL clauses and get hands-on practice running structured queries on BigQuery and Cloud SQL.',
        useCase: 'Práctica del curso Develop Your Google Cloud Network',
      },
      {
        lbType: 'Create and Configure Multiple VPC Networks',
        layer: 'Lab 592703',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'In this lab, you create several VPC networks and VM instances, then test connectivity across networks.',
        useCase: 'Práctica del curso Develop Your Google Cloud Network',
      },
      {
        lbType: 'Monitor a Compute Engine Instance with Cloud Monitoring',
        layer: 'Lab 592704',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'This lab shows you how to monitor a Compute Engine virtual machine (VM) instance with Cloud Monitoring.',
        useCase: 'Práctica del curso Develop Your Google Cloud Network',
      },
      {
        lbType: 'Managing Deployments Using Kubernetes Engine',
        layer: 'Lab 592705',
        scope: 'Guiado',
        trafficScheme: 'No aplica',
        architecture: 'Dev Ops best practices make use of multiple deployments to manage application deployment scenarios. This lab provides practice in scaling and managing container',
        useCase: 'Práctica del curso Develop Your Google Cloud Network',
      },
      {
        lbType: 'Develop your Google Cloud Network: Challenge Lab',
        layer: 'Lab 592706',
        scope: 'Challenge',
        trafficScheme: 'No aplica',
        architecture: 'This challenge lab tests your skills and knowledge from the labs in the Develop your Google Cloud Network skill badge. You should be familiar with the content o',
        useCase: 'Práctica del curso Develop Your Google Cloud Network',
      },
    ],
    labs: [
      {
        id: 'net-lab-1-592701',
        labNumber: 1,
        title: 'Manage Access Control with IAM',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 592701: Google Cloud IAM unifies access control for Cloud Platform services into a single system to present a consistent set of operations. Watch the short video Manage Access Control with Google Cloud IAM.',
        keyConcepts: [
          'Google Cloud IAM unifies access control for Cloud Platform services into a single system to present a consistent set of operations. Watch the short video Manage Access Control with Google Cloud IAM.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'net-l1-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/625/labs/592701 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'net-l1-s2',
            stepNumber: 2,
            title: 'Tarea 1: Explore the IAM console and project-level roles',
            description: 'In this task, you explore the IAM console and review basic project-level roles. Return to the Username 1 Google Cloud console tab. In the Google Cloud console, select Navigation menu > IAM & Admin > IAM. Click Grant access. In the Assign roles section, click Select a role, navigate to Basic, and hover over each role to view its permissions. There are four basic roles: Browser Editor Owner Viewer These are basic roles (formerly referred to as primitive roles) in Google Cloud. Basic roles set project-level permissions and control access and management across all Google Cloud services unless otherwise specified. The following table pulls definitions from the Google Cloud IAM documentation, Basic roles, which gives a brief overview of Browser, Viewer, Editor, and Owner role permissions: Because you can manage roles and permissions for this project, Username 1 has Project Owner (roles/owner) permissions. Click Cancel to close the Grant access pane. Switch to the Username 2 Google Cloud console tab. In the Google Cloud console, select Navigation menu > IAM & Admin > IAM. In the IAM permiss',
          },
          {
            id: 'net-l1-s3',
            stepNumber: 3,
            title: 'Tarea 2: Prepare a Cloud Storage bucket for access testing',
            description: 'In this task, you create a Cloud Storage bucket and upload a sample file to test IAM permissions. Ensure that you are in the Username 1 Google Cloud console tab. In the Google Cloud console, select Navigation menu > Cloud Storage > Buckets. Click Create. Update the following fields, and leave the remaining settings as their defaults: Note the bucket name. You will use it in a later step. Click Create. If prompted with "Public access will be prevented", click Confirm. On the Bucket details page, click Upload files. Browse your computer to find a file to use (any text or HTML file will do). On the row containing the uploaded file, click the More actions (three vertical dots) icon, and then click Rename. Rename the file to sample.txt Click Rename. Switch to the Username 2 Google Cloud console tab. In the Google Cloud console, select Navigation menu > Cloud Storage > Buckets. Verify that Username 2 can view the bucket you created. Because Username 2 has the Viewer role, the user has read-only access to view resources in the project, such as Cloud Storage buckets.',
          },
          {
            id: 'net-l1-s4',
            stepNumber: 4,
            title: 'Tarea 3: Remove project access',
            description: 'In this task, you remove the Project Viewer role from Username 2 and verify that access is revoked. Switch to the Username 1 Google Cloud console tab. In the Google Cloud console, select Navigation menu > IAM & Admin > IAM. In the IAM permissions table under the View by principals tab, locate the row for Username 2, and click Edit principal (the pencil icon). In the Edit permissions pane, click Delete role (the trash can icon) next to the Viewer role. Click Save. Notice that the user has disappeared from the principals list. The user has no access now. Switch to the Username 2 Google Cloud console tab. Ensure that you are still signed in with Username 2\'s credentials. In the Google Cloud console, select Navigation menu > Cloud Storage > Buckets. You should see a permission error.',
          },
          {
            id: 'net-l1-s5',
            stepNumber: 5,
            title: 'Tarea 4: Verify access',
            description: 'In Cloud Shell, run the following command to list the contents of the bucket, replacing [YOUR_BUCKET_NAME] with the name of the bucket you created earlier:',
            command: 'gcloud storage ls gs://[YOUR_BUCKET_NAME]',
            tip: 'In this task, you grant the Storage Object Viewer role to Username 2 and test bucket access. Copy the Username 2 email address from the Lab Connection panel. Switch to the Username 1 Google Cloud console tab. Ensure that you are still signed in with Username 1\'s credentials. In the Google Cloud console, select Navigation menu > IAM & Admin > IAM. Click Grant access. In the Grant access pane, for New principals, paste the Username 2 email address.',
          },
          {
            id: 'net-l1-s6',
            stepNumber: 6,
            title: 'Tarea 4: Verify access',
            description: 'You should receive a similar output:',
            command: 'gs://[YOUR_BUCKET_NAME]/sample.txt',
          },
          {
            id: 'net-l1-s7',
            stepNumber: 7,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'net-lab-2-592702',
        labNumber: 2,
        title: 'Introduction to SQL for BigQuery and Cloud SQL',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 592702: In this lab, you learn fundamental SQL clauses and get hands-on practice running structured queries on BigQuery and Cloud SQL.',
        keyConcepts: [
          'In this lab, you learn fundamental SQL clauses and get hands-on practice running structured queries on BigQuery and Cloud SQL.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'net-l2-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/625/labs/592702 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'net-l2-s2',
            stepNumber: 2,
            title: 'Tarea 1: SELECT and FROM',
            description: 'And say that you want to just pull the data that\'s found in the USER column. You can do this by running the following query that uses SELECT and FROM:',
            command: 'SELECT USER FROM example_table',
            tip: 'As mentioned earlier, SQL allows you to get information from "structured datasets". Structured datasets have clear rules and formatting and often times are organized into tables, or data that\'s formatted in rows and columns. An example of unstructured data would be an image file. Unstructured data is inoperable with SQL and cannot be stored in BigQuery datasets or tables (at least natively.) To work with image data (for instance), you would use a',
          },
          {
            id: 'net-l2-s3',
            stepNumber: 3,
            title: 'Tarea 1: SELECT and FROM',
            description: 'You can also select multiple columns with the SQL SELECT keyword. Say that you want to pull the data that\'s found in the USER and SHIPPED columns. To do this, modify the previous query by adding another column value to your SELECT query (making sure it\'s separated by a comma!):',
            command: 'SELECT USER, SHIPPED FROM example_table',
            tip: 'If you executed the above command, you would select all the names from the USER column that are found in example_table.',
          },
          {
            id: 'net-l2-s4',
            stepNumber: 4,
            title: 'Tarea 1: WHERE',
            description: 'The WHERE keyword is another SQL command that filters tables for specific column values. Say that you want to pull the names from example_table whose packages were shipped. You can supplement the query with a WHERE, like the following:',
            command: 'SELECT USER FROM example_table WHERE SHIPPED=\'YES\'',
            tip: 'Running the above retrieves the USER and the SHIPPED data from memory: And just like that you\'ve covered two fundamental SQL keywords! Now to make things a bit more interesting.',
          },
          {
            id: 'net-l2-s5',
            stepNumber: 5,
            title: 'Tarea 2: Use SELECT, FROM, and WHERE in BigQuery',
            description: 'In the Untitled query tab, copy and paste the following query:',
            command: 'SELECT end_station_name FROM `bigquery-public-data.london_bicycles.cycle_hire`;',
            tip: 'BigQuery is a fully-managed petabyte-scale data warehouse that runs on the Google Cloud. Data analysts and data scientists can quickly query and filter large datasets, aggregate results, and perform complex operations without having to worry about setting up and managing servers. It comes in the form of a command line tool (pre installed in cloudshell) or a web console—both ready for managing and querying data housed in Google Cloud projects. In ',
          },
          {
            id: 'net-l2-s6',
            stepNumber: 6,
            title: 'Tarea 2: Use SELECT, FROM, and WHERE in BigQuery',
            description: 'Clear the query from the editor, then run the following query that uses the WHERE keyword:',
            command: 'SELECT * FROM `bigquery-public-data.london_bicycles.cycle_hire` WHERE duration>=1200;',
            tip: 'Then, click Run. After ~20 seconds, you should be returned with 83434866 rows that contain the single column you queried for: end_station_name. Discover how many bike trips were 20 minutes or longer:',
          },
          {
            id: 'net-l2-s7',
            stepNumber: 7,
            title: 'Tarea 3: GROUP BY',
            description: 'To get a better picture of what this keyword does, clear the query from the editor, then copy and paste the following command:',
            command: 'SELECT start_station_name FROM `bigquery-public-data.london_bicycles.cycle_hire` GROUP BY start_station_name;',
            tip: 'The GROUP BY keyword will aggregate result-set rows that share common criteria (e.g. a column value) and will return all of the unique entries found for such criteria. This is a useful keyword for figuring out categorical information on tables.',
          },
          {
            id: 'net-l2-s8',
            stepNumber: 8,
            title: 'Tarea 3: COUNT',
            description: 'Clear the query from the editor, then copy and paste the following command and then click Run:',
            command: 'SELECT start_station_name, COUNT(*) FROM `bigquery-public-data.london_bicycles.cycle_hire` GROUP BY start_station_name;',
            tip: 'Click Run. Your results are a list of unique (non-duplicate) column values. Without the GROUP BY, the query would have returned the full 83,434,866 rows. GROUP BY will output the unique column values found in the table. You can see this for yourself by looking in the bottom right corner. You will see 954 rows, meaning there are 954 distinct London bikeshare starting points. The COUNT() function will return the number of rows that share the same c',
          },
          {
            id: 'net-l2-s9',
            stepNumber: 9,
            title: 'Tarea 3: AS',
            description: 'Add an AS keyword to the last query you ran to see this in action. Clear the query from the editor, then copy and paste the following command:',
            command: 'SELECT start_station_name, COUNT(*) AS num_starts FROM `bigquery-public-data.london_bicycles.cycle_hire` GROUP BY start_station_name;',
            tip: 'Your output shows how many bikeshare rides begin at each starting location. SQL also has an AS keyword, which creates an alias of a table or column. An alias is a new name that\'s given to the returned column or table—whatever AS specifies.',
          },
          {
            id: 'net-l2-s10',
            stepNumber: 10,
            title: 'Tarea 3: ORDER BY',
            description: 'Click Run. Examine the results.',
            command: 'SELECT start_station_name, COUNT(*) AS num FROM `bigquery-public-data.london_bicycles.cycle_hire` GROUP BY start_station_name ORDER BY start_station_name;',
            tip: 'Click Run. For Results, the right column name changed from COUNT(*) to num_starts. As you see, the COUNT(*) column in the returned table is now set to the alias name num_starts. This is a handy keyword to use especially if you are dealing with large sets of data — forgetting that an ambiguous table or column name happens more often than you think! The ORDER BY keyword sorts the returned data from a query in ascending or descending order based on ',
          },
          {
            id: 'net-l2-s11',
            stepNumber: 11,
            title: 'Tarea 3: ORDER BY',
            description: 'Ejecuta o aplica lo siguiente:',
            command: 'SELECT start_station_name, COUNT(*) AS num FROM `bigquery-public-data.london_bicycles.cycle_hire` GROUP BY start_station_name ORDER BY num;',
          },
          {
            id: 'net-l2-s12',
            stepNumber: 12,
            title: 'Tarea 3: ORDER BY',
            description: 'Ejecuta o aplica lo siguiente:',
            command: 'SELECT start_station_name, COUNT(*) AS num FROM `bigquery-public-data.london_bicycles.cycle_hire` GROUP BY start_station_name ORDER BY num DESC;',
          },
          {
            id: 'net-l2-s13',
            stepNumber: 13,
            title: 'Tarea 4: Export queries as CSV files',
            description: 'Back in the BigQuery Console, this should have been the last command that you ran:',
            command: 'SELECT start_station_name, COUNT(*) AS num FROM `bigquery-public-data.london_bicycles.cycle_hire` GROUP BY start_station_name ORDER BY num DESC;',
            tip: 'Cloud SQL is a fully-managed database service that makes it easy to set up, maintain, manage, and administer your relational PostgreSQL and MySQL databases in the cloud. There are two formats of data accepted by Cloud SQL: dump files (.sql) or CSV files (.csv). You will learn how to export subsets of the cycle_hire table into CSV files and upload them to Cloud Storage as an intermediate location.',
          },
          {
            id: 'net-l2-s14',
            stepNumber: 14,
            title: 'Tarea 4: Export queries as CSV files',
            description: 'Clear the query editor, then copy and run the following in the query editor:',
            command: 'SELECT end_station_name, COUNT(*) AS num FROM `bigquery-public-data.london_bicycles.cycle_hire` GROUP BY end_station_name ORDER BY num DESC;',
            tip: 'In the Query results section, click Save results > Local download > CSV. Save the file as start_station_name.csv. This initiates a download, which saves this query as a CSV file. Note the location and the name of this downloaded file — you will need it soon.',
          },
          {
            id: 'net-l2-s15',
            stepNumber: 15,
            title: 'Tarea 5: Create a Cloud SQL instance',
            description: 'Run the following command in Cloud Shell to create your Cloud SQL instance named my-demo:',
            command: 'gcloud sql instances create my-demo \\\n    --database-version=MYSQL_8_4 \\\n    --edition=ENTERPRISE \\\n    --tier=db-custom-2-7680 \\\n    --zone={{{ project_0.default_zone | "ZONE" }}} \\\n    --root-password=ChangeMe1!',
            tip: 'In this task, you create a Cloud SQL for MySQL instance using Cloud Shell. Creating the instance using the command line ensures the correct configuration and avoids inadvertently signing up for promotional free trial instances that are not supported in lab environments. Click Activate Cloud Shell () at the top of the Google Cloud console. When prompted, click Continue.',
          },
          {
            id: 'net-l2-s16',
            stepNumber: 16,
            title: 'Tarea 6: Connect to the Cloud SQL instance',
            description: 'In Cloud Shell, connect to your MySQL instance by running the following command:',
            command: 'gcloud sql connect my-demo --user=root --quiet',
            tip: 'Now that you have a Cloud SQL instance up and running, create a database inside of it using the Cloud Shell command line.',
          },
          {
            id: 'net-l2-s17',
            stepNumber: 17,
            title: 'Tarea 6: Connect to the Cloud SQL instance',
            description: 'You should see similar output:',
            command: 'Welcome to the MySQL monitor.  Commands end with ; or \\g.\nYour MySQL connection id is 113\nServer version: 8.4.x-google (Google)\n\nCopyright (c) 2000, 2026, Oracle and/or its affiliates.\n\nOracle is a registered trademark of Oracle Corporation and/or its\naffiliates. Other names may be trademarks of their respective\nowners.\n\nType \'help;\' or \'\\h\' for help. Type \'\\c\' to clear the current input statement.\n\nmysql>',
            tip: 'When prompted, type the root password you set for the instance: ChangeMe1!, and then press ENTER. Note: The cursor will not move.',
          },
          {
            id: 'net-l2-s18',
            stepNumber: 18,
            title: 'Tarea 6: Create a database',
            description: 'Run the following command at the MySQL server prompt to create a database called bike:',
            command: 'CREATE DATABASE bike;',
            tip: 'A Cloud SQL instance comes with pre-configured databases, but you will create your own to store the London bikeshare data.',
          },
          {
            id: 'net-l2-s19',
            stepNumber: 19,
            title: 'Tarea 6: Create a database',
            description: 'You should receive the following output:',
            command: 'Query OK, 1 row affected (0.05 sec)\n\nmysql>',
          },
          {
            id: 'net-l2-s20',
            stepNumber: 20,
            title: 'Tarea 6: Create a table',
            description: 'Make a table inside of the bike database by running the following command:',
            command: 'USE bike;\nCREATE TABLE london1 (start_station_name VARCHAR(255), num INT);',
            tip: 'Check your progress by clicking Check my progress to verify your performed task. If you have successfully created a database in the Cloud SQL instance, you will see an assessment score.',
          },
          {
            id: 'net-l2-s21',
            stepNumber: 21,
            title: 'Tarea 6: Create a table',
            description: 'Create another table named "london2" by running the following command:',
            command: 'USE bike;\nCREATE TABLE london2 (end_station_name VARCHAR(255), num INT);',
            tip: 'This statement uses the CREATE keyword, but this time it uses the TABLE clause to specify that it wants to build a table instead of a database. The USE keyword specifies a database that you want to connect to. You now have a table named "london1" that contains two columns, "start_station_name" and "num". VARCHAR(255) specifies the variable length string column that can hold up to 255 characters and INT is a column of type integer.',
          },
          {
            id: 'net-l2-s22',
            stepNumber: 22,
            title: 'Tarea 6: Create a table',
            description: 'Now confirm that your empty tables were created. Run the following commands at the MySQL server prompt:',
            command: 'SELECT * FROM london1;\nSELECT * FROM london2;',
          },
          {
            id: 'net-l2-s23',
            stepNumber: 23,
            title: 'Tarea 6: Create a table',
            description: 'You should receive the following output for both commands:',
            command: 'Empty set (0.04 sec)',
          },
          {
            id: 'net-l2-s24',
            stepNumber: 24,
            title: 'Tarea 7: Upload CSV files to tables',
            description: 'Return to your Cloud Shell session and run the following command at the MySQL server prompt to inspect the contents of london1:',
            command: 'SELECT * FROM london1;',
            tip: 'Return to the Cloud SQL console. You will now upload the start_station_name and end_station_name CSV files into your newly created london1 and london2 tables. On the Navigation menu (), click Cloud SQL, and then click on your instance named my-demo. On the Overview page for your instance, click Import. Select CSV as File format. In the Cloud Storage file field, click Browse, and then click the arrow next to your bucket name, and then click start_',
          },
          {
            id: 'net-l2-s25',
            stepNumber: 25,
            title: 'Tarea 7: Upload CSV files to tables',
            description: 'Run the following command to make sure that london2 has also been populated:',
            command: 'SELECT * FROM london2;',
            tip: 'You should receive 955 lines of output, one for each unique station name.',
          },
          {
            id: 'net-l2-s26',
            stepNumber: 26,
            title: 'Tarea 8: Use the DELETE keyword',
            description: 'Run the following commands in your MySQL session to delete the first row of the london1 and london2:',
            command: 'DELETE FROM london1 WHERE num=0;\nDELETE FROM london2 WHERE num=0;',
            tip: 'Here are a couple more SQL keywords that help with data management. The first is the DELETE keyword.',
          },
          {
            id: 'net-l2-s27',
            stepNumber: 27,
            title: 'Tarea 8: Use the DELETE keyword',
            description: 'You should receive the following output after running both commands:',
            command: 'Query OK, 1 row affected (0.04 sec)',
          },
          {
            id: 'net-l2-s28',
            stepNumber: 28,
            title: 'Tarea 8: Use the INSERT INTO keyword',
            description: 'Run the following command to insert a new row into london1, which sets start_station_name to "test destination" and num to "1":',
            command: 'INSERT INTO london1 (start_station_name, num) VALUES ("test destination", 1);',
            tip: 'The rows deleted were the column headers from the CSV files. The DELETE keyword will not remove the first row of the file per se, but all rows of the table where the column name (in this case "num") contains a specified value (in this case "0"). If you run the SELECT * FROM london1; and SELECT * FROM london2; queries and scroll to the top of the table, you will see that those rows no longer exist. You can also insert values into tables with the I',
          },
          {
            id: 'net-l2-s29',
            stepNumber: 29,
            title: 'Tarea 8: Use the INSERT INTO keyword',
            description: 'You should receive the following output:',
            command: 'Query OK, 1 row affected (0.05 sec)',
            tip: 'The INSERT INTO keyword requires a table (london1) and will create a new row with columns specified by the terms in the first parenthesis (in this case "start_station_name" and "num"). Whatever comes after the "VALUES" clause will be inserted as values in the new row.',
          },
          {
            id: 'net-l2-s30',
            stepNumber: 30,
            title: 'Tarea 8: Use the UNION keyword',
            description: 'Run the following command at the MySQL server prompt:',
            command: 'SELECT start_station_name AS top_stations, num FROM london1 WHERE num>100000\nUNION\nSELECT end_station_name, num FROM london2 WHERE num>100000\nORDER BY top_stations DESC;',
            tip: 'If you run the query SELECT * FROM london1; you will see an additional row added at the bottom of the "london1" table. The last SQL keyword that you\'ll learn about is UNION. This keyword combines the output of two or more SELECT queries into a result-set. You use UNION to combine subsets of the "london1" and "london2" tables. The following chained query pulls specific data from both tables and combines them with the UNION operator.',
          },
          {
            id: 'net-l2-s31',
            stepNumber: 31,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'net-lab-3-592703',
        labNumber: 3,
        title: 'Create and Configure Multiple VPC Networks',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 592703: In this lab, you create several VPC networks and VM instances, then test connectivity across networks.',
        keyConcepts: [
          'In this lab, you create several VPC networks and VM instances, then test connectivity across networks.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'net-l3-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/625/labs/592703 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'net-l3-s2',
            stepNumber: 2,
            title: 'Tarea 1: Create the privatenet network',
            description: 'In Cloud Shell, run the following command to create the privatenet network:',
            command: 'gcloud compute networks create privatenet --subnet-mode=custom',
            tip: 'Create two custom networks, managementnet and privatenet, along with firewall rules to allow SSH, ICMP, and RDP ingress traffic. Create the managementnet network using the Google Cloud console. In the Google Cloud console, on the Navigation menu (), click VPC network > VPC networks. Notice the default and mynetwork networks with their subnets. Each Google Cloud project starts with the default network. In addition, your project includes the precon',
          },
          {
            id: 'net-l3-s3',
            stepNumber: 3,
            title: 'Tarea 1: Create the privatenet network',
            description: 'Run the following command to create the privatesubnet-1 subnet:',
            command: 'gcloud compute networks subnets create privatesubnet-1 --network=privatenet --region=<Region_1> --range=172.16.0.0/24',
            tip: 'Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'net-l3-s4',
            stepNumber: 4,
            title: 'Tarea 1: Create the privatenet network',
            description: 'Run the following command to create the privatesubnet-2 subnet:',
            command: 'gcloud compute networks subnets create privatesubnet-2 --network=privatenet --region=<Region_2> --range=172.20.0.0/20',
            tip: 'Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'net-l3-s5',
            stepNumber: 5,
            title: 'Tarea 1: Create the privatenet network',
            description: 'Run the following command to list the available VPC networks:',
            command: 'gcloud compute networks list',
          },
          {
            id: 'net-l3-s6',
            stepNumber: 6,
            title: 'Tarea 1: Create the privatenet network',
            description: 'The output should look like this:',
            command: 'NAME: default\nSUBNET_MODE: AUTO\nBGP_ROUTING_MODE: REGIONAL\nIPV4_RANGE:\nGATEWAY_IPV4:\n\nNAME: managementnet\nSUBNET_MODE: CUSTOM\nBGP_ROUTING_MODE: REGIONAL\nIPV4_RANGE:\nGATEWAY_IPV4:\n\n...',
          },
          {
            id: 'net-l3-s7',
            stepNumber: 7,
            title: 'Tarea 1: Create the privatenet network',
            description: 'Run the following command to list the available VPC subnets (sorted by VPC network):',
            command: 'gcloud compute networks subnets list --sort-by=NETWORK',
          },
          {
            id: 'net-l3-s8',
            stepNumber: 8,
            title: 'Tarea 1: Create the privatenet network',
            description: 'The output should look like this:',
            command: 'NAME: default\nREGION: <Region_1>\nNETWORK: default\nRANGE: 10.128.0.0/20\nSTACK_TYPE: IPV4_ONLY\nIPV6_ACCESS_TYPE:\nINTERNAL_IPV6_PREFIX:\nEXTERNAL_IPV6_PREFIX:\n\n...',
            tip: 'Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'net-l3-s9',
            stepNumber: 9,
            title: 'Tarea 1: Create the firewall rules for privatenet',
            description: 'In Cloud Shell, run the following command to create the privatenet-allow-icmp-ssh-rdp firewall rule:',
            command: 'gcloud compute firewall-rules create privatenet-allow-icmp-ssh-rdp --direction=INGRESS --priority=1000 --network=privatenet --action=ALLOW --rules=icmp,tcp:22,tcp:3389 --source-ranges=0.0.0.0/0',
            tip: 'In the Google Cloud console, on the Navigation menu (), click VPC network > VPC networks. The same networks and subnets appear in the Google Cloud console. Create firewall rules to allow SSH, ICMP, and RDP ingress traffic to VM instances on the managementnet network. In the Google Cloud console, on the Navigation menu (), click VPC network > Firewall. Click Create firewall rule. Specify the following, and leave the remaining settings as their def',
          },
          {
            id: 'net-l3-s10',
            stepNumber: 10,
            title: 'Tarea 1: Create the firewall rules for privatenet',
            description: 'The output should look like this:',
            command: 'Creating firewall...done.\nNAME: privatenet-allow-icmp-ssh-rdp\nNETWORK: privatenet\nDIRECTION: INGRESS\nPRIORITY: 1000\nALLOW: icmp,tcp:22,tcp:3389\nDENY:\nDISABLED: False',
          },
          {
            id: 'net-l3-s11',
            stepNumber: 11,
            title: 'Tarea 1: Create the firewall rules for privatenet',
            description: 'Run the following command to list all the firewall rules (sorted by VPC network):',
            command: 'gcloud compute firewall-rules list --sort-by=NETWORK',
          },
          {
            id: 'net-l3-s12',
            stepNumber: 12,
            title: 'Tarea 1: Create the firewall rules for privatenet',
            description: 'The output should look like this:',
            command: 'NAME: default-allow-icmp\nNETWORK: default\nDIRECTION: INGRESS\nPRIORITY: 65534\nALLOW: icmp\nDENY:\nDISABLED: False\n\nNAME: default-allow-internal\nNETWORK: default\nDIRECTION: INGRESS\nPRIORITY: 65534\nALLOW: tcp:0-65535,udp:0-65535,icmp\nDENY:\nDISABLED: False\n\n...',
          },
          {
            id: 'net-l3-s13',
            stepNumber: 13,
            title: 'Tarea 2: Create the privatenet-vm-1 instance',
            description: 'In Cloud Shell, run the following command to create the privatenet-vm-1 instance:',
            command: 'gcloud compute instances create privatenet-vm-1 --zone=<VALOR> --machine-type=e2-micro --subnet=privatesubnet-1',
            tip: 'Create two VM instances: managementnet-vm-1 in managementsubnet-1 privatenet-vm-1 in privatesubnet-1 Create the managementnet-vm-1 instance using the Google Cloud console. In the Google Cloud console, on the Navigation menu (), click Compute Engine > VM instances. The mynet-vm-1 and mynet-vm-2 instances already exist in your project as part of your network diagram. Click Create instance. In the Machine configuration section, specify the following Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'net-l3-s14',
            stepNumber: 14,
            title: 'Tarea 2: Create the privatenet-vm-1 instance',
            description: 'The output should look like this:',
            command: 'Created [https://www.googleapis.com/compute/v1/projects/qwiklabs-gcp-04-972c7275ce91/zones/"<VALOR>"/instances/privatenet-vm-1].\nNAME: privatenet-vm-1\nZONE: <VALOR>\nMACHINE_TYPE: e2-micro\nPREEMPTIBLE:\nINTERNAL_IP: 172.16.0.2\nEXTERNAL_IP: 34.135.195.199\nSTATUS: RUNNING',
            tip: 'Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'net-l3-s15',
            stepNumber: 15,
            title: 'Tarea 2: Create the privatenet-vm-1 instance',
            description: 'Run the following command to list all the VM instances (sorted by zone):',
            command: 'gcloud compute instances list --sort-by=ZONE',
          },
          {
            id: 'net-l3-s16',
            stepNumber: 16,
            title: 'Tarea 2: Create the privatenet-vm-1 instance',
            description: 'The output should look like this:',
            command: 'NAME: mynet-vm-2\nZONE: <VALOR>\nMACHINE_TYPE: e2-micro\nPREEMPTIBLE:\nINTERNAL_IP: 10.164.0.2\nEXTERNAL_IP: 34.147.23.235\nSTATUS: RUNNING\n\nNAME: mynet-vm-1\nZONE: <VALOR>\nMACHINE_TYPE: e2-micro\nPREEMPTIBLE:\nINTERNAL_IP: 10.128.0.2\nEXTERNAL_IP: 35.232.221.58\nSTATUS: RUNNING\n...',
            tip: 'Sustituye los valores <...> por los de tu sesión (panel del laboratorio).',
          },
          {
            id: 'net-l3-s17',
            stepNumber: 17,
            title: 'Tarea 3: Ping the external IP addresses',
            description: 'To test connectivity to the external IP address of mynet-vm-2, run the following command, replacing the placeholder with the external IP address of mynet-vm-2:',
            command: 'ping -c 3 \'Enter mynet-vm-2 external IP here\'',
            tip: 'Explore the connectivity between the VM instances. Specifically, determine the effect of having VM instances in the same zone versus having instances in the same VPC network. Ping the external IP addresses of the VM instances to determine whether you can reach the instances from the public internet. In the Google Cloud console, on the Navigation menu (), click Compute Engine > VM instances. Note the external IP addresses for mynet-vm-2, managemen',
          },
          {
            id: 'net-l3-s18',
            stepNumber: 18,
            title: 'Tarea 3: Ping the external IP addresses',
            description: 'To test connectivity to the external IP address of managementnet-vm-1, run the following command, replacing the placeholder with the external IP address of managementnet-vm-1:',
            command: 'ping -c 3 \'Enter managementnet-vm-1 external IP here\'',
            tip: 'This should work!',
          },
          {
            id: 'net-l3-s19',
            stepNumber: 19,
            title: 'Tarea 3: Ping the external IP addresses',
            description: 'To test connectivity to the external IP address of privatenet-vm-1, run the following command, replacing the placeholder with the external IP address of privatenet-vm-1:',
            command: 'ping -c 3 \'Enter privatenet-vm-1 external IP here\'',
            tip: 'This should work!',
          },
          {
            id: 'net-l3-s20',
            stepNumber: 20,
            title: 'Tarea 3: Ping the internal IP addresses',
            description: 'To test connectivity to the internal IP address of mynet-vm-2, run the following command, replacing the placeholder with the internal IP address of mynet-vm-2:',
            command: 'ping -c 3 \'Enter mynet-vm-2 internal IP here\'',
            tip: 'This should work! Ping the internal IP addresses of the VM instances to determine whether you can reach the instances from within a VPC network. In the Google Cloud console, on the Navigation menu (), click Compute Engine > VM instances. Note the internal IP addresses for mynet-vm-2, managementnet-vm-1, and privatenet-vm-1. Return to the SSH terminal for mynet-vm-1.',
          },
          {
            id: 'net-l3-s21',
            stepNumber: 21,
            title: 'Tarea 3: Ping the internal IP addresses',
            description: 'To test connectivity to the internal IP address of managementnet-vm-1, run the following command, replacing the placeholder with the internal IP address of managementnet-vm-1:',
            command: 'ping -c 3 \'Enter managementnet-vm-1 internal IP here\'',
          },
          {
            id: 'net-l3-s22',
            stepNumber: 22,
            title: 'Tarea 3: Ping the internal IP addresses',
            description: 'To test connectivity to the internal IP address of privatenet-vm-1, run the following command, replacing the placeholder with the internal IP address of privatenet-vm-1:',
            command: 'ping -c 3 \'Enter privatenet-vm-1 internal IP here\'',
          },
          {
            id: 'net-l3-s23',
            stepNumber: 23,
            title: 'Tarea 4: Explore the network interface details',
            description: 'In the SSH terminal, run the following command to list the network interfaces within the VM instance:',
            command: 'sudo ifconfig',
            tip: 'Every instance in a VPC network has a default network interface. You can create additional network interfaces attached to your VMs. Multiple network interfaces enable you to create configurations in which an instance connects directly to several VPC networks (up to eight interfaces, depending on the instance\'s type). Create the vm-appliance instance with network interfaces in privatesubnet-1, managementsubnet-1, and mynetwork. The CIDR ranges of ',
          },
          {
            id: 'net-l3-s24',
            stepNumber: 24,
            title: 'Tarea 4: Explore the network interface details',
            description: 'The output should look like this:',
            command: 'eth0: flags=4163  mtu 1460\n        inet 172.16.0.3  netmask 255.255.255.255  broadcast 172.16.0.3\n        inet6 fe80::4001:acff:fe10:3  prefixlen 64  scopeid 0x20\n        ether 42:01:ac:10:00:03  txqueuelen 1000  (Ethernet)\n        RX packets 626  bytes 171556 (167.5 KiB)\n        RX errors 0  dropped 0  overruns 0  frame 0\n        TX packets 568  bytes 62294 (60.8 KiB)\n        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0\neth1: flags=4163  mtu 1460\n        inet 10.130.0.3  netmask 255.255.255.255  broadcast 10.130.0.3\n        inet6 fe80::4001:aff:fe82:3  prefixlen 64  scopeid 0x20\n        ether 42:01:0a:82:00:03  txqueuelen 1000  (Ethernet)\n        RX packets 7  bytes 1222 (1.1 KiB)\n        RX errors 0  dropped 0  overruns 0  frame 0\n        TX packets 17  bytes 1842 (1.7 KiB)\n        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0\neth2: flags=4163  mtu 1460\n        inet 10.128.0.3  netmask 255.255.255.255  broadcast 10.128.0.3\n        inet6 fe80::4001:aff:fe80:3  prefixlen 64  scopeid 0x20\n        ether 42:01:0a:80:00:03  txqueuelen 1000  (Ethernet)\n        RX packets 17  bytes 2014 (1.9 KiB)\n        RX errors 0  dropped 0  overruns 0  frame 0\n        TX packets 17  bytes 1862 (1.8 KiB)\n        TX errors 0  dropped 0 overruns 0  carrier 0  collisions 0',
          },
          {
            id: 'net-l3-s25',
            stepNumber: 25,
            title: 'Tarea 4: Explore the network interface connectivity',
            description: 'To test connectivity to the internal IP address of privatenet-vm-1, run the following command, replacing the placeholder with the internal IP address of privatenet-vm-1:',
            command: 'ping -c 3 \'Enter privatenet-vm-1\'s internal IP here\'',
            tip: 'Demonstrate that the vm-appliance instance connects to privatesubnet-1, managementsubnet-1, and mynetwork by pinging VM instances on those subnets. In the Google Cloud console, on the Navigation menu (), click Compute Engine > VM instances. Note the internal IP addresses for privatenet-vm-1, managementnet-vm-1, mynet-vm-1, and mynet-vm-2. Return to the SSH terminal for vm-appliance.',
          },
          {
            id: 'net-l3-s26',
            stepNumber: 26,
            title: 'Tarea 4: Explore the network interface connectivity',
            description: 'Repeat the same test by running the following command:',
            command: 'ping -c 3 privatenet-vm-1',
            tip: 'This works!',
          },
          {
            id: 'net-l3-s27',
            stepNumber: 27,
            title: 'Tarea 4: Explore the network interface connectivity',
            description: 'To test connectivity to the internal IP address of managementnet-vm-1, run the following command, replacing the placeholder with the internal IP address of managementnet-vm-1:',
            command: 'ping -c 3 \'Enter managementnet-vm-1\'s internal IP here\'',
          },
          {
            id: 'net-l3-s28',
            stepNumber: 28,
            title: 'Tarea 4: Explore the network interface connectivity',
            description: 'To test connectivity to the internal IP address of mynet-vm-1, run the following command, replacing the placeholder with the internal IP address of mynet-vm-1:',
            command: 'ping -c 3 \'Enter mynet-vm-1\'s internal IP here\'',
            tip: 'This works!',
          },
          {
            id: 'net-l3-s29',
            stepNumber: 29,
            title: 'Tarea 4: Explore the network interface connectivity',
            description: 'To test connectivity to the internal IP address of mynet-vm-2, run the following command, replacing the placeholder with the internal IP address of mynet-vm-2:',
            command: 'ping -c 3 \'Enter mynet-vm-2\'s internal IP here\'',
            tip: 'This works!',
          },
          {
            id: 'net-l3-s30',
            stepNumber: 30,
            title: 'Tarea 4: Explore the network interface connectivity',
            description: 'To list the routes for the vm-appliance instance, run the following command:',
            command: 'ip route',
          },
          {
            id: 'net-l3-s31',
            stepNumber: 31,
            title: 'Tarea 4: Explore the network interface connectivity',
            description: 'The output should look like this:',
            command: 'default via 172.16.0.1 dev eth0\n10.128.0.0/20 via 10.128.0.1 dev eth2\n10.128.0.1 dev eth2 scope link\n10.130.0.0/20 via 10.130.0.1 dev eth1\n10.130.0.1 dev eth1 scope link\n172.16.0.0/24 via 172.16.0.1 dev eth0\n172.16.0.1 dev eth0 scope link',
          },
          {
            id: 'net-l3-s32',
            stepNumber: 32,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'net-lab-4-592704',
        labNumber: 4,
        title: 'Monitor a Compute Engine Instance with Cloud Monitoring',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 592704: This lab shows you how to monitor a Compute Engine virtual machine (VM) instance with Cloud Monitoring.',
        keyConcepts: [
          'This lab shows you how to monitor a Compute Engine virtual machine (VM) instance with Cloud Monitoring.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'net-l4-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/625/labs/592704 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'net-l4-s2',
            stepNumber: 2,
            title: 'Tarea 1: Create a Compute Engine instance',
            description: 'In the Google Cloud console, on the Navigation menu (☰), click Compute Engine > VM instances. Click Create instance. In the Machine configuration section, configure the following settings: Field Value Name lamp-1-vm Region Zone Series E2 Machine type e2-medium Click OS and storage, and confirm that Boot disk is set to (if not, click Change, select that image, and click Select). Click Networking, and under Firewall, select Allow HTTP traffic. Leave the remaining settings as their defaults, and then click Create to launch your virtual machine instance. Wait a couple of minutes until a status checkmark appears next to the instance, indicating that it is running.',
          },
          {
            id: 'net-l4-s3',
            stepNumber: 3,
            title: 'Tarea 2: Add Apache2 HTTP Server to your instance',
            description: 'In the SSH window, run the following commands to update the package lists and install Apache2 HTTP Server:',
            command: 'sudo apt-get update',
            tip: 'In the Google Cloud console, in the row for lamp-1-vm, click SSH to open a terminal to your instance.',
          },
          {
            id: 'net-l4-s4',
            stepNumber: 4,
            title: 'Tarea 2: Add Apache2 HTTP Server to your instance',
            description: 'Ejecuta o aplica lo siguiente:',
            command: 'sudo apt-get install apache2 php',
          },
          {
            id: 'net-l4-s5',
            stepNumber: 5,
            title: 'Tarea 2: Add Apache2 HTTP Server to your instance',
            description: 'Run the following command to restart the Apache2 HTTP Server:',
            command: 'sudo service apache2 restart',
            tip: 'If the installer prompts you to continue, then type Y and press ENTER.',
          },
          {
            id: 'net-l4-s6',
            stepNumber: 6,
            title: 'Tarea 2: Install the Ops Agent',
            description: 'In the SSH terminal of your VM instance, run the following commands to install the Google Cloud Ops Agent:',
            command: 'curl -sSO https://dl.google.com/cloudagents/add-google-cloud-ops-agent-repo.sh',
            tip: 'Return to the VM instances page in the Google Cloud console, and click the External IP link for lamp-1-vm to view the Apache2 default page for this instance. Set up a Monitoring Metrics Scope that\'s tied to your Google Cloud Project. The following steps create a new account that has a free trial of Monitoring. In the Cloud Console, click Navigation menu () > Monitoring. When the Monitoring Overview page opens, your metrics scope project is ready.',
          },
          {
            id: 'net-l4-s7',
            stepNumber: 7,
            title: 'Tarea 2: Install the Ops Agent',
            description: 'Ejecuta o aplica lo siguiente:',
            command: 'sudo bash add-google-cloud-ops-agent-repo.sh --also-install',
          },
          {
            id: 'net-l4-s8',
            stepNumber: 8,
            title: 'Tarea 2: Install the Ops Agent',
            description: 'Run the following command in the SSH terminal of your VM instance to verify that the Ops Agent is running as expected:',
            command: 'sudo systemctl status google-cloud-ops-agent"*"',
            tip: 'If the installer prompts you to continue, then type Y and press ENTER.',
          },
          {
            id: 'net-l4-s9',
            stepNumber: 9,
            title: 'Tarea 3: Create an uptime check',
            description: 'Uptime checks verify that a resource is always accessible. In this task, you create an uptime check to verify that your VM is running. In the Google Cloud console, on the Navigation menu (☰), click Monitoring > Uptime checks. Click Create uptime check. For Protocol, select HTTP. For Resource type, select URL. For Hostname, paste the external IP address of your lamp-1-vm instance. For Check frequency, select 1 minute. Click Continue. In the Response validation section, leave the remaining settings as their defaults, and then click Continue. In the Alert & notification section, leave the remaining settings as their defaults, and then click Continue. For Title, type Lamp Uptime Check Click Test to verify that your uptime check can connect to the resource. A 200 (OK) response message with a status checkmark confirms that the uptime check can connect. Click Create. The uptime check that you configured takes a few minutes to become active. Continue with the lab and check the results later. While you wait, you create an alerting policy in the next task.',
          },
          {
            id: 'net-l4-s10',
            stepNumber: 10,
            title: 'Tarea 4: Create an alerting policy',
            description: 'In this task, you use Cloud Monitoring to create an alerting policy. In the Monitoring navigation pane, click Alerting, and then click Create policy. Click the Select a metric drop-down menu, and clear the Active checkbox. In the Filter by resource and metric name field, type Network traffic, and then click VM instance > Interface. Select Network traffic (agent.googleapis.com/interface/traffic), click Apply, and leave the remaining settings as their defaults. Click Next. Configure the threshold settings as follows: For Threshold position, select Above threshold. For Threshold value, type 500 Under Advanced options, for Retest window, select 1 min. Click Next. Expand Notification channels, and then click Manage notification channels. The Notification channels page opens in a new browser tab. Scroll to Email, and click Add new. In the Create Email channel dialog, for Email address, type your personal email address, and for Display name, type a display name. Click Save. Return to the Create alerting policy browser tab. Next to Notification channels, click Refresh to load the display nam',
          },
          {
            id: 'net-l4-s11',
            stepNumber: 11,
            title: 'Tarea 5: Create a dashboard and chart',
            description: 'You can display the metrics collected by Cloud Monitoring in your own charts and dashboards. In this task, you create a custom dashboard and add charts for the lab metrics. In the Monitoring navigation pane, click Dashboards, and then click Create custom dashboard. For New dashboard name, type Cloud Monitoring LAMP Qwik Start Dashboard Click Add widget. In the Add widget pane, under Visualization, select Line. For Widget title, type CPU Load Click the Select a metric drop-down menu, and clear the Active checkbox. In the Filter by resource and metric name field, type CPU load (1m), and then click VM instance > Cpu. Select CPU load (1m), click Apply, and leave the remaining settings as their defaults. Refresh the browser tab to view the graph. Click Add widget, and in the Add widget pane, under Visualization, select Line. For Widget title, type Received Packets Click the Select a metric drop-down menu, and clear the Active checkbox. In the Filter by resource and metric name field, type Received packets, and then click VM instance > Instance. Select Received packets, leave the remaining',
          },
          {
            id: 'net-l4-s12',
            stepNumber: 12,
            title: 'Tarea 6: View your logs',
            description: 'Cloud Monitoring and Cloud Logging are closely integrated. In this task, you view the logs for your lab. In the Google Cloud console, on the Navigation menu (☰), click Logging > Logs Explorer. Filter for the logs of the lamp-1-vm instance that you created at the start of this lab: Click All resources. In the Resource drop-down menu, select VM Instance > lamp-1-vm. Click Apply. The Results pane displays the logs for your VM instance. To observe how Cloud Monitoring and Cloud Logging reflect VM instance changes, modify your instance in one browser window and monitor the updates in the Cloud Monitoring and Cloud Logging windows. On the Navigation menu (☰), point to Compute Engine, right-click VM instances, and then click Open link in new window. Arrange the Logs Explorer browser window next to the Compute Engine window so that you can observe how the logs reflect changes to the VM. In the Compute Engine window, in the row for lamp-1-vm, click More actions (⋮), click Stop, and then click Stop again to confirm. The instance takes a few minutes to stop. In the Logs Explorer window, review ',
          },
          {
            id: 'net-l4-s13',
            stepNumber: 13,
            title: 'Tarea 7: Check the uptime check results and triggered alerts',
            description: 'In the Google Cloud console, on the Navigation menu (☰), click Monitoring > Uptime checks. This page lists all active uptime checks and the status of each in different locations. The page lists Lamp Uptime Check. Because you just restarted your instance, the regions might show a failed status and can take up to five minutes to become active. Reload your browser window as necessary until the regions become active. Click Lamp Uptime Check. Because you just restarted your instance, the regions might take a few minutes to become active. Reload your browser window as necessary. In the Monitoring navigation pane, click Alerting. Incidents and events appear on the Alerting page. Check your email inbox for Cloud Monitoring alert notifications.',
          },
          {
            id: 'net-l4-s14',
            stepNumber: 14,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'net-lab-5-592705',
        labNumber: 5,
        title: 'Managing Deployments Using Kubernetes Engine',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Skills ID 592705: Dev Ops best practices make use of multiple deployments to manage application deployment scenarios. This lab provides practice in scaling and managing containers to accomplish common scenarios where multiple heterogeneous deployments are used.',
        keyConcepts: [
          'Dev Ops best practices make use of multiple deployments to manage application deployment scenarios. This lab provides practice in scaling and managing containers to accomplish common scenarios where multiple heterogeneous deployments are used.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'net-l5-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/625/labs/592705 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'net-l5-s2',
            stepNumber: 2,
            title: 'Tarea 1: Learn about the deployment object',
            description: 'Run the kubectl explain command to inspect the deployment object:',
            command: 'kubectl explain deployment',
            tip: 'To get started, examine the deployment object.',
          },
          {
            id: 'net-l5-s3',
            stepNumber: 3,
            title: 'Tarea 1: Learn about the deployment object',
            description: 'Run the command with the --recursive option to view all fields:',
            command: 'kubectl explain deployment --recursive',
          },
          {
            id: 'net-l5-s4',
            stepNumber: 4,
            title: 'Tarea 1: Learn about the deployment object',
            description: 'Run the following command to inspect an individual field (you can use explain throughout the lab to understand the structure and fields of a deployment object):',
            command: 'kubectl explain deployment.metadata.name',
          },
          {
            id: 'net-l5-s5',
            stepNumber: 5,
            title: 'Tarea 2: Create a deployment',
            description: 'Run the following command to examine the fortune-app deployment configuration file:',
            command: 'cat deployments/fortune-app-blue.yaml',
          },
          {
            id: 'net-l5-s6',
            stepNumber: 6,
            title: 'Tarea 2: Create a deployment',
            description: 'Output:',
            command: '# orchestrate-with-kubernetes/kubernetes/deployments/fortune-app-blue.yaml\napiVersion: apps/v1\nkind: Deployment\nmetadata:\n  name: fortune-app-blue\nspec:\n  replicas: 3\n  selector:\n    matchLabels:\n      app: fortune-app\n  template:\n    metadata:\n      labels:\n        app: fortune-app\n        track: stable\n        version: "1.0.0"\n    spec:\n      containers:\n        - name: fortune-app\n          # The new, centralized image path\n          image: "us-central1-docker.pkg.dev/qwiklabs-resources/spl-lab-apps/fortune-service:1.0.0"\n          ports:\n            - name: http\n              containerPort: 8080\n...',
          },
          {
            id: 'net-l5-s7',
            stepNumber: 7,
            title: 'Tarea 2: Create a deployment',
            description: 'Run kubectl create to create your deployment object:',
            command: 'kubectl create -f deployments/fortune-app-blue.yaml',
            tip: 'Notice how the deployment creates three replicas and uses version 1.0.0 of the fortune-service container.',
          },
          {
            id: 'net-l5-s8',
            stepNumber: 8,
            title: 'Tarea 2: Create a deployment',
            description: 'After creating the deployment, run the following command to verify it:',
            command: 'kubectl get deployments',
          },
          {
            id: 'net-l5-s9',
            stepNumber: 9,
            title: 'Tarea 2: Create a deployment',
            description: 'Run the following command to verify that Kubernetes created a ReplicaSet for the deployment:',
            command: 'kubectl get replicasets',
          },
          {
            id: 'net-l5-s10',
            stepNumber: 10,
            title: 'Tarea 2: Create a deployment',
            description: 'Run the following command to view the Pods that belong to the deployment:',
            command: 'kubectl get pods',
            tip: 'You see a ReplicaSet with a name like fortune-app-blue-xxxxxxx.',
          },
          {
            id: 'net-l5-s11',
            stepNumber: 11,
            title: 'Tarea 2: Create a deployment',
            description: 'Run the following command to create a service that exposes the fortune-app deployment externally:',
            command: 'kubectl create -f services/fortune-app.yaml',
          },
          {
            id: 'net-l5-s12',
            stepNumber: 12,
            title: 'Tarea 2: Create a deployment',
            description: 'Run the following command to retrieve the external IP of fortune-app:',
            command: 'kubectl get services fortune-app',
          },
          {
            id: 'net-l5-s13',
            stepNumber: 13,
            title: 'Tarea 2: Create a deployment',
            description: 'Run the following command to curl the /version endpoint:',
            command: 'curl http:///version',
          },
          {
            id: 'net-l5-s14',
            stepNumber: 14,
            title: 'Tarea 2: Create a deployment',
            description: 'Alternatively, run curl as a one-liner by using the output templating feature of kubectl:',
            command: 'curl http://`kubectl get svc fortune-app -o=jsonpath="{.status.loadBalancer.ingress[0].ip}"`/version',
            tip: 'You receive a JSON response indicating {"version":"1.0.0"}.',
          },
          {
            id: 'net-l5-s15',
            stepNumber: 15,
            title: 'Tarea 2: Scale a deployment',
            description: 'Run the kubectl scale command to update the replicas field:',
            command: 'kubectl scale deployment fortune-app-blue --replicas=5',
            tip: 'Now that you have created a deployment, you can scale it by updating the spec.replicas field.',
          },
          {
            id: 'net-l5-s16',
            stepNumber: 16,
            title: 'Tarea 2: Scale a deployment',
            description: 'Run the following command to verify that 5 fortune-app-blue Pods are running:',
            command: 'kubectl get pods | grep fortune-app-blue | wc -l',
          },
          {
            id: 'net-l5-s17',
            stepNumber: 17,
            title: 'Tarea 2: Scale a deployment',
            description: 'Run the following command to scale down the application:',
            command: 'kubectl scale deployment fortune-app-blue --replicas=3',
          },
          {
            id: 'net-l5-s18',
            stepNumber: 18,
            title: 'Tarea 2: Scale a deployment',
            description: 'Run the following command to verify the updated Pod count:',
            command: 'kubectl get pods | grep fortune-app-blue | wc -l',
          },
          {
            id: 'net-l5-s19',
            stepNumber: 19,
            title: 'Tarea 3: Trigger a rolling update',
            description: 'Run the following command to open the deployment configuration in an editor:',
            command: 'kubectl edit deployment fortune-app-blue',
            tip: 'Deployments support updating images to a new version through a rolling update mechanism. To trigger a rolling update, update the deployment configuration. Kubernetes sees the existing deployment (fortune-app-blue) and rolls the changes onto it.',
          },
          {
            id: 'net-l5-s20',
            stepNumber: 20,
            title: 'Tarea 3: Trigger a rolling update',
            description: 'Run the following command to view the new ReplicaSet that Kubernetes creates:',
            command: 'kubectl get replicaset',
            tip: 'In the editor, find the image line and change the version tag from 1.0.0 to 2.0.0. You can edit the file by pressing i on your keyboard to enter "insert mode". First, change the image tag: Find this line: image: "us-central1-docker.pkg.dev/qwiklabs-resources/spl-lab-apps/fortune-service:1.0.0" And change it to: image: "us-central1-docker.pkg.dev/qwiklabs-resources/spl-lab-apps/fortune-service:2.0.0" Next, update the environment variable: Find the',
          },
          {
            id: 'net-l5-s21',
            stepNumber: 21,
            title: 'Tarea 3: Trigger a rolling update',
            description: 'Run the following command to view the new entry in the rollout history:',
            command: 'kubectl rollout history deployment/fortune-app-blue',
          },
          {
            id: 'net-l5-s22',
            stepNumber: 22,
            title: 'Tarea 3: Pause a rolling update',
            description: 'Run the following command to pause the rollout:',
            command: 'kubectl rollout pause deployment/fortune-app-blue',
          },
          {
            id: 'net-l5-s23',
            stepNumber: 23,
            title: 'Tarea 3: Pause a rolling update',
            description: 'Run the following command to verify the current state of the rollout:',
            command: 'kubectl rollout status deployment/fortune-app-blue',
          },
          {
            id: 'net-l5-s24',
            stepNumber: 24,
            title: 'Tarea 3: Pause a rolling update',
            description: 'Run the following command to check the version of each Pod. You see a mix of 1.0.0 and 2.0.0 Pods, confirming the rollout is paused midway:',
            command: 'for p in $(kubectl get pods -l app=fortune-app -o=jsonpath=\'{.items[*].metadata.name}\'); do echo $p && curl -s http://$(kubectl get pod $p -o=jsonpath=\'{.status.podIP}\')/version; echo; done',
          },
          {
            id: 'net-l5-s25',
            stepNumber: 25,
            title: 'Tarea 3: Resume a rolling update',
            description: 'Run the resume command to continue the rollout:',
            command: 'kubectl rollout resume deployment/fortune-app-blue',
            tip: 'Press CTRL+C to exit the loop.',
          },
          {
            id: 'net-l5-s26',
            stepNumber: 26,
            title: 'Tarea 3: Resume a rolling update',
            description: 'Run the status command to verify that the rollout is complete:',
            command: 'kubectl rollout status deployment/fortune-app-blue',
          },
          {
            id: 'net-l5-s27',
            stepNumber: 27,
            title: 'Tarea 3: Roll back an update',
            description: 'Run the rollout command to roll back to the previous version:',
            command: 'kubectl rollout undo deployment/fortune-app-blue',
            tip: 'Assume that you detected a bug in your new version.',
          },
          {
            id: 'net-l5-s28',
            stepNumber: 28,
            title: 'Tarea 3: Roll back an update',
            description: 'Run the following command to verify that all Pods rolled back to version 1.0.0:',
            command: 'curl http://`kubectl get svc fortune-app -o=jsonpath="{.status.loadBalancer.ingress[0].ip}"`/version',
          },
          {
            id: 'net-l5-s29',
            stepNumber: 29,
            title: 'Tarea 4: Create a canary deployment',
            description: 'Run the following command to examine the fortune-app-canary.yaml file for the new canary deployment:',
            command: 'cat deployments/fortune-app-canary.yaml',
            tip: 'When you want to test a new deployment in production with a subset of your users, use a canary deployment.',
          },
          {
            id: 'net-l5-s30',
            stepNumber: 30,
            title: 'Tarea 4: Create a canary deployment',
            description: 'Run the following command to create the canary deployment:',
            command: 'kubectl create -f deployments/fortune-app-canary.yaml',
          },
          {
            id: 'net-l5-s31',
            stepNumber: 31,
            title: 'Tarea 4: Create a canary deployment',
            description: 'After creating the canary deployment, run the following command to verify that you have two deployments:',
            command: 'kubectl get deployments',
          },
          {
            id: 'net-l5-s32',
            stepNumber: 32,
            title: 'Tarea 4: Verify the canary deployment',
            description: 'Run the following command to send requests to the service and verify the version it serves:',
            command: 'for i in {1..10}; do curl -s http://`kubectl get svc fortune-app -o=jsonpath="{.status.loadBalancer.ingress[0].ip}"`/version; echo;\ndone',
            tip: 'The fortune-app service has a selector for app: fortune-app, which matches pods in both the fortune-app-blue (prod) and fortune-app-canary deployments.',
          },
          {
            id: 'net-l5-s33',
            stepNumber: 33,
            title: 'Tarea 5: The service',
            description: 'Run the following command to update the service to point only to the "blue" version (1.0.0):',
            command: 'kubectl apply -f services/fortune-app-blue-service.yaml',
            tip: 'For blue-green deployments, you create two separate deployments and switch traffic between them by updating the service selector.',
          },
          {
            id: 'net-l5-s34',
            stepNumber: 34,
            title: 'Tarea 5: Update using blue-green deployment',
            description: 'Run the following command to create the new "green" deployment for version 2.0.0:',
            command: 'kubectl create -f deployments/fortune-app-green.yaml',
          },
          {
            id: 'net-l5-s35',
            stepNumber: 35,
            title: 'Tarea 5: Update using blue-green deployment',
            description: 'After the green deployment starts, run the following command to verify that the service still serves version 1.0.0:',
            command: 'curl http://`kubectl get svc fortune-app -o=jsonpath="{.status.loadBalancer.ingress[0].ip}"`/version',
          },
          {
            id: 'net-l5-s36',
            stepNumber: 36,
            title: 'Tarea 5: Update using blue-green deployment',
            description: 'Run the following command to update the service to point to the new "green" version:',
            command: 'kubectl apply -f services/fortune-app-green-service.yaml',
          },
          {
            id: 'net-l5-s37',
            stepNumber: 37,
            title: 'Tarea 5: Update using blue-green deployment',
            description: 'After you update the service, Kubernetes uses the "green" deployment immediately. Run the following command to verify that the service now serves version 2.0.0:',
            command: 'curl http://`kubectl get svc fortune-app -o=jsonpath="{.status.loadBalancer.ingress[0].ip}"`/version',
          },
          {
            id: 'net-l5-s38',
            stepNumber: 38,
            title: 'Tarea 5: Roll back a blue-green deployment',
            description: 'To roll back, run the following command to re-apply the service manifest for the "blue" deployment:',
            command: 'kubectl apply -f services/fortune-app-blue-service.yaml',
          },
          {
            id: 'net-l5-s39',
            stepNumber: 39,
            title: 'Tarea 5: Roll back a blue-green deployment',
            description: 'After you update the service, the rollback completes. Run the following command to verify that the service now serves version 1.0.0:',
            command: 'curl http://`kubectl get svc fortune-app -o=jsonpath="{.status.loadBalancer.ingress[0].ip}"`/version',
          },
          {
            id: 'net-l5-s40',
            stepNumber: 40,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
      {
        id: 'net-lab-6-592706',
        labNumber: 6,
        title: 'Develop your Google Cloud Network: Challenge Lab',
        durationMinutes: 60,
        type: 'challenge',
        description:
          'Skills ID 592706: This challenge lab tests your skills and knowledge from the labs in the Develop your Google Cloud Network skill badge. You should be familiar with the content of the labs before attempting this lab.',
        keyConcepts: [
          'This challenge lab tests your skills and knowledge from the labs in the Develop your Google Cloud Network skill badge. You should be familiar with the content of the labs before attempting this lab.',
          'Actividad calificada automáticamente con Check my progress.',
        ],
        steps: [
          {
            id: 'net-l6-s1',
            stepNumber: 1,
            title: 'Abrir el laboratorio oficial',
            description:
              'Abre https://www.skills.google/course_templates/625/labs/592706 con tu cuenta de Google Skills e inicia el laboratorio para recibir un proyecto temporal.',
            tip: 'Los valores del proyecto, región y usuario cambian en cada sesión; cópialos del panel del laboratorio.',
          },
          {
            id: 'net-l6-s2',
            stepNumber: 2,
            title: 'Tarea 1: Create development VPC manually',
            description: 'Create a VPC called griffin-dev-vpc with the following subnets only: griffin-dev-wp IP address block: 192.168.16.0/20 griffin-dev-mgmt IP address block: 192.168.32.0/20',
          },
          {
            id: 'net-l6-s3',
            stepNumber: 3,
            title: 'Tarea 2: Create production VPC manually',
            description: 'Create a VPC called griffin-prod-vpc with the following subnets only: griffin-prod-wp IP address block: 192.168.48.0/20 griffin-prod-mgmt IP address block: 192.168.64.0/20',
          },
          {
            id: 'net-l6-s4',
            stepNumber: 4,
            title: 'Tarea 3: Create bastion host',
            description: 'Create a bastion host with two network interfaces, one connected to griffin-dev-mgmt and the other connected to griffin-prod-mgmt. Make sure you can SSH to the host.',
          },
          {
            id: 'net-l6-s5',
            stepNumber: 5,
            title: 'Tarea 4: Create and configure Cloud SQL Instance',
            description: 'Connect to the instance and run the following SQL commands to prepare the WordPress environment:',
            command: 'CREATE DATABASE wordpress;\nCREATE USER "wp_user"@"%" IDENTIFIED BY "stormwind_rules";\nGRANT ALL PRIVILEGES ON wordpress.* TO "wp_user"@"%";\nFLUSH PRIVILEGES;',
            tip: 'Create a MySQL Cloud SQL Instance called griffin-dev-db in .',
          },
          {
            id: 'net-l6-s6',
            stepNumber: 6,
            title: 'Tarea 5: Create Kubernetes cluster',
            description: 'Create a 2 node cluster (e2-standard-4) called griffin-dev, in the griffin-dev-wp subnet, and in zone .',
          },
          {
            id: 'net-l6-s7',
            stepNumber: 7,
            title: 'Tarea 6: Prepare the Kubernetes cluster',
            description: 'Use the command below to create the key, and then add the key to the Kubernetes environment:',
            command: 'gcloud iam service-accounts keys create key.json \\\n    --iam-account=cloud-sql-proxy@$GOOGLE_CLOUD_PROJECT.iam.gserviceaccount.com\nkubectl create secret generic cloudsql-instance-credentials \\\n    --from-file key.json',
            tip: 'From Cloud Shell copy all files from gs://spls/gsp321/wp-k8s. The WordPress server needs to access the MySQL database using the username and password you created in task 4. You do this by setting the values as secrets. WordPress also needs to store its working files outside the container, so you need to create a volume. Add the following secrets and volume to the cluster using wp-env.yaml. Make sure you configure the username to wp_user and passw',
          },
          {
            id: 'net-l6-s8',
            stepNumber: 8,
            title: 'Tarea 7: Create a WordPress deployment',
            description: 'Now that you have provisioned the MySQL database, and set up the secrets and volume, you can create the deployment using wp-deployment.yaml. Before you create the deployment you need to edit wp-deployment.yaml. Replace YOUR_SQL_INSTANCE with griffin-dev-db\'s Instance connection name. Get the Instance connection name from your Cloud SQL instance. After you create your WordPress deployment, create the service with wp-service.yaml. Once the Load Balancer is created, you can visit the site and ensure you see the WordPress site installer. At this point the dev team will take over and complete the install and you move on to the next task.',
          },
          {
            id: 'net-l6-s9',
            stepNumber: 9,
            title: 'Tarea 8: Enable monitoring',
            description: 'Create an uptime check for your WordPress development site.',
          },
          {
            id: 'net-l6-s10',
            stepNumber: 10,
            title: 'Tarea 9: Provide access for an additional engineer',
            description: 'You have an additional engineer starting and you want to ensure they have access to monitor the environment. Grant them the Monitoring Editor (roles/monitoring.editor) role on the project. The second user account for the lab represents the additional engineer.',
          },
          {
            id: 'net-l6-s11',
            stepNumber: 11,
            title: 'Validar con Check my progress',
            description:
              'Pulsa Check my progress al terminar cada tarea y confirma que el laboratorio muestre la puntuación completa antes de finalizarlo.',
          },
        ],
      },
    ],
    healthCheckRanges: [],
    examTraps: [
      { trap: 'Esperar conectividad automática entre VPC distintas', solution: 'Las VPC son aisladas: usa peering o VPN y reglas de firewall.' },
      { trap: 'Dar roles básicos a quien solo necesita un servicio', solution: 'Usa roles predefinidos del servicio concreto.' },
      { trap: 'Actualizar un Deployment sin estrategia de despliegue', solution: 'Usa rolling update, canary o blue-green según el riesgo.' },
    ],
    quizDisclaimer:
      'Estas preguntas son una autoevaluación de práctica creada para esta guía; no son preguntas ni respuestas oficiales de Google Skills.',
    quiz: [
      {
        id: 'q625-1',
        question: '¿Cómo conectas dos VPC distintas de forma privada?',
        options: ['VPC Network Peering', 'Un bucket', 'Cloud DNS', 'Una etiqueta'],
        correctIndex: 0,
        explanation: 'El peering permite conectividad privada entre VPC.',
      },
      {
        id: 'q625-2',
        question: '¿Qué rol básico debes evitar para dar acceso a un solo servicio?',
        options: ['roles/owner', 'Un rol predefinido del servicio', 'Un rol personalizado', 'Ninguno'],
        correctIndex: 0,
        explanation: 'Los roles básicos son demasiado amplios; usa roles predefinidos.',
      },
      {
        id: 'q625-3',
        question: '¿Qué estrategia dirige una fracción pequeña del tráfico a la nueva versión?',
        options: ['Canary', 'Recreate', 'Big bang', 'Snapshot'],
        correctIndex: 0,
        explanation: 'Un despliegue canary expone gradualmente la nueva versión.',
      },
      {
        id: 'q625-4',
        question: '¿Qué servicio ofrece SQL sobre un almacén analítico sin servidores?',
        options: ['BigQuery', 'Memorystore', 'Filestore', 'Cloud NAT'],
        correctIndex: 0,
        explanation: 'BigQuery ejecuta consultas SQL analíticas.',
      },
    ],
    glossary: [
      { term: 'VPC', definition: 'Red virtual global y privada de Google Cloud con subredes regionales.' },
      { term: 'Cloud Monitoring', definition: 'Métricas, paneles y alertas para VMs y servicios.' },
      { term: 'Canary deployment', definition: 'Despliegue que dirige una fracción del tráfico a la nueva versión.' },
    ],
  },
  {
    id: 'gcp-path-3546',
    slug: 'introduction-to-agents-and-googles-agent-ecosystem',
    templateId: 'path-3546',
    title: 'Introduction to Agents and Google’s Agent Ecosystem',
    shortDescription:
      'Learning path de Google Skills (programa GEAR) con 5 actividades: bienvenida, fundamentos de agentes, agentes empresariales y casos de uso, el skill badge Create Your First Gemini Application y cierre.',
    duration: '3 horas 35 minutos',
    level: 'Introductorio / Learning Path',
    category: 'Gemini & AI Agents',
    badge: 'Google Cloud Learning Path',
    overview:
      'Guía de la ruta 3546 del plan ACE10-GETCERT (Semana 5). Skills la muestra con 5 actividades (10 min, 1 h 30 min, 45 min, 1 h y 10 min). El skill badge de la ruta está cubierto en detalle por el curso 1586 de esta guía; las otras actividades se mapean aquí sin claves oficiales.',
    classificationMatrix: [
      {
        lbType: 'Agent Fundamentals',
        layer: 'Fundamentos',
        scope: 'Curso',
        trafficScheme: 'No aplica',
        architecture: 'Agentes de IA autónomos y orientados a metas',
        useCase: 'Entender dónde aportan valor los agentes',
      },
    ],
    labs: [
      {
        id: 'agents-act-1',
        labNumber: 1,
        title: 'Course Welcome: Introduction to Agents and Google’s Agent Ecosystem',
        durationMinutes: 10,
        type: 'guided',
        description:
          'Introducción al programa GEAR: cómo pasar de prototipos a agentes de IA seguros y listos para producción en Google Cloud.',
        keyConcepts: [
          'Programa GEAR: prototipos a agentes de IA listos para producción.',
        ],
        steps: [
          {
            id: 'agents-a1-s1',
            stepNumber: 1,
            title: 'Abrir la actividad en Google Skills',
            description:
              'Abre la ruta https://www.skills.google/paths/3546 con tu cuenta de Google Skills y entra a esta actividad.',
            tip: 'Duración publicada: 10 minutos.',
          },
          {
            id: 'agents-a1-s2',
            stepNumber: 2,
            title: 'Completar la actividad',
            description:
              'Completa los contenidos y confirma que la actividad quede marcada como terminada en tu progreso.',
          },
        ],
      },
      {
        id: 'agents-act-2',
        labNumber: 2,
        title: 'Agent Fundamentals',
        durationMinutes: 90,
        type: 'guided',
        description:
          'Fundamentos de los agentes de IA y dónde aportan valor en el mundo real, para desarrolladores, arquitectos y responsables técnicos.',
        keyConcepts: [
          'Concepto clave: Fundamentos de los agentes de IA y dónde aportan valor en el',
        ],
        steps: [
          {
            id: 'agents-a2-s1',
            stepNumber: 1,
            title: 'Abrir la actividad en Google Skills',
            description:
              'Abre la ruta https://www.skills.google/paths/3546 con tu cuenta de Google Skills y entra a esta actividad.',
            tip: 'Duración publicada: 90 minutos.',
          },
          {
            id: 'agents-a2-s2',
            stepNumber: 2,
            title: 'Completar la actividad',
            description:
              'Completa los contenidos y confirma que la actividad quede marcada como terminada en tu progreso.',
          },
        ],
      },
      {
        id: 'agents-act-3',
        labNumber: 3,
        title: 'Enterprise Agents and Use Cases',
        durationMinutes: 45,
        type: 'guided',
        description:
          'Cómo los agentes generan impacto de negocio: tipos de agentes frente a KPIs, casos de uso y cómo Gemini Enterprise ayuda a construirlos y orquestarlos.',
        keyConcepts: [
          'Concepto clave: Cómo los agentes generan impacto de negocio: tipos de agente',
        ],
        steps: [
          {
            id: 'agents-a3-s1',
            stepNumber: 1,
            title: 'Abrir la actividad en Google Skills',
            description:
              'Abre la ruta https://www.skills.google/paths/3546 con tu cuenta de Google Skills y entra a esta actividad.',
            tip: 'Duración publicada: 45 minutos.',
          },
          {
            id: 'agents-a3-s2',
            stepNumber: 2,
            title: 'Completar la actividad',
            description:
              'Completa los contenidos y confirma que la actividad quede marcada como terminada en tu progreso.',
          },
        ],
      },
      {
        id: 'agents-act-4',
        labNumber: 4,
        title: 'Create Your First Gemini Application',
        durationMinutes: 60,
        type: 'guided',
        description:
          'Skill badge: crea tu primera aplicación Gemini Enterprise, conecta fuentes de datos y explora capacidades avanzadas. Ver el curso 1586 de esta guía.',
        keyConcepts: [
          'Concepto clave: Skill badge: crea tu primera aplicación Gemini Enterprise, c',
        ],
        steps: [
          {
            id: 'agents-a4-s1',
            stepNumber: 1,
            title: 'Abrir la actividad en Google Skills',
            description:
              'Abre la ruta https://www.skills.google/paths/3546 con tu cuenta de Google Skills y entra a esta actividad.',
            tip: 'Duración publicada: 60 minutos.',
          },
          {
            id: 'agents-a4-s2',
            stepNumber: 2,
            title: 'Completar la actividad',
            description:
              'Completa los contenidos y confirma que la actividad quede marcada como terminada en tu progreso.',
          },
        ],
      },
      {
        id: 'agents-act-5',
        labNumber: 5,
        title: 'Course Wrap Up: Introduction to Agents and Google’s Agent Ecosystem',
        durationMinutes: 10,
        type: 'guided',
        description:
          'Repaso de logros del primer learning path de GEAR y próximos pasos para desarrollar, desplegar y escalar agentes empresariales.',
        keyConcepts: [
          'Concepto clave: Repaso de logros del primer learning path de GEAR y próximos',
        ],
        steps: [
          {
            id: 'agents-a5-s1',
            stepNumber: 1,
            title: 'Abrir la actividad en Google Skills',
            description:
              'Abre la ruta https://www.skills.google/paths/3546 con tu cuenta de Google Skills y entra a esta actividad.',
            tip: 'Duración publicada: 10 minutos.',
          },
          {
            id: 'agents-a5-s2',
            stepNumber: 2,
            title: 'Completar la actividad',
            description:
              'Completa los contenidos y confirma que la actividad quede marcada como terminada en tu progreso.',
          },
        ],
      },
    ],
    healthCheckRanges: [],
    examTraps: [
      { trap: 'Tratar la ruta como un laboratorio con proyecto real', solution: 'Son cursos y un skill badge sin claves ni comandos; el badge se explica en el curso 1586.' },
    ],
    quizDisclaimer:
      'Estas preguntas son una autoevaluación de práctica creada para esta guía; no son preguntas ni respuestas oficiales de Google Skills.',
    quiz: [
      {
        id: 'q3546-1',
        question: '¿Qué es GEAR?',
        options: ['Programa Gemini Enterprise Agent Ready', 'Un tipo de VM', 'Una región', 'Un rol IAM'],
        correctIndex: 0,
        explanation: 'GEAR es el programa de aprendizaje de agentes.',
      },
      {
        id: 'q3546-2',
        question: '¿Qué caracteriza a un agente de IA?',
        options: ['Es autónomo y orientado a metas', 'Solo almacena datos', 'Solo enruta tráfico', 'No usa modelos'],
        correctIndex: 0,
        explanation: 'Un agente planea y actúa para lograr una meta.',
      },
      {
        id: 'q3546-3',
        question: '¿Qué skill badge incluye la ruta?',
        options: ['Create Your First Gemini Application', 'Terraform', 'Cloud KMS', 'VPC Peering'],
        correctIndex: 0,
        explanation: 'La actividad 4 es ese skill badge.',
      },
      {
        id: 'q3546-4',
        question: '¿Dónde se mapean los casos de uso frente a KPIs?',
        options: ['Enterprise Agents and Use Cases', 'Course Wrap Up', 'Billing', 'Cloud Shell'],
        correctIndex: 0,
        explanation: 'Esa actividad relaciona tipos de agentes con KPIs.',
      },
    ],
    glossary: [
      { term: 'GEAR', definition: 'Programa Gemini Enterprise Agent Ready de Google Skills.' },
      { term: 'Agente de IA', definition: 'Sistema autónomo y orientado a metas que usa un modelo para planear y actuar.' },
    ],
  },
];

