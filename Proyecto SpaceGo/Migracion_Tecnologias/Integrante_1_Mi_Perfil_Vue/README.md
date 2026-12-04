# SpaceGo — Mi perfil en Vue

Entrega del integrante 1. La carpeta contiene una aplicación independiente en Vue 3 y Vite. Abre directamente un perfil ficticio y guarda las ediciones en el almacenamiento local del navegador. La demostración usa el mismo origen para conservar los datos entre recargas.

## Ejecutar desde VS Code en Windows

1. Extrae el ZIP dentro de la carpeta `Proyecto SpaceGo`. Si ya existe `Migracion_Tecnologias/Integrante_1_Mi_Perfil_Vue`, conserva esa ubicación y copia el contenido de la carpeta entregada sobre ella.
2. Abre `Proyecto SpaceGo` en VS Code y abre una terminal. Usa Node.js 22 LTS (22.12 o posterior) o Node.js 24.
3. Ejecuta estos comandos desde la carpeta `Proyecto SpaceGo`.

```bash
cd "Migracion_Tecnologias/Integrante_1_Mi_Perfil_Vue"
npm ci
npm run dev
```

Abre la dirección que indica la terminal, normalmente `http://localhost:5173/`. La instalación inicial de dependencias requiere Internet. Para compilar la entrega ejecuta `npm run build`. Para probar esa compilación en tu equipo ejecuta `npm run preview`.

## Qué puedes mostrar en la exposición

| Acción | Qué sucede |
| --- | --- |
| Abrir la página | Se muestran el nombre, el correo, el teléfono y el distrito de Camila Torres o la última versión guardada en ese navegador. |
| Pulsar **Editar perfil** | Se habilitan los campos y el foco pasa al nombre. Los datos pasan a un borrador independiente. |
| Escribir en un campo | El formulario actualiza el borrador mediante su `v-model` con la página. |
| Pulsar **Guardar cambios** con errores | Se muestran los errores por campo, el foco va al primer error y el borrador sigue disponible. |
| Pulsar **Guardar cambios** con datos válidos | La página guarda el perfil, muestra la confirmación y vuelve al modo de lectura. |
| Pulsar **Cancelar** | Se descarta el borrador y vuelven los últimos datos guardados. |
| Recargar la misma dirección | Se recupera el perfil guardado en ese navegador. |

### Pruebas con datos ficticios

- Cambia el distrito a **Surco**, guarda y recarga. Debe seguir apareciendo **Surco**.
- Edita el distrito de nuevo y cancela. Debe mantenerse **Surco**.
- Prueba un nombre de dos caracteres, el correo `camila@ejemplo` y el teléfono `123`. Al guardar deben aparecer tres mensajes junto a los campos correspondientes.
- Prueba `usuario.registrado@example.com` para simular un correo ocupado.
- Deja vacíos el teléfono y el distrito. Guarda con un nombre y correo válidos para comprobar que ambos campos son opcionales.
- Para recuperar el perfil inicial, borra la clave `spacego:mi-perfil:demo:v1` en **Herramientas de desarrollador → Aplicación → Almacenamiento local** y recarga la página.

El nombre admite de 3 a 120 caracteres, el correo válido admite hasta 254 y el teléfono, si se completa, debe tener exactamente 9 dígitos. El distrito admite hasta 120 caracteres. El servicio recorta los espacios de los extremos y guarda el correo en minúsculas.

## Archivos que puedes abrir para explicar el código

| Archivo | Función |
| --- | --- |
| `index.html` | Contiene el elemento `#app` y carga `src/main.js`. |
| `src/main.js` | Ejecuta `createApp(App).mount('#app')` y carga la hoja de estilos. |
| `src/App.vue` | Pide los datos al servicio, conserva el estado con `ref` y coordina la edición, la cancelación y el guardado. |
| `src/components/PerfilFormulario.vue` | Construye los campos con `v-for`, recibe `editando` y `errores` con `defineProps`, intercambia el borrador con `defineModel` y emite las acciones con `defineEmits`. |
| `src/services/perfilService.js` | Carga los datos guardados, valida los cambios y escribe en `localStorage`. |
| `src/data/perfilPrueba.js` | Define el perfil y el correo ocupado ficticios. |
| `src/styles/perfil.css` | Adapta la tarjeta, colores, botones y tamaños de la página original a esta aplicación. |

**Flujo para explicar el guardado.** El formulario captura el envío con `@submit.prevent` y emite `guardar`. En `App.vue`, `@guardar="guardar"` ejecuta la función que valida el borrador y llama al servicio. Cuando el guardado funciona, `perfil.value` recibe los datos actualizados y Vue refresca la pantalla.

La cabecera y el pie se adaptaron al alcance de una sola página. Las rutas compartidas, como **Administrar publicaciones**, corresponden a los módulos del equipo. El servicio local permite probar toda la edición de perfil con datos ficticios, incluso cuando los demás módulos están apagados.
