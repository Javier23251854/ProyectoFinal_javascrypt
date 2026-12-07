"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";

export interface UsuarioSesion {
  id?: number | string;
  name?: string;
  email?: string;
}

interface RespuestaSesion {
  usuario: UsuarioSesion | null;
}

interface SesionContexto {
  usuario: UsuarioSesion | null;
  cargandoSesion: boolean;
}

const ContextoSesion = createContext<SesionContexto>({
  usuario: null,
  cargandoSesion: true,
});

export function SesionProvider({ children }: { children: ReactNode }) {
  const [usuario, setUsuario] = useState<UsuarioSesion | null>(null);
  const [cargandoSesion, setCargandoSesion] = useState(true);

  useEffect(() => {
    let activo = true;

    fetch("/api/auth/sesion", {
      credentials: "same-origin",
    })
      .then((respuesta) => {
        if (!respuesta.ok) {
          throw new Error("No se pudo consultar la sesión.");
        }

        return respuesta.json() as Promise<RespuestaSesion>;
      })
      .then((datos) => {
        if (activo) setUsuario(datos.usuario ?? null);
      })
      .catch((error: unknown) => {
        console.error("Error al consultar la sesión:", error);
        if (activo) setUsuario(null);
      })
      .finally(() => {
        if (activo) setCargandoSesion(false);
      });

    return () => {
      activo = false;
    };
  }, []);

  return (
    <ContextoSesion.Provider value={{ usuario, cargandoSesion }}>
      {children}
    </ContextoSesion.Provider>
  );
}

export function useSesionSitio() {
  return useContext(ContextoSesion);
}
