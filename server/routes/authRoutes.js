// Nicholas Kulju

const express = require('express');
const authController = require('../controllers/authController');
const router = express.Router();

router.post('/register', authController.register); // POST /api/auth/register
router.post('/login', authController.login);
router.post('/logout', authController.logout);
router.get('/me', authController.me);

module.exports = router;