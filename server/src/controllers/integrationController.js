const integrationService = require('../services/integrationService');
const config = require('../config/env');

async function listIntegrations(req, res, next) {
  try {
    const userId = req.user.id;
    const list = await integrationService.listUserIntegrations(userId);
    return res.status(200).json({ success: true, data: list });
  } catch (err) {
    next(err);
  }
}

async function getStatus(req, res, next) {
  try {
    const userId = req.user.id;
    const status = await integrationService.getIntegrationStatus(userId);
    return res.status(200).json({ success: true, data: status });
  } catch (err) {
    next(err);
  }
}

async function startOAuth(req, res, next) {
  try {
    const { provider } = req.params;
    const userId = req.user ? req.user.id : (req.query.userId || '');
    const state = JSON.stringify({ userId, provider, ts: Date.now() });
    const authUrl = integrationService.startOAuth(provider, Buffer.from(state).toString('base64'));
    
    if (req.headers.accept && req.headers.accept.includes('application/json')) {
      return res.status(200).json({ success: true, url: authUrl });
    }
    return res.redirect(authUrl);
  } catch (err) {
    next(err);
  }
}

async function handleCallback(req, res, next) {
  try {
    const { provider } = req.params;
    const { code, state, error } = req.query;

    if (error) {
      return res.redirect(`${config.clientUrl}/integrations?error=${encodeURIComponent(error)}`);
    }

    let userId = req.user ? req.user.id : null;
    if (!userId && state) {
      try {
        const decodedState = JSON.parse(Buffer.from(state, 'base64').toString('utf8'));
        userId = decodedState.userId;
      } catch (e) {}
    }

    if (!userId) {
      // Fallback: take from cookie or mock query
      userId = req.query.userId || 'system_default_user';
    }

    await integrationService.handleOAuthCallback(provider, code || 'mock_code', req.query, userId);
    return res.redirect(`${config.clientUrl}/integrations?connected=${provider}`);
  } catch (err) {
    console.error('[OAuth Callback Error]:', err);
    return res.redirect(`${config.clientUrl}/integrations?error=${encodeURIComponent(err.message)}`);
  }
}

async function saveManual(req, res, next) {
  try {
    const userId = req.user.id;
    const { provider, credentials, metadata } = req.body;
    const result = await integrationService.saveManualIntegration(userId, provider, credentials, metadata);
    return res.status(200).json({
      success: true,
      message: `${provider} credentials saved successfully.`,
      data: { provider: result.provider, isConnected: result.isConnected },
    });
  } catch (err) {
    next(err);
  }
}

async function disconnect(req, res, next) {
  try {
    const userId = req.user.id;
    const { provider } = req.params;
    const result = await integrationService.disconnectIntegration(userId, provider);
    return res.status(200).json({ success: true, data: result });
  } catch (err) {
    next(err);
  }
}

function oauthError(req, res) {
  const { message = 'OAuth authentication failed.' } = req.query;
  return res.status(400).json({ success: false, error: 'OAUTH_ERROR', message });
}

module.exports = {
  listIntegrations,
  getStatus,
  startOAuth,
  handleCallback,
  saveManual,
  disconnect,
  oauthError,
};
