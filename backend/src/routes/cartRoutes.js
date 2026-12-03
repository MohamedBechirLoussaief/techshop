const express = require('express');
const { getCart, addItem, updateItem, removeItem } = require('../controllers/cartController');

const router = express.Router();

router.get('/', getCart);
router.post('/items', addItem);
router.patch('/items/:productId', updateItem);
router.delete('/items/:productId', removeItem);

module.exports = router;
