const mongoose = require('mongoose');

const queryAttemptSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  assignmentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Assignment',
    required: true
  },
  query: {
    type: String,
    required: true
  },
  success: {
    type: Boolean,
    required: true
  },
  error: {
    type: String,
    default: null
  },
  rowCount: {
    type: Number,
    default: 0
  },
  executedAt: {
    type: Date,
    default: Date.now
  }
});

queryAttemptSchema.index({ userId: 1, assignmentId: 1 });
queryAttemptSchema.index({ executedAt: -1 });

module.exports = mongoose.model('QueryAttempt', queryAttemptSchema);

