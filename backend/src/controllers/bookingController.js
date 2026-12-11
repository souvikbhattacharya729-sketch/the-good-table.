const Reservation = require('../models/Reservation');
const Table = require('../models/Table');
const { readCollection } = require('../config/db');

const populateReservations = async (reservations) => {
  const [users, tables] = await Promise.all([
    readCollection('users'),
    readCollection('tables'),
  ]);

  const userMap = new Map(
    users.map((u) => [u._id, { _id: u._id, name: u.name, email: u.email, role: u.role }])
  );
  const tableMap = new Map(
    tables.map((t) => [
      t._id,
      {
        _id: t._id,
        tableNumber: t.tableNumber,
        capacity: t.capacity,
        location: t.location,
        status: t.status,
      },
    ])
  );

  return reservations.map((r) => ({
    ...r,
    userId: userMap.get(r.userId) || null,
    tableId: tableMap.get(r.tableId) || null,
  }));
};

/**
 * POST /api/reservations (Customer)
 */
const createReservation = async (req, res, next) => {
  try {
    const { tableId, date, timeSlot, guests, specialRequests } = req.body;

    const table = await Table.findById(tableId);
    if (!table) {
      return res.status(404).json({
        success: false,
        message: 'Selected table not found.',
      });
    }

    if (table.status !== 'Available') {
      return res.status(400).json({
        success: false,
        message: 'This table is currently under maintenance and cannot be reserved.',
      });
    }

    if (Number(guests) > table.capacity) {
      return res.status(400).json({
        success: false,
        message: `Guest count (${guests}) exceeds table capacity (${table.capacity}).`,
      });
    }

    const existingBooking = await Reservation.findActiveConflict({ tableId, date, timeSlot });
    if (existingBooking) {
      return res.status(409).json({
        success: false,
        message: `Table ${table.tableNumber} is already reserved for ${date} at ${timeSlot}.`,
      });
    }

    const reservation = await Reservation.create({
      userId: req.user.id,
      tableId,
      date,
      timeSlot,
      guests,
      specialRequests: specialRequests || '',
      status: 'Pending',
    });

    const [populated] = await populateReservations([reservation]);

    res.status(201).json({
      success: true,
      message: 'Reservation created successfully.',
      data: populated,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * GET /api/reservations/my (Customer)
 */
const getMyReservations = async (req, res, next) => {
  try {
    const raw = await Reservation.findAll({ userId: req.user.id });
    const data = await populateReservations(raw);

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
 * GET /api/reservations (Admin)
 */
const getAllReservations = async (req, res, next) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.date) filter.date = req.query.date;

    const raw = await Reservation.findAll(filter);
    const data = await populateReservations(raw);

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
 * PATCH /api/reservations/:id/status (Admin or Customer for own cancellation)
 */
const updateReservationStatus = async (req, res, next) => {
  try {
    const { status } = req.body;
    const reservation = await Reservation.findById(req.params.id);

    if (!reservation) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found.',
      });
    }

    if (req.user.role !== 'admin') {
      const isOwner = reservation.userId === req.user.id;
      if (!isOwner || status !== 'Cancelled') {
        return res.status(403).json({
          success: false,
          message: 'Forbidden. Customers can only cancel their own reservations.',
        });
      }
    }

    const updated = await Reservation.updateStatusById(req.params.id, status);
    const [populated] = await populateReservations([updated]);

    res.status(200).json({
      success: true,
      message: `Reservation status updated to ${status}.`,
      data: populated,
    });
  } catch (err) {
    next(err);
  }
};

/**
 * DELETE /api/reservations/:id (Admin)
 */
const deleteReservation = async (req, res, next) => {
  try {
    const deleted = await Reservation.deleteById(req.params.id);
    if (!deleted) {
      return res.status(404).json({
        success: false,
        message: 'Reservation not found.',
      });
    }

    res.status(200).json({
      success: true,
      message: 'Reservation deleted successfully.',
    });
  } catch (err) {
    next(err);
  }
};

module.exports = {
  createReservation,
  getMyReservations,
  getAllReservations,
  updateReservationStatus,
  deleteReservation,
};
