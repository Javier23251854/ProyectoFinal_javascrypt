import MisSolicitudes from "./pages/MisSolicitudes";

export default function App() {
  return (
    <div className="app-shell">
      <header className="header">
        <div className="navbar">
          <a className="logo" href="/" aria-label="SpaceGo">
            <img src="/Imagenes/logo cuarto.png" alt="SpaceGo" onError={event => {
              event.currentTarget.style.display = "none";
              const fallback = event.currentTarget.nextElementSibling as HTMLElement | null;
              if (fallback) fallback.style.display = "inline";
            }} />
            <span className="logo-fallback">SpaceGo</span>
          </a>
          <nav className="menu" aria-label="Navegación principal">
            <a href="/">Inicio</a>
            <a href="/buscar">Buscar alojamiento</a>
            <a href="/publicar">Publicar alojamiento</a>
            <a href="/favoritos">Favoritos</a>
            <a href="#mis-solicitudes" className="active">Mis solicitudes</a>
          </nav>
        </div>
      </header>
      <main className="contenido-principal"><MisSolicitudes /></main>
      <footer className="sitio-footer">© 2026 SpaceGo · Aplicación independiente de demostración</footer>
    </div>
  );
}
