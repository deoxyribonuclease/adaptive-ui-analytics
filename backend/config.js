require('dotenv').config();

module.exports = {
    jwtSecret: process.env.SECRET,
    jwtExpiry: '7d',
    port: process.env.PORT || 3001,
};
