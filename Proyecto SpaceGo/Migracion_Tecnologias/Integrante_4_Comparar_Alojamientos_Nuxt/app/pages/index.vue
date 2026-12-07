<script setup lang="ts">
import { computed, onMounted, ref, watch } from 'vue'
import type { AlojamientoPrueba } from '../data/alojamientos'

useHead({
  title: 'Comparar alojamientos | SpaceGo',
  meta: [{ name: 'description', content: 'Compara precios, ubicaciones y características de alojamientos en SpaceGo.' }]
})

const alojamientos = ref<AlojamientoPrueba[]>([])
const busqueda = ref('')
const tipo = ref('todos')
const orden = ref('relevancia')
const idsSeleccionados = ref<string[]>([])
const mensaje = ref('')
const verificandoSesion = ref(true)
const modoIndependiente = ref(false)
const cargandoAlojamientos = ref(true)
const errorAlojamientos = ref('')
const campoBusqueda = ref<HTMLInputElement | null>(null)

const alojamientosSeleccionados = computed(() =>
  idsSeleccionados.value
    .map(id => alojamientos.value.find(alojamiento => alojamiento.id === id))
    .filter((alojamiento): alojamiento is AlojamientoPrueba => Boolean(alojamiento))
)

const resultados = computed(() => {
  const termino = busqueda.value.trim().toLocaleLowerCase('es')
  const filtrados = alojamientos.value.filter(alojamiento => {
    const texto = [
      alojamiento.titulo,
      alojamiento.distrito,
      alojamiento.provincia,
      alojamiento.departamento,
      alojamiento.descripcion
    ].join(' ').toLocaleLowerCase('es')

    return texto.includes(termino) && (tipo.value === 'todos' || alojamiento.tipo === tipo.value)
  })

  if (orden.value === 'precio-menor') filtrados.sort((a, b) => a.precio - b.precio)
  if (orden.value === 'precio-mayor') filtrados.sort((a, b) => b.precio - a.precio)
  if (orden.value === 'recientes') filtrados.sort((a, b) => b.fecha.localeCompare(a.fecha))

  return filtrados
})

function normalizarAlojamiento(valor: unknown): AlojamientoPrueba {
  const registro = valor && typeof valor === 'object'
    ? valor as Record<string, unknown>
    : {}

  const imagenes = Array.isArray(registro.imagenes)
    ? registro.imagenes.filter((imagen): imagen is string => typeof imagen === 'string')
    : []

  const servicios = Array.isArray(registro.incluye)
    ? registro.incluye.filter((servicio): servicio is string => typeof servicio === 'string')
    : []

  const caracteristicas = Array.isArray(registro.caracteristicas)
    ? registro.caracteristicas.filter((caracteristica): caracteristica is string => typeof caracteristica === 'string')
    : []

  return {
    id: String(registro.id ?? ''),
    titulo: String(registro.titulo ?? ''),
    tipo: String(registro.tipo ?? ''),
    precio: Number(registro.precio ?? 0),
    departamento: String(registro.departamento ?? ''),
    provincia: String(registro.provincia ?? ''),
    distrito: String(registro.distrito ?? ''),
    imagen: String(imagenes[0] ?? registro.imagen ?? ''),
    descripcion: String(registro.descripcion ?? ''),
    fecha: String(registro.fecha ?? ''),
    servicios,
    caracteristicas
  }
}

function recuperarSeleccionGuardada() {
  try {
    const guardada = sessionStorage.getItem('spacego-comparacion-nuxt')

    if (guardada) {
      const ids: unknown = JSON.parse(guardada)

      if (Array.isArray(ids)) {
        idsSeleccionados.value = ids
          .filter((id): id is string =>
            typeof id === 'string' &&
            alojamientos.value.some(alojamiento => alojamiento.id === id)
          )
          .slice(0, 3)
      }
    }
  } catch {
    idsSeleccionados.value = []
  }
}

async function cargarAlojamientos() {
  cargandoAlojamientos.value = true
  errorAlojamientos.value = ''

  try {
    const respuesta = await fetch('/api/alojamientos', {
      method: 'GET',
      credentials: 'same-origin',
      headers: { Accept: 'application/json' }
    })

    if (!respuesta.ok) {
      throw new Error(`No se pudieron cargar los alojamientos. Error HTTP ${respuesta.status}.`)
    }

    const datos: unknown = await respuesta.json()

    if (!Array.isArray(datos)) {
      throw new Error('El servidor devolvió una respuesta de alojamientos no válida.')
    }

    alojamientos.value = datos
      .map(normalizarAlojamiento)
      .filter(alojamiento => alojamiento.id.length > 0)

    recuperarSeleccionGuardada()
  } catch (error) {
    errorAlojamientos.value = error instanceof Error
      ? error.message
      : 'Ocurrió un error al cargar los alojamientos.'
  } finally {
    cargandoAlojamientos.value = false
  }
}

function alternarAlojamiento(alojamiento: AlojamientoPrueba) {
  const id = alojamiento.id

  if (idsSeleccionados.value.includes(id)) {
    quitarAlojamiento(id)
    return
  }

  if (idsSeleccionados.value.length >= 3) {
    mensaje.value = 'Puedes comparar hasta 3 alojamientos a la vez.'
    return
  }

  idsSeleccionados.value = [...idsSeleccionados.value, id]
  mensaje.value = ''
}

function quitarAlojamiento(id: string) {
  idsSeleccionados.value = idsSeleccionados.value.filter(seleccionado => seleccionado !== id)
  mensaje.value = ''
}

function limpiarComparacion() {
  idsSeleccionados.value = []
  mensaje.value = ''
}

function limpiarFiltros() {
  busqueda.value = ''
  tipo.value = 'todos'
  orden.value = 'relevancia'
  campoBusqueda.value?.focus()
}

onMounted(async () => {
  try {
    const respuesta = await fetch('/api/auth/sesion', {
      credentials: 'same-origin'
    })

    if (respuesta.ok) {
      const sesion = await respuesta.json() as { usuario: unknown | null }

      if (!sesion.usuario) {
        window.location.replace('/login?volver=' + encodeURIComponent('/comparar-alojamientos'))
        return
      }
    } else {
      modoIndependiente.value = true
    }
  } catch {
    modoIndependiente.value = true
  } finally {
    verificandoSesion.value = false
  }

  await cargarAlojamientos()
})

watch(idsSeleccionados, seleccion => {
  if (!import.meta.client) return

  try {
    sessionStorage.setItem('spacego-comparacion-nuxt', JSON.stringify(seleccion))
  } catch {
    return
  }
}, { deep: true })
</script>

<template>
  <div class="app">
    <EncabezadoSitio :mostrar-sesion="!modoIndependiente" />

    <main class="contenido-principal">
      <div v-if="verificandoSesion" class="estado-comparar" role="status">
        <i class="fa-solid fa-spinner fa-spin"></i> Verificando sesión...
      </div>

      <section v-else class="comparar-pagina">
        <section class="comparar-hero">
          <div class="comparar-hero-contenido">
            <span class="comparar-sobretitulo"><i class="fa-solid fa-scale-balanced"></i> Encuentra tu mejor opción</span>
            <h1>Compara alojamientos</h1>
            <p>Revisa precios, ubicación, servicios y características antes de elegir dónde vivir.</p>
          </div>
          <div class="comparar-contador">
            <strong>{{ idsSeleccionados.length }}<span>/3</span></strong>
            <small>alojamientos seleccionados</small>
          </div>
        </section>

        <section class="comparar-seccion-tabla" aria-live="polite">
          <div class="comparar-seccion-encabezado">
            <div>
              <span class="comparar-seccion-etiqueta">TU SELECCIÓN</span>
              <h2>Comparación lado a lado</h2>
              <p>Selecciona entre 2 y 3 alojamientos para revisar sus diferencias.</p>
            </div>
            <button v-if="idsSeleccionados.length" type="button" class="comparar-vaciar" @click="limpiarComparacion">
              <i class="fa-regular fa-trash-can"></i> Limpiar selección
            </button>
          </div>

          <p v-if="mensaje" class="comparar-mensaje" role="alert">{{ mensaje }}</p>

          <TablaComparacion
            v-if="alojamientosSeleccionados.length >= 2"
            :alojamientos="alojamientosSeleccionados"
            @quitar="quitarAlojamiento"
          />

          <div v-else class="comparar-guia">
            <div class="comparar-guia-icono"><i class="fa-solid fa-scale-balanced"></i></div>
            <div>
              <h3>{{ alojamientosSeleccionados.length === 1 ? 'Agrega otro alojamiento' : 'Empieza tu comparación' }}</h3>
              <p>
                {{ alojamientosSeleccionados.length === 1
                  ? `Ya seleccionaste “${alojamientosSeleccionados[0].titulo}”. Elige una segunda opción para comparar sus detalles.`
                  : 'Agrega dos o tres alojamientos desde las tarjetas para ver sus precios, ubicaciones y servicios en una sola tabla.' }}
              </p>
            </div>
          </div>
        </section>

        <section class="comparar-contenido">
          <form class="comparar-filtros" @submit.prevent>
            <div class="comparar-campo comparar-campo-busqueda">
              <label for="buscar-alojamiento">Buscar alojamiento</label>
              <div class="comparar-input-icono">
                <i class="fa-solid fa-magnifying-glass"></i>
                <input
                  id="buscar-alojamiento"
                  ref="campoBusqueda"
                  v-model="busqueda"
                  type="search"
                  placeholder="Nombre, distrito o ciudad"
                >
              </div>
            </div>

            <div class="comparar-campo">
              <label for="filtrar-tipo">Tipo de alojamiento</label>
              <select id="filtrar-tipo" v-model="tipo">
                <option value="todos">Todos los tipos</option>
                <option value="individual">Habitación individual</option>
                <option value="pareja">Espacio para pareja</option>
                <option value="minidepa">Minidepartamento</option>
                <option value="departamento">Departamento</option>
              </select>
            </div>

            <div class="comparar-campo">
              <label for="ordenar-alojamientos">Ordenar por</label>
              <select id="ordenar-alojamientos" v-model="orden">
                <option value="relevancia">Recomendados</option>
                <option value="precio-menor">Menor precio</option>
                <option value="precio-mayor">Mayor precio</option>
                <option value="recientes">Más recientes</option>
              </select>
            </div>

            <button type="button" class="comparar-limpiar-filtros" @click="limpiarFiltros">
              <i class="fa-solid fa-rotate-left"></i> Limpiar
            </button>
          </form>

          <section class="comparar-listado">
            <div class="comparar-seccion-encabezado">
              <div>
                <span class="comparar-seccion-etiqueta">SPACEGO</span>
                <h2>Alojamientos disponibles</h2>
              </div>
              <span class="comparar-total">{{ resultados.length }} {{ resultados.length === 1 ? 'resultado' : 'resultados' }}</span>
            </div>

            <div v-if="cargandoAlojamientos" class="estado-comparar" role="status">
              <i class="fa-solid fa-spinner fa-spin"></i> Cargando alojamientos...
            </div>

            <div v-else-if="errorAlojamientos" class="comparar-vacio" role="alert">
              <i class="fa-solid fa-triangle-exclamation"></i>
              <h3>No se pudieron cargar los alojamientos</h3>
              <p>{{ errorAlojamientos }}</p>
              <button type="button" @click="cargarAlojamientos">Reintentar</button>
            </div>

            <div v-else-if="resultados.length" class="comparar-grid">
              <TarjetaAlojamiento
                v-for="alojamiento in resultados"
                :key="alojamiento.id"
                :alojamiento="alojamiento"
                :seleccionado="idsSeleccionados.includes(alojamiento.id)"
                :limite-alcanzado="idsSeleccionados.length >= 3 && !idsSeleccionados.includes(alojamiento.id)"
                @alternar="alternarAlojamiento"
              />
            </div>

            <div v-else class="comparar-vacio">
              <i class="fa-solid fa-house-circle-exclamation"></i>
              <h3>No encontramos alojamientos</h3>
              <p>Prueba con otro nombre, ubicación o tipo de espacio.</p>
              <button type="button" @click="limpiarFiltros">Ver todos los alojamientos</button>
            </div>
          </section>
        </section>
      </section>
    </main>

    <PieSitio />
  </div>
</template>
