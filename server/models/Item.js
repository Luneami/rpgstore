// Nicholas Kulju

const mongoose = require('mongoose');
require('./Category');
require('./Enchantment');

const itemSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        minlength: 2,
        maxlength: 100,
        trim: true,
        validate: {
            validator: function(value) {
                return !/[<>]/.test(value);
            },
            message: 'Item name cannot contain < or >'
        }
    },

    price: {
        type: Number,
        required: true,
        min: 0
    },

    category: {
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Category',
        required: true
    },

    enchantments: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'Enchantment'
    }],

    imageFile: {
        type: String,
        default: null,
        validate: {
            validator: function(value) {
                return value === null ||
                    /^[a-zA-Z0-9_-]+\.(jpg|jpeg|png|webp)$/i.test(value);
            },
            message: 'Invalid image filename'
        }
    }

}, {
    timestamps: true
});

module.exports = mongoose.model('Item', itemSchema);
