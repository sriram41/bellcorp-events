import { Link } from 'react-router-dom';
import styles from './Footer.module.css';

export default function Footer() {
  return (
    <footer className={styles.footer}>
      <div className={`container ${styles.inner}`}>
        <div className={styles.brand}>
          <span className={styles.logo}>◈ Bellcorp Events</span>
          <p className={styles.tagline}>Discover extraordinary experiences.</p>
        </div>
        <div className={styles.links}>
          <Link to="/events">Browse Events</Link>
          <Link to="/register">Get Started</Link>
        </div>
        <p className={styles.copy}>© 2025 Bellcorp Studio. All rights reserved.</p>
      </div>
    </footer>
  );
}
