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
  <header class="sitio-header">
    <div class="sitio-barra">
      <img :src="logo" class="sitio-logo" alt="SpaceGo" />
      <a class="sitio-actual" href="#mi-perfil" aria-current="page">Mi perfil</a>
    </div>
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

  <footer class="sitio-footer">
    <p>SpaceGo · Perú</p>
  </footer>
</template>
