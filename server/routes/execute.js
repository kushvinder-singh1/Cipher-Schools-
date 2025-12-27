const express = require('express');
const router = express.Router();
const pool = require('../config/database');
const { body, validationResult } = require('express-validator');

const BLOCKED_KEYWORDS = [
  'DROP', 'DELETE', 'TRUNCATE', 'ALTER', 'CREATE', 'INSERT', 'UPDATE',
  'GRANT', 'REVOKE', 'EXEC', 'EXECUTE'
];

function validateQuery(query) {
  if (!query || typeof query !== 'string') {
    return { valid: false, error: 'Query must be a non-empty string' };
  }

  const upperQuery = query.toUpperCase().trim();

  for (const blocked of BLOCKED_KEYWORDS) {
    const regex = new RegExp(`\\b${blocked}\\b`, 'i');
    if (regex.test(query)) {
      return { valid: false, error: `Query contains forbidden keyword: ${blocked}` };
    }
  }
  
  if (query.includes('--') || query.includes('/*') || query.includes('*/')) {
    return { valid: false, error: 'Query contains forbidden SQL comment syntax' };
  }

  if (!upperQuery.startsWith('SELECT')) {
    return { valid: false, error: 'Only SELECT queries are allowed' };
  }

  const trimmedQuery = query.trim();
  const semicolonCount = (trimmedQuery.match(/;/g) || []).length;
  if (semicolonCount > 1 || (semicolonCount === 1 && !trimmedQuery.endsWith(';'))) {
    return { valid: false, error: 'Multiple statements are not allowed' };
  }

  return { valid: true };
}
router.post('/',
  body('query').trim().notEmpty().withMessage('Query is required'),
  body('assignmentId').optional().isMongoId(),
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { query, assignmentId } = req.body;

      const validation = validateQuery(query);
      if (!validation.valid) {
        return res.status(400).json({ error: validation.error });
      }

      const client = await pool.connect();
      try {
        const result = await Promise.race([
          client.query(query),
          new Promise((_, reject) =>
            setTimeout(() => reject(new Error('Query timeout')), 10000)
          )
        ]);

        const response = {
          success: true,
          columns: result.fields.map(f => f.name),
          rows: result.rows,
          rowCount: result.rowCount
        };

        res.json(response);
      } catch (queryError) {
        res.status(400).json({
          success: false,
          error: queryError.message || 'Query execution failed'
        });
      } finally {
        client.release();
      }
    } catch (error) {
      console.error('Execution error:', error);
      res.status(500).json({ error: 'Failed to execute query', message: error.message });
    }
  }
);

module.exports = router;

