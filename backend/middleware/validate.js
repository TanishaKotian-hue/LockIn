const { validationResult } = require('express-validator');

/**
 * runValidation — middleware to check express-validator results.
 * Place after your validator chain: router.post('/route', [...validators], runValidation, controller)
 */
const runValidation = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: 'Validation failed',
      errors: errors.array().map((e) => ({ field: e.path || e.param, message: e.msg })),
    });
  }
  next();
};

module.exports = { runValidation };
