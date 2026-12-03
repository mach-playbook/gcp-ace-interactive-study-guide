# Guía curada: Enhance Application Reliability and Scalability with Internal Load Balancing (Course 654 / Lab GSP216 / 592555)

- **Curso:** Build a Secure Google Cloud Network (`course_templates/654`)
- **Código del laboratorio:** `GSP216`
- **Skills Lab ID actual:** `592555`
- **Referencia anterior del proyecto:** `464660` (mismo título y escenario)
- **URL:** https://www.skills.google/course_templates/654/labs/592555
- **Duración:** 35 minutos
- **Créditos:** 5
- **Nivel:** Intermediate
- **Manual actualizado:** November 23, 2026
- **Lab probado:** May 11, 2026

## Propósito

Desplegar dos backends en zonas distintas de una misma región y publicar un servicio HTTP mediante un Internal Load Balancer con dirección privada. El laboratorio verifica reglas de firewall, plantillas, Managed Instance Groups (MIGs), health checks y distribución del tráfico sin exposición pública.

## Tareas y configuración clave

### 1. Permitir tráfico interno y health checks

- Red: `my-internal-app`; subredes existentes: `subnet-a` y `subnet-b`.
- Regla `app-allow-http`: ingress TCP puerto 80 desde `10.10.0.0/16`, dirigida al tag `lb-backend`.
- Regla `app-allow-health-check`: TCP hacia el tag `lb-backend` desde `130.211.0.0/22` y `35.191.0.0/16`.
- El rango `10.10.0.0/16` incluye las dos subredes del laboratorio.

### 2. Crear plantillas, MIGs y VM cliente

- Crear plantillas globales `instance-template-1` y `instance-template-2`, ambas `e2-micro`, con tag `lb-backend` y sin IP externa; asignarles `subnet-a` y `subnet-b`, respectivamente.
- El startup script instala Apache y PHP y muestra la IP del cliente, hostname y zona obtenida de Compute Engine Metadata.
- Crear `instance-group-1` y `instance-group-2` en zonas distintas de la misma región. Cada MIG escala entre 1 y 2 instancias con objetivo de CPU del 80% e inicialización de 45 segundos.
- Crear `utility-vm` en `subnet-a` con IP interna `10.10.20.50`. Desde ella, probar las respuestas HTTP de los backends; las IPs pueden variar y deben confirmarse en la consola.

#### Pregunta formativa

**¿Qué campos identifican la ubicación del backend?** Respuesta: **Server Hostname** y **Server Location**. `Client IP` identifica al cliente que hizo la solicitud.

### 3. Configurar el Internal Load Balancer

- Usar un Network Load Balancer passthrough de tipo interno, en la misma región y red `my-internal-app`.
- Agregar ambos MIGs como backends y crear un health check TCP en el puerto 80.
- Configurar el frontend en `subnet-b` con IP interna estática `10.10.30.5` y puerto TCP 80.

### 4. Verificar la distribución

Desde `utility-vm`, enviar varias solicitudes a `http://10.10.30.5`. Las respuestas deben mostrar hostnames de ambos MIGs y las zonas de sus backends. La dirección del balanceador solo es accesible desde clientes con conectividad a la VPC.

## Claves de aprendizaje

- El Internal Load Balancer es regional: ambos MIGs deben estar en la misma región, aunque pueden residir en zonas distintas.
- Los health checks necesitan sus rangos de origen permitidos por el firewall.
- La IP del frontend es privada y sirve como endpoint estable para clientes internos.
