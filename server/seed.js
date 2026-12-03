// Nicholas Kulju
require('dotenv').config();
const mongoose = require('mongoose');
const Enchantment = require('./models/Enchantment');
const Item = require('./models/Item');
const Category = require('./models/Category');

async function seed() {
    await mongoose.connect(process.env.MONGO_URI);

    // Empty both collections so every run starts fresh
    await Category.deleteMany({});
    await Enchantment.deleteMany({});
    await Item.deleteMany({});

    // insertMany() returns the new documents, including their _id values

    const categories = await Category.insertMany([
      { name: 'clothes'},
      { name: 'components'},
      { name: 'weapons'}
    ]);

    const clothes = categories.find(c => c.name === 'clothes')._id;
    const components = categories.find(c => c.name === 'components')._id;
    const weapons = categories.find(c => c.name === 'weapons')._id;

    const enchantments = await Enchantment.insertMany([
        { name: '+1', category: [clothes, weapons], price: 50, bonus: true },
        { name: 'Water breathing', category: [clothes, components], price: 20, bonus: false },
        { name: 'Flaming', category: [weapons], price: 40, bonus: false }
    ]);

    const plusOne = enchantments.find(e => e.name === '+1')._id;
    const waterBreathing = enchantments.find(e => e.name === 'Water breathing')._id;

    const items = await Item.insertMany([
      { name: 'Hat', category: clothes },
      { name: 'Mask', category: clothes, enchantments: [waterBreathing] },
      { name: 'Robe', category: clothes, enchantments: [plusOne] },
      { name: 'Staff', category: weapons },
      { name: 'Jade orb', category: components }
    ]);


    console.log('Database seeded');
    await mongoose.disconnect();
}

seed();