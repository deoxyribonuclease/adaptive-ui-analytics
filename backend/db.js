const { Sequelize } = require('sequelize');
const path = require('path');

const dbPath = path.join(__dirname, 'data', 'research.db');

const sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: dbPath,
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    retry: {
        match: [/SQLITE_BUSY/],
        max: 5
    }
});

module.exports = sequelize;
