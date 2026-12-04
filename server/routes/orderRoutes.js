// Nicholas Kulju
const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const orderController = require('../controllers/orderController');

router.use(requireAuth); // every route below needs a login

router.post('/checkout', orderController.checkout);
router.get('/', orderController.getOrders); // GET /api/orders
router.post('/:id/pay', orderController.payOrder);

module.exports = router;