/**
 * Validation Agent
 * Verifies required output fields and ensures data integrity across execution transitions.
 */
class ValidationAgent {
  constructor() {
    this.name = 'validation';
  }

  /**
   * Validates the output of an executed node
   * @param {object} node 
   * @param {object} executionResult 
   * @returns {{ isValid: boolean, missingFields: Array, errors: Array, message: string }}
   */
  async validate(node, executionResult) {
    const missingFields = [];
    const errors = [];

    if (!executionResult || typeof executionResult !== 'object') {
      return {
        isValid: false,
        missingFields: ['output'],
        errors: ['Execution agent returned null or non-object result.'],
        message: 'Validation failed: Empty execution payload.',
      };
    }

    const { output, nodeType } = executionResult;

    if (!output) {
      missingFields.push('output');
      errors.push('Missing node output data block.');
    }

    // Specific node type validations
    if (nodeType === 'gmail') {
      if (!output.messageId && !output.messages && !output.success) {
        missingFields.push('messageId');
        errors.push('Gmail action did not return a valid message confirmation ID.');
      }
    } else if (nodeType === 'slack') {
      if (!output.ts && !output.success) {
        missingFields.push('ts');
        errors.push('Slack delivery confirmation missing timestamp receipt.');
      }
    } else if (nodeType === 'google_sheets') {
      if (!output.spreadsheetId && !output.updatedRows && !output.values && !output.success) {
        missingFields.push('spreadsheetId');
        errors.push('Google Sheets operation missing target spreadsheet confirmation.');
      }
    }

    const isValid = errors.length === 0;

    return {
      isValid,
      missingFields,
      errors,
      message: isValid
        ? `Node ${node.id} (${node.data?.label || nodeType}) output validated successfully.`
        : `Validation warning for ${node.id}: ${errors.join('; ')}`,
      validatedFieldsCount: Object.keys(output || {}).length,
    };
  }
}

module.exports = new ValidationAgent();
