# Pendientes - Métricas (frontend)

Este archivo centraliza trabajo pendiente observado en las páginas y composables actuales. No es un registro de cambios.

## Bugs

1. **Asegurar que el estado de carga siempre finalice.** En `monthly-metrics.vue`, `isLoading` vuelve a `false` al final del flujo, pero no dentro de un `finally`; proteger la transición ante errores inesperados.

2. **Revisar coherencia entre filtros y grupos.** La búsqueda filtra filas y usuarios dentro de grupos ya calculados por backend; confirmar que los totales y porcentajes visibles reflejen los elementos filtrados o indiquen claramente que son totales del periodo completo.

## Mejoras

1. **Tipar respuestas de métricas.** Sustituir `any` del composable y las estructuras auxiliares por interfaces compartidas con el contrato backend.

2. **Unificar idioma y nomenclatura.** Revisar etiquetas como `Monthly Metrics`, `accesses` y nombres de campos exportados para mantener una experiencia consistente en español.

3. **Mejorar accesibilidad del reporte expandible.** Confirmar soporte de teclado y atributos ARIA en botones que expanden cliente/módulo y controles de paginación.

4. **Revisar comportamiento de exportación con grandes volúmenes.** Definir límite, aviso o exportación desde servidor si la cantidad de filas supera lo razonable para el navegador.

## Deuda técnica

1. **Extraer lógica de transformación y filtro.** La página mensual concentra búsqueda, jerarquía, paginación, fechas y exportación; evaluar separar responsabilidades para poder mantenerlas y validarlas.

2. **Normalizar errores y estado de carga.** Compartir manejo de respuestas fallidas y `finally` entre ambas vistas.

3. **Documentar/compartir tipos del API.** Evitar divergencia entre los tipos locales de filas mensuales y los campos efectivamente enviados por backend.

## Validaciones

1. **Probar límites de fecha y zona horaria.** Verificar inicio de mes, fecha actual y cambios de día en zona Colombia, especialmente cuando el navegador usa otra zona horaria.

2. **Validar búsqueda y porcentajes.** Confirmar que búsqueda, cliente, módulo y paginación no muestren porcentajes confusos tras filtrar grupos.

3. **Verificar permisos en acceso directo.** Confirmar que usuarios autenticados sin permiso de Métricas no puedan abrir ambas rutas directamente; el permiso actual está descrito en el menú y no es visible en `definePageMeta`.

4. **Verificar descarga Excel.** Confirmar caracteres, fechas, columnas y nombre de archivo en los navegadores soportados.

## Dudas funcionales

1. ¿El reporte mensual debe limitarse al mes actual o se permiten rangos arbitrarios?

2. ¿La exportación debe respetar los filtros de búsqueda/cliente/módulo actuales o incluir siempre todas las filas del rango?

3. ¿El detalle mensual debe incluir lecturas de pantalla además de acciones mutables?

4. ¿Qué datos identificables (usuario y documento) deben estar disponibles para todos los perfiles que tengan `view_pulse`?
