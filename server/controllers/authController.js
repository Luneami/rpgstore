// Nicholas Kulju
const bcrypt = require('bcrypt');
const User = require('../models/User');


async function register(req, res) {
    try {
        const { name, username, password } = req.body;
        const passwordPattern = /^(?=.*\d)(?=.*[A-Z])(?=.*[a-z]).{8,}$/;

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
        if (/[<>]/.test(name)) {
            return res.status(400).json({
                error: 'Name cannot contain < or >'
            });
        }

        if (username.trim().length < 2) {
            return res.status(400).json({ error: 'Username must be at least 2 characters' });
        }
        if (/[<>]/.test(username)) {
            return res.status(400).json({
                error: 'Username cannot contain < or >'
            });
        }
        
        if (!passwordPattern.test(password)) {
            return res.status(400).json({
                error: 'Password must be at least 8 characters and contain an uppercase letter, lowercase letter and number'
            });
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
    } catch (err) {
        next(err);
    }
}

async function login(req, res, next) {
    try {
        const { username, password } = req.body;

        if (
            typeof username !== 'string' ||
            typeof password !== 'string' ||
            !username.trim() ||
            !password
        ) {
            return res.status(400).json({
                error: 'Username and password are required'
            });
        }

        const user = await User.findOne({
            username: username.trim()
        });

        if (!user) {
            return res.status(401).json({
                error: 'Invalid credentials'
            });
        }

        const match = await bcrypt.compare(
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

    } catch (err) {
        next(err);
    }
}


function logout(req, res, next) {
    req.session.destroy(err => {
        if (err) return next(err);
        res.clearCookie('connect.sid');
        res.status(204).send();
    });
}

async function me(req, res, next) {
    try {
        if (!req.session.userId) {
            return res.status(401).json({
                error: 'Not logged in'
            });
        }

        const user = await User.findById(
            req.session.userId
        ).select('-password');

        if (!user) {
            return res.status(401).json({
                error: 'Not logged in'
            });
        }

        res.json({
            id: user._id,
            name: user.name,
            username: user.username
        });

    } catch (err) {
        next(err);
    }
}

module.exports = {register, login, logout, me};