const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const ResearchSession = sequelize.define('ResearchSession', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    userId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'Users', key: 'id' },
        onDelete: 'SET NULL'
    },
    sessionToken: {
        type: DataTypes.UUID,
        defaultValue: DataTypes.UUIDV4,
        allowNull: false,
        unique: true
    },
    startTime: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    endTime: {
        type: DataTypes.DATE,
        allowNull: true
    },
    durationSeconds: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    isNewUser: {
        type: DataTypes.BOOLEAN,
        allowNull: true
    },
    initialUiMode: {
        type: DataTypes.STRING,
        allowNull: true
    },
    themePreference: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: 'dark'
    },
    deviceInfo: {
        type: DataTypes.JSON,
        allowNull: true
    },
    status: {
        type: DataTypes.ENUM('active', 'completed', 'abandoned'),
        allowNull: false,
        defaultValue: 'active'
    },
    exportedJson: {
        type: DataTypes.TEXT,
        allowNull: true
    }
});

module.exports = ResearchSession;
