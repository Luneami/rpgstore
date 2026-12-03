// Nicholas Kulju

const mongoose = require('mongoose');

mongoose.connection.on('connected', () => {
    console.log('Connected to the database');
});

mongoose.connection.on('error', (err) => {
    console.error('Database error:', err.message);
});

async function connectDB() {
    try {
        await mongoose.connect(process.env.MONGO_URI);
    } catch (err) {
        console.error('Could not connect:', err.message);
        process.exit(1);
    }
}
module.exports = connectDB;