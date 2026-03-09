const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const UIAdaptation = sequelize.define('UIAdaptation', {
    id: {
        type: DataTypes.INTEGER,
        autoIncrement: true,
        primaryKey: true
    },
    sessionId: {
        type: DataTypes.INTEGER,
        allowNull: false,
        references: { model: 'ResearchSessions', key: 'id' },
        onDelete: 'CASCADE'
    },
    timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    fromMode: {
        type: DataTypes.STRING,
        allowNull: true
    },
    toMode: {
        type: DataTypes.ENUM('ПІДТРИМКА', 'СТАНДАРТ', 'СТАТИКА'),
        allowNull: false
    },
    trigger: {
        type: DataTypes.ENUM('manual', 'auto_mbrl', 'onboarding_choice', 'onboarding_complete'),
        allowNull: false,
        defaultValue: 'manual'
    },
    focusHierarchy: {
        type: DataTypes.JSON,
        allowNull: true
    },
    elasticity: {
        type: DataTypes.FLOAT,
        allowNull: true,
        defaultValue: 1.0
    },
    worldModelState: {
        type: DataTypes.JSON,
        allowNull: true
    }
});

module.exports = UIAdaptation;
