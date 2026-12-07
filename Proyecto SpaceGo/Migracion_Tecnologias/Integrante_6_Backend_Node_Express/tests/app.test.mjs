import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtemp, writeFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

import { crearApp } from '../src/app.mjs';

test('Express responde correctamente en /health', async (t) => {
  const directorioTemporal = await mkdtemp(
    join(tmpdir(), 'spacego-express-')
  );

  const archivoDatos = join(directorioTemporal, 'db.test.json');
  const directorioUploads = join(directorioTemporal, 'uploads');

  await writeFile(
    archivoDatos,
    JSON.stringify({
      usuarios: [],
      alojamientos: [],
      favoritos: [],
      solicitudes: [],
    })
  );

  const app = await crearApp({
    archivoDatos,
    directorioUploads,
  });

  const servidor = app.listen(0, '127.0.0.1');

  await new Promise((resolve) => servidor.once('listening', resolve));

  const direccion = servidor.address();
  const baseUrl = `http://127.0.0.1:${direccion.port}`;

  t.after(async () => {
    await new Promise((resolve, reject) => {
      servidor.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    await rm(directorioTemporal, {
      recursive: true,
      force: true,
    });
  });

  const respuesta = await fetch(`${baseUrl}/health`);
  const contenido = await respuesta.json();

  assert.equal(respuesta.status, 200);
  assert.equal(contenido.estado, 'correcto');
  assert.equal(contenido.tecnologia, 'Express 5');
});

test('Express mantiene disponible la API de sesión', async (t) => {
  const directorioTemporal = await mkdtemp(
    join(tmpdir(), 'spacego-express-')
  );

  const archivoDatos = join(directorioTemporal, 'db.test.json');

  await writeFile(
    archivoDatos,
    JSON.stringify({
      usuarios: [],
      alojamientos: [],
      favoritos: [],
      solicitudes: [],
    })
  );

  const app = await crearApp({
    archivoDatos,
    directorioUploads: join(directorioTemporal, 'uploads'),
  });

  const servidor = app.listen(0, '127.0.0.1');

  await new Promise((resolve) => servidor.once('listening', resolve));

  const direccion = servidor.address();
  const baseUrl = `http://127.0.0.1:${direccion.port}`;

  t.after(async () => {
    await new Promise((resolve, reject) => {
      servidor.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    await rm(directorioTemporal, {
      recursive: true,
      force: true,
    });
  });

  const respuesta = await fetch(`${baseUrl}/api/auth/sesion`);
  const contenido = await respuesta.json();

  assert.equal(respuesta.status, 200);
  assert.equal(contenido.usuario, null);
});

test('Express responde 404 para rutas inexistentes', async (t) => {
  const directorioTemporal = await mkdtemp(
    join(tmpdir(), 'spacego-express-')
  );

  const archivoDatos = join(directorioTemporal, 'db.test.json');

  await writeFile(
    archivoDatos,
    JSON.stringify({
      usuarios: [],
      alojamientos: [],
      favoritos: [],
      solicitudes: [],
    })
  );

  const app = await crearApp({
    archivoDatos,
    directorioUploads: join(directorioTemporal, 'uploads'),
  });

  const servidor = app.listen(0, '127.0.0.1');

  await new Promise((resolve) => servidor.once('listening', resolve));

  const direccion = servidor.address();
  const baseUrl = `http://127.0.0.1:${direccion.port}`;

  t.after(async () => {
    await new Promise((resolve, reject) => {
      servidor.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    await rm(directorioTemporal, {
      recursive: true,
      force: true,
    });
  });

  const respuesta = await fetch(`${baseUrl}/ruta-inexistente`);
  const contenido = await respuesta.json();

  assert.equal(respuesta.status, 404);
  assert.equal(contenido.mensaje, 'Ruta no disponible.');
});

test('Express consulta los alojamientos de la base de datos de prueba', async (t) => {
  const directorioTemporal = await mkdtemp(
    join(tmpdir(), 'spacego-express-')
  );

  const archivoDatos = join(directorioTemporal, 'db.test.json');

  await writeFile(
    archivoDatos,
    JSON.stringify({
      usuarios: [],
      alojamientos: [],
      favoritos: [],
      solicitudes: [],
    })
  );

  const app = await crearApp({
    archivoDatos,
    directorioUploads: join(directorioTemporal, 'uploads'),
  });

  const servidor = app.listen(0, '127.0.0.1');

  await new Promise((resolve) => servidor.once('listening', resolve));

  const direccion = servidor.address();
  const baseUrl = `http://127.0.0.1:${direccion.port}`;

  t.after(async () => {
    await new Promise((resolve, reject) => {
      servidor.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    await rm(directorioTemporal, {
      recursive: true,
      force: true,
    });
  });

  const respuesta = await fetch(`${baseUrl}/api/alojamientos`);
  const contenido = await respuesta.json();

  assert.equal(respuesta.status, 200);
  assert.deepEqual(contenido, []);
});

test('Express publica correctamente Mi perfil Vue', async (t) => {
  const directorioTemporal = await mkdtemp(
    join(tmpdir(), 'spacego-express-')
  );

  const archivoDatos = join(directorioTemporal, 'db.test.json');

  await writeFile(
    archivoDatos,
    JSON.stringify({
      usuarios: [],
      alojamientos: [],
      favoritos: [],
      solicitudes: [],
    })
  );

  const app = await crearApp({
    archivoDatos,
    directorioUploads: join(directorioTemporal, 'uploads'),
  });

  const servidor = app.listen(0, '127.0.0.1');

  await new Promise((resolve) => servidor.once('listening', resolve));

  const direccion = servidor.address();
  const baseUrl = `http://127.0.0.1:${direccion.port}`;

  t.after(async () => {
    await new Promise((resolve, reject) => {
      servidor.close((error) => {
        if (error) reject(error);
        else resolve();
      });
    });

    await rm(directorioTemporal, {
      recursive: true,
      force: true,
    });
  });

  const redireccion = await fetch(`${baseUrl}/mi-perfil`, {
    redirect: 'manual',
  });

  assert.equal(redireccion.status, 308);
  assert.equal(redireccion.headers.get('location'), '/mi-perfil/');

  const respuesta = await fetch(`${baseUrl}/mi-perfil/`);
  const contenido = await respuesta.text();

  assert.equal(respuesta.status, 200);
  assert.match(contenido, /Mi perfil \| SpaceGo/);
  assert.match(contenido, /assets\/index-/);
});
