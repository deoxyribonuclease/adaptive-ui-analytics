require('dotenv').config();
const express = require('express');
const cors = require('cors');
const sequelize = require('./db');
const config = require('./config');

const app = express();

app.use(cors({
    origin: [
        'http://localhost:5173',
        'http://localhost:5174',
        'http://127.0.0.1:5173',
        'http://127.0.0.1:5174'
    ],
    credentials: true
}));

app.use(express.json({ limit: '50mb' }));
app.use(express.urlencoded({ limit: '50mb', extended: true }));

require('./models/User');
require('./models/ResearchSession');
require('./models/UIAdaptation');
require('./models/TelemetryEvent');
require('./models/UXMetrics');
require('./models/associations');

sequelize.sync({ force: false })
    .then(() => console.log('✅ База даних та таблиці готові'))
    .catch(err => console.error('❌ Помилка створення таблиць:', err));

app.use('/api/auth', require('./routes/authRoutes'));
app.use('/api/sessions', require('./routes/sessionRoutes'));
app.use('/api/telemetry', require('./routes/telemetryRoutes'));
app.use('/api/research', require('./routes/researchRoutes'));

app.get('/', (req, res) => {
    res.json({
        status: 'running',
        project: 'Adaptive Interface Research System',
        version: '1.0.0',
        endpoints: [
            'POST /api/auth/register',
            'POST /api/auth/login',
            'GET  /api/auth/me',
            'POST /api/sessions/start',
            'PATCH /api/sessions/:token/end',
            'GET  /api/sessions (researcher)',
            'GET  /api/sessions/:id (researcher)',
            'POST /api/telemetry/event',
            'POST /api/telemetry/metrics',
            'POST /api/telemetry/adaptation',
            'POST /api/telemetry/batch',
            'GET  /api/research/stats (researcher)',
            'GET  /api/research/export/:id (researcher)',
            'GET  /api/research/export/csv (researcher)',
        ]
    });
});

app.listen(config.port, () => {
    console.log(`🚀 Сервер запущено на порту ${config.port}`);
    console.log(`📊 API: http://localhost:${config.port}`);
});
