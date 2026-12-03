// Nicholas Kulju

const { body } = require('express-validator');
const express = require('express');
const router = express.Router();
const requireAuth = require('../middleware/requireAuth');
const controller = require('../controllers/categoryController');

const categoryValidationRules = [
    body('name')
        .trim()
        .isLength({ min: 2 })
        .withMessage('Name needs 2+ characters'),  
]

router.get('/', controller.getCategories); // Route for multiple categories
router.get('/:id', controller.getCategory); // Route for single category
router.post('/', requireAuth, categoryValidationRules, controller.createCategory); // Route for creating a category
router.delete('/:id', requireAuth, controller.deleteCategory) // Route for deleting a category

module.exports = router;