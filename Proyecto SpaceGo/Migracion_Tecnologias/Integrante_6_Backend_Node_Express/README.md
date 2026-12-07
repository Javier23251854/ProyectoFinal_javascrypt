# Integrante 6 — Backend Node.js + Express

## 1. Objetivo

Desarrollar el backend compartido de SpaceGo utilizando Node.js y Express 5, conservando la lógica de negocio, autenticación, sesiones y estructura de datos del proyecto original.

También coordinar la integración de las cinco aplicaciones desarrolladas por los demás integrantes, sin eliminar las funcionalidades existentes en Angular.

## 2. Tecnologías

- Node.js 24 o superior.
- Express 5.
- JavaScript con módulos ES (ESM).
- API original de SpaceGo.
- Almacenamiento mediante los módulos originales.

## 3. Estructura del proyecto

```text
Integrante_6_Backend_Node_Express/
├── data/
│   ├── db.seed.json
│   └── db.test.json
├── src/
│   ├── config/
│   │   └── datos.mjs
│   ├── middleware/
│   │   └── errores.mjs
│   ├── routes/
│   │   ├── api.routes.mjs
│   │   └── health.routes.mjs
│   └── app.mjs
├── tests/
│   └── app.test.mjs
├── uploads/
├── .env.example
├── .gitignore
├── package.json
├── package-lock.json
├── README.md
└── server.mjs
```

## 4. Instalación

Desde esta carpeta, ejecutar:

```bash
npm ci
```

Crear el archivo de configuración local:

```bash
cp .env.example .env
```

Variables disponibles:

| Variable | Descripción | Valor local |
|---|---|---|
| PORT | Puerto del servidor | 3001 |
| HOST | Dirección de escucha | 127.0.0.1 |
| COOKIE_SECURE | Cookies que requieren HTTPS | false |

El archivo `.env` no debe subirse al repositorio.

## 5. Ejecución

Iniciar el servidor en modo desarrollo:

```bash
npm run dev
```

Iniciar el servidor normalmente:

```bash
npm start
```

Dirección local:

```text
http://127.0.0.1:3001
```

Node.js carga automáticamente las variables del archivo `.env`, cuando existe.

## 6. Endpoints disponibles

### Estado del servidor

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /health | Comprueba el estado de Express |

### Autenticación y usuarios

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/auth/sesion | Consulta la sesión |
| POST | /api/auth/registro | Registra un usuario |
| POST | /api/auth/login | Inicia sesión |
| POST | /api/auth/salir | Cierra sesión |
| PATCH | /api/auth/perfil | Actualiza el perfil |

### Alojamientos

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/alojamientos | Consulta alojamientos públicos |
| GET | /api/alojamientos/mios | Consulta publicaciones del usuario |
| GET | /api/alojamientos/:id | Consulta un alojamiento |
| POST | /api/alojamientos | Crea una publicación |
| PATCH | /api/alojamientos/:id | Actualiza una publicación |
| DELETE | /api/alojamientos/:id | Elimina una publicación |
| POST | /api/alojamientos/imagenes | Sube imágenes |

### Favoritos

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/favoritos | Consulta favoritos |
| POST | /api/favoritos | Registra un favorito |
| DELETE | /api/favoritos/:id | Elimina un favorito |

### Solicitudes

| Método | Endpoint | Descripción |
|---|---|---|
| GET | /api/solicitudes | Consulta solicitudes |
| POST | /api/solicitudes | Registra una solicitud |
| PATCH | /api/solicitudes/:id | Actualiza o cancela una solicitud |

Las operaciones protegidas requieren una sesión válida. La API original conserva las validaciones y reglas de autorización.

## 7. Arquitectura y compatibilidad

El proyecto Express reutiliza los módulos originales:

- `servidor/api.mjs`: lógica de los endpoints y operaciones.
- `servidor/datos.mjs`: almacenamiento y persistencia de datos.

Esto permite conservar las reglas de negocio, las contraseñas cifradas mediante scrypt y las sesiones existentes, evitando duplicar la implementación de la API.

El archivo `src/routes/api.routes.mjs` adapta las solicitudes de Express al formato esperado por la API original.

No se utiliza un middleware JSON o multipart antes de la API original, porque esta procesa directamente el cuerpo de las solicitudes.

## 8. Datos y seguridad

Durante el desarrollo independiente, Express utiliza:

- `data/db.seed.json`: datos iniciales.
- `data/db.test.json`: almacenamiento aislado para pruebas y ejecución independiente.

**Importante:** antes de utilizar Express en producción o integrarlo definitivamente, se debe configurar explícitamente el archivo de datos de producción existente en SpaceGo. No se debe reemplazar la base de datos original por la base de pruebas.

Las rutas protegidas mantienen la autenticación y autorización de la API original.

## 9. Pruebas automatizadas

Ejecutar:

```bash
npm test
```

Las pruebas verifican:

- Respuesta del endpoint `/health`.
- Disponibilidad de `/api/auth/sesion`.
- Respuesta 404 para rutas inexistentes.
- Consulta de alojamientos en la base de datos de prueba.

Estado actual: **4 pruebas aprobadas y 0 fallidas**.

## 10. Estado del desarrollo

### Backend independiente

- [x] Proyecto Node.js y Express 5.
- [x] Configuración centralizada de datos.
- [x] Adaptación de la API original.
- [x] Endpoint de salud.
- [x] Middleware de errores.
- [x] Configuración mediante variables de entorno.
- [x] Pruebas automatizadas.

### Integración general pendiente

- [ ] Integrar Mi perfil desarrollado con Vue.
- [ ] Integrar Administrar publicaciones desarrollado con React.
- [ ] Integrar Centro de ayuda desarrollado con Next.js.
- [ ] Integrar Comparar alojamientos desarrollado con Nuxt.
- [ ] Integrar Mis solicitudes desarrollado con React o Vue.
- [ ] Conectar las cinco aplicaciones con la API compartida.
- [ ] Configurar la navegación unificada.
- [ ] Conservar las funcionalidades originales de Angular.
- [ ] Ejecutar pruebas integrales de autenticación, datos y navegación.

## 11. Consideraciones

- No eliminar funcionalidades existentes de SpaceGo.
- No duplicar la lógica de negocio de la API original.
- No utilizar la base de datos de pruebas como almacenamiento de producción.
- Mantener la compatibilidad de las sesiones y cookies.
- Coordinar los cambios con los demás integrantes antes de realizar la integración definitiva.