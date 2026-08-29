const mongoose = require('mongoose');
const { createModel } = require('./modelHelper');

const workflowSchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true },
  description: { type: String, default: '' },
  owner: { type: mongoose.Schema.Types.Mixed, required: true },
  status: { type: String, enum: ['draft', 'active', 'paused', 'archived'], default: 'draft' },
  triggerConfig: {
    type: { type: String, default: 'manual' }, // manual, webhook, schedule
    cron: { type: String, default: '' },
    webhookUrl: { type: String, default: '' },
    config: { type: mongoose.Schema.Types.Mixed, default: {} }
  },
  nodes: { type: Array, default: [] },
  edges: { type: Array, default: [] },
  version: { type: Number, default: 1 },
  tags: { type: [String], default: [] },
}, { timestamps: true });

let MongooseWorkflow = null;
try {
  MongooseWorkflow = mongoose.models.Workflow || mongoose.model('Workflow', workflowSchema);
} catch (e) {}

module.exports = createModel('workflows', MongooseWorkflow);
