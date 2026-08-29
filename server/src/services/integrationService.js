const Integration = require('../models/Integration');
const { encrypt, decrypt } = require('../utils/encryption');
const gmailIntegration = require('../integrations/gmailIntegration');
const slackIntegration = require('../integrations/slackIntegration');
const discordIntegration = require('../integrations/discordIntegration');
const googleSheetsIntegration = require('../integrations/googleSheetsIntegration');

const PROVIDERS = {
  gmail: gmailIntegration,
  slack: slackIntegration,
  discord: discordIntegration,
  'google-sheets': googleSheetsIntegration,
};

const ALL_PROVIDER_KEYS = ['gmail', 'slack', 'discord', 'google-sheets', 'openrouter', 'gemini'];

async function listUserIntegrations(userId) {
  const existing = await Integration.find({ owner: String(userId) });
  const map = new Map(existing.map(i => [i.provider, i]));

  return ALL_PROVIDER_KEYS.map(provider => {
    const record = map.get(provider);
    return {
      provider,
      name: PROVIDERS[provider]?.displayName || (provider === 'openrouter' ? 'OpenRouter AI' : 'Google Gemini AI'),
      isConnected: record ? record.isConnected : false,
      scopes: record ? record.scopes : [],
      metadata: record ? record.metadata : {},
      expiresAt: record ? record.expiresAt : null,
      updatedAt: record ? record.updatedAt : null,
    };
  });
}

async function getIntegrationStatus(userId) {
  const integrations = await listUserIntegrations(userId);
  const healthReport = {};

  for (const item of integrations) {
    if (!item.isConnected) {
      healthReport[item.provider] = { status: 'DISCONNECTED', message: 'Not configured.' };
      continue;
    }

    const providerHandler = PROVIDERS[item.provider];
    if (!providerHandler) {
      healthReport[item.provider] = { status: 'CONNECTED', message: 'API key configured.' };
      continue;
    }

    try {
      const credentials = await getDecryptedCredentials(userId, item.provider);
      const testResult = await providerHandler.testConnection(credentials);
      healthReport[item.provider] = {
        status: testResult.valid ? 'HEALTHY' : 'ERROR',
        message: testResult.message,
      };
    } catch (err) {
      healthReport[item.provider] = { status: 'ERROR', message: err.message };
    }
  }

  return healthReport;
}

function startOAuth(provider, state = '') {
  const handler = PROVIDERS[provider];
  if (!handler) {
    throw new Error(`Unsupported OAuth provider: ${provider}`);
  }
  return handler.getAuthUrl(state);
}

async function handleOAuthCallback(provider, code, query = {}, userId) {
  const handler = PROVIDERS[provider];
  if (!handler) {
    throw new Error(`Unsupported OAuth provider: ${provider}`);
  }

  const tokenPayload = await handler.handleCallback(code, query);
  const encryptedTokens = encrypt({
    accessToken: tokenPayload.accessToken,
    refreshToken: tokenPayload.refreshToken,
  });

  const filter = { owner: String(userId), provider };
  const existing = await Integration.findOne(filter);

  if (existing) {
    existing.isConnected = true;
    existing.scopes = tokenPayload.scopes || [];
    existing.encryptedTokens = encryptedTokens;
    existing.metadata = tokenPayload.metadata || {};
    existing.expiresAt = tokenPayload.expiresAt;
    await existing.save();
    return existing;
  }

  return await Integration.create({
    owner: String(userId),
    provider,
    isConnected: true,
    scopes: tokenPayload.scopes || [],
    encryptedTokens,
    metadata: tokenPayload.metadata || {},
    expiresAt: tokenPayload.expiresAt,
  });
}

async function saveManualIntegration(userId, provider, credentials, metadata = {}) {
  const encryptedTokens = encrypt(credentials);
  const filter = { owner: String(userId), provider };
  const existing = await Integration.findOne(filter);

  if (existing) {
    existing.isConnected = true;
    existing.encryptedTokens = encryptedTokens;
    existing.metadata = { ...existing.metadata, ...metadata };
    existing.updatedAt = new Date();
    await existing.save();
    return existing;
  }

  return await Integration.create({
    owner: String(userId),
    provider,
    isConnected: true,
    scopes: [],
    encryptedTokens,
    metadata,
  });
}

async function disconnectIntegration(userId, provider) {
  const filter = { owner: String(userId), provider };
  const record = await Integration.findOne(filter);
  if (record) {
    record.isConnected = false;
    record.encryptedTokens = null;
    await record.save();
  }
  return { success: true, provider, isConnected: false };
}

async function getDecryptedCredentials(userId, provider) {
  const record = await Integration.findOne({ owner: String(userId), provider, isConnected: true });
  if (!record || !record.encryptedTokens) {
    throw new Error('INTEGRATION_NOT_CONNECTED');
  }

  const decrypted = decrypt(record.encryptedTokens, true);
  return {
    ...decrypted,
    metadata: record.metadata || {},
  };
}

async function executeIntegrationAction(userId, provider, action, payload) {
  const handler = PROVIDERS[provider];
  if (!handler) {
    throw new Error(`Unsupported provider: ${provider}`);
  }

  let credentials;
  try {
    credentials = await getDecryptedCredentials(userId, provider);
  } catch (err) {
    // If not connected, provide simulated output for smooth local testing if dev environment
    if (process.env.NODE_ENV === 'development' || !process.env.NODE_ENV) {
      console.warn(`[Integration] Provider ${provider} not connected for user ${userId}. Executing in simulation fallback.`);
      credentials = { accessToken: `mock_${provider}_token_dev`, metadata: {} };
    } else {
      throw err;
    }
  }

  return await handler.executeAction(action, payload, credentials);
}

module.exports = {
  listUserIntegrations,
  getIntegrationStatus,
  startOAuth,
  handleOAuthCallback,
  saveManualIntegration,
  disconnectIntegration,
  getDecryptedCredentials,
  executeIntegrationAction,
};
