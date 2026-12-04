<script setup>
import { nextTick, ref } from 'vue'
import logo from './assets/logo-spacego.webp'
import PerfilFormulario from './components/PerfilFormulario.vue'
import { guardarPerfil, obtenerPerfil, validarPerfil } from './services/perfilService.js'

const perfil = ref(obtenerPerfil())
const borrador = ref({ ...perfil.value })
const editando = ref(false)
const errores = ref({})
const mensaje = ref('')
const errorDeGuardado = ref('')
const formulario = ref(null)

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
  formulario.value.enfocarEditar()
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
    guardarPerfil(resultado.perfil)
  } catch {
    errorDeGuardado.value = 'No se pudieron guardar los cambios en este navegador.'
    return
  }

  perfil.value = resultado.perfil
  mensaje.value = 'Perfil actualizado correctamente.'
  await terminarEdicion()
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

    <div role="status">
      <p v-if="mensaje" class="mensaje-perfil">{{ mensaje }}</p>
    </div>
    <div role="alert">
      <p v-if="errorDeGuardado" class="mensaje-perfil mensaje-error">{{ errorDeGuardado }}</p>
    </div>

    <PerfilFormulario
      ref="formulario"
      v-model="borrador"
      :editando="editando"
      :errores="errores"
      @editar="editar"
      @guardar="guardar"
      @cancelar="cancelar"
    />
  </main>

  <footer class="sitio-footer">
    <p>SpaceGo · Perú</p>
  </footer>
</template>
