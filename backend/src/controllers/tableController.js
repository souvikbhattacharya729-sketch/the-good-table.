const Table = require('../models/Table');
const Reservation = require('../models/Reservation');

/**
 * GET /api/tables
 * Supports optional ?date=YYYY-MM-DD&timeSlot=... to include slot availability flag
 * and all active (Pending/Confirmed) booked time slots per table.
 */
const getTables = async (req, res, next) => {
  try {
    const { date, timeSlot } = req.query;
    const [tables, activeBookings] = await Promise.all([
      Table.findAll(),
      Reservation.findAll({ statuses: ['Pending', 'Confirmed'] }),
    ]);

    const slotsByTable = new Map();
    for (const booking of activeBookings) {
      const list = slotsByTable.get(booking.tableId) || [];
      list.push({
        reservationId: booking._id,
        date: booking.date,
        timeSlot: booking.timeSlot,
        status: booking.status,
      });
      slotsByTable.set(booking.tableId, list);
    }

    const data = tables.map((table) => {
      const bookedSlots = (slotsByTable.get(table._id) || []).sort((a, b) => {
        if (a.date !== b.date) return a.date.localeCompare(b.date);
        return a.timeSlot.localeCompare(b.timeSlot);
      });

      const activeSlotMatch =
        date && timeSlot
          ? bookedSlots.find((s) => s.date === date && s.timeSlot === timeSlot)
          : null;

      return {
        ...table,
        bookedSlots,
        ...(date && timeSlot
          ? {
              isSlotBooked: Boolean(activeSlotMatch),
              bookedTimeSlot: activeSlotMatch ? activeSlotMatch.timeSlot : null,
            }
          : {}),
      };
    });

    res.status(200).json({
      success: true,
      count: data.length,
      data,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/tables/:id
 */
const getTableById = async (req, res, next) => {
  try {
    const table = await Table.findById(req.params.id);
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Table not found.',
      });
    }

    res.status(200).json({
      success: true,
      data: table,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * POST /api/tables (Admin)
 */
const createTable = async (req, res, next) => {
  try {
    const { tableNumber, capacity, location, status } = req.body;
    const table = await Table.create({
      tableNumber,
      capacity,
      location: location || 'Main Hall',
      status: status || 'Available',
    });

    res.status(201).json({
      success: true,
      message: 'Table created successfully.',
      data: table,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * PUT /api/tables/:id (Admin)
 */
const updateTable = async (req, res, next) => {
  try {
    const { tableNumber, capacity, location, status } = req.body;
    const updated = await Table.updateById(req.params.id, {
      tableNumber,
      capacity,
      location,
      status,
    });

    if (!updated) {
      return res.status(404).json({
        success: false,
        message: 'Table not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Table updated successfully.',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/tables/:id (Admin)
 */
const deleteTable = async (req, res, next) => {
  try {
    const deleted = await Table.deleteById(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Table not found.',
      });
    }

    await Reservation.deleteByTableId(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Table deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  getTables,
  getTableById,
  createTable,
  updateTable,
  deleteTable,
};
