import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  History,
  Search,
  Star,
  Volume2,
  Copy,
  Trash2,
  Check,
  UserCheck,
} from 'lucide-react';
import {
  apiRequest,
  getGuestHistory,
  updateGuestHistoryList,
} from '../services/api.js';
import { speakText } from '../services/speech.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function HistoryPage() {
  const { isAuthenticated, token } = useAuth();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [modeFilter, setModeFilter] = useState('all');
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [copiedId, setCopiedId] = useState('');

  const loadHistory = useCallback(async () => {
    setLoading(true);
    try {
      if (isAuthenticated) {
        const qs = new URLSearchParams({
          search,
          mode: modeFilter,
          favoritesOnly: String(favoritesOnly),
        }).toString();
        const data = await apiRequest(`/translations?${qs}`, { token });
        setItems(data.items || []);
      } else {
        const local = getGuestHistory();
        const filtered = local.filter((item) => {
          if (modeFilter !== 'all' && item.mode !== modeFilter) return false;
          if (favoritesOnly && !item.isFavorite) return false;
          if (search) {
            const hay = `${item.text} ${item.urduText || ''} ${item.sindhiText || ''}`.toLowerCase();
            if (!hay.includes(search.toLowerCase())) return false;
          }
          return true;
        });
        setItems(filtered);
      }
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated, token, search, modeFilter, favoritesOnly]);

  useEffect(() => {
    loadHistory();
  }, [loadHistory]);

  async function handleToggleFavorite(id) {
    if (isAuthenticated) {
      const res = await apiRequest(`/translations/${id}/favorite`, {
        method: 'PATCH',
        token,
      });
      setItems((prev) => prev.map((item) => (item.id === id ? res.item : item)));
    } else {
      const updated = getGuestHistory().map((item) =>
        item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
      );
      updateGuestHistoryList(updated);
      loadHistory();
    }
  }

  async function handleDelete(id) {
    if (isAuthenticated) {
      await apiRequest(`/translations/${id}`, { method: 'DELETE', token });
      setItems((prev) => prev.filter((item) => item.id !== id));
    } else {
      const updated = getGuestHistory().filter((item) => item.id !== id);
      updateGuestHistoryList(updated);
      loadHistory();
    }
  }

  async function handleClearAll() {
    if (!window.confirm('Clear all saved translation history?')) return;
    if (isAuthenticated) {
      await apiRequest('/translations', { method: 'DELETE', token });
      setItems([]);
    } else {
      updateGuestHistoryList([]);
      setItems([]);
    }
  }

  async function handleCopy(item) {
    const combined = [
      item.text,
      item.urduText ? `Urdu: ${item.urduText}` : '',
      item.sindhiText ? `Sindhi: ${item.sindhiText}` : '',
    ]
      .filter(Boolean)
      .join('\n');
    try {
      await navigator.clipboard.writeText(combined);
      setCopiedId(item.id);
      setTimeout(() => setCopiedId(''), 1500);
    } catch {
      // ignore
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Translation History</h1>
          <p className="page-subtitle">
            Review English, Urdu &amp; Sindhi translations, replay voice audio, and manage saved phrases.
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, alignItems: 'center' }}>
          <span className="badge badge-accent">{items.length} Saved</span>
          {items.length > 0 && (
            <button type="button" className="btn btn-danger btn-sm" onClick={handleClearAll}>
              <Trash2 size={15} />
              <span>Clear All</span>
            </button>
          )}
        </div>
      </div>

      {!isAuthenticated && (
        <div className="alert alert-info" style={{ marginBottom: 18, justifyContent: 'space-between', flexWrap: 'wrap' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <UserCheck size={18} />
            <span>
              Viewing local browser session history. Sign in or register to store history in the
              MongoDB database!
            </span>
          </div>
          <Link to="/auth" className="btn btn-primary btn-sm">
            Sign In / Register
          </Link>
        </div>
      )}

      <div className="card" style={{ marginBottom: 18 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center' }}>
          <div style={{ position: 'relative', flex: '1 1 240px' }}>
            <Search
              size={16}
              style={{
                position: 'absolute',
                left: 12,
                top: '50%',
                transform: 'translateY(-50%)',
                color: 'var(--text-muted)',
              }}
            />
            <input
              type="text"
              className="input"
              style={{ paddingLeft: 36 }}
              placeholder="Search English, Urdu, or Sindhi translations..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <select
            className="select"
            style={{ width: 'auto', minWidth: 160 }}
            value={modeFilter}
            onChange={(e) => setModeFilter(e.target.value)}
          >
            <option value="all">All Modes</option>
            <option value="holistic">Full Holistic AI</option>
            <option value="phrases">Daily Life Signs</option>
            <option value="body">Body Signs</option>
            <option value="numbers">Numbers (0–9)</option>
            <option value="alphabet">ASL Alphabet</option>
          </select>

          <button
            type="button"
            className={`btn btn-sm ${favoritesOnly ? 'btn-primary' : 'btn-secondary'}`}
            onClick={() => setFavoritesOnly((f) => !f)}
          >
            <Star size={15} />
            <span>Favorites Only</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="card empty-state">Loading translation history...</div>
      ) : items.length === 0 ? (
        <div className="card empty-state">
          <History size={38} style={{ opacity: 0.45, marginBottom: 8 }} />
          <div style={{ fontWeight: 700, fontSize: '1.05rem', color: 'var(--text-primary)' }}>
            No saved translations yet
          </div>
          <p style={{ margin: '6px 0 16px' }}>
            Translate gestures in the Live Translator and click <strong>Save History</strong> to
            keep them here.
          </p>
          <Link to="/translator" className="btn btn-primary">
            Go to Translator
          </Link>
        </div>
      ) : (
        <div className="history-list">
          {items.map((item) => (
            <div key={item.id} className="history-item">
              <div style={{ flex: '1 1 340px' }}>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8, alignItems: 'center', marginBottom: 6 }}>
                  <span className="badge badge-blue">{item.mode}</span>
                  <span className="badge">{item.source || 'webcam'}</span>
                  <span className="badge badge-accent" style={{ fontFamily: 'var(--font-mono)' }}>
                    {Math.round((item.confidence || 0.9) * 100)}%
                  </span>
                  <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>
                    {new Date(item.createdAt).toLocaleString()}
                  </span>
                </div>

                <div style={{ fontSize: '1.12rem', fontWeight: 700, marginBottom: 4 }}>
                  {item.text}
                </div>

                {item.urduText && (
                  <div className="rtl-text" style={{ fontSize: '0.98rem', color: 'var(--text-secondary)' }}>
                    اردو: {item.urduText}
                  </div>
                )}
                {item.sindhiText && (
                  <div className="rtl-text" style={{ fontSize: '0.98rem', color: 'var(--accent)' }}>
                    سنڌي: {item.sindhiText}
                  </div>
                )}

                {Array.isArray(item.signs) && item.signs.length > 0 && (
                  <div className="token-strip" style={{ marginTop: 8, marginBottom: 0 }}>
                    {item.signs.map((s, idx) => (
                      <span key={`${s}-${idx}`} className="sign-chip">
                        {s}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => speakText(item.text)}
                  title="Speak aloud"
                >
                  <Volume2 size={15} />
                  <span>Speak</span>
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => handleCopy(item)}
                  title="Copy translation"
                >
                  {copiedId === item.id ? <Check size={16} color="var(--success)" /> : <Copy size={16} />}
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => handleToggleFavorite(item.id)}
                  title="Toggle favorite"
                >
                  <Star
                    size={16}
                    fill={item.isFavorite ? '#f59e0b' : 'none'}
                    color={item.isFavorite ? '#f59e0b' : 'currentColor'}
                  />
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => handleDelete(item.id)}
                  title="Delete entry"
                >
                  <Trash2 size={16} color="var(--danger)" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
