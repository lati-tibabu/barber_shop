const ServiceType = require('../models/ServiceType');

exports.getServices = async (req, res) => {
    try {
        const services = await ServiceType.findAll({ where: { active: true } });
        res.json(services);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};

exports.addService = async (req, res) => {
    const { name, price } = req.body;
    try {
        const service = await ServiceType.create({ name, price });
        res.status(201).json(service);
    } catch (err) {
        res.status(500).json({ message: 'Server error', error: err.message });
    }
};
