const User = require('./User');
const ResearchSession = require('./ResearchSession');
const UIAdaptation = require('./UIAdaptation');
const TelemetryEvent = require('./TelemetryEvent');
const UXMetrics = require('./UXMetrics');

User.hasMany(ResearchSession, { foreignKey: 'userId', onDelete: 'SET NULL' });
ResearchSession.belongsTo(User, { foreignKey: 'userId' });

ResearchSession.hasMany(UIAdaptation, { foreignKey: 'sessionId', onDelete: 'CASCADE' });
UIAdaptation.belongsTo(ResearchSession, { foreignKey: 'sessionId' });

ResearchSession.hasMany(TelemetryEvent, { foreignKey: 'sessionId', onDelete: 'CASCADE' });
TelemetryEvent.belongsTo(ResearchSession, { foreignKey: 'sessionId' });

UIAdaptation.hasMany(TelemetryEvent, { foreignKey: 'currentAdaptationId', onDelete: 'SET NULL' });
TelemetryEvent.belongsTo(UIAdaptation, { foreignKey: 'currentAdaptationId' });

ResearchSession.hasMany(UXMetrics, { foreignKey: 'sessionId', onDelete: 'CASCADE' });
UXMetrics.belongsTo(ResearchSession, { foreignKey: 'sessionId' });

module.exports = { User, ResearchSession, UIAdaptation, TelemetryEvent, UXMetrics };
