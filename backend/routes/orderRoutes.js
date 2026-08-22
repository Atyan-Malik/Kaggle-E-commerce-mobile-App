const express = require('express');
const router = express.Router();
const { requireAuth } = require('../middleware/auth');
const { getOrders, getOrderById } = require('../controllers/orderController');

router.use(requireAuth);

router.get('/', getOrders);
router.get('/:id', getOrderById);

module.exports = router;
