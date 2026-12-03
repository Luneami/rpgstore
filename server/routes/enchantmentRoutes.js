// Nicholas Kulju

const { body } = require('express-validator');
const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const controller = require('../controllers/enchantmentController');
const multer = require('multer');

const enchantmentValidationRules = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Enchantment name is required')
        .not()
        .matches(/[<>]/)
        .withMessage('Enchantment name cannot contain < or >')
];

const upload = multer({
    dest: 'uploads/',
    limits: { fileSize: 2 * 1024 * 1024 }, // 2 MB
    fileFilter: (req, file, cb) => {
        const allowed = ['image/jpeg', 'image/png', 'image/webp'];
        cb(null, allowed.includes(file.mimetype));
    },
});

router.post('/:id/image', requireAuth, upload.single('image'), controller.uploadImage);
router.get('/', controller.getEnchantments); // Route for multiple enchantments
router.get('/:id', controller.getEnchantment); // Route for single enchantment
router.post('/', requireAuth, enchantmentValidationRules, controller.createEnchantment); // Route for creating a enchantment
router.put('/:id', requireAuth, enchantmentValidationRules, controller.updateEnchantment); // Route for updating a enchantment
router.delete('/:id', requireAuth, controller.deleteEnchantment) // Route for deleting a enchantment

module.exports = router;
