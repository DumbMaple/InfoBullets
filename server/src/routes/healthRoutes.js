import express from 'express';
import { getHealth, getProviderHealth } from '../controllers/healthController.js';

const router = express.Router();

// GET /api/health - Public health-check endpoint
router.get('/', getHealth);

// GET /api/health/providers - Provider connectivity & quota diagnostics
router.get('/providers', getProviderHealth);

export default router;
