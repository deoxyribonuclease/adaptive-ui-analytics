const authService = require('../services/authService');
const User = require('../models/User');

const register = async (req, res) => {
    const { login, password, role, email, phone } = req.body;
    try {
        const user = await authService.register({ login, password, role, email, phone });
        res.status(201).json(user);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
};

const login = async (req, res) => {
    const { email, password } = req.body;
    try {
        const result = await authService.login(email, password);
        if (result.error) return res.status(401).json(result);
        res.status(200).json(result);
    } catch (error) {
        res.status(500).json({ error: `Помилка сервера: ${error.message}` });
    }
};

const me = async (req, res) => {
    try {
        const user = await User.findByPk(req.user.id, {
            attributes: ['id', 'login', 'role', 'email', 'phone']
        });
        if (!user) return res.status(404).json({ error: 'Користувача не знайдено' });
        res.json(user);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
};

module.exports = { register, login, me };
