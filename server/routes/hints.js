const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const Assignment = require('../models/Assignment');
const { body, validationResult } = require('express-validator');

let genAI = null;
let model = null;

if (process.env.GEMINI_API_KEY) {
  genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  model = genAI.getGenerativeModel({
    model: 'gemini-2.5-flash',
  });
}
router.post('/',
  body('assignmentId').isMongoId().withMessage('Valid assignment ID is required'),
  body('userQuery').optional().trim(),
  async (req, res) => {
    try {
      const errors = validationResult(req);
      if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
      }

      const { assignmentId, userQuery } = req.body;

      const assignment = await Assignment.findById(assignmentId);
      if (!assignment) {
        return res.status(404).json({ error: 'Assignment not found' });
      }

      const tableSchemasText = assignment.tableSchemas.map(table => {
        return `Table: ${table.tableName}\nSchema: ${table.schema}\n`;
      }).join('\n');

      const prompt = `You are a helpful SQL tutor. Your role is to provide GUIDANCE and HINTS to help students learn, NOT to give complete solutions.

Assignment Question: ${assignment.question}

Requirements: ${assignment.requirements.join(', ')}

Table Schemas:
${tableSchemasText}

${userQuery ? `Student's current query attempt:\n${userQuery}\n\n` : ''}

IMPORTANT INSTRUCTIONS:
1. Provide HINTS and GUIDANCE only, NOT the complete SQL solution
2. Point out what concepts they should consider (e.g., "think about using JOINs", "consider filtering with WHERE")
3. If they have a query, give gentle feedback on what might be missing or incorrect
4. Encourage them to think through the problem step by step
5. DO NOT write the complete SQL query for them
6. Keep your response concise (2-3 sentences maximum)

Provide a helpful hint:`;

      if (!model || !genAI) {
        return res.status(500).json({ 
          error: 'LLM API not configured. Please set GEMINI_API_KEY in environment variables.',
          hint: 'Try thinking about what tables you need to join and what conditions to filter on.'
        });
      }

      const fullPrompt = `You are a helpful SQL tutor that provides hints and guidance, not complete solutions. Always encourage learning through discovery.

${prompt}`;

      const result = await model.generateContent(fullPrompt);
      const response = await result.response;
      const hint = response.text().trim();

      res.json({
        success: true,
        hint: hint
      });
    } catch (error) {
      console.error('Hint generation error:', error);
      
      if (error.message && (error.message.includes('API key') || error.message.includes('API_KEY'))) {
        return res.status(500).json({ 
          error: 'LLM API not configured. Please set GEMINI_API_KEY in environment variables.',
          hint: 'Try thinking about what tables you need to join and what conditions to filter on.'
        });
      }

      res.status(500).json({ 
        error: 'Failed to generate hint', 
        message: error.message,
        hint: 'Consider reviewing the table schemas and thinking about which columns you need to select and how to join the tables.'
      });
    }
  }
);

module.exports = router;

