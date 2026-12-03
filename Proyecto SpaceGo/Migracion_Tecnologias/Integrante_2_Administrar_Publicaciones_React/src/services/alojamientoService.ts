import { DATOS_PRUEBA } from "../data/datosPrueba";
import type { Alojamiento } from "../models/alojamiento";

/*
  Servicio de publicaciones con DATOS DE PRUEBA.

  Imita al servicio original (que usaba Axios contra /api/alojamientos/mios),
  pero guarda los datos en el navegador (localStorage). Así la página funciona
  sola, sin el backend compartido, y los cambios sobreviven a recargar la página.

  Para conectar el backend real solo habría que reemplazar el cuerpo de estas
  cuatro funciones por llamadas HTTP; el resto de la aplicación no cambia.
*/

const CLAVE = "spacego-admin-publicaciones";
const LATENCIA_MS = 350;

const clonar = <T,>(valor: T): T => structuredClone(valor);
const esperar = () => new Promise<void>((r) => setTimeout(r, LATENCIA_MS));

function leer(): Alojamiento[] {
  try {
    const texto = localStorage.getItem(CLAVE);
    if (texto) return JSON.parse(texto) as Alojamiento[];
  } catch {
    // Si el almacenamiento falla o está corrupto, se vuelve a los datos de prueba
  }
  return clonar(DATOS_PRUEBA);
}

function guardar(datos: Alojamiento[]) {
  try {
    localStorage.setItem(CLAVE, JSON.stringify(datos));
  } catch {
    // Sin almacenamiento disponible: los cambios duran solo mientras la página esté abierta
  }
}

export const listarAlojamientos = async (): Promise<Alojamiento[]> => {
  await esperar();
  return clonar(leer());
};

export const actualizarAlojamiento = async (
  id: string,
  cambios: Partial<Alojamiento>
): Promise<Alojamiento> => {
  await esperar();
  const datos = leer();
  const indice = datos.findIndex((a) => a.id === id);
  if (indice === -1) throw new Error("La publicación no existe.");

  const actualizado: Alojamiento = { ...datos[indice], ...cambios };
  // La imagen principal siempre es la primera de la galería
  if (actualizado.imagenes.length > 0) actualizado.imagen = actualizado.imagenes[0];

  datos[indice] = actualizado;
  guardar(datos);
  return clonar(actualizado);
};

export const eliminarAlojamiento = async (id: string): Promise<void> => {
  await esperar();
  const datos = leer();
  if (!datos.some((a) => a.id === id)) throw new Error("La publicación no existe.");
  guardar(datos.filter((a) => a.id !== id));
};

// Vuelve a dejar los datos de prueba originales
export const restaurarDatosPrueba = async (): Promise<Alojamiento[]> => {
  await esperar();
  const datos = clonar(DATOS_PRUEBA);
  guardar(datos);
  return clonar(datos);
};
