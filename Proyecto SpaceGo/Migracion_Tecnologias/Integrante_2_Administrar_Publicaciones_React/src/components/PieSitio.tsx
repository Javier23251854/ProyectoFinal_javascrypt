import { useSesion } from "../hooks/useSesion";

function PieSitio() {
  const { usuario, cargandoSesion } = useSesion();

  return (
    <footer className="sitio-footer">
      <div className="sitio-footer-contenedor">
        <div className="sitio-footer-box">
          <a href="/" className="sitio-footer-logo">
            <img
              src="/Imagenes/logo-cuarto.png"
              alt="Logo SpaceGo"
            />
          </a>
          <p>
            Una plataforma pensada para ayudarte a encontrar
            el espacio que necesitas.
          </p>
        </div>

        <div className="sitio-footer-box">
          <h3>Información</h3>
          <p>
            SpaceGo es una plataforma creada para facilitar
            la búsqueda de espacios de alojamiento de manera
            sencilla, clara y práctica.
          </p>
          <p>
            Conectamos a personas que buscan un lugar donde vivir
            con propietarios que desean publicar sus espacios.
          </p>
        </div>

        <div className="sitio-footer-box">
          <h3>Páginas</h3>
          <ul>
            <li><a href="/">Inicio</a></li>
            <li><a href="/buscar">Buscar alojamiento</a></li>

            {usuario ? (
              <>
                <li><a href="/publicar">Publicar alojamiento</a></li>
                <li><a href="/favoritos">Favoritos</a></li>
                <li><a href="/mi-perfil">Mi perfil</a></li>
                <li>
                  <a
                    href="/administrar-publicaciones"
                    className="sitio-pagina-activa"
                    aria-current="page"
                  >
                    Administrar publicaciones
                  </a>
                </li>
                <li><a href="/centro-ayuda">Centro de ayuda</a></li>
                <li><a href="/comparar-alojamientos">Comparar alojamientos</a></li>
                <li><a href="/mis-solicitudes">Mis solicitudes</a></li>
              </>
            ) : (
              !cargandoSesion && (
                <li><a href="/login">Iniciar sesión</a></li>
              )
            )}
          </ul>
        </div>

        <div className="sitio-footer-box">
          <h3>Contacto</h3>
          <p><span aria-hidden="true">☎</span> +51 987 654 321</p>
          <p><span aria-hidden="true">✉</span> contacto@spacego.pe</p>
          <p><span aria-hidden="true">⌖</span> Perú</p>

          <div className="sitio-redes">
            <a href="#" aria-label="Facebook">f</a>
            <a href="#" aria-label="Instagram">◎</a>
            <a href="#" aria-label="TikTok">♪</a>
          </div>
        </div>
      </div>

      <div className="sitio-footer-bottom">
        <p>© 2026 SpaceGo - Todos los derechos reservados</p>
      </div>
    </footer>
  );
}

export default PieSitio;
