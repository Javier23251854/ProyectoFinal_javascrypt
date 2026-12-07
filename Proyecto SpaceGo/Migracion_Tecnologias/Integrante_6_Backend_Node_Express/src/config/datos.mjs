
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { abrirDatos } from '../../../../servidor/datos.mjs';

const directorioProyecto = fileURLToPath(
  new URL('../../', import.meta.url)
);

const raizSpaceGo = resolve(directorioProyecto, '../..');

export async function crearAlmacen({
  archivoDatos = resolve(raizSpaceGo, 'datos/db.json'),
  archivoSemilla = resolve(
    raizSpaceGo,
    'SpaceGo-Angular/db.json'
  ),
} = {}) {
  return abrirDatos(archivoDatos, archivoSemilla);
}

