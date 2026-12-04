// Nicholas Kulju
const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const cartController = require('../controllers/cartController');

router.use(requireAuth); // every route below needs a login

router.get('/', cartController.getCart); // GET /api/cart
router.post('/', cartController.addItem);
router.put('/:itemId', cartController.updateEnchantments); // Update enchantments on a cart item
router.delete('/:itemId', cartController.removeItem);

module.exports = router;