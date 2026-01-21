const User = require('./User');
const Shop = require('./Shop');
const ServiceType = require('./ServiceType');
const Transaction = require('./Transaction');

// User <-> Shop
Shop.hasMany(User, { foreignKey: 'shopId' });
User.belongsTo(Shop, { foreignKey: 'shopId' });

// User <-> Transaction
User.hasMany(Transaction, { foreignKey: 'userId' });
Transaction.belongsTo(User, { foreignKey: 'userId' });

// Shop <-> Transaction
Shop.hasMany(Transaction, { foreignKey: 'shopId' });
Transaction.belongsTo(Shop, { foreignKey: 'shopId' });

// ServiceType <-> Transaction
ServiceType.hasMany(Transaction, { foreignKey: 'serviceTypeId' });
Transaction.belongsTo(ServiceType, { foreignKey: 'serviceTypeId' });

module.exports = {
    User,
    Shop,
    ServiceType,
    Transaction,
};
