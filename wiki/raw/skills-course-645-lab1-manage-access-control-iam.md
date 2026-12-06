# Fuente observada: Manage Access Control with IAM (Course 645 / GSP064 / 593316)

- **Curso:** Implement Cloud Security Fundamentals on Google Cloud (`course_templates/645`)
- **URL del curso:** https://www.skills.google/course_templates/645
- **Laboratorio:** Manage Access Control with IAM (`GSP064`, Skills ID `593316`)
- **URL del laboratorio:** https://www.skills.google/course_templates/645/labs/593316
- **Metadatos observados:** Introductory | 15 minutos | 1 crédito
- **Estructura observada del curso:** siete laboratorios guiados y un Challenge Lab (Skills ID `593323`)
- **Contenido del manual consultado:** última actualización y prueba indicadas como 30 de octubre de 2026
- **Distinción de catálogo:** el proyecto ya registra `GSP064` en el curso 637 con Skills ID `592543`. El curso 645 y el ID `593316` son otra aparición del laboratorio; no reemplazar la referencia anterior.

## Resumen factual de las tareas

1. Comparar roles de proyecto usando dos identidades: Username 1 con Owner y Username 2 con Viewer; revisar Browser, Viewer, Editor y Owner, y observar que Viewer no puede administrar la política IAM.
2. Crear un bucket multi-región, subir `sample.txt` y confirmar que Viewer puede consultarlo.
3. Retirar Viewer de Username 2 y comprobar que el acceso al proyecto se revoca después de la propagación IAM, que puede demorar hasta 80 segundos.
4. Conceder `roles/storage.objectViewer` a Username 2 y verificar la lectura de objetos desde Cloud Shell con `gcloud storage ls`.

No se almacenan las credenciales temporales de los usuarios del laboratorio.
