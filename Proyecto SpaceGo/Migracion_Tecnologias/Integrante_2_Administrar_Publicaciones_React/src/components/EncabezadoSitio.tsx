import { useState } from "react";
import { useSesion } from "../hooks/useSesion";

function EncabezadoSitio() {
  const { usuario, cargandoSesion } = useSesion();
  const [menuAbierto, setMenuAbierto] = useState(false);
  const [cerrandoSesion, setCerrandoSesion] = useState(false);
  const [errorSesion, setErrorSesion] = useState("");

  function cerrarMenu() {
    setMenuAbierto(false);
  }

  async function cerrarSesion() {
    if (cerrandoSesion) return;

    setCerrandoSesion(true);
    setErrorSesion("");

    try {
      const respuesta = await fetch("/api/auth/salir", {
        method: "POST",
        credentials: "same-origin"
      });

      if (!respuesta.ok) {
        throw new Error("No se pudo cerrar la sesión.");
      }

      cerrarMenu();
      window.location.href = "/";
    } catch (error) {
      setErrorSesion(
        error instanceof Error
          ? error.message
          : "No se pudo cerrar la sesión. Inténtalo nuevamente."
      );
      setCerrandoSesion(false);
    }
  }

  return (
    <header className="sitio-header">
      <div className="sitio-contenedor sitio-navbar">
        <a href="/" className="sitio-enlace-logo" onClick={cerrarMenu}>
          <img
            src="/Imagenes/logo-cuarto.png"
            alt="SpaceGo, inicio"
            className="sitio-logo"
          />
        </a>

        <button
          type="button"
          className="sitio-menu-icon"
          aria-label="Menú de navegación"
          aria-controls="sitio-menu-principal"
          aria-expanded={menuAbierto}
          onClick={() => setMenuAbierto(!menuAbierto)}
        >
          ☰
        </button>

        <nav
          id="sitio-menu-principal"
          className={`sitio-menu ${menuAbierto ? "activo" : ""}`}
          aria-label="Navegación principal"
        >
          <ul>
            <li><a href="/" onClick={cerrarMenu}>Inicio</a></li>
            <li><a href="/buscar" onClick={cerrarMenu}>Buscar alojamiento</a></li>

            {usuario ? (
              <>
                <li><a href="/publicar" onClick={cerrarMenu}>Publicar alojamiento</a></li>
                <li><a href="/favoritos" onClick={cerrarMenu}>Favoritos</a></li>
                <li><a href="/centro-ayuda" onClick={cerrarMenu}>Centro de ayuda</a></li>
                <li><a href="/mis-solicitudes" onClick={cerrarMenu}>Mis solicitudes</a></li>
                <li><a href="/mi-perfil" onClick={cerrarMenu}>Mi perfil</a></li>
                <li>
                  <button
                    type="button"
                    className="sitio-btn-principal"
                    disabled={cerrandoSesion}
                    onClick={cerrarSesion}
                  >
                    {cerrandoSesion ? "Cerrando sesión..." : "Cerrar sesión"}
                  </button>
                </li>
              </>
            ) : (
              !cargandoSesion && (
                <li><a href="/login" onClick={cerrarMenu}>Iniciar sesión</a></li>
              )
            )}
          </ul>
        </nav>
      </div>

      {errorSesion && (
        <p className="sitio-contenedor sitio-mensaje-error" role="alert">
          {errorSesion}
        </p>
      )}
    </header>
  );
}

export default EncabezadoSitio;
