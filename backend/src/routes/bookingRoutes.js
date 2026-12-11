const express = require('express');
const {
  createReservation,
  getMyReservations,
  getAllReservations,
  updateReservationStatus,
  deleteReservation,
} = require('../controllers/bookingController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');
const {
  reservationValidation,
  reservationStatusValidation,
  mongoIdParamValidation,
} = require('../middlewares/validateMiddleware');

const router = express.Router();

router.post('/', verifyToken, authorizeRoles('customer'), reservationValidation, createReservation);
router.get('/my', verifyToken, authorizeRoles('customer'), getMyReservations);
router.get('/', verifyToken, authorizeRoles('admin'), getAllReservations);
router.patch('/:id/status', verifyToken, reservationStatusValidation, updateReservationStatus);
router.delete('/:id', verifyToken, authorizeRoles('admin'), mongoIdParamValidation, deleteReservation);

module.exports = router;
