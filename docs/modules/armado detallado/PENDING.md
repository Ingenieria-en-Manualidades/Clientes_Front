# Pendientes - Armado detallado

## Bugs

1. Invalidar previsualización al cambiar año o semana.
   - El watcher actual solo limpia `week` cuando cambia el año.
   - `previewRows` y `previewContext` pueden conservar un periodo anterior.

2. Validar permiso `view_detailed_assembly` dentro de las páginas.
   - El permiso solo controla visibilidad del menú.
   - Una sesión válida puede intentar abrir la URL directamente.

3. Enviar token en las solicitudes del submódulo.
   - Las llamadas a `/api/detailed-assembly/*` no adjuntan `Authorization: Bearer`.
   - El flujo depende de que el backend acepte rutas públicas.

4. Mostrar `missing_columns`.
   - El backend puede devolver la lista de columnas faltantes.
   - El composable no la incluye en el resultado normalizado.

5. Explicar previsualizaciones sin filas importables.
   - Puede recibirse `success = true` con `values = []`.
   - La pantalla queda sin botón de guardado y sin mensaje específico.

6. Validar rol `Client`, id funcional `13` y plantas registradas.
   - El frontend no usa `idCliente` ni una lista de plantas para limitar el archivo.

7. Normalizar la URL base antes de concatenar rutas.
   - Las llamadas usan `${url}api/...`.
   - Si la configuración no termina en `/`, la URL queda mal formada.

## Mejoras

1. Validar extensión, tamaño y tipo de archivo antes de enviarlo.

2. Mostrar nombre, tamaño y opción de retirar archivo seleccionado.

3. Mostrar resumen de filas leídas, válidas, omitidas y rechazadas.

4. Deshabilitar periodo y archivo mientras exista una previsualización guardable.

5. Limpiar año, semana y archivo después de guardar, si el flujo funcional lo requiere.

6. Agregar filtros por año, semana, cliente/planta y usuario en la consulta.

7. Usar paginación y filtros del lado del servidor cuando crezca el volumen.

8. Cargar detalles bajo demanda en vez de recibir todos los arreglos anidados.

9. Formatear fechas de consulta con `Intl.DateTimeFormat`.

10. Centralizar notificaciones de éxito y error con el patrón global del proyecto.

## Deuda técnica

1. Crear pruebas para cálculo de semanas ISO, validación de archivo, previsualización, guardado y reemplazo.

2. Crear pruebas del composable para respuestas exitosas, errores HTTP, JSON inválido y error de red.

3. Extraer el cálculo de semanas ISO a una utilidad compartida.

4. Extraer el estado de previsualización y guardado a un composable de dominio.

5. Centralizar cliente HTTP para URL base, token, `Accept`, parseo seguro y errores.

6. Agregar validación de esquema en tiempo de ejecución para respuestas de API.

7. Reemplazar `ref` globales de `DetailedAssemblyData.ts` por datos inmutables si no requieren mutación compartida.

8. Revisar el nombre heredado `RemisionesTabPanelRemisiones` para un componente de pestañas más neutral.

9. Versionar formalmente el contrato compartido con `IENM_ADMIN`.

## Validaciones

1. Validar máximo de 10 MB y extensiones permitidas antes de subir.

2. Validar que el usuario tenga `view_detailed_assembly` al entrar a ambas rutas.

3. Validar que el usuario corresponda al cliente funcional permitido para cargar.

4. Invalidar filas y confirmación pendiente si cambian año, semana, archivo o usuario.

5. Confirmar que el periodo devuelto por API coincida con el solicitado.

6. Rechazar o explicar una previsualización vacía.

7. Validar que cada fila recibida incluya tipos compatibles para fechas, cliente, SKU, producto y total.

8. Validar duplicados de `client_id + sku + producto` antes de enviar.

9. Validar y presentar errores Laravel generales, errores por fila y columnas faltantes.

10. Verificar `Content-Type` antes de ejecutar `response.json()`.

## Dudas funcionales

1. ¿El id `13` es una restricción fija o el primer cliente habilitado para el flujo?

2. ¿La planta registrada debe salir de `idCliente`, de permisos, de relación usuario-cliente o del Excel?

3. ¿El archivo puede incluir varias plantas o solo las asociadas al cliente seleccionado?

4. ¿El usuario debe poder cambiar el periodo después de previsualizar?

5. ¿Los totales `0` deben omitirse o mostrarse como unidades realizadas en cero?

6. ¿`activity_id` debe mostrarse, enviarse o persistirse?

7. ¿Después de guardar se debe permanecer en carga, limpiar todo o navegar a consulta?

8. ¿La consulta debe mostrar solo armados propios o también registros de otros usuarios internos?
