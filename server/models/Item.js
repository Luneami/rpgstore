// Nicholas Kulju

const mongoose = require('mongoose');
require('./Category');
require('./Enchantment');

const itemSchema = new mongoose.Schema({
  name: { type: String, minlength: 2 , required: true},
  price: { type: Number, min:0, required: true },
  category: { type: mongoose.Schema.Types.ObjectId, ref: 'Category', required: true},
  enchantments: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Enchantment' }],
  imageFile: { type: String, default: null},
}, { 
    timestamps:true 
});

const Item = mongoose.model('Item', itemSchema);

module.exports = Item;