// Encabezado simple de SpaceGo (solo para presentar la página de forma independiente)
function EncabezadoSitio() {
  return (
    <header className="sitio-header">
      <div className="sitio-contenedor sitio-navbar">
        <img src="/Imagenes/logo-cuarto.png" alt="SpaceGo" className="sitio-logo" />
        <span className="sitio-seccion">Administrar publicaciones</span>
      </div>
    </header>
  );
}

export default EncabezadoSitio;
