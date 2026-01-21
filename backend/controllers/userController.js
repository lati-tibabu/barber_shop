const { User, Shop } = require('../models');

exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.findAll({
            include: [{ model: Shop, attributes: ['name'] }],
            where: { active: true }
        });
        res.json(users);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.createUser = async (req, res) => {
    try {
        const { username, name, pin, role, shopId } = req.body;
        const user = await User.create({ username, name, pin, role, shopId });
        res.status(201).json(user);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.updateUser = async (req, res) => {
    try {
        const { id } = req.params;
        const { username, name, pin, role, shopId } = req.body;
        await User.update({ username, name, pin, role, shopId }, { where: { id } });
        res.json({ message: 'User updated' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;
        await User.update({ active: false }, { where: { id } });
        res.json({ message: 'User deleted' });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
