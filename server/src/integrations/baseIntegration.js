/**
 * Base abstract class for all third-party integrations
 */
class BaseIntegration {
  constructor(name, displayName) {
    if (this.constructor === BaseIntegration) {
      throw new Error('Abstract class BaseIntegration cannot be instantiated directly.');
    }
    this.name = name;
    this.displayName = displayName;
  }

  /**
   * Generates the OAuth authorization redirect URL
   * @param {string} state 
   * @returns {string}
   */
  getAuthUrl(state) {
    throw new Error(`getAuthUrl() not implemented for ${this.name}`);
  }

  /**
   * Handles the OAuth callback and exchanges auth code for token payload
   * @param {string} code 
   * @param {object} query 
   * @returns {Promise<{accessToken, refreshToken, expiresAt, metadata}>}
   */
  async handleCallback(code, query) {
    throw new Error(`handleCallback() not implemented for ${this.name}`);
  }

  /**
   * Refreshes an expired access token using the stored refresh token
   * @param {object} tokens 
   * @returns {Promise<{accessToken, refreshToken, expiresAt}>}
   */
  async refreshCredentials(tokens) {
    throw new Error(`refreshCredentials() not implemented for ${this.name}`);
  }

  /**
   * Performs a lightweight ping / health check to verify credential validity
   * @param {object} credentials 
   * @returns {Promise<{valid: boolean, message: string}>}
   */
  async testConnection(credentials) {
    throw new Error(`testConnection() not implemented for ${this.name}`);
  }

  /**
   * Executes a workflow node action against the integration provider
   * @param {string} action - action identifier e.g. 'send_email', 'post_message'
   * @param {object} payload - action inputs from previous node or config
   * @param {object} credentials - decrypted OAuth or API credentials
   * @returns {Promise<object>}
   */
  async executeAction(action, payload, credentials) {
    throw new Error(`executeAction() not implemented for ${this.name}`);
  }
}

module.exports = BaseIntegration;
