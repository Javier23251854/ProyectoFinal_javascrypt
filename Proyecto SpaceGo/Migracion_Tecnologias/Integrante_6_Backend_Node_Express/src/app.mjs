import { readFile } from 'node:fs/promises';
import express from 'express';
import { request as httpRequest } from 'node:http';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

import { crearApi } from '../../../servidor/api.mjs';
import { crearAlmacen } from './config/datos.mjs';

import healthRoutes from './routes/health.routes.mjs';
import { crearApiRoutes } from './routes/api.routes.mjs';
import { manejarErrores } from './middleware/errores.mjs';

const directorioProyecto = fileURLToPath(
  new URL('../../', import.meta.url)
);

const raizSpaceGo = resolve(directorioProyecto, '..');

const aplicaciones = {
  angular: resolve(raizSpaceGo, 'SpaceGo-Angular/dist/SpaceGo-Angular/browser'),
  vue: resolve(directorioProyecto, 'Integrante_1_Mi_Perfil_Vue/dist'),
  reactPublicaciones: resolve(directorioProyecto, 'Integrante_2_Administrar_Publicaciones_React/dist'),
  next: resolve(directorioProyecto, 'Integrante_3_Centro_Ayuda_Next'),
  nuxt: resolve(directorioProyecto, 'Integrante_4_Comparar_Alojamientos_Nuxt/.output/public'),
  reactSolicitudes: resolve(directorioProyecto, 'Integrante_5_Mis_Solicitudes_React_o_Vue/dist'),
};

function servirAplicacion(app, ruta, directorio) {
  app.get(ruta, (req, res) => {
    res.redirect(308, `${ruta}/`);
  });

  app.use(ruta, express.static(directorio, { index: false }));

  app.use(ruta, async (req, res, next) => {
    try {
      const html = await readFile(resolve(directorio, 'index.html'), 'utf8');
      res.type('html').send(html);
    } catch (error) {
      next(error);
    }
  });
}

function conectarNext(req, res) {
  const upstream = httpRequest(
    {
      hostname: '127.0.0.1',
      port: 3002,
      path: req.originalUrl,
      method: req.method,
      headers: {
        ...req.headers,
        host: '127.0.0.1:3002',
      },
    },
    respuesta => {
      res.writeHead(
        respuesta.statusCode ?? 502,
        respuesta.headers
      );

      respuesta.pipe(res);
    }
  );

  upstream.on('error', error => {
    console.error('Error conectando con Next.js:', error.message);

    if (!res.headersSent) {
      res.status(502).send(
        'Centro de ayuda Next.js no está disponible.'
      );
    } else {
      res.destroy();
    }
  });

  req.pipe(upstream);
}

export async function crearApp({
  archivoDatos = resolve(raizSpaceGo, 'datos/db.json'),
  secure = false,
  directorioUploads = resolve(raizSpaceGo, 'servidor/uploads'),
} = {}) {
  const almacen = await crearAlmacen({ archivoDatos });

  const api = await crearApi(almacen, {
    secure,
    directorioUploads,
  });

  const app = express();

  app.disable('x-powered-by');
  app.enable('strict routing');

  // Estado y API compartida.
  app.use('/health', healthRoutes);
  app.use('/api', crearApiRoutes(api, { secure }));

  // Imágenes subidas.
  app.use('/uploads', express.static(directorioUploads));

  // Centro de ayuda: Next.js.
  app.use('/centro-ayuda', conectarNext);

  // Cinco aplicaciones independientes.
  servirAplicacion(app, '/mi-perfil', aplicaciones.vue);

  servirAplicacion(
    app,
    '/administrar-publicaciones',
    aplicaciones.reactPublicaciones
  );

  servirAplicacion(
    app,
    '/comparar-alojamientos',
    aplicaciones.nuxt
  );

  servirAplicacion(
    app,
    '/mis-solicitudes',
    aplicaciones.reactSolicitudes
  );

  // Recursos estáticos de Angular.
  app.use(express.static(aplicaciones.angular, {
    index: false,
  }));

  // Rutas que continúan perteneciendo a Angular.
  app.get(
    [
      '/',
      '/buscar',
      '/alojamiento',
      '/alojamiento/:id',
      '/favoritos',
      '/publicar',
      '/login',
    ],
    (req, res) => {
      res.sendFile(resolve(aplicaciones.angular, 'index.html'));
    }
  );

  // Rutas inexistentes.
  app.use((req, res) => {
    res.status(404).json({
      mensaje: 'Ruta no disponible.',
    });
  });

  app.use(manejarErrores);

  return app;
}
