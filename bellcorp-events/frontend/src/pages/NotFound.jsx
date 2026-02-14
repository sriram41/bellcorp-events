import { Link } from 'react-router-dom';
import styles from './NotFound.module.css';

export default function NotFound() {
  return (
    <div className={styles.page}>
      <div className={styles.content}>
        <span className={styles.code}>404</span>
        <h1 className={styles.title}>Page not found</h1>
        <p className={styles.sub}>The page you're looking for doesn't exist or has been moved.</p>
        <div className={styles.actions}>
          <Link to="/" className="btn btn-primary">Go Home</Link>
          <Link to="/events" className="btn btn-ghost">Browse Events</Link>
        </div>
      </div>
    </div>
  );
}
