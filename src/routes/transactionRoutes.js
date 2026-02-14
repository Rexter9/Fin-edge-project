const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');
const authenticate = require('../middleware/auth');
const { validateTransaction, validateTransactionUpdate } = require('../middleware/validator');

// All transaction routes are protected
router.use(authenticate);

// Transaction CRUD
router.post('/', validateTransaction, transactionController.createTransaction);
router.get('/', transactionController.getAllTransactions);
router.get('/:id', transactionController.getTransactionById);
router.patch('/:id', validateTransactionUpdate, transactionController.updateTransaction);
router.delete('/:id', transactionController.deleteTransaction);

module.exports = router;
