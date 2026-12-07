<script setup>
import { nextTick, onMounted, ref } from 'vue'
import logo from './assets/logo-spacego.webp'
import PerfilFormulario from './components/PerfilFormulario.vue'
import {
  guardarPerfil,
  obtenerPerfil,
  validarPerfil,
} from './services/perfilService.js'

const perfil = ref(null)
const borrador = ref({})
const editando = ref(false)
const errores = ref({})
const mensaje = ref('')
const errorDeGuardado = ref('')
const formulario = ref(null)
const cargando = ref(true)

const menuAbierto = ref(false)
const cerrandoSesion = ref(false)
const errorSesion = ref('')

async function cargarPerfil() {
  cargando.value = true
  errorDeGuardado.value = ''

  try {
    perfil.value = await obtenerPerfil()

    if (!perfil.value) {
      errorDeGuardado.value = 'Debes iniciar sesión para consultar tu perfil.'
      return
    }

    borrador.value = { ...perfil.value }
  } catch (error) {
    errorDeGuardado.value = error.message || 'No se pudo cargar tu perfil.'
  } finally {
    cargando.value = false
  }
}

onMounted(cargarPerfil)

function cerrarMenu() {
  menuAbierto.value = false
}

async function cerrarSesion() {
  if (cerrandoSesion.value) return

  cerrandoSesion.value = true
  errorSesion.value = ''

  try {
    const respuesta = await fetch('/api/auth/salir', {
      method: 'POST',
      credentials: 'same-origin',
    })

    if (!respuesta.ok) {
      throw new Error('No se pudo cerrar la sesión.')
    }

    cerrarMenu()
    window.location.href = '/'
  } catch (error) {
    errorSesion.value = error.message || 'No se pudo cerrar la sesión. Inténtalo nuevamente.'
    cerrandoSesion.value = false
  }
}

async function editar() {
  borrador.value = { ...perfil.value }
  mensaje.value = ''
  editando.value = true
  await nextTick()
  formulario.value.enfocarCampo('nombre')
}

async function terminarEdicion() {
  editando.value = false
  borrador.value = { ...perfil.value }
  errores.value = {}
  errorDeGuardado.value = ''
  await nextTick()
  formulario.value?.enfocarEditar()
}

function cancelar() {
  mensaje.value = 'Edición cancelada.'
  terminarEdicion()
}

async function guardar() {
  if (!editando.value) return

  errorDeGuardado.value = ''
  const resultado = validarPerfil(borrador.value)
  errores.value = resultado.errores

  const primerCampoInvalido = Object.keys(errores.value)[0]

  if (primerCampoInvalido) {
    await nextTick()
    formulario.value.enfocarCampo(primerCampoInvalido)
    return
  }

  try {
    perfil.value = await guardarPerfil(resultado.perfil)
    mensaje.value = 'Perfil actualizado correctamente.'
    await terminarEdicion()
  } catch (error) {
    errorDeGuardado.value = error.message || 'No se pudieron guardar los cambios.'
  }
}
</script>

<template>
  <header class="header">
    <div class="navbar container">
      <a href="/" class="logo" @click="cerrarMenu">
        <img :src="logo" alt="SpaceGo, inicio" />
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
          <li><a href="/buscar" @click="cerrarMenu">Buscar alojamiento</a></li>

          <template v-if="perfil">
            <li><a href="/publicar" @click="cerrarMenu">Publicar alojamiento</a></li>
            <li><a href="/favoritos" @click="cerrarMenu">Favoritos</a></li>
            <li><a href="/centro-ayuda" @click="cerrarMenu">Centro de ayuda</a></li>
            <li><a href="/mis-solicitudes" @click="cerrarMenu">Mis solicitudes</a></li>
            <li><a href="/mi-perfil" class="activo" aria-current="page" @click="cerrarMenu">Mi perfil</a></li>
            <li>
              <button
                type="button"
                class="btn btn-principal"
                :disabled="cerrandoSesion"
                @click="cerrarSesion"
              >
                {{ cerrandoSesion ? 'Cerrando sesión...' : 'Cerrar sesión' }}
              </button>
            </li>
          </template>

          <li v-else>
            <a href="/login" @click="cerrarMenu">Iniciar sesión</a>
          </li>
        </ul>
      </nav>
    </div>

    <p v-if="errorSesion" class="container mensaje-error" role="alert">
      {{ errorSesion }}
    </p>
  </header>

  <main id="mi-perfil" class="perfil-container">
    <header class="perfil-header">
      <h1>Mi perfil</h1>
      <p>Administra tu información personal en SpaceGo.</p>
    </header>

    <p v-if="cargando" role="status">Cargando perfil...</p>

    <div v-else>
      <div role="status">
        <p v-if="mensaje" class="mensaje-perfil">{{ mensaje }}</p>
      </div>

      <div role="alert">
        <p v-if="errorDeGuardado" class="mensaje-perfil mensaje-error">
          {{ errorDeGuardado }}
        </p>
      </div>

      <PerfilFormulario
        v-if="perfil"
        ref="formulario"
        v-model="borrador"
        :editando="editando"
        :errores="errores"
        @editar="editar"
        @guardar="guardar"
        @cancelar="cancelar"
      />

      <button v-if="!perfil && !cargando" type="button" @click="cargarPerfil">
        Volver a intentar
      </button>
    </div>
  </main>

  <footer class="footer">
    <div class="footer-container container">
      <div class="footer-box">
        <div class="footer-logo">
          <img :src="logo" alt="Logo SpaceGo" />
        </div>
        <p>
          Una plataforma pensada para ayudarte a encontrar
          el espacio que necesitas.
        </p>
      </div>

      <div class="footer-box">
        <h3>Información</h3>
        <p>
          SpaceGo es una plataforma creada para facilitar
          la búsqueda de espacios de alojamiento de manera
          sencilla, clara y práctica.
        </p>
        <p>
          Conectamos a personas que buscan un lugar donde vivir
          con propietarios que desean publicar sus espacios.
        </p>
      </div>

      <div class="footer-box">
        <h3>Páginas</h3>
        <ul>
          <li><a href="/">Inicio</a></li>
          <li><a href="/buscar">Buscar alojamiento</a></li>

          <template v-if="perfil">
            <li><a href="/publicar">Publicar alojamiento</a></li>
            <li><a href="/favoritos">Favoritos</a></li>
            <li><a href="/mi-perfil" class="pagina-activa">Mi perfil</a></li>
            <li><a href="/administrar-publicaciones">Administrar publicaciones</a></li>
            <li><a href="/centro-ayuda">Centro de ayuda</a></li>
            <li><a href="/comparar-alojamientos">Comparar alojamientos</a></li>
            <li><a href="/mis-solicitudes">Mis solicitudes</a></li>
          </template>

          <li v-else><a href="/login">Iniciar sesión</a></li>
        </ul>
      </div>

      <div class="footer-box">
        <h3>Contacto</h3>
        <p><i class="fa-solid fa-phone"></i> +51 987 654 321</p>
        <p><i class="fa-solid fa-envelope"></i> contacto@spacego.pe</p>
        <p><i class="fa-solid fa-location-dot"></i> Perú</p>

        <div class="redes">
          <a href="#" aria-label="Facebook"><i class="fa-brands fa-facebook"></i></a>
          <a href="#" aria-label="Instagram"><i class="fa-brands fa-instagram"></i></a>
          <a href="#" aria-label="TikTok"><i class="fa-brands fa-tiktok"></i></a>
        </div>
      </div>
    </div>

    <div class="footer-bottom">
      <p>© 2026 SpaceGo - Todos los derechos reservados</p>
    </div>
  </footer>
</template>
