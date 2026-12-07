import { spawn } from 'node:child_process';

import {
  createReadStream,
  existsSync,
  statSync,
} from 'node:fs';

import { createServer, request as httpRequest } from 'node:http';
import { extname, resolve, sep } from 'node:path';
import { fileURLToPath } from 'node:url';

import { crearApi } from './api.mjs';
import { abrirDatos } from './datos.mjs';

const raiz = fileURLToPath(new URL('../', import.meta.url));

const angular = resolve(
  raiz,
  'SpaceGo-Angular/dist/SpaceGo-Angular/browser'
);

const react = resolve(
  raiz,
  'SpaceGo-React/dist'
);

const vue = resolve(
  raiz,
  'Migracion_Tecnologias/Integrante_1_Mi_Perfil_Vue/dist'
);

const next = resolve(raiz, 'Migracion_Tecnologias/Integrante_3_Centro_Ayuda_Next');
const puertoNext = 3003;

const nuxt = resolve(
  raiz,
  'Migracion_Tecnologias/Integrante_4_Comparar_Alojamientos_Nuxt/.output/public'
);

const uploads = resolve(
  raiz,
  'servidor/uploads'
);

const rutasReact = new Set([
  '/administrar-publicaciones',
  '/mis-solicitudes',
]);

const formatos = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.avif': 'image/avif',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

function servirArchivo(req, res, directorio, ruta, opciones = {}) {
  const base = resolve(directorio);
  const archivo = resolve(base, ruta.replace(/^\/+/, ''));

  // Evita acceder a archivos fuera del directorio permitido.
  if (
    !archivo.startsWith(base + sep) ||
    !existsSync(archivo) ||
    !statSync(archivo).isFile()
  ) {
    return false;
  }

  const informacion = statSync(archivo);

  res.writeHead(200, {
    'Content-Type':
      formatos[extname(archivo).toLowerCase()] ??
      'application/octet-stream',

    'Content-Length': informacion.size,

    'Cache-Control':
      opciones.cache ??
      'no-cache',

    'X-Content-Type-Options': 'nosniff',
  });

  if (req.method === 'HEAD') {
    res.end();
  } else {
    createReadStream(archivo)
      .on('error', () => res.destroy())
      .pipe(res);
  }

  return true;
}

export async function crearServidor({
  archivoDatos = resolve(raiz, 'datos/db.json'),
  secure = false,
  directorioUploads = uploads,
} = {}) {
  const datos = await abrirDatos(
    archivoDatos,
    resolve(raiz, 'SpaceGo-Angular/db.json')
  );

  const api = await crearApi(datos, {
    secure,
    directorioUploads,
  });

  return createServer(async (req, res) => {
    try {
      const url = new URL(req.url, 'http://localhost');

      // API de SpaceGo.
      if (url.pathname.startsWith('/api/')) {
        return await api(req, res, url);
      }

      // Solo se permiten solicitudes GET y HEAD para archivos.
      if (req.method !== 'GET' && req.method !== 'HEAD') {
        res.writeHead(405, {
          Allow: 'GET, HEAD',
        }).end();

        return;
      }

      const ruta = decodeURIComponent(url.pathname);

      // Favicon exclusivo de Next.js.
      if (ruta === '/centro-ayuda/favicon.ico') {
        if (servirArchivo(req, res, next, 'src/app/favicon-next.ico')) {
          return;
        }

        res.writeHead(404).end('Favicon de Next.js no encontrado.');
        return;
      }

      // Centro de ayuda desarrollado con Next.js.
      if (
        ruta === '/centro-ayuda' ||
        ruta.startsWith('/centro-ayuda/') ||
        ruta.startsWith('/_next/')
      ) {
        const solicitudNext = httpRequest({
          hostname: '127.0.0.1',
          port: puertoNext,
          path: req.url,
          method: req.method,
          headers: {
            ...req.headers,
            host: `127.0.0.1:${puertoNext}`,
          },
        }, (respuestaNext) => {
          res.writeHead(
            respuestaNext.statusCode ?? 502,
            respuestaNext.headers
          );
          respuestaNext.pipe(res);
        });

        solicitudNext.on('error', () => {
          if (!res.headersSent) {
            res.writeHead(502, {
              'Content-Type': 'text/plain; charset=utf-8',
            }).end('El Centro de ayuda no está disponible.');
          } else {
            res.destroy();
          }
        });

        req.pipe(solicitudNext);
        return;
      }

      // Imágenes subidas por los usuarios.
      if (ruta.startsWith('/uploads/')) {
        const encontrada = servirArchivo(
          req,
          res,
          directorioUploads,
          ruta.slice('/uploads'.length),
          {
            cache: 'public, max-age=31536000, immutable',
          }
        );

        if (encontrada) return;

        res.writeHead(404).end('Imagen no encontrada.');
        return;
      }

      // Aplicación Vue de Mi perfil.
      if (ruta === '/mi-perfil') {
        res.writeHead(308, {
          Location: '/mi-perfil/',
        }).end();

        return;
      }

      if (ruta.startsWith('/mi-perfil/')) {
        const recurso = ruta.slice('/mi-perfil/'.length);
        const archivo = recurso || 'index.html';

        if (servirArchivo(req, res, vue, archivo)) {
          return;
        }

        if (!extname(archivo) && servirArchivo(req, res, vue, 'index.html')) {
          return;
        }

        res.writeHead(404).end('Recurso de Mi perfil no encontrado.');
        return;
      }

      // Aplicación Nuxt de Comparar alojamientos.
      if (ruta === '/comparar-alojamientos') {
        res.writeHead(308, {
          Location: '/comparar-alojamientos/',
        }).end();

        return;
      }

      if (ruta.startsWith('/comparar-alojamientos/')) {
        const recurso = ruta.slice('/comparar-alojamientos/'.length);
        const archivo = recurso || 'index.html';

        if (servirArchivo(req, res, nuxt, archivo)) {
          return;
        }

        if (!extname(archivo) && servirArchivo(req, res, nuxt, 'index.html')) {
          return;
        }

        res.writeHead(404).end('Recurso de Comparar alojamientos no encontrado.');
        return;
      }

      // Recursos compilados de React.
      if (ruta.startsWith('/react-assets/')) {
        const encontrada = servirArchivo(
          req,
          res,
          react,
          ruta.slice('/react-assets'.length)
        );

        if (encontrada) return;

        res.writeHead(404).end('Recurso no encontrado.');
        return;
      }

      // Archivos estáticos de Angular.
      if (servirArchivo(req, res, angular, ruta)) {
        return;
      }

      // Imágenes utilizadas por React.
      if (
        ruta.startsWith('/Imagenes/') &&
        servirArchivo(req, res, react, ruta)
      ) {
        return;
      }

      // Determina qué aplicación debe recibir la ruta.
      const paginaReact = rutasReact.has(
        ruta.replace(/\/$/, '')
      );

      // Rutas internas de Angular y React.
      if (!extname(ruta)) {
        const directorio = paginaReact ? react : angular;

        if (
          servirArchivo(
            req,
            res,
            directorio,
            '/index.html'
          )
        ) {
          return;
        }
      }

      res.writeHead(404).end(
        'Página o archivo no encontrado.'
      );
    } catch (error) {
      if (!(error instanceof URIError)) {
        console.error(error);
      }

      if (!res.headersSent) {
        res.writeHead(
          error instanceof URIError ? 400 : 500
        );
      }

      res.end();
    }
  });
}

// Inicio del servidor cuando se ejecuta directamente.
if (
  process.argv[1] &&
  resolve(process.argv[1]) === fileURLToPath(import.meta.url)
) {
  const compilacionesListas =
    [angular, react, vue, nuxt].every(
      directorio => existsSync(resolve(directorio, 'index.html'))
    ) &&
    existsSync(resolve(next, '.next', 'BUILD_ID')) &&
    existsSync(resolve(next, 'node_modules', 'next', 'dist', 'bin', 'next'));

  if (!compilacionesListas) {
    console.error(
      'Compila Angular, React, Vue, Nuxt y Next.js primero.'
    );
    process.exitCode = 1;
  } else {
    const port = Number(process.env.PORT ?? 3000);

    const servidorNext = spawn(
      process.execPath,
      [
        resolve(next, 'node_modules', 'next', 'dist', 'bin', 'next'),
        'start',
        '--hostname',
        '127.0.0.1',
        '--port',
        String(puertoNext),
      ],
      {
        cwd: next,
        stdio: 'inherit',
        env: process.env,
      }
    );

    servidorNext.on('error', error => {
      console.error('No se pudo iniciar Next.js:', error);
    });

    let nextListo = false;

    for (let intento = 0; intento < 40; intento++) {
      if (servidorNext.exitCode !== null) break;

      try {
        const respuesta = await fetch(
          `http://127.0.0.1:${puertoNext}/centro-ayuda`
        );

        if (respuesta.ok) {
          nextListo = true;
          break;
        }
      } catch {
        // Next.js todavía está iniciando.
      }

      await new Promise(resolve => setTimeout(resolve, 250));
    }

    if (!nextListo) {
      console.error('Next.js no respondió correctamente en el puerto ' + puertoNext);
      servidorNext.kill();
      process.exitCode = 1;
    } else {
      const servidor = await crearServidor({
        secure: process.env.COOKIE_SECURE === 'true',
      });

      servidor.listen(port, '127.0.0.1', () => {
        console.log(
          'SpaceGo disponible en http://localhost:' + port
        );
      });

      const cerrarServidores = () => {
        servidor.close(() => {
          servidorNext.kill();
          process.exit(0);
        });
      };

      process.once('SIGINT', cerrarServidores);
      process.once('SIGTERM', cerrarServidores);
    }
  }
}
