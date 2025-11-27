/**
 * Error Handler Middleware
 * Manejador centralizado de errores
 * Último middleware en la cadena
 */

/**
 * Middleware de manejo de errores
 */
function errorHandler(err, req, res, next) {
  // Log del error para debugging
  console.error('Error:', {
    message: err.message,
    stack: process.env.NODE_ENV === 'development' ? err.stack : undefined,
    path: req.path,
    method: req.method,
  });

  // Errores de validación del dominio
  if (err.message.includes('inválido') || err.message.includes('requerido')) {
    return res.status(400).json({
      success: false,
      error: 'Validación fallida',
      message: err.message,
    });
  }

  // Errores de autenticación
  if (
    err.message.includes('Credenciales') ||
    err.message.includes('Token') ||
    err.message.includes('expirado')
  ) {
    return res.status(401).json({
      success: false,
      error: 'No autorizado',
      message: err.message,
    });
  }

  // Email ya registrado
  if (err.message.includes('ya está registrado')) {
    return res.status(409).json({
      success: false,
      error: 'Conflicto',
      message: err.message,
    });
  }

  // Usuario no encontrado
  if (err.message.includes('no encontrado')) {
    return res.status(404).json({
      success: false,
      error: 'No encontrado',
      message: err.message,
    });
  }

  // Error de base de datos
  if (err.code) {
    return res.status(500).json({
      success: false,
      error: 'Error de base de datos',
      message: 'Error al procesar la solicitud',
    });
  }

  // Error genérico
  res.status(500).json({
    success: false,
    error: 'Error interno del servidor',
    message:
      process.env.NODE_ENV === 'development'
        ? err.message
        : 'Ocurrió un error inesperado',
  });
}

/**
 * Middleware para rutas no encontradas (404)
 */
function notFoundHandler(req, res) {
  res.status(404).json({
    success: false,
    error: 'Ruta no encontrada',
    message: `No se encontró ${req.method} ${req.path}`,
  });
}

module.exports = {
  errorHandler,
  notFoundHandler,
};
