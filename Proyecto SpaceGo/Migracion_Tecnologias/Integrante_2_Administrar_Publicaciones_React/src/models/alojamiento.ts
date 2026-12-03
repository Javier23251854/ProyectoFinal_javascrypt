export interface Alojamiento {
  id: string;
  titulo: string;
  tipo: string;
  precio: number;
  departamento: string;
  provincia: string;
  distrito: string;
  imagen: string; // imagen principal (la primera de "imagenes")
  imagenes: string[];
  descripcion: string;
  fecha: string;
  activo: boolean;
}

// Campos que se pueden modificar desde el formulario de edición
export type CamposEditables = Pick<
  Alojamiento,
  | "titulo"
  | "tipo"
  | "precio"
  | "departamento"
  | "provincia"
  | "distrito"
  | "descripcion"
  | "imagenes"
>;
