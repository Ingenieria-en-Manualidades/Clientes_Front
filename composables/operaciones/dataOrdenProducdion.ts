import { useCookie } from "nuxt/app";
import {
  useOrdenProduccionApi,
  type OrdenProduccionApiResponse,
  type OrdenProduccionPreviewPayload,
  type OrdenProduccionPreviewRow,
  type OrdenProduccionSavePayload,
} from "./ordenProduccionApi";

const REQUIRED_HEADERS = [
  "OP",
  "NOMBRE REFERENCIA",
  "CODIGO REFERENCIA",
  "UNIDADES TEORICAS",
  "FECHA COMPROMISO",
  "FACTOR",
  "AREA",
] as const;

const MAX_FILE_SIZE = 10 * 1024 * 1024;

type SpreadsheetCell = string | number | boolean | Date | null | undefined;

const normalizeHeader = (value: unknown): string =>
  String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleUpperCase("es-CO");

const isEmptyCell = (value: SpreadsheetCell): boolean =>
  value === null || value === undefined || String(value).trim() === "";

const formatExcelDateCell = (value: SpreadsheetCell): string | null => {
  if (!(value instanceof Date) || Number.isNaN(value.getTime())) {
    return null;
  }

  const day = value.getDate();
  const month = value.getMonth() + 1;
  const year = value.getFullYear();
  const isLeapYear = year % 4 === 0 && (year % 100 !== 0 || year % 400 === 0);
  const daysInMonth = [31, isLeapYear ? 29 : 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];

  if (year < 1 || day < 1 || day > (daysInMonth[month - 1] ?? 0)) {
    return null;
  }

  return `${String(day).padStart(2, "0")}/${String(month).padStart(2, "0")}/${String(year).padStart(4, "0")}`;
};

const normalizeAreaCell = (value: SpreadsheetCell): string =>
  String(value ?? "")
    .normalize("NFC")
    .replace(/[\u200B-\u200D\uFEFF]/g, "")
    .replace(/[\s\u00A0\u1680\u2000-\u200A\u2028\u2029\u202F\u205F\u3000]+/g, " ")
    .trim();

const isNumericCell = (value: SpreadsheetCell): boolean =>
  /^-?\d+(?:[.,]\d+)?$/.test(String(value ?? "").trim());

const responseError = (title: string, message: string): OrdenProduccionApiResponse => ({
  success: false,
  title,
  message,
});

export const useDataOrdenProducdion = () => {
  const clienteId = useCookie<string | number | null>("idCliente");
  const nombreUsuario = useCookie<string | null>("usuario");
  const { preview, save } = useOrdenProduccionApi();

  const prepareRows = async (
    file: File,
  ): Promise<{ success: boolean; title: string; message: string; datos?: Array<Record<string, unknown>> }> => {
    const extension = file.name.split(".").pop()?.toLocaleLowerCase("es-CO");

    if (!extension || !["xlsx", "xls"].includes(extension)) {
      return {
        success: false,
        title: "Formato no válido",
        message: "Seleccione un archivo de Excel con extensión .xlsx o .xls.",
      };
    }

    if (file.size === 0 || file.size > MAX_FILE_SIZE) {
      return {
        success: false,
        title: "Tamaño de archivo no válido",
        message: file.size === 0
          ? "El archivo seleccionado está vacío."
          : "El archivo no puede superar los 10 MB.",
      };
    }

    try {
      const XLSX = await import("xlsx");
      const workbook = XLSX.read(await file.arrayBuffer(), {
        type: "array",
        cellDates: true,
        dateNF: "dd/mm/yyyy",
      });

      if (workbook.SheetNames.length === 0) {
        return {
          success: false,
          title: "Archivo sin hojas",
          message: "El libro de Excel no contiene hojas para leer.",
        };
      }

      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const firstSheetRow = worksheet["!ref"]
        ? XLSX.utils.decode_range(worksheet["!ref"]).s.r
        : 0;
      const sheetRows = XLSX.utils.sheet_to_json<SpreadsheetCell[]>(worksheet, {
        header: 1,
        defval: "",
        raw: true,
        blankrows: true,
      });

      const headerRowIndex = sheetRows.findIndex((row) => {
        const normalizedHeaders = row.map(normalizeHeader);
        return REQUIRED_HEADERS.every((header) =>
          normalizedHeaders.includes(normalizeHeader(header)),
        );
      });

      if (headerRowIndex < 0) {
        return {
          success: false,
          title: "Plantilla incompleta",
          message: `No se encontraron todos los encabezados requeridos: ${REQUIRED_HEADERS.join(", ")}.`,
        };
      }

      const headers = sheetRows[headerRowIndex].map(normalizeHeader);
      const fieldIndexes = Object.fromEntries(
        REQUIRED_HEADERS.map((header) => [
          header,
          headers.indexOf(normalizeHeader(header)),
        ]),
      ) as Record<(typeof REQUIRED_HEADERS)[number], number>;
      const requiredHeaderSet = new Set<string>(REQUIRED_HEADERS.map(normalizeHeader));
      const activityIndexes = headers
        .map((header, index) => ({ header, index }))
        .filter(({ header }) => !requiredHeaderSet.has(header))
        .map(({ index }) => index);
      const datos: Array<Record<string, unknown>> = [];
      const rowErrors: string[] = [];

      for (const [offset, cells] of sheetRows.slice(headerRowIndex + 1).entries()) {
        if (cells.every((cell) => isEmptyCell(cell))) {
          continue;
        }

        const excelRowNumber = firstSheetRow + headerRowIndex + offset + 2;
        const row: Record<string, unknown> = {};

        for (const header of REQUIRED_HEADERS) {
          const cellValue = cells[fieldIndexes[header]] ?? "";
          row[header] = header === "AREA"
            ? normalizeAreaCell(cellValue as SpreadsheetCell)
            : cellValue;
        }

        row.ACTIVIDADES = activityIndexes
          .map((columnIndex) => cells[columnIndex])
          .filter((cell) => !isEmptyCell(cell));
        row._fila_excel = excelRowNumber;

        const missingValues = REQUIRED_HEADERS.filter((header) =>
          isEmptyCell(row[header] as SpreadsheetCell),
        );
        const rowIssues = missingValues.map((header) => `falta ${header}`);

        if (!missingValues.includes("FECHA COMPROMISO")) {
          const normalizedDate = formatExcelDateCell(row["FECHA COMPROMISO"] as SpreadsheetCell);

          if (normalizedDate === null) {
            rowIssues.push("FECHA COMPROMISO debe ser una fecha real de Excel; no se acepta como texto");
          } else {
            row["FECHA COMPROMISO"] = normalizedDate;
          }
        }

        for (const numericField of ["UNIDADES TEORICAS", "FACTOR"] as const) {
          if (!missingValues.includes(numericField)
            && !isNumericCell(row[numericField] as SpreadsheetCell)) {
            rowIssues.push(`${numericField} solo admite números`);
          }
        }

        if (rowIssues.length > 0) {
          rowErrors.push(`Fila ${excelRowNumber}: ${rowIssues.join("; ")}.`);
          continue;
        }

        datos.push(row);
      }

      if (rowErrors.length > 0) {
        return {
          success: false,
          title: "Hay filas incompletas",
          message: rowErrors.slice(0, 10).join(" ")
            + (rowErrors.length > 10 ? ` Y ${rowErrors.length - 10} filas más.` : ""),
        };
      }

      if (datos.length === 0) {
        return {
          success: false,
          title: "No hay OP para previsualizar",
          message: "La hoja no contiene filas con información después de los encabezados.",
        };
      }

      return {
        success: true,
        title: "Archivo leído",
        message: "Se leyó la plantilla correctamente.",
        datos,
      };
    } catch (error) {
      console.error("Error al leer la plantilla de órdenes de producción:", error);

      return {
        success: false,
        title: "No se pudo leer el archivo",
        message: "El archivo está dañado o no es un libro de Excel válido.",
      };
    }
  };

  const previsualizarArchivo = async (file: File): Promise<OrdenProduccionApiResponse> => {
    const prepared = await prepareRows(file);

    if (!prepared.success || !prepared.datos) {
      return responseError(prepared.title, prepared.message);
    }

    const parsedClientId = Number(clienteId.value);
    const username = String(nombreUsuario.value ?? "").trim();

    if (!Number.isInteger(parsedClientId) || parsedClientId <= 0) {
      return responseError(
        "Cliente no seleccionado",
        "No fue posible identificar el cliente de la sesión.",
      );
    }

    if (!username) {
      return responseError(
        "Usuario no identificado",
        "No fue posible identificar el usuario de la sesión.",
      );
    }

    const payload: OrdenProduccionPreviewPayload = {
      datos: prepared.datos,
      cliente_id: parsedClientId,
      nombre_usuario: username,
    };

    return preview(payload);
  };

  const guardarOrdenes = async (
    ops: OrdenProduccionPreviewRow[],
  ): Promise<OrdenProduccionApiResponse> => {
    const parsedClientId = Number(clienteId.value);
    const username = String(nombreUsuario.value ?? "").trim();

    if (!Number.isInteger(parsedClientId) || parsedClientId <= 0) {
      return responseError(
        "Cliente no seleccionado",
        "No fue posible identificar el cliente de la sesión.",
      );
    }

    if (!username) {
      return responseError(
        "Usuario no identificado",
        "No fue posible identificar el usuario de la sesión.",
      );
    }

    if (ops.length === 0) {
      return responseError("Sin OP para guardar", "Previsualice una plantilla antes de guardar.");
    }

    if (ops.some((row) => row._validacion.avisos.length > 0)) {
      return responseError(
        "Hay validaciones pendientes",
        "Corrija los avisos de la previsualización antes de guardar las OP.",
      );
    }

    const payload: OrdenProduccionSavePayload = {
      ops,
      cliente_id: parsedClientId,
      nombre_usuario: username,
    };

    return save(payload);
  };

  return { previsualizarArchivo, guardarOrdenes };
};
