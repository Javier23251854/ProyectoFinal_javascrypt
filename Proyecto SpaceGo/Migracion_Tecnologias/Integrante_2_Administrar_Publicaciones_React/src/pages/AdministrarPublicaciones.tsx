import { useMemo, useState } from "react";

import "./AdministrarPublicaciones.css";

import { useNotificacion } from "../context/NotificacionContext";
import { usePublicaciones } from "../hooks/usePublicaciones";

import TarjetaPublicacion from "../components/TarjetaPublicacion";
import DetallePublicacion from "../components/DetallePublicacion";
import FormularioPublicacion from "../components/FormularioPublicacion";
import ConfirmarEliminar from "../components/ConfirmarEliminar";
import { estaActivo } from "../components/utilidades";

import type { Alojamiento, CamposEditables } from "../models/alojamiento";

type FiltroEstado = "todas" | "activas" | "desactivadas";

function AdministrarPublicaciones() {
  const { notificar } = useNotificacion();

  const {
    publicaciones,
    cargando,
    error,
    recargar,
    editar,
    cambiarEstado,
    eliminar,
    restaurar
  } = usePublicaciones();

  const [busqueda, setBusqueda] = useState("");
  const [filtro, setFiltro] = useState<FiltroEstado>("todas");

  const [verPublicacion, setVerPublicacion] = useState<Alojamiento | null>(null);
  const [editarPublicacion, setEditarPublicacion] = useState<Alojamiento | null>(null);
  const [eliminarPublicacion, setEliminarPublicacion] = useState<Alojamiento | null>(null);

  const [ocupadoId, setOcupadoId] = useState<string | null>(null);
  const [guardando, setGuardando] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [restaurando, setRestaurando] = useState(false);

  // Resumen
  const totalActivas = publicaciones.filter(estaActivo).length;
  const totalDesactivadas = publicaciones.length - totalActivas;

  // Búsqueda + filtro por estado + orden por fecha (más recientes primero)
  const visibles = useMemo(() => {
    const texto = busqueda.trim().toLowerCase();

    return publicaciones
      .filter((a) => {
        if (filtro === "activas" && !estaActivo(a)) return false;
        if (filtro === "desactivadas" && estaActivo(a)) return false;
        if (!texto) return true;

        return (
          a.titulo.toLowerCase().includes(texto) ||
          a.distrito.toLowerCase().includes(texto) ||
          a.provincia.toLowerCase().includes(texto) ||
          a.departamento.toLowerCase().includes(texto)
        );
      })
      .sort((a, b) => b.fecha.localeCompare(a.fecha));
  }, [publicaciones, busqueda, filtro]);

  // Guardar edición
  const guardarEdicion = async (cambios: CamposEditables) => {
    if (!editarPublicacion) return;

    setGuardando(true);

    try {
      await editar(editarPublicacion.id, cambios);
      setEditarPublicacion(null);
      notificar("Publicación actualizada correctamente.");
    } catch (e) {
      console.error(e);
      notificar("No se pudo actualizar la publicación.", "error");
    } finally {
      setGuardando(false);
    }
  };

  // Activar o desactivar
  const alternarEstado = async (a: Alojamiento) => {
    const nuevoEstado = !estaActivo(a);

    setOcupadoId(a.id);

    try {
      await cambiarEstado(a.id, nuevoEstado);
      notificar(nuevoEstado ? "Publicación activada." : "Publicación desactivada.");
    } catch (e) {
      console.error(e);
      notificar("No se pudo cambiar el estado.", "error");
    } finally {
      setOcupadoId(null);
    }
  };

  // Eliminar
  const confirmarEliminacion = async () => {
    if (!eliminarPublicacion) return;

    setEliminando(true);

    try {
      await eliminar(eliminarPublicacion.id);
      setEliminarPublicacion(null);
      notificar("Publicación eliminada.");
    } catch (e) {
      console.error(e);
      notificar("No se pudo eliminar la publicación.", "error");
    } finally {
      setEliminando(false);
    }
  };

  // Datos de prueba: volver a los 13 alojamientos iniciales
  const restaurarDatos = async () => {
    setRestaurando(true);

    try {
      await restaurar();
      setBusqueda("");
      setFiltro("todas");
      notificar("Datos de prueba restaurados.");
    } catch (e) {
      console.error(e);
      notificar("No se pudieron restaurar los datos de prueba.", "error");
    } finally {
      setRestaurando(false);
    }
  };

  // Estados de la pantalla
  if (cargando) {
    return (
      <section className="admin-pagina">
        <div className="admin-estado" role="status">
          <p>Cargando publicaciones...</p>
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className="admin-pagina">
        <div className="admin-estado" role="alert">
          <p>{error}</p>
          <button type="button" className="admin-btn admin-btn-primario" onClick={recargar}>
            Reintentar
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="admin-pagina">
      <header className="admin-encabezado">
        <h1>Administrar publicaciones</h1>
        <p>Visualiza, edita, desactiva o elimina los alojamientos que publicaste.</p>
      </header>

      <div className="admin-resumen">
        <div className="admin-resumen-item">
          <strong data-testid="total">{publicaciones.length}</strong>
          <span>Total</span>
        </div>
        <div className="admin-resumen-item">
          <strong data-testid="activas">{totalActivas}</strong>
          <span>Activas</span>
        </div>
        <div className="admin-resumen-item">
          <strong data-testid="desactivadas">{totalDesactivadas}</strong>
          <span>Desactivadas</span>
        </div>
      </div>

      <div className="admin-herramientas">
        <input
          type="search"
          placeholder="Buscar por título o ubicación"
          aria-label="Buscar publicaciones"
          value={busqueda}
          onChange={(e) => setBusqueda(e.target.value)}
        />

        <select
          aria-label="Filtrar por estado"
          value={filtro}
          onChange={(e) => setFiltro(e.target.value as FiltroEstado)}
        >
          <option value="todas">Todas</option>
          <option value="activas">Activas</option>
          <option value="desactivadas">Desactivadas</option>
        </select>

        <button
          type="button"
          className="admin-btn admin-btn-claro"
          onClick={restaurarDatos}
          disabled={restaurando}
        >
          {restaurando ? "Restaurando..." : "Restaurar datos de prueba"}
        </button>
      </div>

      {visibles.length === 0 ? (
        <div className="admin-estado">
          <p>
            {publicaciones.length === 0
              ? "Aún no tienes publicaciones."
              : "No hay publicaciones que coincidan con tu búsqueda."}
          </p>
        </div>
      ) : (
        <div className="admin-grid">
          {visibles.map((a) => (
            <TarjetaPublicacion
              key={a.id}
              publicacion={a}
              ocupado={ocupadoId === a.id}
              onVer={setVerPublicacion}
              onEditar={setEditarPublicacion}
              onAlternarEstado={alternarEstado}
              onEliminar={setEliminarPublicacion}
            />
          ))}
        </div>
      )}

      {verPublicacion && (
        <DetallePublicacion
          key={verPublicacion.id}
          publicacion={verPublicacion}
          onCerrar={() => setVerPublicacion(null)}
        />
      )}

      {editarPublicacion && (
        <FormularioPublicacion
          key={editarPublicacion.id}
          publicacion={editarPublicacion}
          guardando={guardando}
          onGuardar={guardarEdicion}
          onCancelar={() => setEditarPublicacion(null)}
        />
      )}

      {eliminarPublicacion && (
        <ConfirmarEliminar
          publicacion={eliminarPublicacion}
          eliminando={eliminando}
          onConfirmar={confirmarEliminacion}
          onCancelar={() => setEliminarPublicacion(null)}
        />
      )}
    </section>
  );
}

export default AdministrarPublicaciones;
