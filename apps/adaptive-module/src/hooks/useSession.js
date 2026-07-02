import { useEffect, useCallback, useRef } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { setSessionData, resetApp } from '../store/appSlice';
import { resetRuntime } from '../store/runtimeSlice';
import * as telemetryApi from '../api/telemetryApi';

export const useSession = () => {
    const dispatch = useDispatch();
    const isNewUser = useSelector(state => state.app.isNewUser);
    const isOnboardingComplete = useSelector(state => state.app.isOnboardingComplete);
    const sessionToken = useSelector(state => state.app.sessionToken);
    const theme = useSelector(state => state.theme.theme);
    const uiMode = useSelector(state => state.runtime.uiMode);

    const isInitializing = useRef(false);

    useEffect(() => {
        if (!isOnboardingComplete || sessionToken || isInitializing.current) return;

        const initSession = async () => {
            isInitializing.current = true;

            const deviceInfo = {
                browser: navigator.userAgent.includes('Chrome') ? 'Chrome'
                    : navigator.userAgent.includes('Firefox') ? 'Firefox'
                    : 'Other',
                screen: `${window.innerWidth}x${window.innerHeight}`,
                os: navigator.platform,
                userAgent: navigator.userAgent
            };

            try {
                const { sessionId, sessionToken: token } = await telemetryApi.startSession({
                    isNewUser,
                    initialUiMode: uiMode,
                    themePreference: theme,
                    deviceInfo
                });

                telemetryApi.setApiSessionToken(token);

                dispatch(setSessionData({ sessionToken: token, sessionId }));

                await telemetryApi.postEvent({
                    timestamp: Date.now(),
                    eventType: 'session_start',
                    uiModeAtTime: uiMode,
                    themeAtTime: theme
                });

                console.log('[Session] Сесія розпочата:', token);
            } catch (err) {
                console.warn('[Session] Не вдалося запустити сесію (offline mode):', err.message);
                isInitializing.current = false;
            }
        };

        initSession();
    }, [isOnboardingComplete, sessionToken]);

    useEffect(() => {
        const handleUnload = async () => {
            if (!sessionToken) return;
            try {
                await telemetryApi.postEvent({
                    timestamp: Date.now(),
                    eventType: 'session_end',
                    uiModeAtTime: uiMode,
                    themeAtTime: theme
                });
                await telemetryApi.endSession(sessionToken);
            } catch (e) {}
        };

        window.addEventListener('beforeunload', handleUnload);
        return () => window.removeEventListener('beforeunload', handleUnload);
    }, [sessionToken, uiMode, theme]);

    const finishSession = useCallback(async (exportedJson = null) => {
        if (!sessionToken) return;
        try {
            await telemetryApi.endSession(sessionToken, exportedJson);
            dispatch(resetApp());
            dispatch(resetRuntime());
            telemetryApi.setApiSessionToken(null);
        } catch (err) {
            console.warn('[Session] finishSession error:', err.message);
        }
    }, [sessionToken, dispatch]);

    return { sessionToken, finishSession };
};
