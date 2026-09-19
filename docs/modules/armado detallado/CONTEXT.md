# Contexto - Armado detallado

## Objetivo

Proporcionar en `Tablero Sae` una interfaz para que el cliente con rol `Client`, contexto funcional `id = 13`, cargue mediante Excel las unidades realizadas en sus plantas registradas. La interfaz permite seleccionar periodo, previsualizar el archivo, guardar o reemplazar el armado semanal y consultar los armados registrados.

## Alcance

- Mostrar el acceso `Tablero Sae > Armado detallado` según el permiso `view_detailed_assembly`.
- Proteger las páginas con middleware `auth`.
- Seleccionar año y semana ISO.
- Seleccionar archivo `.xlsx` o `.xls`.
- Enviar el archivo al backend para lectura; el navegador no procesa el contenido.
- Mostrar filas válidas devueltas por previsualización.
- Mostrar errores por fila o campo retornados por la API.
- Buscar localmente por SKU, producto o total semanal.
- Guardar las filas previsualizadas.
- Confirmar reemplazo cuando la API informa que ya existe un armado para usuario, año y semana.
- Consultar cabeceras y abrir un modal con detalles semanales.
- El frontend no valida actualmente plantas registradas ni rol `Client` en la página; depende del menú, middleware y backend.

## Usuarios

- Cliente con rol `Client` asociado funcionalmente al id `13`.
- Usuarios autenticados con visibilidad de menú por `view_detailed_assembly`.
- Las páginas usan `layout: "default"`, `middleware: "auth"` y `requiresAuth: true`.
- El middleware exige sesión y cliente seleccionado mediante cookies.
- El usuario atribuido al armado proviene de la cookie `usuario`.

## Rutas y navegación

### `/objetivos/armado-detallado`

- Archivo: `pages/objetivos/armado-detallado.vue`.
- Pestaña: `Cargar archivo`.
- Función: seleccionar periodo, cargar archivo, previsualizar, buscar filas, guardar y confirmar reemplazo.

### `/objetivos/armado-detallado-table`

- Archivo: `pages/objetivos/armado-detallado-table.vue`.
- Pestaña: `Consultar`.
- Función: listar armados y visualizar el detalle semanal de cada cabecera.

Las pestañas se declaran en `composables/objetivos/DetailedAssemblyData.ts` y se renderizan con `RemisionesTabPanelRemisiones`.

## Flujo funcional

### Acceso

1. `useModulos` muestra `Armado detallado` cuando la cookie `permissions` contiene `view_detailed_assembly`.
2. El acceso queda dentro del grupo visual `Tablero Sae`, que depende de `view_objetivos`.
3. Al entrar a una ruta, el middleware `auth` verifica token y cliente seleccionado.
4. Las páginas no comprueban directamente el permiso `view_detailed_assembly`.

### Previsualización

1. El usuario selecciona año con `DinamicosInputCalendar`.
2. `weekOptions` calcula las semanas ISO existentes para ese año.
3. El usuario selecciona una semana y un archivo Excel.
4. `handlePreview` exige año, semana, archivo y cookie `usuario`.
5. `useDetailedAssemblyApi.previewExcel` envía `FormData` a `POST {apiBackendCliente}api/detailed-assembly/preview`.
6. La respuesta exitosa llena `previewRows` y `previewContext`.
7. La tabla de previsualización muestra fecha inicial, fecha final, cliente, SKU, producto y total semanal.
8. Los errores se muestran como detalle de filas o campos.

### Guardado y reemplazo

1. El botón `Guardar armado` aparece solo cuando existen filas previsualizadas.
2. `getSaveRequest` transforma las filas a `client_id`, `sku`, `producto` y `value`.
3. No se envían `start_date`, `end_date`, `nombre_cliente` ni `activity_id`.
4. `saveDetailedAssemblies` envía JSON a `POST {apiBackendCliente}api/detailed-assembly/store`.
5. Si la API responde `requires_confirmation`, se abre un `Dialog`.
6. Al confirmar, se reenvía el mismo payload con `replace_existing = true`.
7. Tras un guardado exitoso se limpian filas, contexto, errores y confirmación pendiente.

### Consulta

1. `armado-detallado-table.vue` ejecuta `loadRecords` al montar la vista.
2. `listDetailedAssemblies` consulta `GET {apiBackendCliente}api/detailed-assembly`.
3. La tabla principal muestra cabecera, año, semana, fechas y usuario.
4. El botón de detalle abre un modal con la cabecera seleccionada y sus detalles.
5. El modal permite filtrar cliente y buscar por SKU, producto o usuario.

## Tablas de interfaz

### Formulario de carga

- `year`: `Date | null`; se envía como año numérico.
- `week`: `number | null`; semana ISO.
- `selectedFile`: `File | null`; archivo elegido.
- `username`: cookie `usuario`.
- `previewContext`: año, semana y usuario devueltos por la API.
- `previewRows`: filas válidas de previsualización.
- `validationErrors`: errores retornados por la API.
- `pendingSaveRequest`: payload conservado durante confirmación de reemplazo.

### Tabla de previsualización

Tipo: `DetailedAssemblyPreviewRow`.

- `start_date`: inicio de semana.
- `end_date`: fin de semana.
- `nombre_cliente`: centro/planta resuelto por la API.
- `client_id`: cliente resuelto; no se muestra.
- `sku`: material.
- `producto`: texto breve del material.
- `activity_id`: actividad validada; no se muestra ni se guarda.
- `value`: total semanal.

### Payload de guardado

Tipo: `DetailedAssemblySaveRequest`.

- `year`: año ISO previsualizado.
- `week`: semana ISO previsualizada.
- `username`: usuario previsualizado.
- `values`: filas a guardar.
- `values[].client_id`: cliente/planta.
- `values[].sku`: material.
- `values[].producto`: producto.
- `values[].value`: total semanal.
- `replace_existing`: bandera opcional para reemplazo confirmado.

### Tabla principal de consulta

Tipo: `DetailedAssemblyListRow`.

- `detailed_assembly_id`.
- `year`.
- `week_number`.
- `week_start_date`.
- `week_end_date`.
- `username`.
- `weekly_detailed_assembly`.

### Tabla del modal

Tipo: `WeeklyDetailedAssemblyListRow`.

- `weekly_detailed_assembly_id`.
- `client_name`.
- `sku`.
- `product`.
- `weekly_total`.
- `username`.

## Contratos de API

- `POST api/detailed-assembly/preview`: `FormData`, encabezado `Accept: application/json`.
- `POST api/detailed-assembly/store`: JSON, encabezados `Content-Type: application/json` y `Accept: application/json`.
- `GET api/detailed-assembly`: encabezado `Accept: application/json`.

Todas las llamadas usan `config.public.apiBackendCliente` como URL base.

## Archivos relevantes

- `pages/objetivos/armado-detallado.vue`: carga, previsualización, guardado y reemplazo.
- `pages/objetivos/armado-detallado-table.vue`: consulta y modal de detalles.
- `composables/objetivos/useDetailedAssemblyApi.ts`: contratos TypeScript y consumo de API.
- `composables/objetivos/DetailedAssemblyData.ts`: pestañas, columnas y atributos.
- `composables/menuItems.ts`: entrada de menú y permiso `view_detailed_assembly`.
- `middleware/auth.ts`: validación general de sesión.
- `nuxt.config.ts`: origen de `apiBackendCliente`.
- `ScheduledDetailData.ts` y `useScheduledDetailApi.ts`: pertenecen a Programación detallada, no al armado activo, aunque comparten estructura.

## Reglas de negocio

- El periodo se expresa como año y semana ISO.
- La previsualización es obligatoria antes del guardado desde la interfaz.
- El archivo debe representar unidades realizadas por planta/centro, SKU y producto.
- El botón de guardado solo existe cuando la API devuelve filas.
- Las filas no son editables manualmente en frontend.
- El reemplazo exige confirmación explícita del usuario.
- Los filtros visuales no modifican las filas que se guardan.
- La consulta trabaja con el conjunto completo devuelto por la API.
- La visibilidad del menú depende de `view_detailed_assembly`.

## Validaciones

### Antes de previsualizar

- Año obligatorio.
- Semana obligatoria entre `1` y `53`.
- Archivo obligatorio.
- Cookie `usuario` obligatoria.
- El selector de archivo sugiere `.xlsx` y `.xls`.

### Después de previsualizar

- La página considera exitosa la respuesta solo si el HTTP es exitoso y `result.success` es verdadero.
- Los errores de la API se muestran por clave o fila.
- El frontend no revalida cliente, actividad, planta, SKU, producto ni total.

### Antes de guardar

- Debe existir `previewContext`.
- Deben existir filas en `previewRows`.
- El usuario no puede confirmar reemplazo sin `pendingSaveRequest`.
- `isSaving` bloquea acciones repetidas durante el guardado.

## Dependencias

- Nuxt 3, Vue 3 y TypeScript.
- PrimeVue para `Dialog` y componentes base autoimportados.
- Tailwind CSS y estilos compartidos del proyecto.
- Componentes dinámicos `InputCalendar`, `DropDownList` y `TableFilters`.
- Cookies `token`, `permissions`, `usuario`, `idCliente` y `nameClient`.
- `GLOBAL_URL_SERVER`, expuesta como `runtimeConfig.public.apiBackendCliente`.
- Backend `IENM_ADMIN` y endpoints `/api/detailed-assembly/*`.

## Riesgos

- Ocultar el menú no bloquea abrir las rutas directamente.
- Las solicitudes del submódulo no adjuntan `Authorization: Bearer`.
- El frontend no valida que el usuario sea rol `Client` ni id `13`.
- El middleware exige cliente seleccionado, pero el payload no usa `idCliente` para limitar el archivo.
- Cambiar año o semana después de previsualizar no invalida automáticamente `previewRows` ni `previewContext`.
- `missing_columns` puede perderse porque el contrato no lo expone.
- Una respuesta exitosa sin filas no explica claramente que no hay datos importables.
- La URL base debe terminar en `/` para que `${url}api/...` sea válida.
- El listado descarga cabeceras y detalles en una sola respuesta.
- No hay validación de esquema en tiempo de ejecución para el JSON recibido.

## Consideraciones

- Armado detallado usa `DetailedAssemblyData.ts` y `useDetailedAssemblyApi.ts`.
- `ScheduledDetailData.ts` y `useScheduledDetailApi.ts` son del submódulo Programación detallada.
- `activity_id` se conserva en la previsualización, pero se descarta en el guardado.
- El contexto de guardado viene de la respuesta de previsualización, no de los controles visibles al momento del clic.
- `client_name` nulo o vacío se muestra como `Sin cliente` en el modal.
- La semana se calcula en UTC para evitar desplazamientos de fecha.
- Cualquier validación real por plantas registradas debe coordinarse con backend y contrato de sesión.
