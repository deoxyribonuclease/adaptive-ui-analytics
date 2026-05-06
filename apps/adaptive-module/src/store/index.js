import { configureStore, combineReducers } from '@reduxjs/toolkit';
import {
    persistStore,
    persistReducer,
    FLUSH,
    REHYDRATE,
    PAUSE,
    PERSIST,
    PURGE,
    REGISTER
} from 'redux-persist';
import storage from 'redux-persist/lib/storage';

import appReducer from './appSlice';
import runtimeReducer from './runtimeSlice';
import themeReducer from './themeSlice';

const persistConfig = {
    key: 'neurofit-research',
    storage,
    whitelist: ['app', 'theme']
};

const rootReducer = combineReducers({
    app:     appReducer,
    runtime: runtimeReducer,
    theme:   themeReducer,
});

const persistedReducer = persistReducer(persistConfig, rootReducer);

export const store = configureStore({
    reducer: persistedReducer,
    middleware: (getDefaultMiddleware) =>
        getDefaultMiddleware({
            serializableCheck: {
                ignoredActions: [FLUSH, REHYDRATE, PAUSE, PERSIST, PURGE, REGISTER],
            },
        }),
});

export const persistor = persistStore(store);
