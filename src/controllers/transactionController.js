const transactionService = require('../services/transactionService');

class TransactionController {
  async createTransaction(req, res, next) {
    try {
      const userId = req.user.userId;
      const transactionData = req.body;

      const transaction = await transactionService.createTransaction(
        userId,
        transactionData
      );

      res.status(201).json({
        success: true,
        message: 'Transaction created successfully',
        data: transaction
      });
    } catch (error) {
      next(error);
    }
  }

  async getAllTransactions(req, res, next) {
    try {
      const userId = req.user.userId;
      const { type, category, startDate, endDate } = req.query;

      const filters = {
        type,
        category,
        startDate,
        endDate
      };

      const transactions = await transactionService.getAllTransactions(
        userId,
        filters
      );

      res.status(200).json({
        success: true,
        count: transactions.length,
        data: transactions
      });
    } catch (error) {
      next(error);
    }
  }

  async getTransactionById(req, res, next) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      const transaction = await transactionService.getTransactionById(id, userId);

      res.status(200).json({
        success: true,
        data: transaction
      });
    } catch (error) {
      next(error);
    }
  }

  async updateTransaction(req, res, next) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;
      const updateData = req.body;

      const transaction = await transactionService.updateTransaction(
        id,
        userId,
        updateData
      );

      res.status(200).json({
        success: true,
        message: 'Transaction updated successfully',
        data: transaction
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteTransaction(req, res, next) {
    try {
      const userId = req.user.userId;
      const { id } = req.params;

      await transactionService.deleteTransaction(id, userId);

      res.status(200).json({
        success: true,
        message: 'Transaction deleted successfully'
      });
    } catch (error) {
      next(error);
    }
  }

  async getSummary(req, res, next) {
    try {
      const userId = req.user.userId;
      const stats = await transactionService.getTransactionStats(userId);

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  async getMonthlySummary(req, res, next) {
    try {
      const userId = req.user.userId;
      const { year, month } = req.query;

      if (!year || !month) {
        return res.status(400).json({
          success: false,
          message: 'Year and month are required'
        });
      }

      const stats = await transactionService.getMonthlyStats(
        userId,
        parseInt(year),
        parseInt(month)
      );

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }

  async getCategoryStats(req, res, next) {
    try {
      const userId = req.user.userId;
      const stats = await transactionService.getCategoryStats(userId);

      res.status(200).json({
        success: true,
        data: stats
      });
    } catch (error) {
      next(error);
    }
  }
}

module.exports = new TransactionController();
