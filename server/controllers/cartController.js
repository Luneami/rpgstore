// Nicholas Kulju
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Item = require('../models/Item');
const Enchantment = require('../models/Enchantment');

// Find existing cart or create a new one
async function getOrCreateCart(req) {
    let cart = await Cart.findOne({ user: req.session.userId });

    if (!cart) {
        cart = await Cart.create({
            user: req.session.userId,
            items: []
        });
    }

    return cart;
}

// Get the user's cart
async function getCart(req, res) {
    try {
        const cart = await getOrCreateCart(req);

        await cart.populate([
            { path: 'items.item', populate: [
                { path: 'category' }
            ]},
            { path: 'items.enchantments' }
        ]);

        res.json(cart);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

// Add an item to the cart
async function addItem(req, res) {
    const { itemId, quantity = 1 } = req.body;

    if (!mongoose.isValidObjectId(itemId)) {
        return res.status(400).json({
            error: 'Valid itemId is required'
        });
    }

    if (!Number.isInteger(quantity) || quantity < 1) {
        return res.status(400).json({
            error: 'Quantity must be a positive integer'
        });
    }

    if (quantity > 99) {
        return res.status(400).json({
            error: 'Maximum quantity is 99'
        });
    }

    try {
        const item = await Item.findById(itemId);

        if (!item) {
            return res.status(404).json({
                error: 'Item not found'
            });
        }

        const cart = await getOrCreateCart(req);

        const line = cart.items.find(
            i => i.item.toString() === itemId &&
                 i.enchantments.length === 0
        );

        if (line) {
            line.quantity += quantity;
        } else {
            cart.items.push({
                item: itemId,
                enchantments: [],
                quantity
            });
        }

        await cart.save();

        await cart.populate([
            {
                path: 'items.item',
                populate: [{ path: 'category' }]
            },
            { path: 'items.enchantments' }
        ]);

        return res.status(201).json(cart);

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            error: 'Could not add item to cart'
        });
    }
}

// Remove an item from the cart
async function removeItem(req, res) {
    try {
        const { itemId } = req.params;

        if (!mongoose.isValidObjectId(itemId)) {
            return res.status(400).json({
                error: 'Invalid item id'
            });
        }

        const cart = await Cart.findOne({
            user: req.session.userId
        });

        if (!cart) {
            return res.status(404).json({
                error: 'Cart not found'
            });
        }

        cart.items = cart.items.filter(
            i => i._id.toString() !== itemId &&
                 i.item.toString() !== itemId
        );

        await cart.save();

        await cart.populate([
            { path: 'items.item', populate: [
                { path: 'category' }
            ]},
            { path: 'items.enchantments' }
        ]);

        res.json(cart);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }
}

// Update enchantments on a cart item
async function updateEnchantments(req, res) {
    const { enchantments } = req.body;
    const { itemId } = req.params;

    if (!mongoose.isValidObjectId(itemId)) {
        return res.status(400).json({
            error: 'Invalid cart item ID'
        });
    }

    if (
        !Array.isArray(enchantments) ||
        !enchantments.every(mongoose.isValidObjectId)
    ) {
        return res.status(400).json({
            error: 'Invalid enchantments'
        });
    }

    // Prevent duplicate enchantments
    if (new Set(enchantments.map(id => id.toString())).size !== enchantments.length) {
        return res.status(400).json({
            error: 'Duplicate enchantments are not allowed'
        });
    }

    try {
        const cart = await Cart.findOne({
            user: req.session.userId
        });

        if (!cart) {
            return res.status(404).json({
                error: 'Cart not found'
            });
        }

        const line = cart.items.id(itemId);

        if (!line) {
            return res.status(404).json({
                error: 'Cart item not found'
            });
        }

        const item = await Item.findById(line.item);

        if (!item) {
            return res.status(404).json({
                error: 'Item not found'
            });
        }

        const foundEnchantments = await Enchantment.find({
            _id: { $in: enchantments }
        });

        if (foundEnchantments.length !== enchantments.length) {
            return res.status(400).json({
                error: 'One or more enchantments do not exist'
            });
        }

        // Check category compatibility
        const invalidCategory = foundEnchantments.some(enchantment =>
            !enchantment.category.some(category =>
                category.toString() === item.category.toString()
            )
        );

        if (invalidCategory) {
            return res.status(400).json({
                error: 'Enchantment is incompatible with this item'
            });
        }

        // Enforce bonus/non-bonus restrictions
        const bonusCount = foundEnchantments.filter(e => e.bonus).length;
        const nonBonusCount = foundEnchantments.filter(e => !e.bonus).length;

        if (bonusCount > 1 || nonBonusCount > 1) {
            return res.status(400).json({
                error: 'Only one bonus and one non-bonus enchantment are allowed'
            });
        }

        line.enchantments = enchantments;

        await cart.save();

        await cart.populate([
            {
                path: 'items.item',
                populate: [{ path: 'category' }]
            },
            { path: 'items.enchantments' }
        ]);

        return res.json(cart);

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            error: 'Could not update enchantments'
        });
    }
}

module.exports = {
    getCart,
    addItem,
    removeItem,
    updateEnchantments
};
