const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const User = require('../models/User');

const register = async ({ login, password, role, email, phone }) => {
    const existing = email ? await User.findOne({ where: { email } }) : null;
    if (existing) throw new Error('Користувач з таким email вже існує');

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({ login, password: hashedPassword, role, email, phone });
    return { id: user.id, login: user.login, role: user.role, email: user.email };
};

const login = async (email, password) => {
    const user = await User.findOne({ where: { email } });
    if (!user) return { error: 'Невірний email або пароль' };

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return { error: 'Невірний email або пароль' };

    const payload = { user: { id: user.id, role: user.role, login: user.login } };
    const token = jwt.sign(payload, config.jwtSecret, { expiresIn: config.jwtExpiry });

    return { token, user: { id: user.id, login: user.login, role: user.role, email: user.email } };
};

module.exports = { register, login };
