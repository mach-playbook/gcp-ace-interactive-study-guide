# Fuente observada: IAM Custom Roles (Course 645 / GSP190 / 593317)

- **Curso:** Implement Cloud Security Fundamentals on Google Cloud (`course_templates/645`)
- **URL del laboratorio:** https://www.skills.google/course_templates/645/labs/593317
- **Laboratorio:** IAM Custom Roles (`GSP190`, Skills ID `593317`)
- **Metadatos observados:** Introductory | 15 minutos | 1 crédito
- **Contenido del manual consultado:** última actualización y prueba indicadas como 18 de agosto de 2026
- **Entorno:** Cloud Shell con una sola identidad de estudiante; la variable `$DEVSHELL_PROJECT_ID` contiene el proyecto.

## Resumen factual de las tareas

1. Listar permisos disponibles para roles personalizados: `gcloud iam list-testable-permissions //cloudresourcemanager.googleapis.com/projects/$DEVSHELL_PROJECT_ID`.
2. Obtener metadatos de un rol: `gcloud iam roles describe roles/viewer`.
3. Ver roles otorgables: `gcloud iam list-grantable-roles //cloudresourcemanager.googleapis.com/projects/$DEVSHELL_PROJECT_ID`.
4. Crear roles personalizados: `editor` desde `role-definition.yaml` (permisos `appengine.versions.create` y `appengine.versions.delete`, etapa ALPHA) y `viewer` con flags (`compute.instances.get`, `compute.instances.list`). Requiere `iam.roles.create` (Owner, `roles/iam.roleAdmin` u `roles/iam.organizationRoleAdmin`).
5. Listar roles con `gcloud iam roles list --project $DEVSHELL_PROJECT_ID` y `gcloud iam roles list` (predefinidos); `--show-deleted` incluye eliminados.
6. Actualizar roles: `editor` con `--file new-role-definition.yaml` (añade `storage.buckets.get` y `storage.buckets.list`; el etag debe coincidir) y `viewer` con `--add-permissions`. También existen `--remove-permissions` y `--permissions`.
7. Deshabilitar `viewer` con `--stage DISABLED`: las vinculaciones quedan inactivas.
8. Eliminar `viewer` con `gcloud iam roles delete`: las vinculaciones permanecen inactivas; restaurable 7 días, luego 30 días de eliminación permanente; el ID vuelve a estar disponible a los 37 días. Para retirar un rol gradualmente se usa la etapa `DEPRECATED` con `deprecation_message`.
9. Restaurar con `gcloud iam roles undelete viewer --project $DEVSHELL_PROJECT_ID`.

No se almacenan credenciales temporales del laboratorio.
