const axios = require('axios');
const BaseIntegration = require('./baseIntegration');
const config = require('../config/env');

class SlackIntegration extends BaseIntegration {
  constructor() {
    super('slack', 'Slack');
    this.clientId = config.slackClientId;
    this.clientSecret = config.slackClientSecret;
    this.redirectUri = config.slackRedirectUri;
    this.scopes = ['chat:write', 'channels:read', 'incoming-webhook'];
  }

  getAuthUrl(state = '') {
    if (!this.clientId) {
      return `${config.clientUrl}/integrations?mock_oauth=slack&state=${encodeURIComponent(state)}`;
    }
    const rootUrl = 'https://slack.com/oauth/v2/authorize';
    const params = new URLSearchParams({
      client_id: this.clientId,
      scope: this.scopes.join(','),
      redirect_uri: this.redirectUri,
      state: state || 'slack_auth',
    });
    return `${rootUrl}?${params.toString()}`;
  }

  async handleCallback(code, query = {}) {
    if (!this.clientId || !this.clientSecret || code === 'mock_code') {
      return {
        accessToken: `mock_slack_xoxb_${Date.now()}`,
        refreshToken: null,
        expiresAt: null,
        scopes: this.scopes,
        metadata: {
          teamName: 'Agentflow Workspace',
          defaultChannel: '#general',
          provider: 'slack',
        },
      };
    }

    const response = await axios.post('https://slack.com/api/oauth.v2.access', null, {
      params: {
        client_id: this.clientId,
        client_secret: this.clientSecret,
        code,
        redirect_uri: this.redirectUri,
      },
    });

    if (!response.data.ok) {
      throw new Error(`Slack OAuth error: ${response.data.error}`);
    }

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token || null,
      expiresAt: response.data.expires_in ? new Date(Date.now() + response.data.expires_in * 1000) : null,
      scopes: (response.data.scope || '').split(','),
      metadata: {
        teamName: response.data.team?.name,
        teamId: response.data.team?.id,
        botUserId: response.data.bot_user_id,
        incomingWebhook: response.data.incoming_webhook?.url,
        provider: 'slack',
      },
    };
  }

  async refreshCredentials(tokens) {
    return {
      accessToken: tokens.accessToken,
      expiresAt: null,
    };
  }

  async testConnection(credentials) {
    if (!credentials || !credentials.accessToken) {
      return { valid: false, message: 'No Slack access token.' };
    }
    if (credentials.accessToken.startsWith('mock_')) {
      return { valid: true, message: 'Slack integration active (Simulation mode).' };
    }
    try {
      const response = await axios.post('https://slack.com/api/auth.test', null, {
        headers: { Authorization: `Bearer ${credentials.accessToken}` },
      });
      return { valid: response.data.ok, message: response.data.ok ? 'Connected to Slack.' : response.data.error };
    } catch (err) {
      return { valid: false, message: err.message };
    }
  }

  async executeAction(action, payload, credentials) {
    if (!credentials || !credentials.accessToken) {
      throw new Error('INTEGRATION_NOT_CONNECTED');
    }

    const { channel = '#general', message = '', text = '', blocks = null } = payload || {};
    const content = message || text || 'Workflow notification from Agentflow_AI';

    if (credentials.accessToken.startsWith('mock_')) {
      return {
        success: true,
        channel,
        message: content,
        ts: `${Date.now() / 1000}.000100`,
        status: 'SENT_MOCK',
      };
    }

    if (action === 'post_message' || action === 'send_message') {
      const response = await axios.post(
        'https://slack.com/api/chat.postMessage',
        {
          channel,
          text: content,
          blocks: blocks || undefined,
        },
        {
          headers: { Authorization: `Bearer ${credentials.accessToken}` },
        }
      );

      if (!response.data.ok) {
        throw new Error(`Slack API error: ${response.data.error}`);
      }

      return { success: true, ts: response.data.ts, channel: response.data.channel };
    }

    throw new Error(`Unsupported Slack action: ${action}`);
  }
}

module.exports = new SlackIntegration();
