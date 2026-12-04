<script setup>
import { ref } from 'vue'

const borrador = defineModel({ type: Object, required: true })

defineProps({
  editando: { type: Boolean, required: true },
  errores: { type: Object, required: true },
})

const emit = defineEmits(['editar', 'guardar', 'cancelar'])

const campos = [
  { nombre: 'nombre', etiqueta: 'Nombre completo', tipo: 'text', autocomplete: 'name', requerido: true, minimo: 3, maximo: 120 },
  { nombre: 'correo', etiqueta: 'Correo electrónico', tipo: 'email', autocomplete: 'email', requerido: true, maximo: 254 },
  { nombre: 'telefono', etiqueta: 'Teléfono', tipo: 'tel', autocomplete: 'tel-national', modo: 'numeric', patron: '[0-9]{9}', ayuda: '9 dígitos. Opcional.' },
  { nombre: 'distrito', etiqueta: 'Distrito', tipo: 'text', autocomplete: 'address-level3', maximo: 120 },
]

const formulario = ref(null)
const botonEditar = ref(null)

function actualizarCampo(campo, valor) {
  borrador.value = { ...borrador.value, [campo]: valor }
}

function enfocarCampo(campo) {
  formulario.value.elements.namedItem(campo)?.focus()
}

function enfocarEditar() {
  botonEditar.value?.focus()
}

defineExpose({ enfocarCampo, enfocarEditar })
</script>

<template>
  <section class="perfil-card" aria-labelledby="informacion-personal">
    <h2 id="informacion-personal">Información personal</h2>

    <form ref="formulario" novalidate @submit.prevent="emit('guardar')">
      <div v-for="campo in campos" :key="campo.nombre" class="perfil-campo">
        <label :for="campo.nombre">{{ campo.etiqueta }}</label>
        <input
          :id="campo.nombre"
          :name="campo.nombre"
          :type="campo.tipo"
          :autocomplete="campo.autocomplete"
          :inputmode="campo.modo"
          :pattern="campo.patron"
          :required="campo.requerido"
          :minlength="campo.minimo"
          :maxlength="campo.maximo"
          :disabled="!editando"
          :value="borrador[campo.nombre]"
          :aria-invalid="errores[campo.nombre] ? 'true' : undefined"
          :aria-describedby="errores[campo.nombre] || (editando && campo.ayuda) ? campo.nombre + '-detalle' : undefined"
          @input="actualizarCampo(campo.nombre, $event.target.value)"
        />
        <p
          v-if="errores[campo.nombre] || (editando && campo.ayuda)"
          :id="campo.nombre + '-detalle'"
          :class="errores[campo.nombre] ? 'campo-error' : 'campo-ayuda'"
        >
          {{ errores[campo.nombre] || campo.ayuda }}
        </p>
      </div>

      <div v-if="editando" class="perfil-acciones">
        <button type="submit">Guardar cambios</button>
        <button type="button" class="boton-secundario" @click="emit('cancelar')">Cancelar</button>
      </div>
      <div v-else class="perfil-acciones">
        <button ref="botonEditar" type="button" @click="emit('editar')">Editar perfil</button>
      </div>
    </form>
  </section>
</template>
