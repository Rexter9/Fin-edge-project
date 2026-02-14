const transactionModel = require('../models/transactionModel');

class TransactionService {
  async createTransaction(userId, transactionData) {
    // Validate required fields
    if (!transactionData.type || !transactionData.category || !transactionData.amount) {
      throw new Error('Type, category, and amount are required');
    }

    // Validate transaction type
    if (!['income', 'expense'].includes(transactionData.type)) {
      throw new Error('Transaction type must be either "income" or "expense"');
    }

    // Validate amount
    const amount = parseFloat(transactionData.amount);
    if (isNaN(amount) || amount <= 0) {
      throw new Error('Amount must be a positive number');
    }

    const transaction = await transactionModel.create({
      ...transactionData,
      userId,
      amount
    });

    return transaction;
  }

  async getAllTransactions(userId, filters = {}) {
    let transactions = await transactionModel.findAll(userId);

    // Apply filters
    if (filters.type) {
      transactions = transactions.filter(t => t.type === filters.type);
    }

    if (filters.category) {
      transactions = transactions.filter(t => t.category === filters.category);
    }

    if (filters.startDate && filters.endDate) {
      transactions = transactions.filter(t => {
        const transactionDate = new Date(t.date);
        return transactionDate >= new Date(filters.startDate) &&
               transactionDate <= new Date(filters.endDate);
      });
    }

    // Sort by date (newest first)
    transactions.sort((a, b) => new Date(b.date) - new Date(a.date));

    return transactions;
  }

  async getTransactionById(transactionId, userId) {
    const transaction = await transactionModel.findById(transactionId, userId);
    
    if (!transaction) {
      throw new Error('Transaction not found');
    }

    return transaction;
  }

  async updateTransaction(transactionId, userId, updateData) {
    // Validate amount if provided
    if (updateData.amount) {
      const amount = parseFloat(updateData.amount);
      if (isNaN(amount) || amount <= 0) {
        throw new Error('Amount must be a positive number');
      }
    }

    // Validate type if provided
    if (updateData.type && !['income', 'expense'].includes(updateData.type)) {
      throw new Error('Transaction type must be either "income" or "expense"');
    }

    const transaction = await transactionModel.update(transactionId, updateData, userId);
    return transaction;
  }

  async deleteTransaction(transactionId, userId) {
    return await transactionModel.delete(transactionId, userId);
  }

  async getTransactionStats(userId) {
    return await transactionModel.getStats(userId);
  }

  async getMonthlyStats(userId, year, month) {
    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const transactions = await transactionModel.findByDateRange(
      startDate.toISOString(),
      endDate.toISOString(),
      userId
    );

    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    // Group by category
    const categoryBreakdown = transactions.reduce((acc, t) => {
      if (!acc[t.category]) {
        acc[t.category] = { income: 0, expense: 0 };
      }
      acc[t.category][t.type] += t.amount;
      return acc;
    }, {});

    return {
      month: `${year}-${String(month).padStart(2, '0')}`,
      totalIncome: income,
      totalExpenses: expenses,
      balance: income - expenses,
      transactionCount: transactions.length,
      categoryBreakdown
    };
  }

  async getCategoryStats(userId) {
    const transactions = await transactionModel.findAll(userId);

    const categoryStats = transactions.reduce((acc, t) => {
      if (!acc[t.category]) {
        acc[t.category] = {
          category: t.category,
          totalIncome: 0,
          totalExpenses: 0,
          count: 0
        };
      }

      if (t.type === 'income') {
        acc[t.category].totalIncome += t.amount;
      } else {
        acc[t.category].totalExpenses += t.amount;
      }
      acc[t.category].count++;

      return acc;
    }, {});

    return Object.values(categoryStats);
  }
}

module.exports = new TransactionService();
