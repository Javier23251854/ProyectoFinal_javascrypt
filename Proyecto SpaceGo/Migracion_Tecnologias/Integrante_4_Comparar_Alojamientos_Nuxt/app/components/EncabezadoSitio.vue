<script setup lang="ts">
import { ref } from 'vue'

const props = defineProps<{ mostrarSesion: boolean }>()
const menuAbierto = ref(false)
const saliendo = ref(false)
const error = ref('')
const logoUrl = `${useRuntimeConfig().app.baseURL}Imagenes/logo-cuarto.png`

function cerrarMenu() {
  menuAbierto.value = false
}

async function salir() {
  if (saliendo.value) return
  saliendo.value = true
  error.value = ''

  try {
    const respuesta = await fetch('/api/auth/salir', {
      method: 'POST',
      credentials: 'same-origin'
    })
    if (!respuesta.ok) throw new Error()
    window.location.replace('/')
  } catch {
    error.value = 'No se pudo cerrar la sesión. Inténtalo nuevamente.'
    saliendo.value = false
  }
}
</script>

<template>
  <header class="header">
    <div class="navbar container">
      <a href="/" class="logo" @click="cerrarMenu">
        <img :src="logoUrl" alt="SpaceGo, inicio">
      </a>

      <button
        type="button"
        class="menu-icon"
        aria-label="Menú de navegación"
        aria-controls="menu-principal"
        :aria-expanded="menuAbierto"
        @click="menuAbierto = !menuAbierto"
      >
        ☰
      </button>

      <nav
        id="menu-principal"
        class="menu"
        :class="{ activo: menuAbierto }"
        aria-label="Navegación principal"
      >
        <ul>
          <li><a href="/" @click="cerrarMenu">Inicio</a></li>
          <li><a href="/buscar" @click="cerrarMenu"><i class="fa-solid fa-magnifying-glass"></i>Buscar alojamiento</a></li>
          <li><a href="/publicar" @click="cerrarMenu"><i class="fa-solid fa-plus"></i>Publicar alojamiento</a></li>
          <li><a href="/favoritos" @click="cerrarMenu"><i class="fa-regular fa-heart"></i>Favoritos</a></li>
          <li><a href="/centro-ayuda" @click="cerrarMenu">Centro de ayuda</a></li>
          <li><a href="/mis-solicitudes" @click="cerrarMenu">Mis solicitudes</a></li>
          <li><a href="/mi-perfil" @click="cerrarMenu">Mi perfil</a></li>
          <li v-if="props.mostrarSesion">
            <button type="button" class="btn-principal" :disabled="saliendo" @click="salir">
              {{ saliendo ? 'Cerrando sesión...' : 'Cerrar sesión' }}
            </button>
          </li>
        </ul>
      </nav>
    </div>
    <p v-if="error" class="container mensaje-encabezado" role="alert">{{ error }}</p>
  </header>
</template>
