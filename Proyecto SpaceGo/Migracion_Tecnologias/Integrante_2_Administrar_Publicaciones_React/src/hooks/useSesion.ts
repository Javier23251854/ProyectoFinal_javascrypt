import { useEffect, useState } from "react";

export interface UsuarioSesion {
  id?: number | string;
  name?: string;
  email?: string;
}

interface RespuestaSesion {
  usuario: UsuarioSesion | null;
}

export function useSesion() {
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  useEffect(() => {
    let activo = true;

    fetch("/api/auth/sesion", {
      credentials: "same-origin"
    })
      .then((respuesta) => {
        if (!respuesta.ok) {
          throw new Error("No se pudo consultar la sesión.");
        }

        return respuesta.json() as Promise<RespuestaSesion>;
      })
      .then((datos) => {
        if (activo) {
          setUsuario(datos.usuario ?? null);
        }
      })
      .catch((error: unknown) => {
        console.error("Error al consultar la sesión:", error);

        if (activo) {
          setUsuario(null);
        }
      })
      .finally(() => {
        if (activo) {
          setCargandoSesion(false);
        }
      });

    return () => {
      activo = false;
    };
  }, []);

  return { usuario, cargandoSesion };
}
