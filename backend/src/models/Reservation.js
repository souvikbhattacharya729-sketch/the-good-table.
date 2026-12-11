const { readCollection, writeCollection, generateId } = require('../config/db');

const COLLECTION = 'reservations';

const Reservation = {
  async findAll(filter = {}) {
    const reservations = await readCollection(COLLECTION);
    return reservations
      .filter((r) => {
        if (filter.userId && r.userId !== filter.userId) return false;
        if (filter.tableId && r.tableId !== filter.tableId) return false;
        if (filter.date && r.date !== filter.date) return false;
        if (filter.timeSlot && r.timeSlot !== filter.timeSlot) return false;
        if (filter.status && r.status !== filter.status) return false;
        if (filter.statuses && !filter.statuses.includes(r.status)) return false;
        return true;
      })
      .sort((a, b) => {
        if (a.date !== b.date) return b.date.localeCompare(a.date);
        return b.createdAt.localeCompare(a.createdAt);
      });
  },

  async findById(id) {
    const reservations = await readCollection(COLLECTION);
    return reservations.find((r) => r._id === id) || null;
  },

  async findActiveConflict({ tableId, date, timeSlot }) {
    const reservations = await readCollection(COLLECTION);
    return (
      reservations.find(
        (r) =>
          r.tableId === tableId &&
          r.date === date &&
          r.timeSlot === timeSlot &&
          ['Pending', 'Confirmed'].includes(r.status)
      ) || null
    );
  },

  async create({ userId, tableId, date, timeSlot, guests, specialRequests = '', status = 'Pending' }) {
    const reservations = await readCollection(COLLECTION);
    const now = new Date().toISOString();
    const record = {
      _id: generateId(),
      userId,
      tableId,
      date,
      timeSlot: String(timeSlot).trim(),
      guests: Number(guests),
      specialRequests: String(specialRequests || '').trim(),
      status,
      createdAt: now,
      updatedAt: now,
    };
    reservations.push(record);
    await writeCollection(COLLECTION, reservations);
    return record;
  },

  async updateStatusById(id, status) {
    const reservations = await readCollection(COLLECTION);
    const index = reservations.findIndex((r) => r._id === id);
    if (index === -1) return null;

    reservations[index] = {
      ...reservations[index],
      status,
      updatedAt: new Date().toISOString(),
    };
    await writeCollection(COLLECTION, reservations);
    return reservations[index];
  },

  async deleteById(id) {
    const reservations = await readCollection(COLLECTION);
    const index = reservations.findIndex((r) => r._id === id);
    if (index === -1) return false;

    reservations.splice(index, 1);
    await writeCollection(COLLECTION, reservations);
    return true;
  },

  async deleteByTableId(tableId) {
    const reservations = await readCollection(COLLECTION);
    const remaining = reservations.filter((r) => r.tableId !== tableId);
    if (remaining.length !== reservations.length) {
      await writeCollection(COLLECTION, remaining);
    }
  },
};

module.exports = Reservation;
