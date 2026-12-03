// Nicholas Kulju

const mongoose = require('mongoose');
require('./Category');

const enchantmentSchema = new mongoose.Schema({
  name: { type: String, minlength: 2 , required: true},
  category: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true}],
  bonus: { type: Boolean, required: true },
  price: { type: Number, min: 0, required: true},
  imageFile: { type: String, default: null}
});

const Enchantment = mongoose.model('Enchantment', enchantmentSchema);

module.exports = Enchantment;
