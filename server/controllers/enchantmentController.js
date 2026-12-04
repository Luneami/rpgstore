// Nicholas Kulju
const mongoose = require('mongoose');
const Enchantment = require('../models/Enchantment');
const Category = require('../models/Category');
const { validationResult } = require('express-validator');

// Returns an array of enchantments, filtered by category

async function getEnchantments(req, res) {
    try {
        const filter = {};
        const { category } = req.query;

        // Ensure category is a string
        if (category !== undefined && typeof category !== 'string') {
            return res.status(400).json({
                error: 'Category must be a string'
            });
        }

        if (category) {
            // Escape special regex characters
            const categoryNames = category.split(',').map(name => {
                const escaped = name.trim().replace(
                    /[.*+?^${}()|[\]\\]/g,
                    '\\$&'
                );

                return new RegExp(`^${escaped}$`, 'i');
            });

            const categories = await Category.find({
                name: { $in: categoryNames }
            });

            filter.category = {
                $in: categories.map(cat => cat._id)
            };
        }

        const enchantments = await Enchantment.find(filter)
            .populate('category');

        return res.json(enchantments);

    } catch (err) {
        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}


async function getEnchantment(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
            error: 'Invalid enchantment ID'
        });
    }

    try {
        const match = await Enchantment.findById(req.params.id)
            .populate('category');

        if (!match) {
            return res.status(404).json({
                error: 'No enchantment with that id'
            });
        }

        return res.json(match);

    } catch (err) {
        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

// Creates an enchantment
async function createEnchantment(req, res) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { name, price, bonus, category } = req.body;
        const enchantment = await Enchantment.create({
            name,
            price,
            bonus,
            category
        });
        return res.status(201).json(enchantment);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ error: err.message });
        }

        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

// Updates an enchantment
async function updateEnchantment(req, res) {
    const errors = validationResult(req);

    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
            error: 'Invalid enchantment ID'
        });
    }

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const { name, price, bonus, category } = req.body;

        const enchantment = await Enchantment.findByIdAndUpdate(
            req.params.id,
            {
                name,
                price,
                bonus,
                category
            },
            {
                new: true,
                runValidators: true
            }
        );

        if (!enchantment) {
            return res.status(404).json({
                error: 'Enchantment not found'
            });
        }

        return res.status(200).json(enchantment);

    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(404).json({
                error: 'Enchantment not found'
            });
        }

        if (err.name === 'ValidationError') {
            return res.status(400).json({
                error: err.message
            });
        }

        console.error(err);

        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

// Deletes an enchantment
async function deleteEnchantment(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
            error: 'Invalid enchantment ID'
        });
    }

    try {
        const enchantment = await Enchantment.findByIdAndDelete(req.params.id);

        if (!enchantment) {
            return res.status(404).json({
                error: 'Enchantment not found'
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
    getEnchantments,
    getEnchantment,
    createEnchantment,
    updateEnchantment,
    deleteEnchantment
};