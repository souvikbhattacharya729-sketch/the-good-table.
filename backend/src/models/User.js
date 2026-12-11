const { readCollection, writeCollection, generateId } = require('../config/db');

const COLLECTION = 'users';

const User = {
  async count() {
    const users = await readCollection(COLLECTION);
    return users.length;
  },

  async findById(id) {
    const users = await readCollection(COLLECTION);
    return users.find((u) => u._id === id) || null;
  },

  async findByEmail(email) {
    const normalized = String(email).toLowerCase().trim();
    const users = await readCollection(COLLECTION);
    return users.find((u) => u.email === normalized) || null;
  },

  async create({ name, email, password, role = 'customer' }) {
    const users = await readCollection(COLLECTION);
    const normalized = String(email).toLowerCase().trim();

    if (users.some((u) => u.email === normalized)) {
      const err = new Error('An account with this email already exists.');
      err.statusCode = 409;
      throw err;
    }

    const now = new Date().toISOString();
    const record = {
      _id: generateId(),
      name: String(name).trim(),
      email: normalized,
      password,
      role,
      createdAt: now,
      updatedAt: now,
    };

    users.push(record);
    await writeCollection(COLLECTION, users);
    return record;
  },

  async insertMany(items) {
    const users = await readCollection(COLLECTION);
    const now = new Date().toISOString();
    const created = items.map((item) => ({
      _id: generateId(),
      name: String(item.name).trim(),
      email: String(item.email).toLowerCase().trim(),
      password: item.password,
      role: item.role || 'customer',
      createdAt: now,
      updatedAt: now,
    }));
    await writeCollection(COLLECTION, [...users, ...created]);
    return created;
  },
};

module.exports = User;
