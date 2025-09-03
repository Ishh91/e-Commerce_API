const express = require('express');
const {
  getOrders,
  getOrder,
  createOrder,
  updateOrder
} = require('../controllers/orderController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(protect, getOrders)
  .post(protect, createOrder);

router.route('/:id')
  .get(protect, getOrder)
  .put(protect, authorize('admin'), updateOrder);

module.exports = router;