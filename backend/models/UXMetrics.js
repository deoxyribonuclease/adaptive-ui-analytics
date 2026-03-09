const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const UXMetrics = sequelize.define('UXMetrics', {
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
    tickIndex: {
        type: DataTypes.INTEGER,
        allowNull: false,
        defaultValue: 0
    },
    uiModeAtTime: {
        type: DataTypes.STRING,
        allowNull: true
    },
    themeAtTime: {
        type: DataTypes.STRING,
        allowNull: true,
        defaultValue: 'dark'
    },
    hesitationTime: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    errorRate: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    pathEfficiency: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    cognitiveLoad: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    reward: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    effectiveness: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    efficiency: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    satisfaction: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    uxScore: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    predictedSuccess: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    stressLevel: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    focusStatus: {
        type: DataTypes.ENUM('stable', 'confused', 'expert'),
        allowNull: true,
        defaultValue: 'stable'
    },
    activePatterns: {
        type: DataTypes.JSON,
        allowNull: true
    }
});

module.exports = UXMetrics;
