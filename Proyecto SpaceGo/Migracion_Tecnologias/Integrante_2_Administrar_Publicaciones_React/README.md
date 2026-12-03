# Integrante 2 — Administrar publicaciones (React)

Página **Administrar publicaciones** de SpaceGo, adaptada como una **aplicación React independiente**
(Vite + React + TypeScript). No usa el backend compartido: trabaja con **datos de prueba** y no
modifica ningún archivo de `SpaceGo-Angular` ni de `SpaceGo-React`.

## Cómo ejecutarla

Requisitos: Node.js 22.12 o posterior (se probó con Node 22).

```bash
cd Migracion_Tecnologias/Integrante_2_Administrar_Publicaciones_React
npm install        # solo la primera vez
npm run dev        # abre la dirección que muestra la terminal (normalmente http://localhost:5173)
```

Otros comandos:

| Comando           | Qué hace                                                    |
| ----------------- | ----------------------------------------------------------- |
| `npm test`        | Ejecuta las 9 pruebas de botones y formularios              |
| `npm run build`   | Revisa los tipos con TypeScript y genera la carpeta `dist`  |
| `npm run preview` | Sirve la versión compilada para revisarla                   |

## Qué hace la página

- Muestra los alojamientos publicados con **título, precio, ubicación (distrito, provincia, departamento) e imágenes**.
- **Ver**: detalle con galería de imágenes (miniaturas clicables).
- **Editar**: formulario con validaciones (título ≥ 5 caracteres, precio > 0, ubicación obligatoria, descripción ≥ 10 caracteres y al menos una imagen). Se pueden quitar imágenes; la primera es la principal.
- **Activar / Desactivar**: cambia el estado de la publicación.
- **Eliminar**: pide confirmación antes de borrar.
- Mensajes de confirmación o error después de cada acción.
- Búsqueda por título o ubicación, filtro por estado y resumen (total, activas, desactivadas).
- Botón **Restaurar datos de prueba** para volver al estado inicial.

## Datos de prueba

Son los 13 alojamientos de `SpaceGo-Angular/db.json` (con 3 imágenes cada uno; 2 de ellos desactivados para
probar el estado). Se guardan en el `localStorage` del navegador, así que los cambios sobreviven a recargar la
página. Para empezar de cero, usa el botón **Restaurar datos de prueba**.

## Organización

```
src/
├── App.tsx / main.tsx            Arranque y estructura de la página
├── pages/
│   ├── AdministrarPublicaciones.tsx   Lógica de la pantalla (búsqueda, filtro, acciones)
│   └── AdministrarPublicaciones.css   Estilos de la página
├── components/                   TarjetaPublicacion, DetallePublicacion, FormularioPublicacion,
│                                 ConfirmarEliminar, Modal, EncabezadoSitio, PieSitio, utilidades
├── hooks/usePublicaciones.ts     Estado y CRUD (hook personalizado)
├── context/                      Notificaciones (Context + Provider)
├── services/alojamientoService.ts  Acceso a datos (aquí se simulan los datos de prueba)
├── data/datosPrueba.ts           Alojamientos de prueba
├── models/alojamiento.ts         Tipos de TypeScript
├── styles/global.css             Estilos generales
└── pruebas/                      Pruebas automáticas (Vitest + Testing Library)
public/Imagenes/                  Imágenes usadas por los datos de prueba
```

Para conectar el backend real más adelante basta con reemplazar el contenido de las funciones de
`services/alojamientoService.ts` por llamadas HTTP; el resto de la aplicación no cambia.
