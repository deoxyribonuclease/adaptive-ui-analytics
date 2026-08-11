import { useState } from 'react';
import { useDispatch } from 'react-redux';
import { loginSuccess } from '../store/authSlice';
import { loginResearcher } from '../api/researchApi';
import { FlaskConical, AlertTriangle, Info } from 'lucide-react';

const LoginPage = () => {
    const dispatch = useDispatch();
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        setLoading(true);
        try {
            const data = await loginResearcher(email, password);
            if (data.token) {
                dispatch(loginSuccess(data));
            } else {
                setError(data.error || 'Помилка авторизації');
            }
        } catch (err) {
            setError(err.response?.data?.error || 'Сервер недоступний');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="login-page">
            <div className="login-card fade-up">
                <div className="login-logo">
                    <FlaskConical size={24} />
                </div>
                <div className="login-title">Панель дослідника</div>
                <div className="login-sub">NeuroFit · Adaptive Interface Research</div>

                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label className="form-label">Email</label>
                        <input
                            className="form-input"
                            type="email"
                            value={email}
                            onChange={e => setEmail(e.target.value)}
                            placeholder="researcher@example.com"
                            required
                        />
                    </div>
                    <div className="form-group">
                        <label className="form-label">Пароль</label>
                        <input
                            className="form-input"
                            type="password"
                            value={password}
                            onChange={e => setPassword(e.target.value)}
                            placeholder="••••••••"
                            required
                        />
                    </div>
                    {error && (
                        <div className="form-error">
                            <AlertTriangle size={14} /> {error}
                        </div>
                    )}
                    <button className="btn-login" type="submit" disabled={loading}>
                        {loading ? 'Вхід...' : 'Увійти'}
                    </button>
                </form>

                <div style={{ marginTop: 24, padding: '12px 16px', background: 'var(--overlay)', borderRadius: 'var(--radius-sm)', fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 8 }}>
                    <Info size={14} style={{ flexShrink: 0 }} />
                    Доступ тільки для ролі <strong style={{ color: 'var(--accent)', marginLeft: 4 }}>researcher</strong>
                </div>
            </div>
        </div>
    );
};

export default LoginPage;
