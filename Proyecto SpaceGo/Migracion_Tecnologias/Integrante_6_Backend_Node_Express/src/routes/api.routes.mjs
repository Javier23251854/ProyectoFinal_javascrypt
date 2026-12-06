export function crearApiRoutes(api, { secure = false } = {}) {
  return async (req, res) => {
    const protocolo = secure ? 'https' : 'http';

    const url = new URL(
      req.originalUrl,
      `${protocolo}://${req.headers.host ?? 'localhost'}`
    );

    await api(req, res, url);
  };
}
