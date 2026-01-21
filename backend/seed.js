const sequelize = require('./config/database');
const User = require('./models/User');
const ServiceType = require('./models/ServiceType');

async function seed() {
    await sequelize.sync({ force: true });

    const admin = await User.create({
        name: 'Owner',
        pin: '1234',
        role: 'admin',
    });

    const barber1 = await User.create({
        name: 'Barber John',
        pin: '1111',
        role: 'barber',
    });

    const barber2 = await User.create({
        name: 'Barber Mike',
        pin: '2222',
        role: 'barber',
    });

    await ServiceType.bulkCreate([
        { name: 'Haircut', price: 20 },
        { name: 'Beard Trim', price: 10 },
        { name: 'Full Service', price: 25 },
    ]);

    console.log('Database seeded successfully');
    process.exit();
}

seed().catch(err => {
    console.error('Seeding failed:', err);
    process.exit(1);
});
