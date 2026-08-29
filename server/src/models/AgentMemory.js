const mongoose = require('mongoose');
const { createModel } = require('./modelHelper');

const agentMemorySchema = new mongoose.Schema({
  workflowId: { type: mongoose.Schema.Types.Mixed, required: true },
  executionId: { type: mongoose.Schema.Types.Mixed, required: true },
  agentId: { type: String, required: true },
  key: { type: String, required: true },
  value: { type: mongoose.Schema.Types.Mixed, required: true },
  confidenceScore: { type: Number, default: 1.0 },
}, { timestamps: true });

let MongooseAgentMemory = null;
try {
  MongooseAgentMemory = mongoose.models.AgentMemory || mongoose.model('AgentMemory', agentMemorySchema);
} catch (e) {}

module.exports = createModel('agentmemories', MongooseAgentMemory);
