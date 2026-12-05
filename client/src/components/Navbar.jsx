import { useState } from 'react';
import { NavLink, Link } from 'react-router-dom';
import {
  Hand,
  Video,
  Grid,
  BookOpen,
  History,
  User,
  Sun,
  Moon,
  Menu,
  X,
  LogOut,
  Home,
  Database,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, isAuthenticated, logout, theme, toggleTheme } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { to: '/', label: 'Home', icon: Home },
    { to: '/translator', label: 'Translator', icon: Video },
    { to: '/easy', label: 'Visual Board', icon: Grid },
    { to: '/lessons', label: 'Lessons', icon: BookOpen },
    { to: '/history', label: 'History', icon: History },
    { to: '/admin', label: 'Admin', icon: Database },
  ];

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="brand" onClick={() => setMenuOpen(false)}>
          <div className="brand-icon" aria-hidden="true">
            <Hand size={20} />
          </div>
          <div>
            <span>SignBridge AI</span>
            <span className="brand-sub">AI Sign Language Translator</span>
          </div>
        </Link>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`} aria-label="Main navigation">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              onClick={() => setMenuOpen(false)}
            >
              <Icon size={17} />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="nav-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            title={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            aria-label="Toggle color theme"
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>

          {isAuthenticated ? (
            <>
              <Link to="/auth" className="btn btn-secondary btn-sm">
                <User size={15} />
                <span>{user?.name?.split(' ')[0]}</span>
              </Link>
              <button
                type="button"
                className="icon-btn"
                onClick={logout}
                title="Sign out"
                aria-label="Sign out"
              >
                <LogOut size={17} />
              </button>
            </>
          ) : (
            <Link to="/auth" className="btn btn-primary btn-sm">
              <User size={15} />
              <span>Sign In</span>
            </Link>
          )}

          <button
            type="button"
            className="icon-btn mobile-menu-btn"
            onClick={() => setMenuOpen((prev) => !prev)}
            aria-label="Toggle navigation menu"
          >
            {menuOpen ? <X size={19} /> : <Menu size={19} />}
          </button>
        </div>
      </div>
    </header>
  );
}
