// Nicholas Kulju
const { body, param } = require('express-validator');
const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const controller = require('../controllers/categoryController');

const categoryValidationRules = [
    body('name')
        .trim()
        .notEmpty()
        .withMessage('Category name is required')
        .isLength({ min: 2, max: 50 })
        .withMessage('Category name must be between 2 and 50 characters')
        .not()
        .matches(/[<>]/)
        .withMessage('Category name cannot contain < or >')
];

const categoryIdValidation = [
    param('id').isMongoId()
        .withMessage('Invalid category ID')
];

router.get('/', controller.getCategories); // Route for multiple categories
router.get('/:id', controller.getCategory); // Route for single category
router.post('/', requireAuth, categoryValidationRules, controller.createCategory); // Route for creating a category
router.delete('/:id', requireAuth, categoryIdValidation, controller.deleteCategory) // Route for deleting a category

module.exports = router;