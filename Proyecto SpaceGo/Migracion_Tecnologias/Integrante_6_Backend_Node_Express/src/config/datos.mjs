import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { abrirDatos } from '../../../../servidor/datos.mjs';

const directorioProyecto = fileURLToPath(
  new URL('../../', import.meta.url)
);

export async function crearAlmacen({
  archivoDatos = resolve(directorioProyecto, 'data/db.test.json'),
} = {}) {
  const archivoSemilla = resolve(
    directorioProyecto,
    'data/db.seed.json'
  );

  return abrirDatos(archivoDatos, archivoSemilla);
}
