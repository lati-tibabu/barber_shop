const User = require('../models/User');

exports.login = async (req, res) => {
    const { pin } = req.body;
    try {
        const user = await User.findOne({ where: { pin, active: true } });
        if (!user) {
            return res.status(401).json({ message: 'Invalid PIN' });
        }
        // For simplicity, returning user data. In a real app, use JWT.
        res.json({
            id: user.id,
            name: user.name,
            role: user.role
        });
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.getBarbers = async (req, res) => {
    try {
        const barbers = await User.findAll({ where: { role: 'barber', active: true }, attributes: ['id', 'name'] });
        res.json(barbers);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
