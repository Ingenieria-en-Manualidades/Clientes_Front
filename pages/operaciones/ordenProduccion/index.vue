<template>
  <main class="mx-auto w-full max-w-[1600px] px-4 py-6 sm:px-6 lg:px-8">
    <title>Previsualizar órdenes de producción</title>

    <header class="mb-6">
      <p class="mb-1 text-sm font-semibold uppercase tracking-wide text-sky-700">
        Operaciones
      </p>
      <h1 class="text-2xl font-bold text-gray-900 sm:text-3xl">
        Cargar órdenes de producción
      </h1>
      <p class="mt-2 max-w-3xl text-sm leading-6 text-gray-600">
        Seleccione la plantilla de Excel para validar las OP y revisar las actividades asociadas antes de continuar.
      </p>
    </header>

    <section class="rounded-xl border border-gray-200 bg-white p-4 shadow-sm sm:p-6">
      <div class="grid gap-5 lg:grid-cols-[minmax(0,1fr)_auto] lg:items-end">
        <div class="min-w-0">
          <label
            for="orden-produccion-file"
            class="mb-2 block text-sm font-semibold text-gray-800"
          >
            Archivo Excel de órdenes de producción
          </label>
          <input
            id="orden-produccion-file"
            ref="fileInput"
            type="file"
            accept=".xlsx,.xls,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet,application/vnd.ms-excel"
            class="block w-full cursor-pointer rounded-lg border border-gray-300 bg-gray-50 text-sm text-gray-700 file:mr-4 file:cursor-pointer file:border-0 file:bg-sky-700 file:px-4 file:py-3 file:font-semibold file:text-white hover:file:bg-sky-800 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-2"
            :disabled="isLoading"
            @change="handleFileChange"
          >
          <p class="mt-2 text-xs text-gray-500">
            Formatos permitidos: .xlsx y .xls. Tamaño máximo: 10 MB.
          </p>
          <p v-if="selectedFile" class="mt-2 truncate text-sm text-gray-700">
            Archivo seleccionado: <span class="font-medium">{{ selectedFile.name }}</span>
          </p>
        </div>

        <div class="flex flex-col gap-3 sm:flex-row lg:flex-col">
          <a
            href="/plantillas/plantilla-cargue-ops.xlsx"
            download="Plantilla - cargue de OP's.xlsx"
            class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-sky-700 bg-white px-5 py-3 text-sm font-semibold text-sky-800 shadow-sm transition hover:bg-sky-50 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-2"
          >
            <i class="pi pi-download" aria-hidden="true"></i>
            <span>Descargar plantilla</span>
          </a>
          <button
            type="button"
            class="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-sky-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-sky-800 focus:outline-none focus:ring-2 focus:ring-sky-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            :disabled="!selectedFile || isLoading"
            @click="handlePreview"
          >
            <svg
              v-if="isLoading"
              class="h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" class="opacity-25" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
            </svg>
            <span>{{ isLoading ? "Validando archivo..." : "Previsualizar OP" }}</span>
          </button>
        </div>
      </div>
    </section>

    <section
      v-if="result"
      class="mt-5 rounded-lg border px-4 py-3"
      :class="resultTone.className"
      role="status"
      aria-live="polite"
    >
      <p class="font-semibold">{{ result.title }}</p>
      <p class="mt-1 text-sm">{{ result.message }}</p>
    </section>

    <section
      v-if="previewRows.length"
      class="mt-6 overflow-hidden rounded-xl border border-gray-200 bg-white shadow-sm"
    >
      <div class="flex flex-col gap-2 border-b border-gray-200 px-4 py-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div>
          <h2 class="text-lg font-semibold text-gray-900">Previsualización</h2>
          <p class="text-sm text-gray-600">
            {{ previewRows.length }} {{ previewRows.length === 1 ? "OP encontrada" : "OP encontradas" }}
          </p>
        </div>
        <div class="flex flex-col gap-3 sm:items-end">
          <p class="text-xs text-gray-500">Seleccione la flecha de una fila para consultar sus actividades.</p>
          <button
            type="button"
            class="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-emerald-700 px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
            :disabled="isLoading || isSaving || hasWarnings || isSaved"
            @click="handleSave"
          >
            <svg
              v-if="isSaving"
              class="h-4 w-4 animate-spin"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
            >
              <circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="3" class="opacity-25" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" stroke-width="3" stroke-linecap="round" />
            </svg>
            <span>{{ isSaving ? "Guardando OP..." : isSaved ? "OP guardadas" : "Guardar OP" }}</span>
          </button>
          <p v-if="hasWarnings" class="text-xs font-medium text-amber-700">
            Resuelva los avisos antes de guardar.
          </p>
        </div>
      </div>

      <div class="flex flex-col gap-3 border-b border-gray-200 bg-gray-50 px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <label class="relative block w-full sm:max-w-md">
          <span class="sr-only">Buscar en órdenes de producción</span>
          <i class="pi pi-search pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true"></i>
          <input
            v-model="opSearch"
            type="search"
            placeholder="Buscar en todas las columnas de OP"
            class="min-h-10 w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-800 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
            @input="opCurrentPage = 1"
          >
        </label>
        <div class="flex flex-wrap items-center gap-2 text-sm text-gray-600">
          <label for="op-page-size">Filas por página</label>
          <select
            id="op-page-size"
            v-model.number="opPageSize"
            class="min-h-10 rounded-lg border border-gray-300 bg-white px-2 text-sm text-gray-800 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
            @change="opCurrentPage = 1"
          >
            <option v-for="size in PAGE_SIZE_OPTIONS" :key="size" :value="size">{{ size }}</option>
          </select>
          <span>{{ filteredOpRows.length }} resultado{{ filteredOpRows.length === 1 ? "" : "s" }}</span>
          <button
            type="button"
            class="rounded-md border border-gray-300 bg-white px-3 py-2 font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-40"
            :disabled="opCurrentPage <= 1"
            @click="opCurrentPage--"
          >Anterior</button>
          <span>Página {{ safeOpPage }} de {{ opPageCount }}</span>
          <button
            type="button"
            class="rounded-md border border-gray-300 bg-white px-3 py-2 font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-40"
            :disabled="safeOpPage >= opPageCount"
            @click="opCurrentPage++"
          >Siguiente</button>
        </div>
      </div>

      <div class="overflow-x-auto">
        <table class="min-w-[1050px] w-full border-collapse text-left text-sm">
          <thead class="bg-gray-50 text-xs uppercase tracking-wide text-gray-600">
            <tr>
              <th scope="col" class="w-12 px-3 py-3"><span class="sr-only">Detalle</span></th>
              <th scope="col" class="px-3 py-3">OP</th>
              <th scope="col" class="px-3 py-3">Nombre referencia</th>
              <th scope="col" class="px-3 py-3">Código referencia</th>
              <th scope="col" class="px-3 py-3 text-right">Unidades teóricas</th>
              <th scope="col" class="px-3 py-3">Fecha compromiso</th>
              <th scope="col" class="px-3 py-3 text-right">Factor</th>
              <th scope="col" class="px-3 py-3">Área</th>
              <th scope="col" class="px-3 py-3">Validación</th>
            </tr>
          </thead>
          <tbody class="divide-y divide-gray-100 text-gray-700">
            <tr v-if="filteredOpRows.length === 0">
              <td colspan="9" class="px-4 py-8 text-center text-sm text-gray-500">No hay OP que coincidan con la búsqueda.</td>
            </tr>
            <template v-for="row in paginatedOpRows" :key="`${String(row.OP)}-${previewRowIndex(row)}`">
              <tr class="hover:bg-sky-50/50">
                <td class="px-3 py-3">
                  <button
                    type="button"
                    class="inline-flex h-8 w-8 items-center justify-center rounded-md text-gray-600 transition hover:bg-gray-100 hover:text-gray-900 focus:outline-none focus:ring-2 focus:ring-sky-600"
                    :aria-expanded="String(isExpanded(previewRowIndex(row)))"
                    :aria-label="`${isExpanded(previewRowIndex(row)) ? 'Ocultar' : 'Mostrar'} actividades de ${String(row.OP ?? 'la OP')}`"
                    @click="toggleExpanded(previewRowIndex(row))"
                  >
                    <svg
                      class="h-4 w-4 transition-transform"
                      :class="isExpanded(previewRowIndex(row)) ? 'rotate-90' : ''"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <path fill-rule="evenodd" d="M7.21 14.77a.75.75 0 0 1 .02-1.06L10.94 10 7.23 6.29a.75.75 0 1 1 1.06-1.06l4.24 4.24a.75.75 0 0 1 0 1.06l-4.24 4.24a.75.75 0 0 1-1.08 0Z" clip-rule="evenodd" />
                    </svg>
                  </button>
                </td>
                <td class="whitespace-nowrap px-3 py-3 font-semibold text-gray-900">{{ displayValue(row.OP) }}</td>
                <td class="min-w-56 px-3 py-3">{{ displayValue(row["NOMBRE REFERENCIA"]) }}</td>
                <td class="whitespace-nowrap px-3 py-3">{{ displayValue(row["CODIGO REFERENCIA"]) }}</td>
                <td class="whitespace-nowrap px-3 py-3 text-right">{{ displayValue(row["UNIDADES TEORICAS"]) }}</td>
                <td class="whitespace-nowrap px-3 py-3">{{ displayValue(row["FECHA COMPROMISO"]) }}</td>
                <td class="whitespace-nowrap px-3 py-3 text-right">{{ displayValue(row.FACTOR) }}</td>
                <td class="whitespace-nowrap px-3 py-3">{{ displayValue(row.AREA) }}</td>
                <td class="whitespace-nowrap px-3 py-3">
                  <span
                    class="inline-flex rounded-full px-2.5 py-1 text-xs font-semibold"
                    :class="validationTone(row).className"
                  >
                    {{ validationTone(row).label }}
                  </span>
                </td>
              </tr>

              <tr v-if="isExpanded(previewRowIndex(row))" class="bg-gray-50/80">
                <td colspan="9" class="px-4 py-4 sm:px-8">
                  <div class="mb-3 flex flex-wrap items-center justify-between gap-2">
                    <h3 class="font-semibold text-gray-900">Actividades de {{ displayValue(row.OP) }}</h3>
                    <span class="text-xs text-gray-500">
                      {{ filteredActivityRows(row, previewRowIndex(row)).length }} de {{ row._actividades_detalle.length }} actividades
                    </span>
                  </div>

                  <div class="mb-3 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <label class="relative block w-full sm:max-w-md">
                      <span class="sr-only">Buscar actividades de {{ displayValue(row.OP) }}</span>
                      <i class="pi pi-search pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" aria-hidden="true"></i>
                      <input
                        :value="activitySearch[previewRowIndex(row)] ?? ''"
                        type="search"
                        placeholder="Buscar en todas las columnas de actividades"
                        class="min-h-10 w-full rounded-lg border border-gray-300 bg-white py-2 pl-9 pr-3 text-sm text-gray-800 outline-none focus:border-sky-600 focus:ring-2 focus:ring-sky-100"
                        @input="setActivitySearch(previewRowIndex(row), $event)"
                      >
                    </label>
                    <div class="flex flex-wrap items-center gap-2 text-sm text-gray-600">
                      <label :for="`activity-page-size-${previewRowIndex(row)}`">Filas por página</label>
                      <select
                        :id="`activity-page-size-${previewRowIndex(row)}`"
                        :value="activityPageSize[previewRowIndex(row)] ?? DEFAULT_ACTIVITY_PAGE_SIZE"
                        class="min-h-10 rounded-lg border border-gray-300 bg-white px-2 text-sm text-gray-800 focus:border-sky-600 focus:outline-none focus:ring-2 focus:ring-sky-100"
                        @change="setActivityPageSize(previewRowIndex(row), $event)"
                      >
                        <option v-for="size in PAGE_SIZE_OPTIONS" :key="size" :value="size">{{ size }}</option>
                      </select>
                      <button
                        type="button"
                        class="rounded-md border border-gray-300 bg-white px-3 py-2 font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                        :disabled="activityPage(previewRowIndex(row)) <= 1"
                        @click="changeActivityPage(previewRowIndex(row), -1)"
                      >Anterior</button>
                      <span>Página {{ activityPage(previewRowIndex(row)) }} de {{ activityPageCount(row, previewRowIndex(row)) }}</span>
                      <button
                        type="button"
                        class="rounded-md border border-gray-300 bg-white px-3 py-2 font-medium text-gray-700 hover:bg-gray-100 disabled:opacity-40"
                        :disabled="activityPage(previewRowIndex(row)) >= activityPageCount(row, previewRowIndex(row))"
                        @click="changeActivityPage(previewRowIndex(row), 1)"
                      >Siguiente</button>
                    </div>
                  </div>

                  <div v-if="row._validacion.avisos.length" class="mb-3 rounded-md border border-amber-200 bg-amber-50 px-3 py-2 text-sm text-amber-900">
                    <ul class="list-disc space-y-1 pl-5">
                      <li v-for="(warning, warningIndex) in row._validacion.avisos" :key="warningIndex">
                        {{ warning }}
                      </li>
                    </ul>
                  </div>

                  <div v-if="filteredActivityRows(row, previewRowIndex(row)).length" class="overflow-x-auto rounded-lg border border-gray-200 bg-white">
                    <table class="min-w-[980px] w-full text-left text-sm">
                      <thead class="bg-gray-100 text-xs uppercase tracking-wide text-gray-600">
                        <tr>
                          <th scope="col" class="px-3 py-2.5">ID</th>
                          <th scope="col" class="px-3 py-2.5">SKU</th>
                          <th scope="col" class="px-3 py-2.5">Actividad</th>
                          <th scope="col" class="px-3 py-2.5">Turno</th>
                          <th scope="col" class="px-3 py-2.5">Servicio</th>
                          <th scope="col" class="px-3 py-2.5 text-right">Nº Personas</th>
                          <th scope="col" class="px-3 py-2.5 text-right">Estandar</th>
                          <th scope="col" class="px-3 py-2.5 text-right">Tarifa</th>
                        </tr>
                      </thead>
                      <tbody class="divide-y divide-gray-100 text-gray-700">
                        <tr v-for="activity in paginatedActivityRows(row, previewRowIndex(row))" :key="activity.id">
                          <td class="whitespace-nowrap px-3 py-2.5">{{ activity.id }}</td>
                          <td class="whitespace-nowrap px-3 py-2.5">{{ activity.codigo_cobro }}</td>
                          <td class="px-3 py-2.5 font-medium text-gray-900">{{ activity.actividad }}</td>
                          <td class="px-3 py-2.5">{{ activity.turno || "—" }}</td>
                          <td class="px-3 py-2.5">{{ activity.servicio || "—" }}</td>
                          <td class="px-3 py-2.5 text-right">{{ activity.numero_personas ?? "—" }}</td>
                          <td class="px-3 py-2.5 text-right">{{ activity.estandar ?? "—" }}</td>
                          <td class="px-3 py-2.5 text-right">{{ activity.tarifa ?? "—" }}</td>
                        </tr>
                      </tbody>
                    </table>
                  </div>
                  <p v-else class="rounded-md border border-gray-200 bg-white px-3 py-3 text-sm text-gray-600">
                    No hay actividades que coincidan con la búsqueda.
                  </p>
                </td>
              </tr>
            </template>
          </tbody>
        </table>
      </div>
    </section>
  </main>
</template>

<script setup lang="ts">
import { computed, reactive, ref } from "vue";
import {
  useDataOrdenProducdion,
} from "~/composables/operaciones/dataOrdenProducdion";
import type {
  OrdenProduccionApiResponse,
  OrdenProduccionPreviewRow,
} from "~/composables/operaciones/ordenProduccionApi";

const fileInput = ref<HTMLInputElement | null>(null);
const selectedFile = ref<File | null>(null);
const isLoading = ref(false);
const isSaving = ref(false);
const isSaved = ref(false);
const result = ref<OrdenProduccionApiResponse | null>(null);
const previewRows = ref<OrdenProduccionPreviewRow[]>([]);
const expandedRows = ref<Set<number>>(new Set());
const opSearch = ref("");
const opCurrentPage = ref(1);
const opPageSize = ref(10);
const activitySearch = reactive<Record<number, string>>({});
const activityCurrentPage = reactive<Record<number, number>>({});
const activityPageSize = reactive<Record<number, number>>({});
const PAGE_SIZE_OPTIONS = [5, 10, 25, 50];
const DEFAULT_ACTIVITY_PAGE_SIZE = 5;
const { previsualizarArchivo, guardarOrdenes } = useDataOrdenProducdion();
const hasWarnings = computed(() =>
  previewRows.value.some((row) => row._validacion.avisos.length > 0),
);
const normalizeSearchText = (value: unknown): string =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLocaleLowerCase("es-CO");

const filteredOpRows = computed(() => {
  const query = normalizeSearchText(opSearch.value).trim();

  if (!query) {
    return previewRows.value;
  }

  return previewRows.value.filter((row) => {
    const validationStatus = validationTone(row).label;
    const searchableValues = [
      row.OP,
      row["NOMBRE REFERENCIA"],
      row["CODIGO REFERENCIA"],
      row["UNIDADES TEORICAS"],
      row["FECHA COMPROMISO"],
      row.FACTOR,
      row.AREA,
      validationStatus,
      ...row._validacion.avisos,
    ];

    return searchableValues.some((value) => normalizeSearchText(value).includes(query));
  });
});

const opPageCount = computed(() =>
  Math.max(1, Math.ceil(filteredOpRows.value.length / opPageSize.value)),
);
const safeOpPage = computed(() => Math.min(opCurrentPage.value, opPageCount.value));
const paginatedOpRows = computed(() => {
  const start = (safeOpPage.value - 1) * opPageSize.value;
  return filteredOpRows.value.slice(start, start + opPageSize.value);
});

const previewRowIndex = (row: OrdenProduccionPreviewRow): number => previewRows.value.indexOf(row);

const filteredActivityRows = (row: OrdenProduccionPreviewRow, rowIndex: number) => {
  const query = normalizeSearchText(activitySearch[rowIndex]).trim();

  if (!query) {
    return row._actividades_detalle;
  }

  return row._actividades_detalle.filter((activity) =>
    [
      activity.id,
      activity.codigo_cobro,
      activity.actividad,
      activity.turno,
      activity.servicio,
      activity.numero_personas,
      activity.estandar,
      activity.tarifa,
    ].some((value) => normalizeSearchText(value).includes(query)),
  );
};

const activityPageCount = (row: OrdenProduccionPreviewRow, rowIndex: number): number => {
  const pageSize = activityPageSize[rowIndex] ?? DEFAULT_ACTIVITY_PAGE_SIZE;
  return Math.max(1, Math.ceil(filteredActivityRows(row, rowIndex).length / pageSize));
};

const activityPage = (rowIndex: number): number =>
  Math.max(1, activityCurrentPage[rowIndex] ?? 1);

const paginatedActivityRows = (row: OrdenProduccionPreviewRow, rowIndex: number) => {
  const pageSize = activityPageSize[rowIndex] ?? DEFAULT_ACTIVITY_PAGE_SIZE;
  const currentPage = Math.min(activityCurrentPage[rowIndex] ?? 1, activityPageCount(row, rowIndex));
  const start = (currentPage - 1) * pageSize;
  return filteredActivityRows(row, rowIndex).slice(start, start + pageSize);
};

const setActivitySearch = (rowIndex: number, event: Event) => {
  activitySearch[rowIndex] = (event.target as HTMLInputElement).value;
  activityCurrentPage[rowIndex] = 1;
};

const setActivityPageSize = (rowIndex: number, event: Event) => {
  activityPageSize[rowIndex] = Number((event.target as HTMLSelectElement).value);
  activityCurrentPage[rowIndex] = 1;
};

const changeActivityPage = (rowIndex: number, increment: number) => {
  activityCurrentPage[rowIndex] = Math.max(1, activityPage(rowIndex) + increment);
};

const resultTone = computed(() => {
  if (!result.value?.success) {
    return { className: "border-red-200 bg-red-50 text-red-800" };
  }

  if (result.value.data?.todo_correcto) {
    return { className: "border-green-200 bg-green-50 text-green-800" };
  }

  if (isSaved.value && result.value.success) {
    return { className: "border-green-200 bg-green-50 text-green-800" };
  }

  return hasWarnings
    ? { className: "border-amber-200 bg-amber-50 text-amber-900" }
    : { className: "border-sky-200 bg-sky-50 text-sky-900" };
});

const displayValue = (value: unknown): string => {
  if (value === null || value === undefined || String(value).trim() === "") {
    return "—";
  }

  return String(value);
};

const isExpanded = (index: number): boolean => expandedRows.value.has(index);

const toggleExpanded = (index: number) => {
  const next = new Set(expandedRows.value);

  if (next.has(index)) {
    next.delete(index);
  } else {
    next.add(index);
  }

  expandedRows.value = next;
};

const validationTone = (row: OrdenProduccionPreviewRow) => {
  if (row._validacion.avisos.length > 0) {
    return { label: "Revisar", className: "bg-amber-100 text-amber-800" };
  }

  if (row._validacion.correcta) {
    return { label: "Validada", className: "bg-green-100 text-green-800" };
  }

  return { label: "Sin avisos", className: "bg-sky-100 text-sky-800" };
};

const clearPreview = () => {
  result.value = null;
  previewRows.value = [];
  expandedRows.value = new Set();
  isSaved.value = false;
  opSearch.value = "";
  opCurrentPage.value = 1;
  for (const key of Object.keys(activitySearch)) delete activitySearch[Number(key)];
  for (const key of Object.keys(activityCurrentPage)) delete activityCurrentPage[Number(key)];
  for (const key of Object.keys(activityPageSize)) delete activityPageSize[Number(key)];
};

const handleFileChange = (event: Event) => {
  const input = event.target as HTMLInputElement;
  selectedFile.value = input.files?.[0] ?? null;
  clearPreview();
};

const handlePreview = async () => {
  if (!selectedFile.value || isLoading.value) {
    return;
  }

  isLoading.value = true;
  clearPreview();

  try {
    const response = await previsualizarArchivo(selectedFile.value);
    result.value = response;
    previewRows.value = response.data?.ops ?? [];
  } finally {
    isLoading.value = false;
  }
};

const handleSave = async () => {
  if (isSaving.value || isLoading.value || hasWarnings.value || previewRows.value.length === 0) {
    return;
  }

  isSaving.value = true;

  try {
    const response = await guardarOrdenes(previewRows.value);
    result.value = response;
    isSaved.value = response.success;
  } finally {
    isSaving.value = false;
  }
};
</script>
