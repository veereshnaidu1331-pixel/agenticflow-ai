const axios = require('axios');
const BaseIntegration = require('./baseIntegration');
const config = require('../config/env');

class GmailIntegration extends BaseIntegration {
  constructor() {
    super('gmail', 'Gmail');
    this.clientId = config.googleClientId;
    this.clientSecret = config.googleClientSecret;
    this.redirectUri = config.googleRedirectUri;
    this.scopes = [
      'https://www.googleapis.com/auth/gmail.send',
      'https://www.googleapis.com/auth/gmail.readonly',
      'https://www.googleapis.com/auth/userinfo.email',
    ];
  }

  getAuthUrl(state = '') {
    if (!this.clientId) {
      // Mock OAuth URL for local development when credentials are not yet configured
      return `${config.clientUrl}/integrations?mock_oauth=gmail&state=${encodeURIComponent(state)}`;
    }
    const rootUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: this.scopes.join(' '),
      access_type: 'offline',
      prompt: 'consent',
      state: state || 'gmail_auth',
    });
    return `${rootUrl}?${params.toString()}`;
  }

  async handleCallback(code, query = {}) {
    if (!this.clientId || !this.clientSecret || code === 'mock_code') {
      // Simulated OAuth handshake for zero-config local testing
      return {
        accessToken: `mock_gmail_access_token_${Date.now()}`,
        refreshToken: `mock_gmail_refresh_token_${Date.now()}`,
        expiresAt: new Date(Date.now() + 3600 * 1000),
        scopes: this.scopes,
        metadata: {
          email: 'operator@agentflow.ai',
          name: 'Agentflow Operator',
          provider: 'gmail',
        },
      };
    }

    const tokenUrl = 'https://oauth2.googleapis.com/token';
    const response = await axios.post(tokenUrl, {
      code,
      client_id: this.clientId,
      client_secret: this.clientSecret,
      redirect_uri: this.redirectUri,
      grant_type: 'authorization_code',
    });

    const { access_token, refresh_token, expires_in } = response.data;
    
    // Fetch user info for metadata
    let email = 'operator@gmail.com';
    try {
      const userinfo = await axios.get('https://www.googleapis.com/oauth2/v2/userinfo', {
        headers: { Authorization: `Bearer ${access_token}` },
      });
      email = userinfo.data.email || email;
    } catch (e) {}

    return {
      accessToken: access_token,
      refreshToken: refresh_token,
      expiresAt: new Date(Date.now() + (expires_in || 3600) * 1000),
      scopes: this.scopes,
      metadata: { email, provider: 'gmail' },
    };
  }

  async refreshCredentials(tokens) {
    if (!tokens.refreshToken || tokens.refreshToken.startsWith('mock_')) {
      return {
        accessToken: `mock_gmail_refreshed_${Date.now()}`,
        expiresAt: new Date(Date.now() + 3600 * 1000),
      };
    }

    const tokenUrl = 'https://oauth2.googleapis.com/token';
    const response = await axios.post(tokenUrl, {
      client_id: this.clientId,
      client_secret: this.clientSecret,
      refresh_token: tokens.refreshToken,
      grant_type: 'refresh_token',
    });

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token || tokens.refreshToken,
      expiresAt: new Date(Date.now() + (response.data.expires_in || 3600) * 1000),
    };
  }

  async testConnection(credentials) {
    if (!credentials || !credentials.accessToken) {
      return { valid: false, message: 'No access token provided.' };
    }
    if (credentials.accessToken.startsWith('mock_')) {
      return { valid: true, message: 'Gmail integration is active (Simulation mode).' };
    }
    try {
      await axios.get('https://www.googleapis.com/gmail/v1/users/me/profile', {
        headers: { Authorization: `Bearer ${credentials.accessToken}` },
      });
      return { valid: true, message: 'Connected to Gmail API.' };
    } catch (err) {
      return { valid: false, message: err.response?.data?.error?.message || err.message };
    }
  }

  async executeAction(action, payload, credentials) {
    if (!credentials || !credentials.accessToken) {
      throw new Error('INTEGRATION_NOT_CONNECTED');
    }

    const { to, subject, body, query = '' } = payload || {};

    if (credentials.accessToken.startsWith('mock_')) {
      if (action === 'send_email') {
        return {
          success: true,
          messageId: `gmail_msg_${Math.random().toString(36).substring(2, 9)}`,
          to: to || 'recipient@example.com',
          subject: subject || 'Automation Notice',
          timestamp: new Date().toISOString(),
          status: 'SENT_MOCK',
        };
      }
      if (action === 'read_emails') {
        return {
          success: true,
          messages: [
            { id: 'msg_001', from: 'alerts@service.com', subject: 'Urgent System Alert', snippet: 'Action required on incident #4092' },
            { id: 'msg_002', from: 'support@customer.com', subject: 'Inquiry', snippet: 'Can we upgrade our tier?' },
          ],
        };
      }
      return { success: true, action, payload };
    }

    // Real Gmail API actions
    if (action === 'send_email') {
      const emailLines = [
        `To: ${to}`,
        `Subject: ${subject || 'Notification'}`,
        'Content-Type: text/html; charset=utf-8',
        'MIME-Version: 1.0',
        '',
        body || '<p>Automation event triggered.</p>',
      ];
      const encodedMessage = Buffer.from(emailLines.join('\r\n')).toString('base64url');

      const response = await axios.post(
        'https://www.googleapis.com/gmail/v1/users/me/messages/send',
        { raw: encodedMessage },
        { headers: { Authorization: `Bearer ${credentials.accessToken}` } }
      );
      return { success: true, messageId: response.data.id, data: response.data };
    }

    throw new Error(`Unsupported Gmail action: ${action}`);
  }
}

module.exports = new GmailIntegration();
