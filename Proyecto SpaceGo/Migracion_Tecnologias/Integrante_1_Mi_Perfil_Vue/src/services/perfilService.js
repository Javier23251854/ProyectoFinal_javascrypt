import { correoOcupadoDePrueba, perfilPrueba } from '../data/perfilPrueba.js'

const clavePerfil = 'spacego:mi-perfil:demo:v1'

export function obtenerPerfil() {
  try {
    const guardado = JSON.parse(localStorage.getItem(clavePerfil))

    if (guardado?.id === perfilPrueba.id &&
        typeof guardado.nombre === 'string' &&
        typeof guardado.correo === 'string' &&
        typeof guardado.telefono === 'string' &&
        typeof guardado.distrito === 'string') {
      return guardado
    }
  } catch {
    // Los datos de prueba permiten abrir la página si falla la lectura.
  }

  return { ...perfilPrueba }
}

export function validarPerfil(borrador) {
  const perfil = {
    id: borrador.id,
    nombre: borrador.nombre.trim(),
    correo: borrador.correo.trim().toLowerCase(),
    telefono: borrador.telefono.trim(),
    distrito: borrador.distrito.trim(),
  }
  const errores = {}

  if (perfil.nombre.length < 3 || perfil.nombre.length > 120) {
    errores.nombre = 'Ingresa un nombre de 3 a 120 caracteres.'
  }
  if (perfil.correo.length > 254 || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(perfil.correo)) {
    errores.correo = 'Ingresa un correo electrónico válido.'
  } else if (perfil.correo === correoOcupadoDePrueba) {
    errores.correo = 'Este correo ya está registrado.'
  }
  if (perfil.telefono && !/^[0-9]{9}$/.test(perfil.telefono)) {
    errores.telefono = 'El teléfono debe tener 9 dígitos.'
  }
  if (perfil.distrito.length > 120) {
    errores.distrito = 'El distrito puede tener hasta 120 caracteres.'
  }

  return { perfil, errores }
}

export function guardarPerfil(perfil) {
  localStorage.setItem(clavePerfil, JSON.stringify(perfil))
}
