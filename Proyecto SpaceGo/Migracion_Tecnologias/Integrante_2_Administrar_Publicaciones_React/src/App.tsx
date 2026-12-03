import NotificacionProvider from "./context/NotificacionProvider";
import EncabezadoSitio from "./components/EncabezadoSitio";
import PieSitio from "./components/PieSitio";
import AdministrarPublicaciones from "./pages/AdministrarPublicaciones";

export default function App() {
  return (
    // El Provider de notificaciones (Context) envuelve toda la página
    <NotificacionProvider>
      <div className="app">
        <EncabezadoSitio />
        <main className="contenido-principal">
          <AdministrarPublicaciones />
        </main>
        <PieSitio />
      </div>
    </NotificacionProvider>
  );
}
