import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import useAuthStore from '../../context/authStore';
import styles from './Navbar.module.css';

export default function Navbar() {
  const { user, logout, isAuthenticated } = useAuthStore();
  const navigate = useNavigate();
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  useEffect(() => {
    const handler = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handler);
    return () => window.removeEventListener('scroll', handler);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
    setDropdownOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className={`${styles.navbar} ${scrolled ? styles.scrolled : ''}`}>
      <div className={`container ${styles.inner}`}>
        {/* Logo */}
        <Link to="/" className={styles.logo}>
          <span className={styles.logoIcon}>◈</span>
          <span className={styles.logoText}>Bellcorp <span className={styles.logoAccent}>Events</span></span>
        </Link>

        {/* Desktop Nav */}
        <div className={styles.navLinks}>
          <Link to="/events" className={`${styles.navLink} ${isActive('/events') ? styles.active : ''}`}>
            Browse Events
          </Link>
          {isAuthenticated() && (
            <Link to="/dashboard" className={`${styles.navLink} ${isActive('/dashboard') ? styles.active : ''}`}>
              Dashboard
            </Link>
          )}
        </div>

        {/* Auth buttons */}
        <div className={styles.authArea}>
          {isAuthenticated() ? (
            <div className={styles.userMenu}>
              <button
                className={styles.userBtn}
                onClick={() => setDropdownOpen(!dropdownOpen)}
              >
                <div className={styles.avatar}>
                  {user?.name?.charAt(0).toUpperCase()}
                </div>
                <span className={styles.userName}>{user?.name?.split(' ')[0]}</span>
                <svg width="14" height="14" viewBox="0 0 14 14" fill="none">
                  <path d="M3 5l4 4 4-4" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className={styles.dropdown}>
                  <div className={styles.dropdownHeader}>
                    <p className={styles.dropdownName}>{user?.name}</p>
                    <p className={styles.dropdownEmail}>{user?.email}</p>
                  </div>
                  <Link to="/dashboard" className={styles.dropdownItem}>
                    <span>📊</span> Dashboard
                  </Link>
                  <Link to="/my-registrations" className={styles.dropdownItem}>
                    <span>🎫</span> My Registrations
                  </Link>
                  <div className={styles.dropdownDivider} />
                  <button onClick={handleLogout} className={styles.dropdownLogout}>
                    <span>🚪</span> Sign Out
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className={styles.authButtons}>
              <Link to="/login" className="btn btn-ghost btn-sm">Sign In</Link>
              <Link to="/register" className="btn btn-primary btn-sm">Get Started</Link>
            </div>
          )}

          {/* Mobile menu toggle */}
          <button className={styles.mobileToggle} onClick={() => setMenuOpen(!menuOpen)}>
            <span className={`${styles.hamburger} ${menuOpen ? styles.open : ''}`}>
              <span /><span /><span />
            </span>
          </button>
        </div>
      </div>

      {/* Mobile menu */}
      {menuOpen && (
        <div className={styles.mobileMenu}>
          <Link to="/events" className={styles.mobileLink}>Browse Events</Link>
          {isAuthenticated() && (
            <>
              <Link to="/dashboard" className={styles.mobileLink}>Dashboard</Link>
              <Link to="/my-registrations" className={styles.mobileLink}>My Registrations</Link>
              <button onClick={handleLogout} className={styles.mobileLogout}>Sign Out</button>
            </>
          )}
          {!isAuthenticated() && (
            <div className={styles.mobileAuth}>
              <Link to="/login" className="btn btn-ghost">Sign In</Link>
              <Link to="/register" className="btn btn-primary">Get Started</Link>
            </div>
          )}
        </div>
      )}
    </nav>
  );
}
