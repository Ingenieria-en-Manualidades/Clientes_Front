# Bitácora - Métricas (frontend)

Registro de cambios relevantes del frontend, motivo e impacto. Fechas y cambios se apoyan en el historial Git disponible.

## 2026-09-03 — Tablero de métricas y reporte mensual

**Qué se hizo:** Se incorporó el consumo del tablero de uso y una vista de métricas operacionales mensuales con detalle por periodo.

**Por qué:** Facilitar la lectura administrativa de actividad y el análisis de adopción por cliente, módulo y usuario.

**Impacto:** Administración cuenta con una página de métricas agregadas y otra para revisar información mensual más detallada.

## 2026-09-04 — Trazabilidad de fecha en exportación

**Qué se hizo:** Se añadió `fecha_registro` al detalle exportado a Excel.

**Por qué:** Conservar una referencia temporal de cada actividad incluida en el archivo.

**Impacto:** La hoja de detalle permite identificar la fecha y hora asociadas a las filas devueltas por el backend.

## 2026-09-14 — Paginación del reporte mensual

**Qué se hizo:** Se incorporaron controles de paginación para clientes y módulos dentro del reporte mensual, según el historial Git.

**Por qué:** Hacer más manejable la consulta visual cuando el periodo contiene muchas agrupaciones.

**Impacto:** La revisión de la jerarquía de cliente y módulo se divide en páginas de 10 elementos; la exportación conserva el conjunto de filas cargado.

## 2026-09-08 — Ajustes de diseño y porcentajes

**Qué se hizo:** Se registraron ajustes visuales del tablero y presentación de porcentajes en las vistas de métricas.

**Por qué:** Mejorar la lectura de indicadores y su representación visual.

**Impacto:** Las tarjetas y barras muestran porcentajes formateados para el locale colombiano y acotados visualmente a 0–100 en la barra.
