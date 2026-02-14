const fs = require('fs').promises;
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const TRANSACTIONS_FILE = path.join(__dirname, '../data/transactions.json');

class TransactionModel {
  constructor() {
    this.initializeFile();
  }

  async initializeFile() {
    try {
      await fs.access(TRANSACTIONS_FILE);
    } catch {
      await fs.writeFile(TRANSACTIONS_FILE, JSON.stringify([], null, 2));
    }
  }

  async readTransactions() {
    try {
      const data = await fs.readFile(TRANSACTIONS_FILE, 'utf8');
      return JSON.parse(data);
    } catch (error) {
      return [];
    }
  }

  async writeTransactions(transactions) {
    await fs.writeFile(TRANSACTIONS_FILE, JSON.stringify(transactions, null, 2));
  }

  async findAll(userId) {
    const transactions = await this.readTransactions();
    return userId 
      ? transactions.filter(t => t.userId === userId)
      : transactions;
  }

  async findById(id, userId = null) {
    const transactions = await this.readTransactions();
    const transaction = transactions.find(t => t.id === id);
    
    if (transaction && userId && transaction.userId !== userId) {
      return null; // User doesn't own this transaction
    }
    
    return transaction;
  }

  async findByCategory(category, userId) {
    const transactions = await this.readTransactions();
    return transactions.filter(t => 
      t.category === category && t.userId === userId
    );
  }

  async findByDateRange(startDate, endDate, userId) {
    const transactions = await this.readTransactions();
    return transactions.filter(t => {
      const transactionDate = new Date(t.date);
      return t.userId === userId &&
             transactionDate >= new Date(startDate) &&
             transactionDate <= new Date(endDate);
    });
  }

  async create(transactionData) {
    const transactions = await this.readTransactions();

    const newTransaction = {
      id: uuidv4(),
      userId: transactionData.userId,
      type: transactionData.type, // 'income' or 'expense'
      category: transactionData.category,
      amount: parseFloat(transactionData.amount),
      description: transactionData.description || '',
      date: transactionData.date || new Date().toISOString(),
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString()
    };

    transactions.push(newTransaction);
    await this.writeTransactions(transactions);

    return newTransaction;
  }

  async update(id, updateData, userId) {
    const transactions = await this.readTransactions();
    const index = transactions.findIndex(t => t.id === id);

    if (index === -1) {
      throw new Error('Transaction not found');
    }

    if (transactions[index].userId !== userId) {
      throw new Error('Unauthorized to update this transaction');
    }

    transactions[index] = {
      ...transactions[index],
      ...updateData,
      amount: updateData.amount ? parseFloat(updateData.amount) : transactions[index].amount,
      updatedAt: new Date().toISOString()
    };

    await this.writeTransactions(transactions);
    return transactions[index];
  }

  async delete(id, userId) {
    const transactions = await this.readTransactions();
    const transaction = transactions.find(t => t.id === id);

    if (!transaction) {
      throw new Error('Transaction not found');
    }

    if (transaction.userId !== userId) {
      throw new Error('Unauthorized to delete this transaction');
    }

    const filteredTransactions = transactions.filter(t => t.id !== id);
    await this.writeTransactions(filteredTransactions);

    return true;
  }

  async getStats(userId) {
    const transactions = await this.findAll(userId);
    
    const income = transactions
      .filter(t => t.type === 'income')
      .reduce((sum, t) => sum + t.amount, 0);
    
    const expenses = transactions
      .filter(t => t.type === 'expense')
      .reduce((sum, t) => sum + t.amount, 0);
    
    return {
      totalIncome: income,
      totalExpenses: expenses,
      balance: income - expenses,
      transactionCount: transactions.length
    };
  }
}

module.exports = new TransactionModel();
