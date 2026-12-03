// Nicholas Kulju

const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema({
  name: { type: String, minlength: 2 , required: true},
});

const Category = mongoose.model('Category', categorySchema);

module.exports = Category;
