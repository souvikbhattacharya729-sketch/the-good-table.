const express = require('express');
const {
  getTables,
  getTableById,
  createTable,
  updateTable,
  deleteTable,
} = require('../controllers/tableController');
const { verifyToken } = require('../middlewares/authMiddleware');
const { authorizeRoles } = require('../middlewares/roleMiddleware');
const {
  tableValidation,
  tableUpdateValidation,
  mongoIdParamValidation,
} = require('../middlewares/validateMiddleware');

const router = express.Router();

router.get('/', getTables);
router.get('/:id', mongoIdParamValidation, getTableById);
router.post('/', verifyToken, authorizeRoles('admin'), tableValidation, createTable);
router.put('/:id', verifyToken, authorizeRoles('admin'), tableUpdateValidation, updateTable);
router.delete('/:id', verifyToken, authorizeRoles('admin'), mongoIdParamValidation, deleteTable);

module.exports = router;
