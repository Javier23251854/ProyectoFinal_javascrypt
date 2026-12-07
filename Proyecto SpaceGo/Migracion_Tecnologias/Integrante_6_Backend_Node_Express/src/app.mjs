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

const raizSpaceGo = resolve(directorioProyecto, '../..');

export async function crearApp({
  archivoDatos = resolve(raizSpaceGo, 'datos/db.json'),
  secure = false,
  directorioUploads = resolve(raizSpaceGo, 'servidor/uploads'),
} = {}) {
  const almacen = await crearAlmacen({
    archivoDatos,
  });

  const api = await crearApi(almacen, {
    secure,
    directorioUploads,
  });

  const app = express();

  const directorioMiPerfil = resolve(
    raizSpaceGo,
    'Migracion_Tecnologias/Integrante_1_Mi_Perfil_Vue/dist'
  );

  app.disable('x-powered-by');

  app.use('/health', healthRoutes);
  app.use('/api', crearApiRoutes(api, { secure }));

  app.get('/mi-perfil', (req, res, next) => {
    if (req.path === '/mi-perfil') {
      return res.redirect(308, '/mi-perfil/');
    }

    next();
  });

  app.use(
    '/mi-perfil',
    express.static(directorioMiPerfil)
  );

  app.use((req, res) => {
    res.status(404).json({
      mensaje: 'Ruta no disponible.',
    });
  });

  app.use(manejarErrores);

  return app;
}
