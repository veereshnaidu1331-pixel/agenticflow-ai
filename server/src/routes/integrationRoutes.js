const express = require('express');
const { body } = require('express-validator');
const integrationController = require('../controllers/integrationController');
const { authMiddleware } = require('../middleware/authMiddleware');
const { handleValidationErrors } = require('../middleware/errorMiddleware');

const router = express.Router();

// GET /api/integrations - List user integrations
router.get('/', authMiddleware, integrationController.listIntegrations);

// GET /api/integrations/status - Provider health status
router.get('/status', authMiddleware, integrationController.getStatus);

// OAuth Start: GET /api/integrations/oauth/:provider/start
router.get('/oauth/:provider/start', integrationController.startOAuth);

// OAuth Callback: GET /api/integrations/oauth/:provider/callback
router.get('/oauth/:provider/callback', integrationController.handleCallback);

// OAuth Error: GET /api/integrations/oauth/error
router.get('/oauth/error', integrationController.oauthError);

// POST /api/integrations - Manual credential setup
router.post(
  '/',
  authMiddleware,
  [
    body('provider').isIn(['gmail', 'slack', 'discord', 'google-sheets', 'openrouter', 'gemini']).withMessage('Invalid integration provider.'),
    body('credentials').notEmpty().withMessage('Credentials payload is required.'),
    handleValidationErrors,
  ],
  integrationController.saveManual
);

// POST /api/integrations/:provider/disconnect
router.post('/:provider/disconnect', authMiddleware, integrationController.disconnect);

module.exports = router;
