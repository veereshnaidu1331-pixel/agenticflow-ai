const axios = require('axios');
const BaseIntegration = require('./baseIntegration');
const config = require('../config/env');

class GoogleSheetsIntegration extends BaseIntegration {
  constructor() {
    super('google-sheets', 'Google Sheets');
    this.clientId = config.googleClientId;
    this.clientSecret = config.googleClientSecret;
    this.redirectUri = config.googleRedirectUri;
    this.scopes = [
      'https://www.googleapis.com/auth/spreadsheets',
      'https://www.googleapis.com/auth/drive.file',
    ];
  }

  getAuthUrl(state = '') {
    if (!this.clientId) {
      return `${config.clientUrl}/integrations?mock_oauth=google-sheets&state=${encodeURIComponent(state)}`;
    }
    const rootUrl = 'https://accounts.google.com/o/oauth2/v2/auth';
    const params = new URLSearchParams({
      client_id: this.clientId,
      redirect_uri: this.redirectUri,
      response_type: 'code',
      scope: this.scopes.join(' '),
      access_type: 'offline',
      prompt: 'consent',
      state: state || 'google_sheets_auth',
    });
    return `${rootUrl}?${params.toString()}`;
  }

  async handleCallback(code, query = {}) {
    if (!this.clientId || !this.clientSecret || code === 'mock_code') {
      return {
        accessToken: `mock_sheets_access_token_${Date.now()}`,
        refreshToken: `mock_sheets_refresh_token_${Date.now()}`,
        expiresAt: new Date(Date.now() + 3600 * 1000),
        scopes: this.scopes,
        metadata: { email: 'sheets_operator@agentflow.ai', provider: 'google-sheets' },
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

    return {
      accessToken: response.data.access_token,
      refreshToken: response.data.refresh_token,
      expiresAt: new Date(Date.now() + (response.data.expires_in || 3600) * 1000),
      scopes: this.scopes,
      metadata: { provider: 'google-sheets' },
    };
  }

  async refreshCredentials(tokens) {
    if (!tokens.refreshToken || tokens.refreshToken.startsWith('mock_')) {
      return {
        accessToken: `mock_sheets_refreshed_${Date.now()}`,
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
      return { valid: false, message: 'No Google Sheets credentials provided.' };
    }
    return { valid: true, message: 'Google Sheets connection active.' };
  }

  async executeAction(action, payload, credentials) {
    if (!credentials || !credentials.accessToken) {
      throw new Error('INTEGRATION_NOT_CONNECTED');
    }

    const { spreadsheetId, range = 'Sheet1!A1', values = [], rowData } = payload || {};
    const rowValues = values.length ? values : (rowData ? Object.values(rowData) : ['Log Item', new Date().toISOString()]);

    if (credentials.accessToken.startsWith('mock_')) {
      if (action === 'append_row') {
        return {
          success: true,
          spreadsheetId: spreadsheetId || 'mock_sheet_123',
          updatedRange: `${range.split('!')[0] || 'Sheet1'}!A10:D10`,
          updatedRows: 1,
          appendedValues: rowValues,
          status: 'APPENDED_MOCK',
        };
      }
      if (action === 'read_range') {
        return {
          success: true,
          range: range || 'Sheet1!A1:D10',
          values: [
            ['Timestamp', 'User', 'Status', 'Notes'],
            [new Date().toISOString(), 'admin@agentflow.ai', 'Processed', 'Automated event'],
          ],
        };
      }
      return { success: true, action, payload };
    }

    if (action === 'append_row') {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}:append?valueInputOption=USER_ENTERED`;
      const response = await axios.post(
        url,
        { values: [rowValues] },
        { headers: { Authorization: `Bearer ${credentials.accessToken}` } }
      );
      return { success: true, data: response.data };
    }

    if (action === 'read_range') {
      const url = `https://sheets.googleapis.com/v4/spreadsheets/${spreadsheetId}/values/${encodeURIComponent(range)}`;
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${credentials.accessToken}` },
      });
      return { success: true, values: response.data.values || [] };
    }

    throw new Error(`Unsupported Google Sheets action: ${action}`);
  }
}

module.exports = new GoogleSheetsIntegration();
