const express = require('express');
const router = express.Router();
const transactionController = require('../controllers/transactionController');

router.post('/sync', transactionController.syncTransactions);
router.get('/report', transactionController.getWeeklyReport);

module.exports = router;
