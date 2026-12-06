import { useEffect, useMemo, useState } from "react";
import { Search, RefreshCw, MapPin, CalendarDays, MessageSquare, ClipboardList, CircleHelp, XCircle } from "lucide-react";
import type { EstadoSolicitud, Solicitud } from "../models/solicitud";
import { cancelarSolicitud, obtenerMisSolicitudes, restablecerDatosPrueba } from "../services/solicitudesService";

type Filtro = "todas" | EstadoSolicitud;
const etiqueta: Record<EstadoSolicitud, string> = {
  pendiente: "Pendiente", atendida: "Atendida", cancelada: "Cancelada"
};

function fechaLegible(valor: string) {
  const fecha = new Date(valor);
  return Number.isNaN(fecha.getTime()) ? "Fecha no disponible" :
    new Intl.DateTimeFormat("es-PE", { dateStyle: "medium", timeStyle: "short" }).format(fecha);
}

export default function MisSolicitudes() {
  const [solicitudes, setSolicitudes] = useState<Solicitud[]>([]);
  const [filtro, setFiltro] = useState<Filtro>("todas");
  const [busqueda, setBusqueda] = useState("");
  const [cargando, setCargando] = useState(true);
  const [procesando, setProcesando] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState("");

  async function cargar() {
    setCargando(true);
    try { setSolicitudes(await obtenerMisSolicitudes()); setMensaje(""); }
    catch { setMensaje("No se pudieron cargar las solicitudes."); }
    finally { setCargando(false); }
  }

  useEffect(() => { void cargar(); }, []);

  const filtradas = useMemo(() => {
    const termino = busqueda.trim().toLowerCase();
    return solicitudes.filter(item =>
      (filtro === "todas" || item.estado === filtro) &&
      [item.alojamiento, item.categoria, item.mensaje, item.id].join(" ").toLowerCase().includes(termino)
    );
  }, [solicitudes, filtro, busqueda]);

  async function cancelar(item: Solicitud) {
    if (item.estado !== "pendiente") return;
    if (!window.confirm(`¿Deseas cancelar la solicitud ${item.id}?`)) return;
    setProcesando(item.id);
    try {
      const actualizada = await cancelarSolicitud(item.id);
      setSolicitudes(actuales => actuales.map(s => s.id === actualizada.id ? actualizada : s));
      setMensaje("La solicitud fue cancelada correctamente.");
    } catch (error) {
      setMensaje(error instanceof Error ? error.message : "No se pudo cancelar la solicitud.");
    } finally { setProcesando(null); }
  }

  async function reiniciar() {
    if (!window.confirm("Se restaurarán los tres registros de demostración. ¿Continuar?")) return;
    setSolicitudes(await restablecerDatosPrueba());
    setMensaje("Se restauraron los datos de prueba.");
  }

  const pendientes = solicitudes.filter(s => s.estado === "pendiente").length;
  const atendidas = solicitudes.filter(s => s.estado === "atendida").length;

  return (
    <main className="page" id="mis-solicitudes">
      <div className="page-heading">
        <div><span className="eyebrow">TU ACTIVIDAD EN SPACEGO</span><h1>Mis solicitudes</h1>
          <p>Consulta el historial y revisa el estado de tus solicitudes.</p></div>
        <button className="button button-light" onClick={() => void cargar()} disabled={cargando}><RefreshCw size={17}/> Actualizar</button>
      </div>

      <section className="stats" aria-label="Resumen de solicitudes">
        <article className="stat"><span>Total de solicitudes</span><strong>{solicitudes.length}</strong><ClipboardList/></article>
        <article className="stat"><span>Pendientes</span><strong>{pendientes}</strong><span className="stat-dot pending-dot"/></article>
        <article className="stat"><span>Atendidas</span><strong>{atendidas}</strong><span className="stat-dot done-dot"/></article>
      </section>

      <section className="toolbar">
        <label className="search"><Search size={18}/><input value={busqueda} onChange={e => setBusqueda(e.target.value)} placeholder="Buscar por alojamiento, categoría o mensaje..." /></label>
        <select value={filtro} onChange={e => setFiltro(e.target.value as Filtro)} aria-label="Filtrar solicitudes">
          <option value="todas">Todos los estados</option><option value="pendiente">Pendientes</option><option value="atendida">Atendidas</option><option value="cancelada">Canceladas</option>
        </select>
      </section>

      {mensaje && <div className="notice" role="status"><span>{mensaje}</span><button aria-label="Cerrar aviso" onClick={() => setMensaje("")}><XCircle size={17}/></button></div>}

      {cargando ? <div className="empty">Cargando solicitudes...</div> :
        filtradas.length === 0 ? <div className="empty"><CircleHelp size={34}/><h2>No encontramos solicitudes</h2><p>Prueba con otro término o cambia el filtro.</p></div> :
        <section className="list" aria-label="Listado de solicitudes">
          {filtradas.map(item => <article className="request-card" key={item.id}>
            <div className="card-top"><div><span className={`status status-${item.estado}`}>{etiqueta[item.estado]}</span><span className="category">{item.categoria}</span></div><span className="date"><CalendarDays size={15}/>{fechaLegible(item.fecha)}</span></div>
            <h2>{item.alojamiento}</h2>
            <p className="location"><MapPin size={15}/> Solicitud registrada en SpaceGo</p>
            <div className="message"><strong><MessageSquare size={15}/> Mensaje enviado</strong><p>{item.mensaje}</p></div>
            <div className="card-bottom"><small>Código: {item.id}</small>
              {item.estado === "pendiente" && <button className="button button-cancel" onClick={() => void cancelar(item)} disabled={procesando === item.id}>{procesando === item.id ? "Cancelando..." : "Cancelar solicitud"}</button>}
            </div>
          </article>)}
        </section>
      }

      <div className="demo-tools"><span>Datos de prueba almacenados en este navegador.</span><button onClick={() => void reiniciar()}>Restablecer demostración</button></div>
    </main>
  );
}
