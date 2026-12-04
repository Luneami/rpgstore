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

    const bonusEnchantments = [];
    const basePrice = 1000;
    const mult = 4;

    for (let level = 1; level <= 3; level++) {
        bonusEnchantments.push({
            name: `+${level}`,
            category: [clothes, weapons],
            price: basePrice * Math.pow(mult, level - 1),
            bonus: true
        });
    }

    const enchantments = await Enchantment.insertMany([
        ...bonusEnchantments,
        { name: 'Water breathing', category: [clothes, components], price: 1000, bonus: false },
        { name: 'Flaming', category: [weapons], price: 5000, bonus: false }
    ]);


    const items = await Item.insertMany([
      { name: 'Hat', price: 0, category: clothes },
      { name: 'Mask', price: 0, category: clothes },
      { name: 'Robe', price: 1, category: clothes },
      { name: 'Staff', price: 5, category: weapons },
      { name: 'Jade orb', price: 20, category: components }
    ]);


    console.log('Database seeded');
    await mongoose.disconnect();
}

seed();