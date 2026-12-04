<script setup lang="ts">
import type { AlojamientoPrueba } from '../data/alojamientos'

const props = defineProps<{ alojamientos: AlojamientoPrueba[] }>()
const emit = defineEmits<{ quitar: [id: string] }>()

const nombresTipo: Record<string, string> = {
  individual: 'Habitación individual',
  pareja: 'Espacio para pareja',
  minidepa: 'Minidepartamento',
  departamento: 'Departamento'
}

const filas: { nombre: string; destacada?: boolean; valor: (alojamiento: AlojamientoPrueba) => string }[] = [
  { nombre: 'Precio mensual', destacada: true, valor: alojamiento => formatearPrecio(alojamiento.precio) },
  { nombre: 'Tipo de alojamiento', valor: alojamiento => nombresTipo[alojamiento.tipo] ?? alojamiento.tipo },
  { nombre: 'Ubicación', valor: alojamiento => `${alojamiento.distrito}, ${alojamiento.provincia}, ${alojamiento.departamento}` },
  { nombre: 'Servicios', valor: alojamiento => alojamiento.servicios.join(', ') || 'No especificados' },
  { nombre: 'Características', valor: alojamiento => alojamiento.caracteristicas.join(', ') || alojamiento.descripcion },
  { nombre: 'Fecha de publicación', valor: alojamiento => formatearFecha(alojamiento.fecha) }
]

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

function formatearFecha(fecha: string) {
  if (!fecha) return 'No especificada'
  const [anio, mes, dia] = fecha.split('-').map(Number)
  return new Date(anio, mes - 1, dia).toLocaleDateString('es-PE', {
    day: '2-digit',
    month: 'short',
    year: 'numeric'
  })
}
</script>

<template>
  <div class="comparar-tabla-contenedor">
    <table class="comparar-tabla">
      <thead>
        <tr>
          <th scope="col">Características</th>
          <th v-for="alojamiento in props.alojamientos" :key="alojamiento.id" scope="col">
            <div class="comparar-columna-titulo">
              <img :src="alojamiento.imagen" alt="" @error="imagenAlternativa">
              <div>
                <strong>{{ alojamiento.titulo }}</strong>
                <button type="button" @click="emit('quitar', alojamiento.id)">
                  <i class="fa-solid fa-xmark"></i> Quitar
                </button>
              </div>
            </div>
          </th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="fila in filas" :key="fila.nombre">
          <th scope="row">{{ fila.nombre }}</th>
          <td v-for="alojamiento in props.alojamientos" :key="alojamiento.id" :class="fila.destacada ? 'valor-destacado' : ''">
            {{ fila.valor(alojamiento) }}
          </td>
        </tr>
      </tbody>
    </table>
  </div>
</template>
