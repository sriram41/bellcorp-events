import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import api from '../utils/api';
import styles from './MyRegistrations.module.css';

export default function MyRegistrations() {
  const [registrations, setRegistrations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cancelling, setCancelling] = useState(null);
  const [activeTab, setActiveTab] = useState('upcoming');

  const fetchRegistrations = () => {
    setLoading(true);
    api.get('/registrations/my/all')
      .then(({ data }) => setRegistrations(data.registrations))
      .catch(() => toast.error('Failed to load registrations'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { fetchRegistrations(); }, []);

  const handleCancel = async (eventId, eventTitle) => {
    if (!confirm(`Cancel registration for "${eventTitle}"?`)) return;
    setCancelling(eventId);
    try {
      await api.delete(`/registrations/${eventId}`);
      toast.success('Registration cancelled');
      fetchRegistrations();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    } finally {
      setCancelling(null);
    }
  };

  const now = new Date();
  const upcoming = registrations.filter(r => r.event && new Date(r.event.date) >= now);
  const past = registrations.filter(r => r.event && new Date(r.event.date) < now);
  const display = activeTab === 'upcoming' ? upcoming : past;

  return (
    <main className={styles.main}>
      <div className="container">
        <div className={styles.header}>
          <h1 className="heading-lg">My Registrations</h1>
          <Link to="/events" className="btn btn-primary">+ Find Events</Link>
        </div>

        {/* Tabs */}
        <div className={styles.tabs}>
          <button
            className={`${styles.tab} ${activeTab === 'upcoming' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('upcoming')}
          >
            🔜 Upcoming ({upcoming.length})
          </button>
          <button
            className={`${styles.tab} ${activeTab === 'past' ? styles.activeTab : ''}`}
            onClick={() => setActiveTab('past')}
          >
            ⏮ Past ({past.length})
          </button>
        </div>

        {loading ? (
          <div className="page-loading">
            <div className="spinner spinner-lg" />
          </div>
        ) : display.length === 0 ? (
          <div className="empty-state fade-in">
            <div className="empty-icon">{activeTab === 'upcoming' ? '🔜' : '⏮'}</div>
            <h3 className="heading-md">
              {activeTab === 'upcoming' ? 'No upcoming events' : 'No past events'}
            </h3>
            <p className="text-secondary">
              {activeTab === 'upcoming' ? 'Browse and register for events to see them here' : 'Events you\'ve attended will appear here'}
            </p>
            {activeTab === 'upcoming' && (
              <Link to="/events" className="btn btn-primary">Browse Events</Link>
            )}
          </div>
        ) : (
          <div className={`${styles.list} fade-in`}>
            {display.map(reg => reg.event && (
              <div key={reg._id} className={`card ${styles.regItem}`}>
                <div className={styles.regLeft}>
                  <div className={styles.regDate}>
                    <span className={styles.day}>{format(new Date(reg.event.date), 'd')}</span>
                    <span className={styles.month}>{format(new Date(reg.event.date), 'MMM')}</span>
                    <span className={styles.year}>{format(new Date(reg.event.date), 'yyyy')}</span>
                  </div>
                </div>

                <div className={styles.regContent}>
                  <div className={styles.regHeader}>
                    <div>
                      <h3 className={styles.regTitle}>
                        <Link to={`/events/${reg.event._id}`}>{reg.event.title}</Link>
                      </h3>
                      <p className={styles.regOrganizer}>by {reg.event.organizer}</p>
                    </div>
                    {activeTab === 'upcoming'
                      ? <span className="badge badge-success">✓ Confirmed</span>
                      : <span className="badge badge-muted">Attended</span>
                    }
                  </div>

                  <div className={styles.regMeta}>
                    <span>🕐 {format(new Date(reg.event.date), 'h:mm a')}</span>
                    <span>📍 {reg.event.location}</span>
                    <span>🔖 {reg.registrationNumber}</span>
                  </div>

                  {activeTab === 'upcoming' && (
                    <div className={styles.regActions}>
                      <Link to={`/events/${reg.event._id}`} className="btn btn-ghost btn-sm">
                        View Event
                      </Link>
                      <button
                        className="btn btn-danger btn-sm"
                        onClick={() => handleCancel(reg.event._id, reg.event.title)}
                        disabled={cancelling === reg.event._id}
                      >
                        {cancelling === reg.event._id ? 'Cancelling...' : 'Cancel'}
                      </button>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </main>
  );
}
