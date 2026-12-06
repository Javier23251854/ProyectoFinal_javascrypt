export type EstadoSolicitud = "pendiente" | "atendida" | "cancelada";
export type CategoriaSolicitud = "Información" | "Alquiler" | "Centro de ayuda";

export interface Solicitud {
  id: string;
  alojamiento: string;
  categoria: CategoriaSolicitud;
  mensaje: string;
  fecha: string;
  estado: EstadoSolicitud;
}
