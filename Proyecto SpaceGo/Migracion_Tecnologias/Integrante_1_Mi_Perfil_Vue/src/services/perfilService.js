export async function obtenerPerfil() {
  const respuesta = await fetch('/api/auth/sesion', {
    credentials: 'same-origin',
  });

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(datos.mensaje || 'No se pudo consultar la sesión.');
  }

  if (!datos.usuario) {
    return null;
  }

  return {
    id: datos.usuario.id,
    nombre: datos.usuario.name,
    correo: datos.usuario.email,
    telefono: datos.usuario.telefono || '',
    distrito: datos.usuario.distrito || '',
  };
}

export function validarPerfil(borrador) {
  const perfil = {
    id: borrador.id,
    nombre: borrador.nombre.trim(),
    correo: borrador.correo.trim().toLowerCase(),
    telefono: borrador.telefono.trim(),
    distrito: borrador.distrito.trim(),
  };

  const errores = {};

  if (perfil.nombre.length < 3 || perfil.nombre.length > 120) {
    errores.nombre = 'Ingresa un nombre de 3 a 120 caracteres.';
  }

  if (
    perfil.correo.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(perfil.correo)
  ) {
    errores.correo = 'Ingresa un correo electrónico válido.';
  }

  if (perfil.telefono && !/^[0-9]{9}$/.test(perfil.telefono)) {
    errores.telefono = 'El teléfono debe tener 9 dígitos.';
  }

  if (perfil.distrito.length > 120) {
    errores.distrito = 'El distrito puede tener hasta 120 caracteres.';
  }

  return { perfil, errores };
}

export async function guardarPerfil(perfil) {
  const respuesta = await fetch('/api/auth/perfil', {
    method: 'PATCH',
    credentials: 'same-origin',
    headers: {
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      name: perfil.nombre,
      email: perfil.correo,
      telefono: perfil.telefono,
      distrito: perfil.distrito,
    }),
  });

  const datos = await respuesta.json();

  if (!respuesta.ok) {
    throw new Error(datos.mensaje || 'No se pudo actualizar el perfil.');
  }

  return {
    id: datos.id,
    nombre: datos.name,
    correo: datos.email,
    telefono: datos.telefono || '',
    distrito: datos.distrito || '',
  };
}
