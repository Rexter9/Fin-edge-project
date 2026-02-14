const { AppError } = require('./errorHandler');

// Validate user registration
const validateUserRegistration = (req, res, next) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    return next(new AppError('Name, email, and password are required', 400));
  }

  // Email validation
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email)) {
    return next(new AppError('Invalid email format', 400));
  }

  // Password validation
  if (password.length < 6) {
    return next(new AppError('Password must be at least 6 characters long', 400));
  }

  next();
};

// Validate user login
const validateUserLogin = (req, res, next) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return next(new AppError('Email and password are required', 400));
  }

  next();
};

// Validate transaction creation
const validateTransaction = (req, res, next) => {
  const { type, category, amount } = req.body;

  if (!type || !category || !amount) {
    return next(new AppError('Type, category, and amount are required', 400));
  }

  if (!['income', 'expense'].includes(type)) {
    return next(new AppError('Type must be either "income" or "expense"', 400));
  }

  const numAmount = parseFloat(amount);
  if (isNaN(numAmount) || numAmount <= 0) {
    return next(new AppError('Amount must be a positive number', 400));
  }

  next();
};

// Validate transaction update
const validateTransactionUpdate = (req, res, next) => {
  const { type, amount } = req.body;

  if (type && !['income', 'expense'].includes(type)) {
    return next(new AppError('Type must be either "income" or "expense"', 400));
  }

  if (amount !== undefined) {
    const numAmount = parseFloat(amount);
    if (isNaN(numAmount) || numAmount <= 0) {
      return next(new AppError('Amount must be a positive number', 400));
    }
  }

  next();
};

module.exports = {
  validateUserRegistration,
  validateUserLogin,
  validateTransaction,
  validateTransactionUpdate
};
