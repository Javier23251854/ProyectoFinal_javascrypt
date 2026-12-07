import { useCallback, useEffect, useState } from "react";
import type { Alojamiento, CamposEditables } from "../models/alojamiento";
import {
  listarAlojamientos,
  actualizarAlojamiento,
  eliminarAlojamiento
} from "../services/alojamientoService";

function obtenerMensaje(error: unknown): string {
  return error instanceof Error
    ? error.message
    : "No se pudo completar la operación.";
}

// Hook personalizado: concentra el estado y el CRUD de las publicaciones
export function usePublicaciones() {
  const [publicaciones, setPublicaciones] = useState<Alojamiento[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState("");
  const [intento, setIntento] = useState(0);

  // READ: consulta las publicaciones del usuario autenticado
  useEffect(() => {
    let activo = true;

    listarAlojamientos()
      .then((datos) => {
        if (!activo) return;
        setPublicaciones(datos);
        setError("");
      })
      .catch((e: unknown) => {
        if (!activo) return;
        console.error("Error al cargar publicaciones:", e);
        setError(obtenerMensaje(e));
      })
      .finally(() => {
        if (activo) setCargando(false);
      });

    return () => {
      activo = false;
    };
  }, [intento]);

  const recargar = useCallback(() => {
    setCargando(true);
    setError("");
    setIntento((n) => n + 1);
  }, []);

  // UPDATE: editar datos
  const editar = useCallback(async (
    id: string,
    cambios: Partial<CamposEditables>
  ) => {
    const actualizado = await actualizarAlojamiento(id, cambios);
    setPublicaciones((previas) =>
      previas.map((a) => (a.id === id ? actualizado : a))
    );
  }, []);

  // UPDATE: activar / desactivar
  const cambiarEstado = useCallback(async (
    id: string,
    activo: boolean
  ) => {
    const actualizado = await actualizarAlojamiento(id, { activo });
    setPublicaciones((previas) =>
      previas.map((a) => (a.id === id ? actualizado : a))
    );
  }, []);

  // DELETE
  const eliminar = useCallback(async (id: string) => {
    await eliminarAlojamiento(id);
    setPublicaciones((previas) =>
      previas.filter((a) => a.id !== id)
    );
  }, []);

  return {
    publicaciones,
    cargando,
    error,
    recargar,
    editar,
    cambiarEstado,
    eliminar
  };
}
