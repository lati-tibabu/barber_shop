const Transaction = require('../models/Transaction');
const { Op } = require('sequelize');

exports.syncTransactions = async (req, res) => {
    const { transactions } = req.body; // Array of transactions from IndexedDB
    try {
        const savedTransactions = await Transaction.bulkCreate(transactions, {
            ignoreDuplicates: true, // Simple conflict resolution
            updateOnDuplicate: ['amount', 'notes', 'paymentMethod']
        });
        res.status(201).json({ message: 'Sync successful', count: savedTransactions.length });
    } catch (err) {
        res.status(500).json({ message: 'Sync failed', error: err.message });
    }
};

exports.getWeeklyReport = async (req, res) => {
    const { start, end } = req.query; // Date range
    try {
        const report = await Transaction.findAll({
            where: {
                timestamp: {
                    [Op.between]: [new Date(start), new Date(end)]
                }
            },
            order: [['timestamp', 'DESC']]
        });
        res.json(report);
    } catch (err) {
        res.status(500).json({ message: 'Failed to fetch report', error: err.message });
    }
};
