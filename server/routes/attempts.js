const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const QueryAttempt = require('../models/QueryAttempt');
const { body, validationResult } = require('express-validator');

router.post('/',
  auth,
  [
    body('assignmentId').isMongoId().withMessage('Valid assignment ID required'),
    body('query').trim().notEmpty().withMessage('Query is required'),
    body('success').isBoolean().withMessage('Success must be boolean')
  ],
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { assignmentId, query, success, error, rowCount } = req.body;

      const attempt = new QueryAttempt({
        userId: req.user._id,
        assignmentId,
        query,
        success,
        error: error || null,
        rowCount: rowCount || 0
      });

      await attempt.save();

      res.status(201).json({
        success: true,
        attempt: {
          id: attempt._id,
          query: attempt.query,
          success: attempt.success,
          executedAt: attempt.executedAt
        }
      });
    } catch (error) {
      res.status(500).json({ error: 'Failed to save attempt', message: error.message });
    }
  }
);

router.get('/assignment/:assignmentId',
  auth,
  async (req, res) => {
    try {
      const attempts = await QueryAttempt.find({
        userId: req.user._id,
        assignmentId: req.params.assignmentId
      })
        .sort({ executedAt: -1 })
        .limit(50);

      res.json(attempts);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch attempts', message: error.message });
    }
  }
);

router.get('/user',
  auth,
  async (req, res) => {
    try {
      const attempts = await QueryAttempt.find({ userId: req.user._id })
        .populate('assignmentId', 'title difficulty')
        .sort({ executedAt: -1 })
        .limit(100);

      res.json(attempts);
    } catch (error) {
      res.status(500).json({ error: 'Failed to fetch attempts', message: error.message });
    }
  }
);

module.exports = router;

