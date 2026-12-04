// Nicholas Kulju
const mongoose = require('mongoose');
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
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid category ID' });
    }

    try {
        const category = await Category.findById(req.params.id);

        if (!category) {
            return res.status(404).json({
                error: 'No category with that id'
            });
        }

        return res.json(category);
    } catch (err) {
        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

// Creates a category
async function createCategory(req, res) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { name } = req.body;

        const category = await Category.create({
            name: name.trim()
        });

        return res.status(201).json(category);

    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({
                error: err.message
            });
        }

        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

// Deletes a category
async function deleteCategory(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({ error: 'Invalid category ID' });
    }

    try {
        const category = await Category.findByIdAndDelete(req.params.id);

        if (!category) {
            return res.status(404).json({
                error: 'Category not found'
            });
        }

        return res.status(204).send();
    } catch (err) {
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