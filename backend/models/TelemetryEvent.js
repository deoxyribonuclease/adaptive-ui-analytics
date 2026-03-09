const { DataTypes } = require('sequelize');
const sequelize = require('../db');

const TelemetryEvent = sequelize.define('TelemetryEvent', {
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
    currentAdaptationId: {
        type: DataTypes.INTEGER,
        allowNull: true,
        references: { model: 'UIAdaptations', key: 'id' },
        onDelete: 'SET NULL'
    },
    timestamp: {
        type: DataTypes.DATE,
        allowNull: false,
        defaultValue: DataTypes.NOW
    },
    eventType: {
        type: DataTypes.ENUM(
            'click',
            'dead_click',
            'frustration_click',
            'keydown',
            'mode_switch',
            'theme_switch',
            'hint_shown',
            'hint_dismissed',
            'onboarding',
            'session_start',
            'session_end'
        ),
        allowNull: false
    },
    x: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    y: {
        type: DataTypes.FLOAT,
        allowNull: true
    },
    targetElement: {
        type: DataTypes.STRING(64),
        allowNull: true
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
    metadata: {
        type: DataTypes.JSON,
        allowNull: true
    }
});

module.exports = TelemetryEvent;
