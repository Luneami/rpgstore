// Nicholas Kulju

const bcrypt = require('bcrypt');
const User = require('../models/User');


async function register(req, res) {
    const { name, username, password } = req.body;

    if (
        typeof name !== 'string' ||
        typeof username !== 'string' ||
        typeof password !== 'string' ||
        !name.trim() ||
        !username.trim()
    ) {
        return res.status(400).json({ error: 'Name, username and password are required' });
    }

    if (name.trim().length < 2) {
        return res.status(400).json({ error: 'Name must be at least 2 characters' });
    }
    if (username.trim().length < 2) {
        return res.status(400).json({ error: 'Username must be at least 2 characters' });
    }
    if (password.length < 8) {
        return res.status(400).json({ error: 'Password must be at least 8 characters' });
    }

    const existing = await User.findOne({
        username: username.trim()
    });

    if (existing) {
        return res.status(409).json({ error: 'Username already registered' });
    }

    const hashed = await bcrypt.hash(password, 10);

    const user = await User.create({
        name: name.trim(),
        username: username.trim(),
        password: hashed
    });

    res.status(201).json({
        id: user._id,
        name: user.name,
        username: user.username
    });
}

async function login(req, res) {
    const { username, password } = req.body;

    if (
        typeof username !== 'string' ||
        typeof password !== 'string'
    ) {
        return res.status(400).json({
            error: 'Username and password required'
        });
    }

    const user = await User.findOne({
        username: username.trim()
    });

    const match = user && await bcrypt.compare(
        password,
        user.password
    );

    if (!match) {
        return res.status(401).json({
            error: 'Invalid credentials'
        });
    }

    req.session.userId = user._id;

    res.json({
        id: user._id,
        name: user.name,
        username: user.username
    });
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
    res.json({ id: user._id, name: user.name, username: user.username });
}

module.exports = {register, login, logout, me};