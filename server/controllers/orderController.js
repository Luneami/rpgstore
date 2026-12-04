// Nicholas Kulju
const mongoose = require('mongoose');
const Cart = require('../models/Cart');
const Order = require('../models/Order');
const Item = require('../models/Item');
const Enchantment = require('../models/Enchantment');

async function checkout(req, res) {
    try {
        const existingOrder = await Order.findOne({
            user: req.session.userId,
            status: 'pending'
        });

        if (existingOrder) {
            return res.json(existingOrder);
        }

        const cart = await Cart.findOne({
            user: req.session.userId
        });

        if (!cart || cart.items.length === 0) {
            return res.status(400).json({
                error: 'Cart is empty'
            });
        }

        const orderItems = [];
        let total = 0;

        for (const cartItem of cart.items) {
            // Validate quantity
            if (!Number.isInteger(cartItem.quantity) || cartItem.quantity < 1) {
                return res.status(400).json({
                    error: 'Invalid item quantity'
                });
            }

            // Find item
            const item = await Item.findById(cartItem.item);

            if (!item) {
                return res.status(404).json({
                    error: 'An item in your cart no longer exists'
                });
            }

            // Find enchantments
            const enchantments = await Enchantment.find({
                _id: { $in: cartItem.enchantments }
            }).select('price category bonus');

            if (enchantments.length !== cartItem.enchantments.length) {
                return res.status(400).json({
                    error: 'An enchantment in your cart no longer exists'
                });
            }

            // Check enchantment compatibility
            const invalidEnchantment = enchantments.some(enchantment =>
                !enchantment.category.some(category =>
                    category.toString() === item.category.toString()
                )
            );

            if (invalidEnchantment) {
                return res.status(400).json({
                    error: 'An enchantment is not compatible with this item'
                });
            }

            // Calculate prices on the server
            const enchantmentPrice = enchantments.reduce(
                (sum, enchantment) => sum + enchantment.price,
                0
            );

            const unitPrice = item.price + enchantmentPrice;
            const lineTotal = unitPrice * cartItem.quantity;

            total += lineTotal;

            orderItems.push({
                item: item._id,
                enchantments: enchantments.map(e => e._id),
                quantity: cartItem.quantity,
                price: unitPrice
            });
        }

        const order = await Order.create({
            user: req.session.userId,
            items: orderItems,
            total
        });

        return res.status(201).json(order);

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });
    }
}

// Get the user's orders
async function getOrders(req, res) {
    try {
        const orders = await Order.find({
            user: req.session.userId
        })
            .select('items total status createdAt')
            .populate({
                path: 'items.item',
                select: 'name price imageFile category'
            })
            .populate({
                path: 'items.enchantments',
                select: 'name price bonus'
            })
            .sort({ createdAt: -1 })
            .lean();

        return res.status(200).json(orders);

    } catch (err) {
        console.error(err);

        return res.status(500).json({
            error: 'Could not retrieve orders'
        });
    }
}

// Pay for an order
async function payOrder(req, res) {
    if (!mongoose.isValidObjectId(req.params.id)) {
        return res.status(400).json({
            error: 'Invalid order ID'
        });
    }

    const session = await mongoose.startSession();

    try {
        let paidOrder;

        await session.withTransaction(async () => {
            paidOrder = await Order.findOneAndUpdate(
                {
                    _id: req.params.id,
                    user: req.session.userId,
                    status: 'pending'
                },
                { $set: { status: 'paid' } },
                {
                    new: true,
                    runValidators: true,
                    session
                }
            );

            if (!paidOrder) {
                throw new Error('NO_PENDING_ORDER');
            }

            await Cart.updateOne(
                { user: req.session.userId },
                { $set: { items: [] } },
                { session }
            );
        });

        return res.json(paidOrder);

    } catch (err) {
        if (err.message === 'NO_PENDING_ORDER') {
            return res.status(404).json({
                error: 'No pending order found'
            });
        }

        console.error(err);

        return res.status(500).json({
            error: 'Something unexpected went wrong'
        });

    } finally {
        await session.endSession();
    }
}

module.exports = {
    checkout,
    getOrders,
    payOrder
};
