const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const authenticate = require('../middleware/auth');
const analytics = require('../utils/analytics');
const aiHelper = require('../utils/aiHelper');
const cacheService = require('../utils/cacheService');
const userModel = require('../models/userModel');

// All analytics routes are protected
router.use(authenticate);

// Basic summary with caching
router.get('/summary', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const cacheKey = `summary:${userId}`;

    // Check cache first
    const cached = cacheService.get(cacheKey);
    if (cached) {
      return res.status(200).json({
        success: true,
        data: cached,
        cached: true
      });
    }

    // If not cached, compute and cache
    const stats = await require('../services/transactionService').getTransactionStats(userId);
    cacheService.set(cacheKey, stats, 300); // Cache for 5 minutes

    res.status(200).json({
      success: true,
      data: stats,
      cached: false
    });
  } catch (error) {
    next(error);
  }
});

// Monthly summary
router.get('/summary/monthly', transactionController.getMonthlySummary);

// Category statistics
router.get('/categories', transactionController.getCategoryStats);

// Monthly trends
router.get('/trends', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const months = parseInt(req.query.months) || 6;

    const trends = await analytics.getMonthlyTrends(userId, months);

    res.status(200).json({
      success: true,
      data: trends
    });
  } catch (error) {
    next(error);
  }
});

// Top spending categories
router.get('/top-categories', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const type = req.query.type || 'expense';
    const limit = parseInt(req.query.limit) || 5;

    const topCategories = await analytics.getTopCategories(userId, type, limit);

    res.status(200).json({
      success: true,
      data: topCategories
    });
  } catch (error) {
    next(error);
  }
});

// Spending pattern analysis
router.get('/spending-pattern', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const pattern = await analytics.getSpendingPattern(userId);

    res.status(200).json({
      success: true,
      data: pattern
    });
  } catch (error) {
    next(error);
  }
});

// Budget status
router.get('/budget-status', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const user = await userModel.findById(userId);
    
    const status = await analytics.getBudgetStatus(userId, user.budget);

    res.status(200).json({
      success: true,
      data: status
    });
  } catch (error) {
    next(error);
  }
});

// Financial forecast
router.get('/forecast', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const months = parseInt(req.query.months) || 3;

    const forecast = await analytics.getForecast(userId, months);

    res.status(200).json({
      success: true,
      data: forecast
    });
  } catch (error) {
    next(error);
  }
});

// AI-powered savings tips
router.get('/ai/savings-tips', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const tips = await aiHelper.generateSavingsTips(userId);

    res.status(200).json({
      success: true,
      data: tips
    });
  } catch (error) {
    next(error);
  }
});

// Budget suggestion
router.get('/ai/suggest-budget', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const suggestion = await aiHelper.suggestBudget(userId);

    res.status(200).json({
      success: true,
      data: suggestion
    });
  } catch (error) {
    next(error);
  }
});

// Anomaly detection
router.get('/ai/anomalies', async (req, res, next) => {
  try {
    const userId = req.user.userId;
    const anomalies = await aiHelper.detectAnomalies(userId);

    res.status(200).json({
      success: true,
      data: anomalies
    });
  } catch (error) {
    next(error);
  }
});

// Auto-categorize endpoint (for testing)
router.post('/ai/categorize', async (req, res, next) => {
  try {
    const { description } = req.body;
    
    if (!description) {
      return res.status(400).json({
        success: false,
        error: 'Description is required'
      });
    }

    const category = aiHelper.autoCategorize(description);

    res.status(200).json({
      success: true,
      data: { category }
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
