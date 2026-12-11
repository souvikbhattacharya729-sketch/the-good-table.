const { readCollection, writeCollection, generateId } = require('../config/db');

const COLLECTION = 'tables';

const Table = {
  async count() {
    const tables = await readCollection(COLLECTION);
    return tables.length;
  },

  async findAll() {
    const tables = await readCollection(COLLECTION);
    return tables.sort((a, b) => a.tableNumber.localeCompare(b.tableNumber));
  },

  async findById(id) {
    const tables = await readCollection(COLLECTION);
    return tables.find((t) => t._id === id) || null;
  },

  async findByNumber(tableNumber) {
    const normalized = String(tableNumber).trim();
    const tables = await readCollection(COLLECTION);
    return tables.find((t) => t.tableNumber === normalized) || null;
  },

  async create({ tableNumber, capacity, location = 'Main Hall', status = 'Available' }) {
    const tables = await readCollection(COLLECTION);
    const normalized = String(tableNumber).trim();

    if (tables.some((t) => t.tableNumber === normalized)) {
      const err = new Error(`Table ${normalized} already exists.`);
      err.statusCode = 409;
      throw err;
    }

    const now = new Date().toISOString();
    const record = {
      _id: generateId(),
      tableNumber: normalized,
      capacity: Number(capacity),
      location: String(location || 'Main Hall').trim(),
      status,
      createdAt: now,
      updatedAt: now,
    };

    tables.push(record);
    await writeCollection(COLLECTION, tables);
    return record;
  },

  async updateById(id, updates) {
    const tables = await readCollection(COLLECTION);
    const index = tables.findIndex((t) => t._id === id);
    if (index === -1) return null;

    if (
      updates.tableNumber !== undefined &&
      tables.some((t) => t._id !== id && t.tableNumber === String(updates.tableNumber).trim())
    ) {
      const err = new Error(`Table ${updates.tableNumber} already exists.`);
      err.statusCode = 409;
      throw err;
    }

    const current = tables[index];
    const updated = {
      ...current,
      ...(updates.tableNumber !== undefined ? { tableNumber: String(updates.tableNumber).trim() } : {}),
      ...(updates.capacity !== undefined ? { capacity: Number(updates.capacity) } : {}),
      ...(updates.location !== undefined ? { location: String(updates.location).trim() } : {}),
      ...(updates.status !== undefined ? { status: updates.status } : {}),
      updatedAt: new Date().toISOString(),
    };

    tables[index] = updated;
    await writeCollection(COLLECTION, tables);
    return updated;
  },

  async deleteById(id) {
    const tables = await readCollection(COLLECTION);
    const index = tables.findIndex((t) => t._id === id);
    if (index === -1) return false;

    tables.splice(index, 1);
    await writeCollection(COLLECTION, tables);
    return true;
  },

  async insertMany(items) {
    const tables = await readCollection(COLLECTION);
    const now = new Date().toISOString();
    const created = items.map((item) => ({
      _id: generateId(),
      tableNumber: String(item.tableNumber).trim(),
      capacity: Number(item.capacity),
      location: String(item.location || 'Main Hall').trim(),
      status: item.status || 'Available',
      createdAt: now,
      updatedAt: now,
    }));
    await writeCollection(COLLECTION, [...tables, ...created]);
    return created;
  },
};

module.exports = Table;
