const transactionModel = require('../models/transactionModel');

class Analytics {
  async getMonthlyTrends(userId, months = 6) {
    const trends = [];
    const currentDate = new Date();

    for (let i = 0; i < months; i++) {
      const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
      const year = date.getFullYear();
      const month = date.getMonth() + 1;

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

      trends.unshift({
        month: `${year}-${String(month).padStart(2, '0')}`,
        income,
        expenses,
        balance: income - expenses,
        savingsRate: income > 0 ? ((income - expenses) / income * 100).toFixed(2) : 0
      });
    }

    return trends;
  }

  async getTopCategories(userId, type = 'expense', limit = 5) {
    const transactions = await transactionModel.findAll(userId);
    
    const categoryTotals = transactions
      .filter(t => t.type === type)
      .reduce((acc, t) => {
        acc[t.category] = (acc[t.category] || 0) + t.amount;
        return acc;
      }, {});

    return Object.entries(categoryTotals)
      .map(([category, amount]) => ({ category, amount }))
      .sort((a, b) => b.amount - a.amount)
      .slice(0, limit);
  }

  async getSpendingPattern(userId) {
    const transactions = await transactionModel.findAll(userId);
    const expenses = transactions.filter(t => t.type === 'expense');

    if (expenses.length === 0) {
      return { pattern: 'No data', averageDaily: 0 };
    }

    // Calculate average daily spending
    const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
    const oldestTransaction = new Date(Math.min(...expenses.map(t => new Date(t.date))));
    const daysDiff = Math.ceil((Date.now() - oldestTransaction) / (1000 * 60 * 60 * 24)) || 1;
    const averageDaily = totalExpenses / daysDiff;

    // Analyze pattern
    const last30Days = expenses.filter(t => {
      const daysAgo = (Date.now() - new Date(t.date)) / (1000 * 60 * 60 * 24);
      return daysAgo <= 30;
    });

    const last30DaysTotal = last30Days.reduce((sum, t) => sum + t.amount, 0);
    const last30DaysAverage = last30DaysTotal / 30;

    let pattern = 'Stable';
    const percentageDiff = ((last30DaysAverage - averageDaily) / averageDaily) * 100;

    if (percentageDiff > 20) {
      pattern = 'Increasing';
    } else if (percentageDiff < -20) {
      pattern = 'Decreasing';
    }

    return {
      pattern,
      averageDaily: averageDaily.toFixed(2),
      last30DaysAverage: last30DaysAverage.toFixed(2),
      percentageChange: percentageDiff.toFixed(2)
    };
  }

  async getBudgetStatus(userId, userBudget) {
    if (!userBudget) {
      return { status: 'No budget set' };
    }

    const currentDate = new Date();
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    const endOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 0, 23, 59, 59);

    const transactions = await transactionModel.findByDateRange(
      startOfMonth.toISOString(),
      endOfMonth.toISOString(),
      userId
    );

    const monthlyExpenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);

    const percentageUsed = (monthlyExpenses / userBudget) * 100;
    const remaining = userBudget - monthlyExpenses;

    let status = 'On Track';
    if (percentageUsed > 100) {
      status = 'Over Budget';
    } else if (percentageUsed > 80) {
      status = 'Warning';
    }

    return {
      status,
      budget: userBudget,
      spent: monthlyExpenses,
      remaining,
      percentageUsed: percentageUsed.toFixed(2)
    };
  }

  async getForecast(userId, months = 3) {
    const trends = await this.getMonthlyTrends(userId, 6);
    
    if (trends.length < 3) {
      return { forecast: 'Insufficient data for forecast' };
    }

    // Simple moving average for forecast
    const recentExpenses = trends.slice(-3).map(t => t.expenses);
    const avgExpenses = recentExpenses.reduce((sum, e) => sum + e, 0) / recentExpenses.length;

    const recentIncome = trends.slice(-3).map(t => t.income);
    const avgIncome = recentIncome.reduce((sum, i) => sum + i, 0) / recentIncome.length;

    const forecast = [];
    for (let i = 1; i <= months; i++) {
      const forecastDate = new Date();
      forecastDate.setMonth(forecastDate.getMonth() + i);
      
      forecast.push({
        month: `${forecastDate.getFullYear()}-${String(forecastDate.getMonth() + 1).padStart(2, '0')}`,
        expectedIncome: avgIncome.toFixed(2),
        expectedExpenses: avgExpenses.toFixed(2),
        expectedBalance: (avgIncome - avgExpenses).toFixed(2)
      });
    }

    return forecast;
  }
}

module.exports = new Analytics();
