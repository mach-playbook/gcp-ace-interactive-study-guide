# Guía curada: Build a Secure Google Cloud Network: Challenge Lab (Course 654 / GSP322 / 592556)

- **Curso:** Build a Secure Google Cloud Network (`course_templates/654`)
- **Código del laboratorio:** `GSP322`
- **Skills Lab ID actual:** `592556`
- **Referencia anterior del proyecto:** `464661` (mismo nombre y escenario)
- **URL:** https://www.skills.google/course_templates/654/labs/592556
- **Duración:** 20 minutos
- **Créditos:** 5
- **Nivel:** Intermediate
- **Manual actualizado y probado:** November 7, 2026

## Escenario

El reto consiste en endurecer el acceso al sitio `juice-shop`, desplegado en Compute Engine, usando una VM `bastion` como único punto de entrada administrativa. Es un Challenge Lab: se evalúa el estado final, no ofrece una secuencia guiada paso a paso. Hay que descubrir los nombres de red, tags y CIDR reales de la sesión antes de crear reglas.

## Requisitos de seguridad

- El bastion debe estar iniciado y no tener IP pública.
- SSH hacia el bastion solo desde IAP, por TCP 22 y el rango `35.235.240.0/20`; aplica la regla únicamente al tag del bastion.
- El acceso SSH a `juice-shop` solo puede venir del CIDR real de `acme-mgmt-subnet`, por TCP 22 y con un tag aplicado solo a esa VM.
- El único tráfico público permitido a `juice-shop` es HTTP por TCP 80, usando un tag específico para el servidor.
- Retira las reglas excesivamente permisivas identificadas en el proyecto; no abras SSH a `0.0.0.0/0`.

## Plan de validación

1. Revisa las reglas VPC y los tags de ambas instancias; elimina las reglas amplias que contradicen los requisitos.
2. Inicia el bastion, verifica que no tenga IP externa y configura acceso SSH mediante IAP.
3. Configura HTTP público para `juice-shop` y SSH interno desde `acme-mgmt-subnet`, usando los tags y el rango exacto de la sesión.
4. Comprueba el salto administrativo en dos etapas: cliente → bastion vía IAP → `juice-shop` por IP interna. Verifica además que HTTP público siga disponible.

## Criterios de aprobación

- No hay ingreso SSH desde internet público ni hacia el bastion ni directamente hacia `juice-shop`.
- IAP puede abrir SSH al bastion; el bastion puede abrir SSH a `juice-shop`.
- HTTP público alcanza `juice-shop` y las reglas están limitadas por los tags correspondientes.
- Los tags, CIDR y nombres deben coincidir con los recursos que aparecen en la sesión del reto.
