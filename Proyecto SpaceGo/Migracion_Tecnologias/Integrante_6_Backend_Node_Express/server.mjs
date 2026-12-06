import { crearApp } from './src/app.mjs';

const puerto = Number(process.env.PORT ?? 3001);
const host = process.env.HOST ?? '127.0.0.1';

const app = await crearApp({
  secure: process.env.COOKIE_SECURE === 'true',
});

app.listen(puerto, host, () => {
  console.log(
    `SpaceGo Backend Express disponible en http://${host}:${puerto}`
  );
});
