// @author Nicholas Kulju
// RPGStore API - Final Project

require('dotenv').config();
const express = require('express');
const connectDB = require('./models/db')

const cors = require('cors');
const app = express();
app.use(express.json());
const multer = require('multer');
const session = require('express-session');

// Logger
function logger(req, res, next) {
    console.log(`${req.method} ${req.path}`);
    next();
}
app.use(logger);

app.use(cors({
    origin: process.env.CLIENT_ORIGIN || 'http://localhost:5173',
    credentials:true
}));

// Session cookie
app.use(session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,
    cookie: {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        maxAge: 1000 * 60 * 60, // 1 hour
    },
}));

// Auth route
const authRoutes = require ('./routes/authRoutes');
app.use('/api/auth', authRoutes);

// Upload route
app.use('/uploads', express.static('uploads'));

// Category Routes
const categoryRoutes = require ('./routes/categoryRoutes');
app.use('/api/categories', categoryRoutes);

// Enchantment routes
const enchantmentRoutes = require ('./routes/enchantmentRoutes');
app.use('/api/enchantments', enchantmentRoutes);

// Item routes
const itemRoutes = require ('./routes/itemRoutes');
app.use('/api/items', itemRoutes);

// Cart routes
const cartRoutes = require ('./routes/cartRoutes')
app.use("/api/cart", cartRoutes);

// Order routes
const orderRoutes = require ('./routes/orderRoutes')
app.use("/api/order", orderRoutes);

// Testing error handling
app.get('/api/error-test', (req, res) => {
    throw new Error('Deliberate test error')
});

// Basic response
app.get('/', (req, res) => {
    res.send('ShopFront API is running.');
});

// Status response
app.get('/api/status', (req, res) => {
    res.json({
        status: "ok",
        time: (new Date().toISOString())
    })
});


app.use('/api', (req, res) => {
    res.status(404).json({ error: 'Not found' });
});

// Error handling
app.use((err, req, res, next) => {
    if (err instanceof multer.MulterError) {
        return res.status(400).json({ error: err.message });
    }
    console.error(err.stack);
    res.status(500).json({
        error: "Something went wrong."
    });
});

const PORT = process.env.PORT || 3000;
connectDB().then( () => {
    app.listen(PORT, () => {
        console.log(`RPGStore API listening on port ${PORT}`);
    });
});
