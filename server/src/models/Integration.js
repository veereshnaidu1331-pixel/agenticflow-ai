const mongoose = require('mongoose');
const { createModel } = require('./modelHelper');

const integrationSchema = new mongoose.Schema({
  owner: { type: mongoose.Schema.Types.Mixed, required: true },
  provider: {
    type: String,
    enum: ['gmail', 'slack', 'google-sheets', 'discord', 'openrouter', 'gemini'],
    required: true,
  },
  isConnected: { type: Boolean, default: false },
  scopes: { type: [String], default: [] },
  encryptedTokens: { type: String, default: null },
  metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
  expiresAt: { type: Date, default: null },
}, { timestamps: true });

let MongooseIntegration = null;
try {
  MongooseIntegration = mongoose.models.Integration || mongoose.model('Integration', integrationSchema);
} catch (e) {}

module.exports = createModel('integrations', MongooseIntegration);
