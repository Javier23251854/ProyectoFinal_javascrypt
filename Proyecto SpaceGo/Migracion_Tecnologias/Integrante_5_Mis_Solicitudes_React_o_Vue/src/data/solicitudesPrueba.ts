import type { Solicitud } from "../models/solicitud";

export const solicitudesIniciales: Solicitud[] = [
  {
    id: "SG-2026-001",
    alojamiento: "Departamento moderno en Miraflores",
    categoria: "Alquiler",
    mensaje: "Estoy interesado en conocer la disponibilidad para el próximo mes. ¿Podrían brindarme más información?",
    fecha: "2026-11-28T15:30:00.000Z",
    estado: "pendiente"
  },
  {
    id: "SG-2026-002",
    alojamiento: "Habitación amoblada en San Miguel",
    categoria: "Información",
    mensaje: "Quisiera saber si el precio incluye los servicios de agua e internet.",
    fecha: "2026-11-24T18:15:00.000Z",
    estado: "atendida"
  },
  {
    id: "SG-2026-003",
    alojamiento: "Consulta general",
    categoria: "Centro de ayuda",
    mensaje: "Necesito orientación para actualizar los datos de mi perfil.",
    fecha: "2026-11-20T10:00:00.000Z",
    estado: "cancelada"
  }
];
