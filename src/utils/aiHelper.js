const transactionModel = require('../models/transactionModel');

class AIHelper {
  // Auto-categorize transactions based on keywords
  autoCategorize(description) {
    const categories = {
      food: ['restaurant', 'food', 'grocery', 'cafe', 'coffee', 'dinner', 'lunch', 'breakfast', 'pizza', 'burger'],
      transport: ['uber', 'lyft', 'taxi', 'gas', 'fuel', 'parking', 'metro', 'bus', 'train'],
      entertainment: ['movie', 'cinema', 'netflix', 'spotify', 'game', 'concert', 'theater'],
      shopping: ['amazon', 'mall', 'store', 'shop', 'clothing', 'shoes', 'fashion'],
      utilities: ['electricity', 'water', 'internet', 'phone', 'bill', 'utility'],
      health: ['hospital', 'doctor', 'pharmacy', 'medicine', 'gym', 'fitness'],
      education: ['school', 'course', 'book', 'tuition', 'class', 'education'],
      salary: ['salary', 'wage', 'paycheck', 'income', 'payment']
    };

    const lowerDesc = description.toLowerCase();

    for (const [category, keywords] of Object.entries(categories)) {
      if (keywords.some(keyword => lowerDesc.includes(keyword))) {
        return category;
      }
    }

    return 'other';
  }

  // Generate savings tips based on spending patterns
  async generateSavingsTips(userId) {
    const transactions = await transactionModel.findAll(userId);
    const expenses = transactions.filter(t => t.type === 'expense');
    const tips = [];

    if (expenses.length === 0) {
      return ['Start tracking your expenses to get personalized savings tips!'];
    }

    // Analyze category spending
    const categoryTotals = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

    const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);

    // Tip 1: High category spending
    const sortedCategories = Object.entries(categoryTotals)
      .sort((a, b) => b[1] - a[1]);

    if (sortedCategories.length > 0) {
      const [topCategory, topAmount] = sortedCategories[0];
      const percentage = ((topAmount / totalExpenses) * 100).toFixed(1);
      
      if (percentage > 30) {
        tips.push(
          `Your ${topCategory} spending is ${percentage}% of total expenses. Consider setting a monthly limit for this category.`
        );
      }
    }

    // Tip 2: Frequent small transactions
    const smallTransactions = expenses.filter(t => t.amount < 10);
    if (smallTransactions.length > expenses.length * 0.3) {
      const smallTotal = smallTransactions.reduce((sum, t) => sum + t.amount, 0);
      tips.push(
        `You have ${smallTransactions.length} small transactions totaling $${smallTotal.toFixed(2)}. These add up! Try to reduce impulse purchases.`
      );
    }

    // Tip 3: Monthly savings potential
    const monthlyAverage = totalExpenses / Math.max(1, Math.ceil(expenses.length / 30));
    const savingsPotential = monthlyAverage * 0.1; // 10% savings potential
    
    tips.push(
      `By reducing your spending by just 10%, you could save approximately $${savingsPotential.toFixed(2)} per month!`
    );

    // Tip 4: Category-specific tips
    if (categoryTotals['food'] > totalExpenses * 0.25) {
      tips.push(
        'Food expenses are high. Try meal planning and cooking at home more often to save money.'
      );
    }

    if (categoryTotals['entertainment'] > totalExpenses * 0.15) {
      tips.push(
        'Consider free or low-cost entertainment alternatives like parks, libraries, or community events.'
      );
    }

    if (categoryTotals['transport'] > totalExpenses * 0.20) {
      tips.push(
        'Transportation costs are significant. Consider carpooling, public transit, or cycling when possible.'
      );
    }

    // Tip 5: Savings rate
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    if (income > 0) {
      const savingsRate = ((income - totalExpenses) / income) * 100;
      
      if (savingsRate < 10) {
        tips.push(
          `Your savings rate is ${savingsRate.toFixed(1)}%. Try to save at least 20% of your income for financial security.`
        );
      } else if (savingsRate >= 20) {
        tips.push(
          `Great job! You're saving ${savingsRate.toFixed(1)}% of your income. Keep up the good work!`
        );
      }
    }

    return tips.slice(0, 5); // Return top 5 tips
  }

  // Suggest budget based on past spending
  async suggestBudget(userId) {
    const transactions = await transactionModel.findAll(userId);
    const expenses = transactions.filter(t => t.type === 'expense');
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);

    if (expenses.length === 0) {
      return { suggestedBudget: null, message: 'Not enough data to suggest a budget' };
    }

    // Calculate average monthly expenses
    const oldestExpense = new Date(Math.min(...expenses.map(t => new Date(t.date))));
    const monthsDiff = Math.max(1, Math.ceil((Date.now() - oldestExpense) / (1000 * 60 * 60 * 24 * 30)));
    
    const totalExpenses = expenses.reduce((sum, t) => sum + t.amount, 0);
    const avgMonthlyExpenses = totalExpenses / monthsDiff;

    // Add 10% buffer for safety
    const suggestedBudget = avgMonthlyExpenses * 1.1;

    // Category-wise budget breakdown
    const categoryTotals = expenses.reduce((acc, t) => {
      acc[t.category] = (acc[t.category] || 0) + t.amount;
      return acc;
    }, {});

    const categoryBudgets = {};
    for (const [category, total] of Object.entries(categoryTotals)) {
      const avgCategory = total / monthsDiff;
      categoryBudgets[category] = (avgCategory * 1.1).toFixed(2);
    }

    return {
      suggestedMonthlyBudget: suggestedBudget.toFixed(2),
      averageMonthlyExpenses: avgMonthlyExpenses.toFixed(2),
      categoryBudgets,
      recommendedSavingsGoal: income > 0 ? (income * 0.2).toFixed(2) : null,
      message: 'Budget suggestion based on your spending history with 10% buffer'
    };
  }

  // Detect unusual spending patterns
  async detectAnomalies(userId) {
    const transactions = await transactionModel.findAll(userId);
    const expenses = transactions.filter(t => t.type === 'expense');
    const anomalies = [];

    if (expenses.length < 10) {
      return { anomalies: [], message: 'Not enough data to detect anomalies' };
    }

    // Calculate average and standard deviation
    const amounts = expenses.map(t => t.amount);
    const average = amounts.reduce((sum, a) => sum + a, 0) / amounts.length;
    const variance = amounts.reduce((sum, a) => sum + Math.pow(a - average, 2), 0) / amounts.length;
    const stdDev = Math.sqrt(variance);

    // Find transactions that are more than 2 standard deviations from mean
    const unusualTransactions = expenses.filter(t => 
      Math.abs(t.amount - average) > 2 * stdDev
    );

    for (const transaction of unusualTransactions) {
      anomalies.push({
        id: transaction.id,
        amount: transaction.amount,
        category: transaction.category,
        date: transaction.date,
        description: transaction.description,
        reason: transaction.amount > average 
          ? 'Unusually high expense'
          : 'Unusually low expense'
      });
    }

    return {
      anomalies: anomalies.slice(0, 10), // Return top 10
      averageExpense: average.toFixed(2),
      message: anomalies.length > 0 
        ? `Found ${anomalies.length} unusual transactions`
        : 'No unusual spending detected'
    };
  }
}

module.exports = new AIHelper();
