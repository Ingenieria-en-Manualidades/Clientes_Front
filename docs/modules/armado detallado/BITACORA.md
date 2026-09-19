# Bitácora - Armado detallado

Registro de cambios relevantes del frontend de `Armado detallado`. Las entradas iniciales fueron reconstruidas desde los archivos disponibles en el workspace.

## 2026-08-19

### Creación del flujo frontend

Qué se hizo:

- Se agregó `pages/objetivos/armado-detallado.vue`.
- Se agregó `pages/objetivos/armado-detallado-table.vue`.
- Se creó `composables/objetivos/useDetailedAssemblyApi.ts`.
- Se creó `composables/objetivos/DetailedAssemblyData.ts`.
- Se incorporó selección de año, semana y archivo Excel.
- Se incorporó previsualización, tabla de filas, búsqueda local, guardado y confirmación de reemplazo.
- Se incorporó consulta de cabeceras y modal de detalles semanales.

Por qué se hizo:

- El cliente con rol `Client` necesitaba cargar unidades realizadas por planta de forma sencilla usando un archivo.
- La operación requería revisar las filas antes de guardarlas.

Impacto del cambio:

- El flujo de carga y consulta queda disponible desde el frontend.
- Los contratos de la API quedaron tipados en un composable.
- La carga y la consulta quedaron separadas en dos pestañas.

## 2026-08-19

### Integración con Tablero Sae

Qué se hizo:

- Se agregó `Armado detallado` en `composables/menuItems.ts`.
- La visibilidad del acceso quedó asociada al permiso `view_detailed_assembly`.
- Las páginas quedaron configuradas con `layout: "default"`, middleware `auth` y `requiresAuth: true`.
- Se reutilizaron componentes dinámicos de calendario, selector, tablas, filtros y modal.

Por qué se hizo:

- El submódulo debía aparecer dentro de `Tablero Sae` y conservar los patrones visuales y de sesión del proyecto.

Impacto del cambio:

- Los usuarios con permiso pueden entrar desde el menú.
- Las vistas comparten navegación y componentes con otros submódulos de objetivos.

## 2026-09-19

### Documentación frontend del submódulo

Qué se hizo:

- Se creó `docs/modules/armado detallado`.
- Se agregaron `CONTEXT.md`, `BITACORA.md` y `PENDING.md`.
- Se documentaron rutas, estados, contratos, validaciones, dependencias, riesgos y pendientes.

Por qué se hizo:

- Se necesitaba separar contexto, cambios y pendientes para facilitar futuras intervenciones.

Impacto del cambio:

- La implementación vigente queda descrita sin mezclar historia y trabajo pendiente.
- Queda explícita la diferencia entre los archivos `DetailedAssembly*` y `ScheduledDetail*`.
