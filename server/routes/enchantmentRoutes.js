// Nicholas Kulju
const { body, param } = require('express-validator');
const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const controller = require('../controllers/enchantmentController');

const enchantmentValidationRules = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Enchantment name is required')
        .isLength({ min: 2, max: 50 })
        .withMessage('Name must be between 2 and 50 characters')
        .not()
        .matches(/[<>]/)
        .withMessage('Name cannot contain < or >'),

    body('price')
        .isFloat({ min: 0 })
        .withMessage('Price must be 0 or greater')
        .toFloat(),

    body('bonus')
        .isBoolean()
        .withMessage('Bonus must be true or false')
        .toBoolean(),

    body('category')
        .isArray({ min: 1 })
        .withMessage('At least one category is required'),

    body('category.*')
        .isMongoId()
        .withMessage('Each category must have a valid ID')
];

const enchantmentIdValidation = [
    param('id')
        .isMongoId()
        .withMessage('Invalid enchantment ID')
];

router.get('/', controller.getEnchantments); // Route for multiple enchantments
router.get('/:id', controller.getEnchantment); // Route for single enchantment
router.post(
    '/', 
    requireAuth, 
    enchantmentValidationRules, 
    enchantmentIdValidation, 
    controller.createEnchantment
); // Route for creating a enchantment
router.put(
    '/:id',
    requireAuth,
    enchantmentValidationRules,
    enchantmentIdValidation,
    controller.updateEnchantment
); // Route for updating a enchantment
router.delete('/:id', requireAuth, controller.deleteEnchantment) // Route for deleting a enchantment

module.exports = router;
