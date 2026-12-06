import type { Solicitud } from "../models/solicitud";
import { solicitudesIniciales } from "../data/solicitudesPrueba";

const STORAGE_KEY = "spacego_integrante5_solicitudes";

function leer(): Solicitud[] {
  try {
    const guardado = localStorage.getItem(STORAGE_KEY);
    if (guardado) return JSON.parse(guardado) as Solicitud[];
    localStorage.setItem(STORAGE_KEY, JSON.stringify(solicitudesIniciales));
  } catch {
    // Si el almacenamiento del navegador no está disponible, se usan los datos iniciales.
  }
  return [...solicitudesIniciales];
}

function guardar(solicitudes: Solicitud[]): void {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(solicitudes));
}

export async function obtenerMisSolicitudes(): Promise<Solicitud[]> {
  return leer().sort((a, b) => new Date(b.fecha).getTime() - new Date(a.fecha).getTime());
}

export async function cancelarSolicitud(id: string): Promise<Solicitud> {
  const solicitudes = leer();
  const solicitud = solicitudes.find(item => item.id === id);
  if (!solicitud) throw new Error("No se encontró la solicitud.");
  if (solicitud.estado !== "pendiente") throw new Error("Solo se pueden cancelar solicitudes pendientes.");
  solicitud.estado = "cancelada";
  guardar(solicitudes);
  return solicitud;
}

export async function restablecerDatosPrueba(): Promise<Solicitud[]> {
  const copia = [...solicitudesIniciales];
  guardar(copia);
  return copia;
}
