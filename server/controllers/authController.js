// Nicholas Kulju

const bcrypt = require('bcrypt');
const User = require('../models/User');

async function register(req, res) {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string') {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    if (password.length < 8) {
        return res.status(400).json({ error: 'Password must be 8+ characters' });
    }
    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ error: "Email already registered" });
    const hashed = await bcrypt.hash(password, 10);
    const user = await User.create({ email, password: hashed });
    res.status(201).json({ id: user._id, email: user.email });
}

async function login(req, res) {
    const { email, password } = req.body;
    if (typeof email !== 'string' || typeof password !== 'string') 
        return res.status(400).json({ error: 'Email and password required' });
    const user = await User.findOne({ email });
    const match = user && await bcrypt.compare(password, user.password);
    if (!match) return res.status(401).json({ error: 'Invalid credentials' });
    
    req.session.userId = user._id;
    res.json({ id: user._id, email: user.email });
}

function logout(req, res, next) {
    req.session.destroy(err => {
        if (err) return next(err);
        res.clearCookie('connect.sid');
        res.status(204).send();
    });
}

async function me(req, res) {
    if (!req.session.userId) return res.status(401).json({ error: 'Not logged in' });
    const user = await User.findById(req.session.userId).select('-password');
    if (!user) return res.status(401).json({ error: 'Not logged in' });
    res.json({ id: user._id, email: user.email });
}

module.exports = {register, login, logout, me};