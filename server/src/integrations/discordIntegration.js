const axios = require('axios');
const BaseIntegration = require('./baseIntegration');
const config = require('../config/env');

class DiscordIntegration extends BaseIntegration {
  constructor() {
    super('discord', 'Discord');
    this.clientId = config.discordClientId;
    this.clientSecret = config.discordClientSecret;
    this.redirectUri = config.discordRedirectUri;
    this.scopes = ['bot', 'identify', 'webhook.incoming'];
  }

  getAuthUrl(state = '') {
    if (!this.clientId) {
      return `${config.clientUrl}/integrations?mock_oauth=discord&state=${encodeURIComponent(state)}`;
    }
    const rootUrl = 'https://discord.com/api/oauth2/authorize';
    const params = new URLSearchParams({
      client_id: this.clientId,
      permissions: '2048', // Send messages permission
      scope: this.scopes.join(' '),
      redirect_uri: this.redirectUri,
      response_type: 'code',
      state: state || 'discord_auth',
    });
    return `${rootUrl}?${params.toString()}`;
  }

  async handleCallback(code, query = {}) {
    if (!this.clientId || !this.clientSecret || code === 'mock_code') {
      return {
        accessToken: `mock_discord_token_${Date.now()}`,
        refreshToken: `mock_discord_refresh_${Date.now()}`,
        expiresAt: new Date(Date.now() + 86400 * 7 * 1000),
        scopes: this.scopes,
        metadata: {
          guildName: 'Agentflow Ops Guild',
          channelId: '123456789012345678',
          provider: 'discord',
        },
      };
    }

    const response = await axios.post(
      'https://discord.com/api/v10/oauth2/token',
      new URLSearchParams({
        client_id: this.clientId,
        client_secret: this.clientSecret,
        grant_type: 'authorization_code',
        code,
        redirect_uri: this.redirectUri,
      }).toString(),
      { headers: { 'Content-Type': 'application/x-www-form-urlencoded' } }
    );

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresAt: new Date(Date.now() + response.data.expires_in * 1000),
      scopes: (response.data.scope || '').split(' '),
      metadata: {
        guildId: response.data.guild?.id,
        webhookUrl: response.data.webhook?.url,
        provider: 'discord',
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
      return { valid: false, message: 'No Discord credentials found.' };
    }
    return { valid: true, message: 'Discord integration ready.' };
  }

  async executeAction(action, payload, credentials) {
    if (!credentials || !credentials.accessToken) {
      throw new Error('INTEGRATION_NOT_CONNECTED');
    }

    const { content = '', webhookUrl, channelId, embeds } = payload || {};
    const text = content || payload.message || 'Agentflow Automation Alert';

    if (credentials.accessToken.startsWith('mock_')) {
      return {
        success: true,
        messageId: `discord_msg_${Date.now()}`,
        content: text,
        status: 'SENT_MOCK',
      };
    }

    const targetWebhook = webhookUrl || credentials.metadata?.webhookUrl;
    if (targetWebhook) {
      const response = await axios.post(targetWebhook, {
        content: text,
        embeds: embeds || undefined,
      });
      return { success: true, status: response.status };
    }

    if (channelId && credentials.accessToken) {
      const response = await axios.post(
        `https://discord.com/api/v10/channels/${channelId}/messages`,
        { content: text, embeds: embeds || undefined },
        { headers: { Authorization: `Bot ${credentials.accessToken}` } }
      );
      return { success: true, messageId: response.data.id };
    }

    throw new Error('Missing Discord webhook URL or bot channel target');
  }
}

module.exports = new DiscordIntegration();
