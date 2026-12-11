const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Table = require('../models/Table');

/**
 * Seeds initial demo users (1 admin, 1 customer) and sample restaurant tables
 * only when the JSON stores are empty.
 */
const seedDatabase = async () => {
  const userCount = await User.count();
  if (userCount === 0) {
    const salt = await bcrypt.genSalt(10);
    const adminPassword = await bcrypt.hash('Admin@123', salt);
    const customerPassword = await bcrypt.hash('Customer@123', salt);

    await User.insertMany([
      {
        name: 'Restaurant Admin',
        email: 'admin@restaurant.com',
        password: adminPassword,
        role: 'admin',
      },
      {
        name: 'Demo Customer',
        email: 'customer@restaurant.com',
        password: customerPassword,
        role: 'customer',
      },
    ]);
    console.log('Seeded default users: admin@restaurant.com / customer@restaurant.com');
  }

  const tableCount = await Table.count();
  if (tableCount === 0) {
    await Table.insertMany([
      { tableNumber: 'T-01', capacity: 2, location: 'Window', status: 'Available' },
      { tableNumber: 'T-02', capacity: 2, location: 'Patio', status: 'Available' },
      { tableNumber: 'T-03', capacity: 4, location: 'Main Hall', status: 'Available' },
      { tableNumber: 'T-04', capacity: 4, location: 'Window', status: 'Available' },
      { tableNumber: 'T-05', capacity: 6, location: 'Main Hall', status: 'Available' },
      { tableNumber: 'T-06', capacity: 8, location: 'Private Dining', status: 'Available' },
    ]);
    console.log('Seeded 6 sample restaurant tables');
  }
};

module.exports = seedDatabase;
