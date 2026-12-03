// Nicholas Kulju

const Category = require('../models/Category');
const { validationResult } = require('express-validator');

// Returns an array of categories
async function getCategories(req, res) {
    try {
        const categories = await Category.find();
        res.json(categories);
    } catch (err) {
        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

// Returns a single category
async function getCategory(req, res) {
    try {
        const match = await Category.findById(req.params.id);

        if (!match) {
            return res.status(404).json({
                error: 'No category with that id'
            });
        }

        res.json(match);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(404).json({
                error: 'No category with that id'
            });
        }

        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

// Creates a category
async function createCategory(req, res) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({ errors: errors.array() });
    }

    try {
        const category = await Category.create(req.body);
        return res.status(201).json(category);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ error: err.message });
        }

        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

// Deletes a category
async function deleteCategory(req, res) {
    try {
        const category = await Category.findByIdAndDelete(req.params.id);

        if (!category) {
            return res.status(404).json({
                error: 'Category not found'
            });
        }

        return res.status(204).send();
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(404).json({
                error: 'Category not found'
            });
        }

        if (err.name === 'ValidationError') {
            return res.status(400).json({ error: err.message });
        }

        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

module.exports = {
    getCategories,
    getCategory,
    createCategory,
    deleteCategory
};