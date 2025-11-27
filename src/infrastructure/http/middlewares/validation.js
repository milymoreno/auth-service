/**
 * Validation Middleware
 * Validación de datos de entrada usando Joi
 */

const Joi = require('joi');

/**
 * Schema de validación para registro
 */
const registrationSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email debe ser válido',
    'any.required': 'Email es requerido',
  }),

  password: Joi.string().min(8).required().messages({
    'string.min': 'Password debe tener al menos 8 caracteres',
    'any.required': 'Password es requerido',
  }),

  name: Joi.string().min(2).max(100).required().messages({
    'string.min': 'Nombre debe tener al menos 2 caracteres',
    'string.max': 'Nombre no puede exceder 100 caracteres',
    'any.required': 'Nombre es requerido',
  }),
});

/**
 * Schema de validación para login
 */
const loginSchema = Joi.object({
  email: Joi.string().email().required().messages({
    'string.email': 'Email debe ser válido',
    'any.required': 'Email es requerido',
  }),

  password: Joi.string().required().messages({
    'any.required': 'Password es requerido',
  }),
});

/**
 * Middleware para validar registro
 */
function validateRegistration(req, res, next) {
  const { error } = registrationSchema.validate(req.body, {
    abortEarly: false, // Retornar todos los errores
  });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return res.status(400).json({
      success: false,
      error: 'Validación fallida',
      details: errors,
    });
  }

  next();
}

/**
 * Middleware para validar login
 */
function validateLogin(req, res, next) {
  const { error } = loginSchema.validate(req.body, {
    abortEarly: false,
  });

  if (error) {
    const errors = error.details.map((detail) => detail.message);
    return res.status(400).json({
      success: false,
      error: 'Validación fallida',
      details: errors,
    });
  }

  next();
}

module.exports = {
  validateRegistration,
  validateLogin,
  registrationSchema,
  loginSchema,
};
