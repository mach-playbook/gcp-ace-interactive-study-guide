# Fuente observada: Service Accounts and Roles: Fundamentals (Course 645 / GSP199 / 593318)

- **Curso:** Implement Cloud Security Fundamentals on Google Cloud (`course_templates/645`)
- **URL del laboratorio:** https://www.skills.google/course_templates/645/labs/593318
- **Laboratorio:** Service Accounts and Roles: Fundamentals (`GSP199`, Skills ID `593318`)
- **Metadatos observados:** Introductory | 15 minutos
- **Manual:** última actualización y prueba indicadas como 10 de noviembre de 2026
- **Obtención:** lectura del manual visible en la página del laboratorio, sin iniciarlo (no se consumió tiempo ni créditos).

## Resumen factual

Objetivos: crear y gestionar cuentas de servicio, crear una VM asociada a una cuenta de servicio, usar bibliotecas cliente para acceder a BigQuery y ejecutar una consulta sobre un dataset público desde Compute Engine.

Contexto del manual: al crear un proyecto se generan una cuenta de servicio de Compute Engine y una de App Engine; se pueden crear hasta 98 adicionales. Una cuenta de servicio puede tratarse como identidad o como recurso. Tipos de roles: básicos, predefinidos y personalizados. Nota: no se debe quitar ni cambiar el rol de las cuentas de servicio que Google administra.

### Tarea 1. Crear y gestionar cuentas de servicio
- `gcloud iam service-accounts create my-sa-123 --display-name "my service account"`.
- `gcloud projects add-iam-policy-binding $DEVSHELL_PROJECT_ID --member serviceAccount:my-sa-123@$DEVSHELL_PROJECT_ID.iam.gserviceaccount.com --role roles/storage.admin --condition=None`.
- Objetivo comprobable: Create and Manage Service Accounts.

### Tarea 2. Acceder a BigQuery con una cuenta de servicio
- Consola: crear `bigquery-qwiklab` con BigQuery Data Viewer y BigQuery User.
- VM `bigquery-instance`: serie E2, e2-medium, imagen Debian, cuenta de servicio `bigquery-qwiklab` (sección Seguridad). El manual no detalla en el texto leído el alcance de acceso (access scopes).
- SSH (se puede elegir Connect without Identity-Aware Proxy), instalación de `python3`, `python3-venv`, `git`, `google-cloud-bigquery`, `pyarrow`, `pandas`, `db-dtypes`.
- El manual genera `query.py` con los marcadores `YOUR_SERVICE_ACCOUNT` y el ID de proyecto, y sustituye ambos. Para comprobar el proyecto activo y sustituir la cuenta, ejecuta en la terminal SSH de la VM:
  ```bash
  gcloud config get-value project
  sed -i -e "s/YOUR_SERVICE_ACCOUNT/bigquery-qwiklab@$(gcloud config get-value project).iam.gserviceaccount.com/g" query.py
  cat query.py
  ```
- Antes de ejecutar, confirma que `cat query.py` muestre el proyecto activo y el correo completo `bigquery-qwiklab@PROJECT_ID.iam.gserviceaccount.com`; no debe quedar `YOUR_SERVICE_ACCOUNT`. Si se omite la sustitución, la biblioteca consulta los metadatos de la VM usando literalmente `YOUR_SERVICE_ACCOUNT` y devuelve HTTP 404.
- `query.py` usa `compute_engine.Credentials(service_account_email=...)` y consulta `SELECT year, COUNT(1) as num_babies FROM publicdata.samples.natality WHERE year > 2000 GROUP BY year`.
- `python3 query.py` devuelve ocho filas (por ejemplo 2008: 4255156; 2006: 4273225). El orden puede variar.
- Objetivo comprobable: Access BigQuery using a Service Account.

No se almacenan credenciales temporales del laboratorio.
