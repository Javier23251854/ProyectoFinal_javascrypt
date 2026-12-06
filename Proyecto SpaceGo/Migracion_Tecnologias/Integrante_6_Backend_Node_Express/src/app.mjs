import express from 'express';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { crearApi } from '../../../servidor/api.mjs';
import { crearAlmacen } from './config/datos.mjs';

import healthRoutes from './routes/health.routes.mjs';
import { crearApiRoutes } from './routes/api.routes.mjs';
import { manejarErrores } from './middleware/errores.mjs';

const directorioProyecto = fileURLToPath(
  new URL('../', import.meta.url)
);

export async function crearApp({
  archivoDatos = resolve(directorioProyecto, 'data/db.test.json'),
  secure = false,
  directorioUploads = resolve(directorioProyecto, 'uploads'),
} = {}) {
  const almacen = await crearAlmacen({
    archivoDatos,
  });

  const api = await crearApi(almacen, {
    secure,
    directorioUploads,
  });

  const app = express();

  app.disable('x-powered-by');

  app.use('/health', healthRoutes);
  app.use('/api', crearApiRoutes(api, { secure }));

  app.use((req, res) => {
    res.status(404).json({
      mensaje: 'Ruta no disponible.',
    });
  });

  app.use(manejarErrores);

  return app;
}
