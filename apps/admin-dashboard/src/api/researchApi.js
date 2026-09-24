import axios from 'axios';

const BASE_URL = 'http://localhost:3001/api';

const api = axios.create({ baseURL: BASE_URL });

api.interceptors.request.use((config) => {
    const token = localStorage.getItem('researcher_token');
    if (token) config.headers.Authorization = `Bearer ${token}`;
    return config;
});

export const loginResearcher = (email, password) =>
    api.post('/auth/login', { email, password }).then(r => r.data);

export const fetchSessions = (params = {}) =>
    api.get('/sessions', { params }).then(r => r.data);

export const fetchSessionDetail = (id) =>
    api.get(`/sessions/${id}`).then(r => r.data);

export const fetchStats = () =>
    api.get('/research/stats').then(r => r.data);

export const fetchExport = (id) =>
    api.get(`/research/export/${id}`).then(r => r.data);

export const fetchExportCsv = (from, to) =>
    api.get('/research/export/csv', {
        params: { from, to },
        responseType: 'blob'
    }).then(r => r.data);

export const fetchExportAll = () =>
    api.get('/research/export-all').then(r => r.data);

export const fetchAdaptationConfig = () =>
    api.get('/research/adaptation-config').then(r => r.data);

export const updateAdaptationConfig = (config) =>
    api.post('/research/adaptation-config', config).then(r => r.data);

export const renameRespondent = (id, respondent) =>
    api.patch(`/research/sessions/${id}/respondent`, { respondent }).then(r => r.data);

export const terminateSession = (id) =>
    api.patch(`/research/sessions/${id}/terminate`).then(r => r.data);

export const deleteSession = (id) =>
    api.delete(`/research/sessions/${id}`).then(r => r.data);
