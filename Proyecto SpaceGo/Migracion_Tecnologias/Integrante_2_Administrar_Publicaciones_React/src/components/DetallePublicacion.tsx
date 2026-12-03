import { useState } from "react";
import type { Alojamiento } from "../models/alojamiento";
import Modal from "./Modal";
import {
  IMAGEN_POR_DEFECTO,
  estaActivo,
  etiquetaTipo,
  formatearPrecio,
  formatearFecha,
  usarImagenPorDefecto
} from "./utilidades";

interface DetallePublicacionProps {
  publicacion: Alojamiento;
  onCerrar: () => void;
}

function DetallePublicacion({ publicacion, onCerrar }: DetallePublicacionProps) {
  const activo = estaActivo(publicacion);
  const imagenes = publicacion.imagenes.length > 0 ? publicacion.imagenes : [IMAGEN_POR_DEFECTO];
  const [indice, setIndice] = useState(0);

  return (
    <Modal titulo="Detalle de la publicación" onCerrar={onCerrar}>
      <img
        className="admin-detalle-imagen"
        src={imagenes[indice]}
        alt={`${publicacion.titulo} (foto ${indice + 1} de ${imagenes.length})`}
        onError={(e) => usarImagenPorDefecto(e.currentTarget)}
      />

      {imagenes.length > 1 && (
        <div className="admin-miniaturas" aria-label="Imágenes del alojamiento">
          {imagenes.map((src, i) => (
            <button
              key={src}
              type="button"
              className={`admin-miniatura ${i === indice ? "admin-miniatura-activa" : ""}`}
              aria-label={`Ver foto ${i + 1}`}
              aria-pressed={i === indice}
              onClick={() => setIndice(i)}
            >
              <img src={src} alt="" onError={(e) => usarImagenPorDefecto(e.currentTarget)} />
            </button>
          ))}
        </div>
      )}

      <h3 className="admin-detalle-titulo">{publicacion.titulo}</h3>

      <dl className="admin-detalle-datos">
        <div><dt>Tipo</dt><dd>{etiquetaTipo(publicacion.tipo)}</dd></div>
        <div><dt>Precio</dt><dd>{formatearPrecio(publicacion.precio)} / mes</dd></div>
        <div><dt>Departamento</dt><dd>{publicacion.departamento}</dd></div>
        <div><dt>Provincia</dt><dd>{publicacion.provincia}</dd></div>
        <div><dt>Distrito</dt><dd>{publicacion.distrito}</dd></div>
        <div><dt>Publicado</dt><dd>{formatearFecha(publicacion.fecha)}</dd></div>
        <div><dt>Estado</dt><dd>{activo ? "Activa" : "Desactivada"}</dd></div>
      </dl>

      <p className="admin-detalle-descripcion">{publicacion.descripcion}</p>

      <div className="admin-modal-pie">
        <button type="button" className="admin-btn admin-btn-claro" onClick={onCerrar}>
          Cerrar
        </button>
      </div>
    </Modal>
  );
}

export default DetallePublicacion;
