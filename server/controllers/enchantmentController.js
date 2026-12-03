// Nicholas Kulju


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


// Returns a single enchantment
async function getEnchantment(req, res) {
    try {
        const match = await Enchantment.findById(req.params.id)
            .populate('category');

        if (!match) {
            return res.status(404).json({
                error: 'No enchantment with that id'
            });
        }

        res.json(match);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(404).json({
                error: 'No enchantment with that id'
            });
        }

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
        const enchantment = await Enchantment.create(req.body);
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

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const enchantment = await Enchantment.findByIdAndUpdate(
            req.params.id,
            req.body,
            { returnDocument: 'after', runValidators: true }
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
            return res.status(400).json({ error: err.message });
        }

        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

// Deletes an enchantment
async function deleteEnchantment(req, res) {
    try {
        const enchantment = await Enchantment.findByIdAndDelete(req.params.id);

        if (!enchantment) {
            return res.status(404).json({
                error: 'Enchantment not found'
            });
        }

        return res.status(204).send();
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(404).json({
                error: 'Enchantment not found'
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

// Uploads an enchantment image
async function uploadImage(req, res) {
    if (!req.file) {
        return res.status(400).json({ error: 'No image' });
    }

    try {
        const enchantment = await Enchantment.findByIdAndUpdate(
            req.params.id,
            { imageFile: req.file.filename },
            { returnDocument: 'after' }
        );

        if (!enchantment) {
            return res.status(404).json({ error: 'Not found' });
        }

        return res.json(enchantment);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(404).json({ error: 'Not found' });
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
    getEnchantments,
    getEnchantment,
    createEnchantment,
    updateEnchantment,
    deleteEnchantment,
    uploadImage
};