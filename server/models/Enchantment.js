// Nicholas Kulju
const mongoose = require('mongoose');
require('./Category');

const enchantmentSchema = new mongoose.Schema({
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
            message: 'Enchantment name cannot contain < or >'
        }
    },

    category: {
        type: [{
            type: mongoose.Schema.Types.ObjectId,
            ref: 'Category',
            required: true
        }],
        validate: {
            validator: function(value) {
                return value.length > 0;
            },
            message: 'At least one category is required'
        }
    },

    bonus: {
        type: Boolean,
        required: true
    },

    price: {
        type: Number,
        required: true,
        min: 0
    }
});

module.exports = mongoose.model('Enchantment', enchantmentSchema);
