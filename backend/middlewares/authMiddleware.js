const jwt = require('jsonwebtoken');
const config = require('../config');

const verifyToken = (allowedRoles = []) => {
    return (req, res, next) => {
        const authHeader = req.header('Authorization');

        if (!authHeader || !authHeader.startsWith('Bearer ')) {
            return res.status(401).json({ error: 'Токен відсутній, авторизація відхилена' });
        }

        const token = authHeader.split(' ')[1];

        try {
            const decoded = jwt.verify(token, config.jwtSecret);
            req.user = decoded.user;

            if (allowedRoles.length > 0 && !allowedRoles.includes(decoded.user.role)) {
                return res.status(403).json({ error: 'Доступ заборонено: недостатньо прав' });
            }

            next();
        } catch (err) {
            return res.status(401).json({ error: 'Токен недійсний' });
        }
    };
};

module.exports = verifyToken;
