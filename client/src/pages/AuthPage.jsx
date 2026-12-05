import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { LogIn, UserPlus, User, CheckCircle2, LogOut } from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function AuthPage() {
  const navigate = useNavigate();
  const { user, isAuthenticated, login, register, logout, updatePreferences } = useAuth();

  const [tab, setTab] = useState('login'); // 'login' | 'register'
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState('learner');
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const [prefName, setPrefName] = useState(user?.name || '');
  const [prefRole, setPrefRole] = useState(user?.role || 'learner');
  const [prefRate, setPrefRate] = useState(user?.speechRate || 1.0);
  const [prefMessage, setPrefMessage] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    setError('');
    setSubmitting(true);

    try {
      if (tab === 'login') {
        await login(email, password);
      } else {
        await register({ name, email, password, role });
      }
      navigate('/translator');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setSubmitting(false);
    }
  }

  async function handleSaveProfile(e) {
    e.preventDefault();
    setPrefMessage('');
    try {
      await updatePreferences({
        name: prefName || user.name,
        role: prefRole,
        speechRate: Number(prefRate),
      });
      setPrefMessage('Profile preferences saved.');
    } catch (err) {
      setPrefMessage(err.message || 'Could not save preferences.');
    }
  }

  if (isAuthenticated) {
    return (
      <div className="auth-wrapper">
        <div className="card">
          <div className="card-header">
            <h1 className="card-title" style={{ fontSize: '1.3rem' }}>
              <User size={20} color="var(--accent)" />
              Your Account Profile
            </h1>
            <span className="badge badge-success">
              <CheckCircle2 size={13} /> Signed In
            </span>
          </div>

          <p style={{ color: 'var(--text-secondary)', fontSize: '0.92rem', marginTop: 0 }}>
            Signed in as <strong>{user.email}</strong>. Your translation history and lesson mastery
            are automatically synced.
          </p>

          <form onSubmit={handleSaveProfile}>
            <div className="form-group">
              <label className="form-label" htmlFor="prof-name">
                Full Name
              </label>
              <input
                id="prof-name"
                className="input"
                value={prefName || user.name}
                onChange={(e) => setPrefName(e.target.value)}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-role">
                Communication Role
              </label>
              <select
                id="prof-role"
                className="select"
                value={prefRole || user.role}
                onChange={(e) => setPrefRole(e.target.value)}
              >
                <option value="learner">Sign Language Learner</option>
                <option value="deaf_hoh">Deaf / Hard-of-Hearing User</option>
                <option value="interpreter">Interpreter / Helper</option>
                <option value="educator">Educator / Student</option>
              </select>
            </div>

            <div className="form-group">
              <label className="form-label" htmlFor="prof-rate">
                Default Speech Speed: {Number(prefRate || 1).toFixed(1)}x
              </label>
              <input
                id="prof-rate"
                type="range"
                min="0.6"
                max="1.6"
                step="0.1"
                value={prefRate}
                onChange={(e) => setPrefRate(Number(e.target.value))}
              />
            </div>

            {prefMessage && (
              <div className="alert alert-success" style={{ marginBottom: 14 }}>
                {prefMessage}
              </div>
            )}

            <div style={{ display: 'flex', gap: 10 }}>
              <button type="submit" className="btn btn-primary" style={{ flex: 1 }}>
                Save Preferences
              </button>
              <button type="button" className="btn btn-danger" onClick={logout}>
                <LogOut size={16} />
                <span>Sign Out</span>
              </button>
            </div>
          </form>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-wrapper">
      <div className="card">
        <div className="mode-tabs" style={{ width: '100%', marginBottom: 20 }}>
          <button
            type="button"
            className={`mode-tab ${tab === 'login' ? 'active' : ''}`}
            style={{ flex: 1 }}
            onClick={() => {
              setTab('login');
              setError('');
            }}
          >
            <LogIn size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Sign In
          </button>
          <button
            type="button"
            className={`mode-tab ${tab === 'register' ? 'active' : ''}`}
            style={{ flex: 1 }}
            onClick={() => {
              setTab('register');
              setError('');
            }}
          >
            <UserPlus size={15} style={{ verticalAlign: 'middle', marginRight: 6 }} />
            Create Account
          </button>
        </div>

        <h1 style={{ margin: '0 0 6px', fontSize: '1.4rem' }}>
          {tab === 'login' ? 'Welcome Back' : 'Register for SignBridge AI'}
        </h1>
        <p style={{ margin: '0 0 18px', fontSize: '0.9rem', color: 'var(--text-secondary)' }}>
          {tab === 'login'
            ? 'Sign in to access your saved translation history and lesson progress.'
            : 'Create an account to track your sign language learning and save translations.'}
        </p>

        {error && (
          <div className="alert alert-error" style={{ marginBottom: 14 }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {tab === 'register' && (
            <>
              <div className="form-group">
                <label className="form-label" htmlFor="auth-name">
                  Full Name
                </label>
                <input
                  id="auth-name"
                  className="input"
                  placeholder="e.g. Farhan Ali"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                  minLength={2}
                />
              </div>

              <div className="form-group">
                <label className="form-label" htmlFor="auth-role">
                  I am using SignBridge AI as
                </label>
                <select
                  id="auth-role"
                  className="select"
                  value={role}
                  onChange={(e) => setRole(e.target.value)}
                >
                  <option value="learner">Sign Language Learner</option>
                  <option value="deaf_hoh">Deaf / Hard-of-Hearing User</option>
                  <option value="interpreter">Communication Partner / Interpreter</option>
                  <option value="educator">Educator / Student</option>
                </select>
              </div>
            </>
          )}

          <div className="form-group">
            <label className="form-label" htmlFor="auth-email">
              Email Address
            </label>
            <input
              id="auth-email"
              type="email"
              className="input"
              placeholder="you@example.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label" htmlFor="auth-password">
              Password
            </label>
            <input
              id="auth-password"
              type="password"
              className="input"
              placeholder="Minimum 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>

          <button
            type="submit"
            className="btn btn-primary"
            style={{ width: '100%', marginTop: 6 }}
            disabled={submitting}
          >
            {submitting
              ? 'Please wait...'
              : tab === 'login'
              ? 'Sign In'
              : 'Create Account'}
          </button>
        </form>
      </div>
    </div>
  );
}
