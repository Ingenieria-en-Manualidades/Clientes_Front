import { useRuntimeConfig } from "nuxt/app";

export interface OrdenProduccionPreviewRow {
  [key: string]: unknown;
  _validacion: {
    fila: number;
    op: { existe: boolean; disponible: boolean };
    area: { existe: boolean; id: number | null };
    referencia: {
      existe: boolean;
      id: number | null;
      descripcion: string | null;
      unidad_empaque?: number | string | null;
    };
    actividades: Array<{
      sku: string;
      existe: boolean;
      actividades: OrdenProduccionActivity[];
      aviso: string | null;
    }>;
    avisos: string[];
    correcta: boolean;
  };
  _actividades_detalle: OrdenProduccionActivity[];
}

export interface OrdenProduccionActivity {
  id: string;
  actividad: string;
  turno: string | null;
  servicio: string | null;
  numero_personas: number | string | null;
  estandar: number | string | null;
  tarifa: number | string;
  codigo_cobro: string;
  sku: string;
}

export interface OrdenProduccionPreviewData {
  cliente_id: number;
  nombre_usuario: string;
  todo_correcto: boolean;
  ops: OrdenProduccionPreviewRow[];
}

export interface OrdenProduccionPreviewPayload {
  datos: Array<Record<string, unknown>>;
  cliente_id: number;
  nombre_usuario: string;
}

export interface OrdenProduccionSavePayload {
  ops: OrdenProduccionPreviewRow[];
  cliente_id: number;
  nombre_usuario: string;
}

export interface OrdenProduccionApiResponse {
  success: boolean;
  title: string;
  message: string;
  data?: {
    cliente_id?: number;
    nombre_usuario?: string;
    todo_correcto?: boolean;
    ops?: OrdenProduccionPreviewRow[];
    saved_ops?: Array<{ OP: string; actividades_registradas: number }>;
  };
}

export const useOrdenProduccionApi = () => {
  const config = useRuntimeConfig();

  const preview = async (
    payload: OrdenProduccionPreviewPayload,
  ): Promise<OrdenProduccionApiResponse> => {
    try {
      const backendUrl = String(config.public.apiBackendCliente ?? "").trim();

      if (!backendUrl) {
        return {
          success: false,
          title: "Servicio no disponible",
          message: "No está configurada la URL del backend.",
        };
      }

      const response = await fetch(
        `${backendUrl.replace(/\/?$/, "/")}api/orden-produccion/preview`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );

      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        return {
          success: false,
          title: "No fue posible previsualizar",
          message: result?.message ?? "El servidor no pudo validar las OP del archivo.",
        };
      }

      return {
        success: true,
        title: result.data?.todo_correcto
          ? "Previsualización lista"
          : "Previsualización completada",
        message: result.message ?? "Se validaron las filas del archivo.",
        data: result.data,
      };
    } catch (error) {
      console.error("Error al previsualizar órdenes de producción:", error);

      return {
        success: false,
        title: "Error de conexión",
        message: "No fue posible conectar con el servidor para validar las OP.",
      };
    }
  };

  const save = async (
    payload: OrdenProduccionSavePayload,
  ): Promise<OrdenProduccionApiResponse> => {
    try {
      const backendUrl = String(config.public.apiBackendCliente ?? "").trim();

      if (!backendUrl) {
        return {
          success: false,
          title: "Servicio no disponible",
          message: "No está configurada la URL del backend.",
        };
      }

      const response = await fetch(
        `${backendUrl.replace(/\/?$/, "/")}api/orden-produccion/store`,
        {
          method: "POST",
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
          body: JSON.stringify(payload),
        },
      );
      const result = await response.json().catch(() => null);

      if (!response.ok || !result?.success) {
        return {
          success: false,
          title: "No fue posible guardar las OP",
          message: result?.message ?? "El servidor no pudo guardar las órdenes de producción.",
        };
      }

      return {
        success: true,
        title: "Órdenes guardadas",
        message: result.message ?? "Las órdenes se guardaron correctamente.",
        data: { saved_ops: result.data?.ops ?? [] },
      };
    } catch (error) {
      console.error("Error al guardar órdenes de producción:", error);

      return {
        success: false,
        title: "Error de conexión",
        message: "No fue posible conectar con el servidor para guardar las OP.",
      };
    }
  };

  return { preview, save };
};
