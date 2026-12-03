// Nicholas Kulju


const Item = require('../models/Item');
const { validationResult } = require('express-validator');

// Returns an array of items, filtered by category and/or enchantments
async function getItems(req, res) {
    try {
        const { category, enchantments } = req.query;

        if (
            (category !== undefined && typeof category !== 'string') ||
            (enchantments !== undefined && typeof enchantments !== 'string')
        ) {
            return res.status(400).json({
                error: 'Invalid query parameters'
            });
        }

        const filter = {};

        if (category) filter.category = category;
        if (enchantments) filter.enchantments = enchantments;

        const items = await Item.find(filter)
            .collation({ locale: 'en', strength: 2 })
            .populate('category')
            .populate('enchantments');

        return res.json(items);
    } catch (err) {
        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

// Returns a single item
async function getItem(req, res) {
    try {
        const match = await Item.findById(req.params.id)
            .populate('category')
            .populate('enchantments');

        if (!match) {
            return res.status(404).json({
                error: 'No item with that id'
            });
        }

        res.json(match);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(404).json({
                error: 'No item with that id'
            });
        }

        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

// Creates an item
async function createItem(req, res) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const item = await Item.create(req.body);
        return res.status(201).json(item);
    } catch (err) {
        if (err.name === 'ValidationError') {
            return res.status(400).json({ error: err.message });
        }

        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

// Updates an item
async function updateItem(req, res) {
    const errors = validationResult(req);

    if (!errors.isEmpty()) {
        return res.status(400).json({
            errors: errors.array()
        });
    }

    try {
        const item = await Item.findByIdAndUpdate(
            req.params.id,
            req.body,
            { returnDocument: 'after', runValidators: true }
        );

        if (!item) {
            return res.status(404).json({
                error: 'Item not found'
            });
        }

        return res.status(200).json(item);
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(404).json({
                error: 'Item not found'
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

// Deletes an item
async function deleteItem(req, res) {
    try {
        const item = await Item.findByIdAndDelete(req.params.id);

        if (!item) {
            return res.status(404).json({
                error: 'Item not found'
            });
        }

        return res.status(204).send();
    } catch (err) {
        if (err.name === 'CastError') {
            return res.status(404).json({
                error: 'Item not found'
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

// Uploads an item image
async function uploadImage(req, res) {
    if (!req.file) {
        return res.status(400).json({ error: 'No image' });
    }

    try {
        const item = await Item.findByIdAndUpdate(
            req.params.id,
            { imageFile: req.file.filename },
            { returnDocument: 'after' }
        );

        if (!item) {
            return res.status(404).json({ error: 'Not found' });
        }

        return res.json(item);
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
    getItems,
    getItem,
    createItem,
    updateItem,
    deleteItem,
    uploadImage
};
