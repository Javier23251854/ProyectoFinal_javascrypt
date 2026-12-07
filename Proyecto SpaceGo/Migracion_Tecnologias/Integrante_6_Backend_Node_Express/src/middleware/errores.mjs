export function manejarErrores(error, req, res, next) {
  if (res.headersSent) {
    return next(error);
  }

  console.error('Error en SpaceGo Backend Express:', error);

  res.status(error.statusCode || 500).json({
    mensaje: 'Ocurrió un error interno en el servidor.',
  });
}
