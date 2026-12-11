const { body, param, validationResult } = require('express-validator');

/**
 * Collects express-validator errors and responds with 400 Bad Request.
 */
const handleValidationErrors = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array().map((e) => ({ field: e.path, message: e.msg })),
    });
  }
  next();
};

const registerValidation = [
  body('name').trim().isLength({ min: 2 }).withMessage('Name must be at least 2 characters'),
  body('email').trim().isEmail().withMessage('Please provide a valid email address'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
  body('role')
    .optional()
    .isIn(['customer', 'admin'])
    .withMessage('Role must be either customer or admin'),
  handleValidationErrors,
];

const loginValidation = [
  body('email').trim().isEmail().withMessage('Please provide a valid email address'),
  body('password').notEmpty().withMessage('Password is required'),
  handleValidationErrors,
];

const tableValidation = [
  body('tableNumber').trim().notEmpty().withMessage('Table number is required'),
  body('capacity').isInt({ min: 1, max: 20 }).withMessage('Capacity must be between 1 and 20'),
  body('location').optional().trim(),
  body('status')
    .optional()
    .isIn(['Available', 'Maintenance'])
    .withMessage('Status must be Available or Maintenance'),
  handleValidationErrors,
];

const tableUpdateValidation = [
  param('id').isMongoId().withMessage('Invalid table ID'),
  body('tableNumber').optional().trim().notEmpty().withMessage('Table number cannot be empty'),
  body('capacity')
    .optional()
    .isInt({ min: 1, max: 20 })
    .withMessage('Capacity must be between 1 and 20'),
  body('location').optional().trim(),
  body('status')
    .optional()
    .isIn(['Available', 'Maintenance'])
    .withMessage('Status must be Available or Maintenance'),
  handleValidationErrors,
];

const reservationValidation = [
  body('tableId').isMongoId().withMessage('Valid tableId is required'),
  body('date')
    .matches(/^\d{4}-\d{2}-\d{2}$/)
    .withMessage('Date must be in YYYY-MM-DD format')
    .custom((value) => {
      const today = new Date().toISOString().split('T')[0];
      if (value < today) {
        throw new Error('Reservation date cannot be in the past');
      }
      return true;
    }),
  body('timeSlot').trim().notEmpty().withMessage('Time slot is required'),
  body('guests').isInt({ min: 1, max: 20 }).withMessage('Guests must be between 1 and 20'),
  body('specialRequests').optional().trim().isLength({ max: 300 }),
  handleValidationErrors,
];

const reservationStatusValidation = [
  param('id').isMongoId().withMessage('Invalid reservation ID'),
  body('status')
    .isIn(['Pending', 'Confirmed', 'Rejected', 'Cancelled', 'Completed'])
    .withMessage('Invalid reservation status'),
  handleValidationErrors,
];

const mongoIdParamValidation = [
  param('id').isMongoId().withMessage('Invalid resource ID'),
  handleValidationErrors,
];

module.exports = {
  registerValidation,
  loginValidation,
  tableValidation,
  tableUpdateValidation,
  reservationValidation,
  reservationStatusValidation,
  mongoIdParamValidation,
};
