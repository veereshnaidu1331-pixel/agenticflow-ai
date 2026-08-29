/**
 * Recovery Agent
 * Classifies runtime errors and determines whether to retry with exponential backoff or escalate.
 */
class RecoveryAgent {
  constructor() {
    this.name = 'recovery';
    this.MAX_RETRIES = 3;
    this.BASE_BACKOFF_MS = 1000;
  }

  /**
   * Evaluates an execution failure and dictates recovery strategy
   * @param {Error|object} error 
   * @param {object} context 
   * @param {number} attempt 
   * @returns {{ classification: string, action: 'RETRY_WITH_BACKOFF'|'ESCALATE', backoffMs: number, reason: string }}
   */
  async handleFailure(error, context = {}, attempt = 0) {
    const errorMsg = (error?.message || String(error || '')).toLowerCase();
    const errorCode = error?.code || error?.error || '';

    let classification = 'TRANSIENT';

    if (errorMsg.includes('auth') || errorMsg.includes('token') || errorMsg.includes('unauthorized') || errorMsg.includes('401') || errorCode === 'AUTH_EXPIRED') {
      classification = 'AUTH_EXPIRED';
    } else if (errorMsg.includes('missing') || errorMsg.includes('validation') || error?.missingFields?.length > 0) {
      classification = 'MISSING_FIELDS';
    } else if (errorMsg.includes('rate') || errorMsg.includes('429') || errorMsg.includes('quota')) {
      classification = 'RATE_LIMIT';
    } else if (errorMsg.includes('econnrefused') || errorMsg.includes('timeout') || errorMsg.includes('network')) {
      classification = 'TRANSIENT';
    } else if (errorMsg.includes('500') || errorMsg.includes('api') || errorMsg.includes('bad gateway')) {
      classification = 'API_FAILURE';
    }

    // Determine Action
    const isFatal = classification === 'AUTH_EXPIRED' || classification === 'MISSING_FIELDS';
    const hasRetriesLeft = attempt < this.MAX_RETRIES;

    if (!isFatal && hasRetriesLeft) {
      const backoffMs = Math.min(this.BASE_BACKOFF_MS * Math.pow(2, attempt), 10000);
      return {
        classification,
        action: 'RETRY_WITH_BACKOFF',
        backoffMs,
        attempt: attempt + 1,
        maxRetries: this.MAX_RETRIES,
        reason: `Classified as ${classification}. Scheduling retry ${attempt + 1}/${this.MAX_RETRIES} in ${backoffMs}ms.`,
      };
    }

    return {
      classification,
      action: 'ESCALATE',
      backoffMs: 0,
      attempt,
      maxRetries: this.MAX_RETRIES,
      reason: isFatal
        ? `Fatal error category ${classification} detected. Operator intervention required.`
        : `Maximum retry limit (${this.MAX_RETRIES}) reached. Escalating to human operator.`,
    };
  }
}

module.exports = new RecoveryAgent();
