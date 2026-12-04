# SpaceGo

Aplicación académica de búsqueda y publicación de alojamientos. Angular gestiona Inicio, búsqueda, detalle de alojamientos, publicación, favoritos y acceso. React gestiona Mi perfil, administración de publicaciones, Centro de ayuda y Mis solicitudes. Nuxt gestiona de forma independiente la página Comparar alojamientos. Un servidor Node.js entrega las tres aplicaciones y comparte la API y la sesión.

## Iniciar SpaceGo en un solo localhost

Requisitos: Node.js 24.15 o posterior de la serie 24, o Node.js 26 o posterior. Comprueba la versión con `node -v`.

1. Abre en VS Code la carpeta principal `Proyecto SpaceGo`, donde se encuentra este `package.json`.
2. Si ya tienes instaladas las dependencias de Angular y React, instala la nueva dependencia de Nuxt con `npm run preparar-nuxt`. Para una instalación completa desde cero, ejecuta `npm run preparar`.
3. Para iniciar la aplicación ejecuta: `npm start`. Este comando compila automáticamente Angular, React y Nuxt antes de levantar el servidor integrado.
4. Abre `http://localhost:3000`.

No ejecutes `npm run api`, `ng serve` ni `npm run dev` para esta modalidad integrada. No necesitas abrir tres terminales. Mantén abierta solamente la terminal donde se ejecuta `npm start`.

Cuando modifiques archivos de Angular, React o Nuxt, detén el servidor con Ctrl+C y vuelve a ejecutar `npm start`; las aplicaciones se compilan de nuevo antes de iniciar.

## Páginas y navegación

- Angular: Inicio, Buscar alojamiento, detalle, Login/Registro, Publicar alojamiento y Favoritos.
- React: Mi perfil, Administrar publicaciones, Centro de ayuda y Mis solicitudes.
- Nuxt: Comparar alojamientos, en `/comparar-alojamientos/`.

Comparar alojamientos utiliza un catálogo local de prueba para la demostración de Nuxt. Permite filtrar y ordenar resultados, seleccionar hasta tres opciones y comparar sus datos. No modifica las publicaciones reales. Centro de ayuda y Mis solicitudes requieren una sesión iniciada.

## Datos y sesión

El servidor utiliza `datos/db.json` para guardar los usuarios, alojamientos, favoritos y solicitudes. El archivo se crea a partir de `SpaceGo-Angular/db.json` si todavía no existe. No borres `datos/db.json` si deseas conservar los registros que has creado localmente.

La sesión se administra desde el servidor mediante una cookie HttpOnly. Las sesiones se mantienen en memoria: al reiniciar el servidor, los usuarios deben volver a iniciar sesión.

## Pruebas

Desde la carpeta principal puedes ejecutar `npm test` para comprobar autenticación, autorización, publicaciones y favoritos de la API.

Para probar Nuxt de forma independiente, entra a `Migracion_Tecnologias/Integrante_4_Comparar_Alojamientos_Nuxt`, ejecuta `npm install` y luego `npm run dev`. Abre `http://localhost:3001/comparar-alojamientos/`.
