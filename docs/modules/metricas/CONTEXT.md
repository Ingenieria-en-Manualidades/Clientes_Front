# Contexto - Métricas (frontend)

## Objetivo

Presentar a usuarios autorizados de Administración indicadores de uso de la aplicación y un reporte mensual detallado que permita filtrar y exportar actividad.

## Alcance

- Página `/administration/metrics`: tablero para un rango móvil de 7, 30 o 90 días.
- Página `/administration/monthly-metrics`: consulta por fecha inicial y final, resumen por cliente/módulo/usuario, búsqueda, filtros, expansión de grupos, paginación y descarga Excel.
- El frontend consume la API backend; no calcula la fuente de telemetría ni escribe directamente en las tablas.

## Usuarios

- Personal con acceso al menú Administración y alguno de estos permisos: `view_pulse`, `Gestionar Roles` o `view_administration`.
- Ambas páginas declaran middleware `auth` y `requiresAuth: true`.

## Rutas y flujo

### `/administration/metrics`

1. Carga inicialmente el tablero con 30 días.
2. Permite seleccionar 7, 30 o 90 días y actualizar la consulta.
3. Presenta actividad agregada, módulos/submódulos, usuarios, roles, clientes, uso diario/horario y señales técnicas.
4. Enlaza al reporte mensual.

### `/administration/monthly-metrics`

1. Inicializa el rango desde el primer día del mes actual hasta la fecha actual y consulta al cargar.
2. Permite elegir fechas y actualizar; bloquea localmente un inicio posterior al fin.
3. Presenta indicadores de periodo y jerarquía cliente → módulo → usuario.
4. Incluye búsqueda, filtros de cliente/módulo, paginación y descarga de filas a Excel.

### API cliente

`composables/administration/metricsApi.ts` obtiene la URL de `config.public.apiBackendCliente`, agrega encabezados de autenticación mediante `useAdministrationAuthHeaders`, llama `GET api/metrics/dashboard?days=...` y `GET api/metrics/monthly?from=...&to=...`, y adapta la respuesta JSON a `ApiPromiseStandard`.

## Campos y contratos clave

- Tablero: `summary`, `modules`, `submodules`, `most_active_users`, `last_activity_by_user`, `user_module_usage`, `roles`, `clients`, `peak_hours`, `daily_usage`, `low_usage_modules`, `low_usage_submodules`, `technical_details`.
- Detalle mensual: `user_id`, `user`, `user_name`, `document_number`, `client`, `module`, `submodule`, `action`, `method`, `route`, `fecha_registro`, `accesses`, `percentage`.
- Resumen mensual: `clients_count`, `modules_count`, `users_count`, `top_client`, `top_module`, `total_accesses`.
- La descarga incluye usuario, nombre, intervalo, ID, cliente, módulo, submódulo, fecha de registro y porcentaje de uso.

## Reglas de negocio y validaciones

- La lista del tablero ofrece exclusivamente 7, 30 y 90 días; el endpoint permite más valores y los limita en servidor.
- La fecha inicial mensual no puede superar a la fecha final; ante este caso el frontend limpia los datos visibles y muestra una advertencia.
- Una respuesta exitosa reemplaza filas, grupos y resumen; ante error se limpian y se presenta un toast.
- El botón de exportación se deshabilita cuando no hay filas; el archivo se construye en el navegador con `xlsx`.
- La búsqueda mensual compara usuario, nombre, cliente, módulo, submódulo, acción y ruta; los filtros restringen cliente y módulo.
- La autorización de menú se basa en permisos almacenados en el estado de usuario; el backend aplica autenticación Sanctum a los endpoints.

## Archivos relevantes

- `pages/administration/metrics.vue`: tablero agregado, periodo y visualizaciones.
- `pages/administration/monthly-metrics.vue`: filtros, tabla jerárquica, validación del rango y exportación.
- `composables/administration/metricsApi.ts`: cliente HTTP y adaptación de errores.
- `composables/administration/authHeaders.ts`: encabezados de autenticación usados por las llamadas.
- `composables/menuItems.ts`: ubicación bajo Administración y permisos de menú.
- `middleware/auth.ts`: verificación de sesión para páginas protegidas.
- `package.json`: dependencias del frontend, incluida la exportación Excel (`xlsx`).

## Dependencias

- Nuxt/Vue, `fetch`, configuración pública `apiBackendCliente` y middleware de autenticación.
- Backend Laravel con endpoints `/api/metrics/dashboard` y `/api/metrics/monthly`.
- PrimeVue Calendar y Toast para fechas y mensajes.
- `xlsx` para crear el archivo en el cliente.
- Formatos de respuesta y campos compartidos entre frontend y backend.

## Riesgos

- Los tipos de respuesta se declaran como `any` en el composable, por lo que cambios de contrato pueden fallar en ejecución sin detección de TypeScript.
- La exportación usa todas las filas cargadas en memoria y depende del volumen devuelto por el backend.
- Las solicitudes no usan `finally` para restablecer `isLoading`; una excepción no controlada distinta de la manejada por el composable puede dejar la interfaz en estado de carga.
- El menú comprueba permisos, pero ambas páginas dependen también de middleware de autenticación; validar que el guard de página y el API mantengan el mismo comportamiento para usuarios sin permiso funcional.
- Los nombres visibles mezclan español e inglés (`Monthly Metrics`), y los porcentajes/etiquetas dependen de las agrupaciones del backend.

## Consideraciones

- Mantener sincronizados los tipos del composable y las formas de respuesta backend.
- Si se cambia el formato de fechas, conservar `YYYY-MM-DD` para la API y el formato local solo para visualización.
- Al cambiar campos exportados o filtros, revisar el contrato del reporte mensual y el tamaño de respuesta.
- La pantalla muestra actividad capturada por el backend; el conteo no equivale necesariamente a visitas de página.
