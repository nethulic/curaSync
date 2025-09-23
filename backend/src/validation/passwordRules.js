// backend/src/validation/passwordRules.js
import Joi from 'joi';

// ≥8 chars, at least 1 upper, 1 lower, 1 digit, 1 special
export const passwordComplex = Joi.string()
  .min(8).max(64)
  .pattern(/(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^\w\s])/)
  .messages({
    'string.pattern.base':
      'Password must contain upper, lower, number, and special character.'
  });
