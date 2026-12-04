<script setup lang="ts">
import type { AlojamientoPrueba } from '../data/alojamientos'

const props = defineProps<{
  alojamiento: AlojamientoPrueba
  seleccionado: boolean
  limiteAlcanzado: boolean
}>()

const emit = defineEmits<{
  alternar: [alojamiento: AlojamientoPrueba]
}>()

const nombresTipo: Record<string, string> = {
  individual: 'Habitación individual',
  pareja: 'Espacio para pareja',
  minidepa: 'Minidepartamento',
  departamento: 'Departamento'
}

function formatearPrecio(precio: number) {
  return new Intl.NumberFormat('es-PE', {
    style: 'currency',
    currency: 'PEN',
    maximumFractionDigits: 0
  }).format(precio)
}

function imagenAlternativa(evento: Event) {
  const imagen = evento.target as HTMLImageElement
  imagen.onerror = null
  imagen.src = 'Imagenes/alojamiento.jpg'
}
</script>

<template>
  <article class="comparar-tarjeta" :class="{ seleccionada: props.seleccionado }">
    <div class="comparar-imagen-contenedor">
      <img :src="props.alojamiento.imagen" :alt="props.alojamiento.titulo" @error="imagenAlternativa">
      <span class="comparar-tipo">{{ nombresTipo[props.alojamiento.tipo] ?? props.alojamiento.tipo }}</span>
      <span v-if="props.seleccionado" class="comparar-etiqueta-seleccionada">
        <i class="fa-solid fa-check"></i> Seleccionado
      </span>
    </div>

    <div class="comparar-tarjeta-contenido">
      <div class="comparar-ubicacion">
        <i class="fa-solid fa-location-dot"></i>
        {{ props.alojamiento.distrito }}, {{ props.alojamiento.provincia }}
      </div>
      <h3>{{ props.alojamiento.titulo }}</h3>
      <p class="comparar-descripcion">{{ props.alojamiento.descripcion }}</p>
      <div class="comparar-servicios">
        <span v-for="servicio in props.alojamiento.servicios.slice(0, 3)" :key="servicio">{{ servicio }}</span>
      </div>
      <div class="comparar-tarjeta-pie">
        <div class="comparar-precio">
          <strong>{{ formatearPrecio(props.alojamiento.precio) }}</strong>
          <span>por mes</span>
        </div>
        <button
          type="button"
          class="comparar-agregar"
          :class="{ quitar: props.seleccionado }"
          :disabled="props.limiteAlcanzado"
          @click="emit('alternar', props.alojamiento)"
        >
          <i :class="props.seleccionado ? 'fa-solid fa-check' : 'fa-solid fa-plus'"></i>
          {{ props.seleccionado ? 'En comparación' : props.limiteAlcanzado ? 'Límite alcanzado' : 'Comparar' }}
        </button>
      </div>
    </div>
  </article>
</template>
