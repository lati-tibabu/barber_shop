const sequelize = require('./config/database');
const { User, Shop, ServiceType } = require('./models');

async function seed() {
    await sequelize.sync({ force: true });

    const mainShop = await Shop.create({
        name: 'Main Street Barber',
        address: '123 Main St',
    });

    const secondShop = await Shop.create({
        name: 'Downtown Fade',
        address: '456 Downtown Blvd',
    });

    const admin = await User.create({
        username: 'admin',
        name: 'Owner',
        pin: '1234',
        role: 'admin',
    });

    const barber1 = await User.create({
        username: 'john',
        name: 'Barber John',
        pin: '1111',
        role: 'barber',
        shopId: mainShop.id,
    });

    const barber2 = await User.create({
        username: 'mike',
        name: 'Barber Mike',
        pin: '2222',
        role: 'barber',
        shopId: secondShop.id,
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
