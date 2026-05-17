import React from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme } from '../store/themeSlice';
import { logInteraction } from '../store/runtimeSlice';
import * as telemetryApi from '../api/telemetryApi';
import { Sun, Moon } from 'lucide-react';

const ThemeSwitcher = ({ className = '' }) => {
    const dispatch = useDispatch();
    const theme = useSelector(state => state.theme.theme);
    const uiMode = useSelector(state => state.runtime.uiMode);

    const handleToggle = () => {
        const nextTheme = theme === 'dark' ? 'light' : 'dark';

        dispatch(toggleTheme());

        dispatch(logInteraction({
            type: 'theme_switch',
            from: theme,
            to: nextTheme
        }));

        telemetryApi.postEvent({
            timestamp: Date.now(),
            eventType: 'theme_switch',
            uiModeAtTime: uiMode,
            themeAtTime: nextTheme,
            metadata: { from: theme, to: nextTheme }
        });
    };

    const isDark = theme === 'dark';

    return (
        <button
            id="theme-switcher"
            onClick={handleToggle}
            aria-label={isDark ? 'Перейти до світлої теми' : 'Перейти до темної теми'}
            className={`
                group relative flex items-center gap-2
                px-3 py-2 rounded-xl
                border border-[var(--color-border)]
                bg-[var(--color-card)]
                hover:border-accent/50
                transition-all duration-300 ease-in-out
                active:scale-95
                ${className}
            `}
        >
            <span className="relative w-4 h-4">
                <Sun
                    size={16}
                    className={`
                        absolute inset-0
                        text-accent transition-all duration-300
                        ${isDark ? 'opacity-0 rotate-90 scale-50' : 'opacity-100 rotate-0 scale-100'}
                    `}
                />
                <Moon
                    size={16}
                    className={`
                        absolute inset-0
                        text-text-muted group-hover:text-text-primary
                        transition-all duration-300
                        ${isDark ? 'opacity-100 rotate-0 scale-100' : 'opacity-0 -rotate-90 scale-50'}
                    `}
                />
            </span>

            <span className="text-[9px] font-black uppercase tracking-widest text-text-muted group-hover:text-text-primary transition-colors hidden sm:block">
                {isDark ? 'Темна' : 'Світла'}
            </span>
        </button>
    );
};

export default ThemeSwitcher;
