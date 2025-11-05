const { z } = require('zod');

function validate(schema) {
  return (req, res, next) => {
    const data = { body: req.body, query: req.query, params: req.params };
    const parsed = schema.safeParse(data);
    if (!parsed.success) {
      return res.status(400).json({ error: 'validation_failed', details: parsed.error.flatten() });
    }
    req.valid = parsed.data;
    next();
  };
}

module.exports = { validate, z };
