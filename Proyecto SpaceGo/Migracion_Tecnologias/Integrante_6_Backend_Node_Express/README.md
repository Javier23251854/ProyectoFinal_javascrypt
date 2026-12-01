# Integrante 6 — Backend e integración general

## Tecnología
Node.js + Express.

## Objetivo
Preparar el backend y coordinar la integración de las cinco aplicaciones nuevas con el proyecto SpaceGo existente, conservando Angular y sus funcionalidades.

## Etapa 1: Análisis del proyecto actual
- Revisar el servidor actual en servidor/index.mjs.
- Revisar servidor/api.mjs y servidor/datos.mjs.
- Identificar las rutas, operaciones y estructuras de datos existentes.
- Revisar los mecanismos de autenticación, cookies y sesiones.
- Revisar las pruebas existentes en servidor/api.test.mjs.

## Etapa 2: Desarrollo del backend
- Crear un proyecto independiente con Node.js y Express.
- Reproducir y documentar los contratos de la API actual.
- Mantener las operaciones de usuarios, perfiles, alojamientos, favoritos y solicitudes.
- Conservar la autenticación y la protección de rutas.
- Mantener la compatibilidad con los datos existentes y las contraseñas almacenadas.
- Preparar pruebas de los endpoints.
- Documentar cómo ejecutar el backend.

## Etapa 3: Integración de las aplicaciones
Integrar las siguientes páginas:
- Mi perfil: Vue.js.
- Administrar publicaciones: React.
- Centro de ayuda: Next.js.
- Comparar alojamientos: Nuxt.
- Mis solicitudes: React o Vue.js.

Además:
- Conservar las páginas principales desarrolladas en Angular.
- Configurar las rutas para que las páginas sean accesibles desde la navegación existente.
- Configurar correctamente los recursos estáticos de cada aplicación.
- Mantener un mismo origen para compartir las cookies de sesión.
- Verificar que los enlaces y botones de Angular conduzcan a las nuevas páginas.
- Comprobar que todas las aplicaciones consuman el backend compartido.

## Etapa 4: Pruebas finales
- Probar el registro, inicio y cierre de sesión.
- Probar la edición del perfil.
- Probar la creación, edición y eliminación de publicaciones.
- Probar favoritos.
- Probar el registro y cancelación de solicitudes.
- Probar la navegación entre Angular y las cinco aplicaciones.
- Verificar que los datos se mantengan correctamente.
- Ejecutar las pruebas automatizadas y corregir errores.

## Entrega
- Backend Express funcional.
- API documentada y probada.
- Aplicaciones integradas en SpaceGo.
- Navegación unificada.
- Instrucciones de instalación y ejecución.
- Evidencia de las pruebas realizadas.

## Importante
- Trabajar independientemente durante la etapa inicial.
- No modificar el servidor ni las aplicaciones originales durante el desarrollo independiente.
- No eliminar funcionalidades existentes.
- No crear una base de datos nueva sin antes evaluar y acordar la estrategia de migración de los datos actuales.
- Coordinar la integración cuando los demás integrantes entreguen sus aplicaciones.
