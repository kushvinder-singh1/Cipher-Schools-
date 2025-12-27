const mongoose = require('mongoose');

const assignmentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    trim: true
  },
  description: {
    type: String,
    required: true
  },
  difficulty: {
    type: String,
    enum: ['Easy', 'Medium', 'Hard'],
    required: true
  },
  question: {
    type: String,
    required: true
  },
  requirements: {
    type: [String],
    default: []
  },
  tableSchemas: {
    type: [{
      tableName: String,
      schema: String,
      sampleData: [mongoose.Schema.Types.Mixed]
    }],
    default: []
  },
  expectedColumns: {
    type: [String],
    default: []
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Assignment', assignmentSchema);

