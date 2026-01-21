const { DataTypes } = require('sequelize');
const sequelize = require('../config/database');

const User = sequelize.define('User', {
    id: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        primaryKey: true,
    },
    username: {
        type: DataTypes.STRING,
        allowNull: false,
        unique: true,
    },
    name: {
        type: DataTypes.STRING,
        allowNull: false,
    },
    pin: {
        type: DataTypes.STRING, // Store hashed or simplified 4-digit PIN/Password
        allowNull: false,
    },
    role: {
        type: DataTypes.ENUM('admin', 'barber'),
        defaultValue: 'barber',
    },
    shopId: {
        type: DataTypes.UUID,
        allowNull: true, // Null for global admins
    },
    active: {
        type: DataTypes.BOOLEAN,
        defaultValue: true,
    },
});

module.exports = User;
