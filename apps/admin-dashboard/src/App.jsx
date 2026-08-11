import { useSelector, useDispatch } from 'react-redux';
import { BrowserRouter, Routes, Route, NavLink, Navigate } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { logout } from './store/authSlice';
import { BarChart3, SlidersHorizontal, User, LogOut, FlaskConical, Sun, Moon, LineChart } from 'lucide-react';
import LoginPage from './pages/LoginPage';
import SessionsPage from './pages/SessionsPage';
import SessionDetailPage from './pages/SessionDetailPage';
import AdaptationControlPage from './pages/AdaptationControlPage';
import ChartsPage from './pages/ChartsPage';

const NAV_ITEMS = [
    { to: '/',            Icon: BarChart3,          label: 'Сесії',                 end: true },
    { to: '/charts',      Icon: LineChart,           label: 'Графіки звіту',         end: true },
    { to: '/adaptations', Icon: SlidersHorizontal,  label: 'Керування адаптаціями', end: false },
];


const Sidebar = ({ user, theme, onToggleTheme }) => {
    const dispatch = useDispatch();
    return (
        <nav className="sidebar">
            <div className="sidebar-logo">
                <div className="sidebar-logo-icon">
                    <FlaskConical size={16} />
                </div>
                <div className="sidebar-logo-text">
                    <strong>NeuroFit Research</strong>
                    <span>Панель дослідника</span>
                </div>
            </div>

            <div className="sidebar-section-label">Навігація</div>
            {NAV_ITEMS.map(item => (
                <NavLink
                    key={item.to}
                    to={item.to}
                    end={item.end}
                    className={({ isActive }) => `nav-item${isActive ? ' active' : ''}`}
                >
                    <span className="nav-item-icon"><item.Icon size={18} /></span>
                    {item.label}
                </NavLink>
            ))}

            <div className="sidebar-bottom">
                <div className="sidebar-section-label">Налаштування</div>

                <button className="theme-toggle" onClick={onToggleTheme}>
                    {theme === 'dark' ? <Sun size={18} /> : <Moon size={18} />}
                    {theme === 'dark' ? 'Світла тема' : 'Темна тема'}
                </button>

                <div className="nav-item" style={{ cursor: 'default', pointerEvents: 'none', opacity: 0.7 }}>
                    <span className="nav-item-icon"><User size={18} /></span>
                    {user?.login || 'Дослідник'}
                </div>
                <button
                    className="nav-item btn-danger"
                    style={{ width: '100%', border: 'none', textAlign: 'left', background: 'transparent' }}
                    onClick={() => dispatch(logout())}
                >
                    <span className="nav-item-icon"><LogOut size={18} /></span>
                    Вийти
                </button>
            </div>
        </nav>
    );
};

const AppLayout = ({ theme, onToggleTheme }) => {
    const { user } = useSelector(state => state.auth);
    return (
        <div className="layout">
            <Sidebar user={user} theme={theme} onToggleTheme={onToggleTheme} />
            <div style={{ gridColumn: 2, overflowY: 'auto' }}>
                <Routes>
                    <Route path="/"             element={<SessionsPage />} />
                    <Route path="/charts"       element={<ChartsPage />} />
                    <Route path="/adaptations"  element={<AdaptationControlPage />} />
                    <Route path="/sessions/:id" element={<SessionDetailPage />} />
                    <Route path="*"             element={<Navigate to="/" />} />
                </Routes>
            </div>
        </div>
    );
};

const App = () => {
    const isAuthenticated = useSelector(state => state.auth.isAuthenticated) ||
                            Boolean(localStorage.getItem('researcher_token'));

    const [theme, setTheme] = useState(() => localStorage.getItem('admin_theme') || 'dark');

    useEffect(() => {
        document.documentElement.setAttribute('data-theme', theme);
        localStorage.setItem('admin_theme', theme);
    }, [theme]);

    const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

    return (
        <BrowserRouter>
            {isAuthenticated
                ? <AppLayout theme={theme} onToggleTheme={toggleTheme} />
                : <LoginPage theme={theme} onToggleTheme={toggleTheme} />
            }
        </BrowserRouter>
    );
};

export default App;
