require('dotenv').config();

module.exports = {
    jwtSecret: process.env.SECRET || 'fallback_secret',
    jwtExpiry: '7d',
    port: process.env.PORT || 3001,
};
