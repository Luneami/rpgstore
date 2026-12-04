// Nicholas Kulju

const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        minlength: 2,
        maxlength: 50,
        trim: true,
        validate: {
            validator: function(value) {
                return !/[<>]/.test(value);
            },
            message: 'Category name cannot contain < or >'
        }
    }
});

const Category = mongoose.model('Category', categorySchema);

module.exports = Category;
