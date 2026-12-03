import type { Alojamiento } from "../models/alojamiento";

// Datos de prueba de SpaceGo (basados en db.json del proyecto original).
// Se usan en lugar del backend compartido para poder verificar la página sola.
export const DATOS_PRUEBA: Alojamiento[] = [
  {
    "id": "1",
    "titulo": "Habitación individual amoblada",
    "tipo": "individual",
    "precio": 650,
    "departamento": "Lima",
    "provincia": "Lima",
    "distrito": "San Miguel",
    "imagen": "/Imagenes/depto01-dormitorio-principal.avif",
    "imagenes": [
      "/Imagenes/depto01-dormitorio-principal.avif",
      "/Imagenes/depto01-cocina-vista1.avif",
      "/Imagenes/depto01-sala-comedor.avif"
    ],
    "descripcion": "Habitación privada con baño compartido, wifi y limpieza semanal.",
    "fecha": "2026-08-25",
    "activo": true
  },
  {
    "id": "2",
    "titulo": "Cuarto individual cerca a la universidad",
    "tipo": "individual",
    "precio": 480,
    "departamento": "Lima",
    "provincia": "Lima",
    "distrito": "San Miguel",
    "imagen": "/Imagenes/depto02-dormitorio-secundario.avif",
    "imagenes": [
      "/Imagenes/depto02-dormitorio-secundario.avif",
      "/Imagenes/depto02-cocina-vista.avif",
      "/Imagenes/depto02-cocina.avif"
    ],
    "descripcion": "Ideal para estudiantes, a 10 minutos caminando de la av. La Marina.",
    "fecha": "2026-08-10",
    "activo": true
  },
  {
    "id": "3",
    "titulo": "Habitación individual con balcón",
    "tipo": "individual",
    "precio": 790,
    "departamento": "Lima",
    "provincia": "Lima",
    "distrito": "Pueblo Libre",
    "imagen": "/Imagenes/depto03-balcon-vista.avif",
    "imagenes": [
      "/Imagenes/depto03-balcon-vista.avif",
      "/Imagenes/depto03-dormitorio-suite.avif",
      "/Imagenes/depto03-sala-tv.avif"
    ],
    "descripcion": "Espacio amplio, con balcón propio e internet de alta velocidad.",
    "fecha": "2026-08-28",
    "activo": true
  },
  {
    "id": "4",
    "titulo": "Espacio para pareja en San Miguel",
    "tipo": "pareja",
    "precio": 950,
    "departamento": "Lima",
    "provincia": "Lima",
    "distrito": "San Miguel",
    "imagen": "/Imagenes/depto06-dormitorio-matrimonial.avif",
    "imagenes": [
      "/Imagenes/depto06-dormitorio-matrimonial.avif",
      "/Imagenes/depto06-living-room.avif",
      "/Imagenes/depto06-sala-comedor.avif"
    ],
    "descripcion": "Ambiente cómodo con baño propio, cocina compartida y cochera.",
    "fecha": "2026-08-15",
    "activo": true
  },
  {
    "id": "5",
    "titulo": "Cuarto matrimonial en Miraflores",
    "tipo": "pareja",
    "precio": 1300,
    "departamento": "Lima",
    "provincia": "Lima",
    "distrito": "Miraflores",
    "imagen": "/Imagenes/depto09-dormitorio.avif",
    "imagenes": [
      "/Imagenes/depto09-dormitorio.avif",
      "/Imagenes/depto09-comedor.avif",
      "/Imagenes/depto09-principal.avif"
    ],
    "descripcion": "A pocas cuadras del malecón, incluye servicios básicos.",
    "fecha": "2026-07-30",
    "activo": true
  },
  {
    "id": "6",
    "titulo": "Minidepartamento independiente",
    "tipo": "minidepa",
    "precio": 1100,
    "departamento": "Lima",
    "provincia": "Lima",
    "distrito": "San Miguel",
    "imagen": "/Imagenes/depto01-sala-comedor.avif",
    "imagenes": [
      "/Imagenes/depto01-sala-comedor.avif",
      "/Imagenes/depto01-cocina-vista1.avif",
      "/Imagenes/depto01-dormitorio-principal.avif"
    ],
    "descripcion": "Sala-comedor, un dormitorio y cocina propia. Ingreso independiente.",
    "fecha": "2026-08-22",
    "activo": true
  },
  {
    "id": "7",
    "titulo": "Minidepartamento amoblado en Surco",
    "tipo": "minidepa",
    "precio": 1450,
    "departamento": "Lima",
    "provincia": "Lima",
    "distrito": "Surco",
    "imagen": "/Imagenes/depto04-sala-estar.avif",
    "imagenes": [
      "/Imagenes/depto04-sala-estar.avif",
      "/Imagenes/depto04-dormitorio.avif",
      "/Imagenes/depto04-pasillo-distribucion.avif"
    ],
    "descripcion": "Totalmente amoblado, con seguridad las 24 horas.",
    "fecha": "2026-08-05",
    "activo": true
  },
  {
    "id": "8",
    "titulo": "Departamento de 2 habitaciones",
    "tipo": "departamento",
    "precio": 2200,
    "departamento": "Lima",
    "provincia": "Lima",
    "distrito": "San Borja",
    "imagen": "/Imagenes/depto06-living-room.avif",
    "imagenes": [
      "/Imagenes/depto06-living-room.avif",
      "/Imagenes/depto06-dormitorio-matrimonial.avif",
      "/Imagenes/depto06-sala-comedor.avif"
    ],
    "descripcion": "Departamento completo, dos baños y cochera incluida.",
    "fecha": "2026-08-18",
    "activo": true
  },
  {
    "id": "9",
    "titulo": "Departamento familiar en Los Olivos",
    "tipo": "departamento",
    "precio": 1800,
    "departamento": "Lima",
    "provincia": "Lima",
    "distrito": "Los Olivos",
    "imagen": "/Imagenes/depto07-sala-amplia.avif",
    "imagenes": [
      "/Imagenes/depto07-sala-amplia.avif",
      "/Imagenes/depto07-cocina-encimera.avif",
      "/Imagenes/depto07-pasillo-entrada.avif"
    ],
    "descripcion": "Tres dormitorios, ideal para compartir entre varias personas.",
    "fecha": "2026-06-12",
    "activo": false
  },
  {
    "id": "10",
    "titulo": "Habitación individual en Cercado",
    "tipo": "individual",
    "precio": 420,
    "departamento": "Arequipa",
    "provincia": "Arequipa",
    "distrito": "Cercado",
    "imagen": "/Imagenes/depto08-dormitorio-visitas.avif",
    "imagenes": [
      "/Imagenes/depto08-dormitorio-visitas.avif",
      "/Imagenes/depto08-sala-iluminada.avif",
      "/Imagenes/depto08-terraza-balcon.avif"
    ],
    "descripcion": "Cerca a la plaza de armas, incluye agua y luz.",
    "fecha": "2026-07-20",
    "activo": true
  },
  {
    "id": "11",
    "titulo": "Minidepartamento en Yanahuara",
    "tipo": "minidepa",
    "precio": 980,
    "departamento": "Arequipa",
    "provincia": "Arequipa",
    "distrito": "Yanahuara",
    "imagen": "/Imagenes/depto05-cocina-lineal.avif",
    "imagenes": [
      "/Imagenes/depto05-cocina-lineal.avif",
      "/Imagenes/depto05-comedor-principal.avif",
      "/Imagenes/depto05-comedor.avif"
    ],
    "descripcion": "Vista a la campiña, cocina y baño propios.",
    "fecha": "2026-08-01",
    "activo": true
  },
  {
    "id": "12",
    "titulo": "Espacio para pareja en Wanchaq",
    "tipo": "pareja",
    "precio": 750,
    "departamento": "Cusco",
    "provincia": "Cusco",
    "distrito": "Wanchaq",
    "imagen": "/Imagenes/depto04-dormitorio.avif",
    "imagenes": [
      "/Imagenes/depto04-dormitorio.avif",
      "/Imagenes/depto04-pasillo-distribucion.avif",
      "/Imagenes/depto04-sala-estar.avif"
    ],
    "descripcion": "Habitación amplia con calefacción y baño privado.",
    "fecha": "2026-06-28",
    "activo": false
  },
  {
    "id": "13",
    "titulo": "Habitación individual en Cusco centro",
    "tipo": "individual",
    "precio": 560,
    "departamento": "Cusco",
    "provincia": "Cusco",
    "distrito": "Cusco",
    "imagen": "/Imagenes/depto09-principal.avif",
    "imagenes": [
      "/Imagenes/depto09-principal.avif",
      "/Imagenes/depto09-comedor.avif",
      "/Imagenes/depto09-dormitorio.avif"
    ],
    "descripcion": "A dos cuadras de la plaza principal, agua caliente todo el día.",
    "fecha": "2026-08-30",
    "activo": true
  }
];
