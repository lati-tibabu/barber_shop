const { Shop } = require('../models');

exports.getAllShops = async (req, res) => {
    try {
        const shops = await Shop.findAll({ where: { active: true } });
        res.json(shops);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.createShop = async (req, res) => {
    try {
        const { name, address } = req.body;
        const shop = await Shop.create({ name, address });
        res.status(201).json(shop);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.updateShop = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, address } = req.body;
        await Shop.update({ name, address }, { where: { id } });
        res.json({ message: 'Shop updated' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.deleteShop = async (req, res) => {
    try {
        const { id } = req.params;
        await Shop.update({ active: false }, { where: { id } });
        res.json({ message: 'Shop deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
