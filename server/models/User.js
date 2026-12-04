// Nicholas Kulju

const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
    name: {
        type: String,
        required: true,
        trim: true,
        minlength: 2,
        maxlength: 100,
        validate: {
            validator: function(value) {
                return !/[<>]/.test(value);
            },
            message: 'Name cannot contain < or >'
        }
    },

    username: {
        type: String,
        required: true,
        unique: true,
        trim: true,
        lowercase: true,
        minlength: 2,
        maxlength: 30,
        match: /^[a-z0-9_]+$/
    },

    password: {
        type: String,
        required: true,
        minlength: 8
    }
});

const User = mongoose.model('User', userSchema);

module.exports = User;
