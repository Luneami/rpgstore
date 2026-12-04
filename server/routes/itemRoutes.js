// Nicholas Kulju
const { body } = require('express-validator');
const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const controller = require('../controllers/itemController');
const multer = require('multer');

const itemValidationRules = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Item name is required')
        .isLength({ min: 2, max: 100 })
        .withMessage('Item name must be between 2 and 100 characters')
        .not()
        .matches(/[<>]/)
        .withMessage('Item name cannot contain < or >'),

    body('price')
        .isFloat({ min: 0 })
        .withMessage('Price must be 0 or more')
        .toFloat(),

    body('category')
        .isMongoId()
        .withMessage('Choose a valid category'),

    body('enchantments')
        .isArray()
        .withMessage('Enchantments must be an array'),

    body('enchantments.*')
        .isMongoId()
        .withMessage('Each enchantment must have a valid ID')
];

const updateItemValidationRules = [
    body('name')
        .optional()
        .trim()
        .notEmpty()
        .withMessage('Item name cannot be empty')
        .isLength({ min: 2, max: 100 })
        .withMessage('Item name must be between 2 and 100 characters')
        .not()
        .matches(/[<>]/)
        .withMessage('Item name cannot contain < or >'),

    body('price')
        .optional()
        .isFloat({ min: 0 })
        .withMessage('Price must be 0 or more')
        .toFloat(),

    body('category')
        .optional()
        .isMongoId()
        .withMessage('Choose a valid category'),

    body('enchantments')
        .optional()
        .isArray()
        .withMessage('Enchantments must be an array'),

    body('enchantments.*')
        .isMongoId()
        .withMessage('Each enchantment must have a valid ID')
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
router.get('/', controller.getItems); // Route for multiple items
router.get('/:id', controller.getItem); // Route for single item
router.post('/', requireAuth, itemValidationRules, controller.createItem); // Route for creating a item
router.put('/:id', requireAuth, updateItemValidationRules, controller.updateItem); // Route for updating a item
router.delete('/:id', controller.deleteItem) // Route for deleting a item

module.exports = router;