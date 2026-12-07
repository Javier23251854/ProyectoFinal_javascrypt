import type { Alojamiento } from "../models/alojamiento";

const API = "/api/alojamientos";

async function solicitar<T>(
  ruta: string,
  opciones: RequestInit = {}
): Promise<T> {
  const respuesta = await fetch(`${API}${ruta}`, {
    ...opciones,
    credentials: "same-origin",
    headers: {
      Accept: "application/json",
      ...(opciones.body ? { "Content-Type": "application/json" } : {}),
      ...opciones.headers
    }
  });

  if (!respuesta.ok) {
    let mensaje = "No se pudo completar la operación.";

    try {
      const error = await respuesta.json();
      mensaje = error.mensaje || mensaje;
    } catch {
      // Se conserva el mensaje general si la respuesta no contiene JSON.
    }

    if (respuesta.status === 401) {
      mensaje = "Debes iniciar sesión para administrar tus publicaciones.";
    }

    throw new Error(mensaje);
  }

  if (respuesta.status === 204) {
    return undefined as T;
  }

  return respuesta.json() as Promise<T>;
}

function normalizarAlojamiento(
  registro: Record<string, unknown>
): Alojamiento {
  const imagenOriginal = typeof registro.imagen === "string"
    ? registro.imagen
    : "";

  const imagenes = Array.isArray(registro.imagenes)
    ? registro.imagenes.filter(
        (imagen): imagen is string => typeof imagen === "string"
      )
    : imagenOriginal
      ? [imagenOriginal]
      : [];

  return {
    id: String(registro.id ?? ""),
    titulo: String(registro.titulo ?? ""),
    tipo: String(registro.tipo ?? ""),
    precio: Number(registro.precio ?? 0),
    departamento: String(registro.departamento ?? ""),
    provincia: String(registro.provincia ?? ""),
    distrito: String(registro.distrito ?? ""),
    imagen: imagenes[0] ?? imagenOriginal,
    imagenes,
    descripcion: String(registro.descripcion ?? ""),
    fecha: String(registro.fecha ?? ""),
    activo: registro.activo !== false
  };
}

export const listarAlojamientos = async (): Promise<Alojamiento[]> => {
  const datos = await solicitar<Record<string, unknown>[]>("/mios");
  return datos.map(normalizarAlojamiento);
};

export const actualizarAlojamiento = async (
  id: string,
  cambios: Partial<Alojamiento>
): Promise<Alojamiento> => {
  const datos = {
    ...cambios,
    ...(cambios.imagenes
      ? { imagen: cambios.imagenes[0] ?? "" }
      : {})
  };

  const actualizado = await solicitar<Record<string, unknown>>(
    `/${encodeURIComponent(id)}`,
    {
      method: "PATCH",
      body: JSON.stringify(datos)
    }
  );

  return normalizarAlojamiento(actualizado);
};

export const eliminarAlojamiento = async (id: string): Promise<void> => {
  await solicitar<void>(`/${encodeURIComponent(id)}`, {
    method: "DELETE"
  });
};

export const subirImagenes = async (archivos: File[]): Promise<string[]> => {
  const formulario = new FormData();

  archivos.forEach((archivo) => formulario.append("imagenes", archivo));

  const respuesta = await fetch(`${API}/imagenes`, {
    method: "POST",
    credentials: "same-origin",
    headers: { Accept: "application/json" },
    body: formulario
  });

  if (!respuesta.ok) {
    let mensaje = "No se pudieron subir las imágenes.";

    try {
      const error = await respuesta.json();
      mensaje = error.mensaje || mensaje;
    } catch {
      // Mantener el mensaje general.
    }

    if (respuesta.status === 401) {
      mensaje = "Debes iniciar sesión para administrar tus publicaciones.";
    }

    throw new Error(mensaje);
  }

  const resultado = await respuesta.json() as { imagenes?: string[] };

  if (!Array.isArray(resultado.imagenes)) {
    throw new Error("El servidor no devolvió las imágenes correctamente.");
  }

  return resultado.imagenes;
};
