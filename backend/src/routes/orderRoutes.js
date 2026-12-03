const express = require('express');
const { getOrder, getMyOrders } = require('../controllers/orderController');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

router.get('/me', requireAuth, getMyOrders);
router.get('/:id', getOrder);

module.exports = router;
