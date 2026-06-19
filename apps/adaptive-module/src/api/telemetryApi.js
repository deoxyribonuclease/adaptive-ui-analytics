import axios from 'axios';

const BASE_URL = 'http://localhost:3001/api';

const api = axios.create({ baseURL: BASE_URL });

let _sessionToken = null;

export const setApiSessionToken = (token) => {
    _sessionToken = token;
};

api.interceptors.request.use((config) => {
    if (_sessionToken) {
        config.headers['X-Session-Token'] = _sessionToken;
    }
    return config;
});

export const startSession = async ({ isNewUser, initialUiMode, themePreference, deviceInfo }) => {
    const res = await api.post('/sessions/start', { isNewUser, initialUiMode, themePreference, deviceInfo });
    return res.data;
};

export const endSession = async (sessionToken, exportedJson = null) => {
    const res = await axios.patch(`${BASE_URL}/sessions/${sessionToken}/end`, { exportedJson });
    return res.data;
};

export const postEvent = async (eventData) => {
    try {
        const res = await api.post('/telemetry/event', eventData);
        return res.data;
    } catch (err) {
        console.warn('[Telemetry] postEvent failed:', err.message);
    }
};

export const postMetrics = async (metricsData) => {
    try {
        const res = await api.post('/telemetry/metrics', metricsData);
        return res.data;
    } catch (err) {
        console.warn('[Telemetry] postMetrics failed:', err.message);
    }
};

export const postAdaptation = async (adaptationData) => {
    try {
        const res = await api.post('/telemetry/adaptation', adaptationData);
        return res.data;
    } catch (err) {
        console.warn('[Telemetry] postAdaptation failed:', err.message);
    }
};

export const postBatch = async (batchData) => {
    try {
        const res = await api.post('/telemetry/batch', batchData);
        return res.data;
    } catch (err) {
        console.warn('[Telemetry] postBatch failed:', err.message);
    }
};

export const getStats = async (token) => {
    const res = await axios.get(`${BASE_URL}/research/stats`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
};

export const exportSessionData = async (sessionId, token) => {
    const res = await axios.get(`${BASE_URL}/research/export/${sessionId}`, {
        headers: { Authorization: `Bearer ${token}` }
    });
    return res.data;
};

export const getSessions = async (token, params = {}) => {
    const res = await axios.get(`${BASE_URL}/sessions`, {
        headers: { Authorization: `Bearer ${token}` },
        params
    });
    return res.data;
};

export const loginResearcher = async (email, password) => {
    const res = await axios.post(`${BASE_URL}/auth/login`, { email, password });
    return res.data;
};
