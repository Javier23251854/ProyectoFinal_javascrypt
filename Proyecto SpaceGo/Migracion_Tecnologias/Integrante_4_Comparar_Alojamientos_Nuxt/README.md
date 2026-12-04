# Integrante 4 — Comparar alojamientos con Nuxt

## Tecnología
Nuxt 4 con Vue 3 y TypeScript.

## Implementación
La página se desarrolla como una aplicación Nuxt independiente dentro de esta carpeta. Nuxt utiliza el sistema de páginas de `app/pages`, componentes Vue y datos locales de demostración.

La interfaz conserva el diseño de Comparar alojamientos e incluye:
- Búsqueda por nombre, distrito, provincia, departamento o descripción.
- Filtro por tipo y ordenamiento por precio o fecha.
- Selección de hasta tres alojamientos, con opción para quitar uno o vaciar la selección.
- Comparación de precio mensual, tipo, ubicación, servicios, características y fecha de publicación.
- Persistencia de la selección en `sessionStorage` durante la sesión del navegador.

El catálogo está definido en `app/data/alojamientos.ts`. Son datos de prueba basados en los registros de ejemplo que incluye SpaceGo. Esta página no consulta ni modifica el catálogo del backend.

## Ejecutar la aplicación de forma independiente

Desde esta carpeta ejecuta:

```bash
npm install
npm run dev
```

Abre `http://localhost:3001/comparar-alojamientos/`. En este modo se usa el catálogo local sin requerir el servidor principal.

## Integración con SpaceGo

Desde la carpeta raíz `Proyecto SpaceGo`:

```bash
npm run preparar
npm start
```

La aplicación principal compila Nuxt y sirve esta página en `http://localhost:3000/comparar-alojamientos/`. Al integrarse con SpaceGo, se comprueba la sesión mediante `/api/auth/sesion`; si no hay sesión iniciada, se redirige al login. Los demás módulos continúan en Angular y React.

## Estructura

- `app/pages/index.vue`: página, filtros, selección y tabla comparativa.
- `app/components/EncabezadoSitio.vue`: encabezado y navegación de SpaceGo.
- `app/components/PieSitio.vue`: pie de página de SpaceGo.
- `app/data/alojamientos.ts`: catálogo de prueba local.
- `app/assets/css/main.css`: estilos de la interfaz.
- `public/Imagenes`: imágenes utilizadas por los datos de prueba.
- `nuxt.config.ts`: configuración de Nuxt y ruta base integrada.
