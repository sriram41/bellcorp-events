import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import useAuthStore from '../context/authStore';
import api from '../utils/api';
import styles from './Dashboard.module.css';

export default function Dashboard() {
  const { user } = useAuthStore();
  const [dashboard, setDashboard] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    api.get('/users/dashboard')
      .then(({ data }) => setDashboard(data))
      .catch(err => setError(err.response?.data?.message || 'Failed to load dashboard'))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="page-loading" style={{ paddingTop: '100px' }}>
      <div className="spinner spinner-lg" />
    </div>
  );

  if (error) return (
    <div className={styles.error}><p>{error}</p></div>
  );

  const { stats, upcomingEvents, pastEvents, nextEvent } = dashboard;

  return (
    <main className={styles.main}>
      <div className="container">

        {/* Greeting */}
        <div className={styles.greeting}>
          <div>
            <p className={styles.greetTag}>Welcome back,</p>
            <h1 className={styles.greetName}>{user?.name} 👋</h1>
          </div>
          <Link to="/events" className="btn btn-primary">
            + Discover Events
          </Link>
        </div>

        {/* Stats */}
        <div className={styles.statsGrid}>
          <div className={`card ${styles.statCard}`}>
            <span className={styles.statIcon}>🎫</span>
            <span className={styles.statValue}>{stats.totalRegistrations}</span>
            <span className={styles.statLabel}>Total Registrations</span>
          </div>
          <div className={`card ${styles.statCard}`}>
            <span className={styles.statIcon}>🔜</span>
            <span className={styles.statValue}>{stats.upcomingEvents}</span>
            <span className={styles.statLabel}>Upcoming Events</span>
          </div>
          <div className={`card ${styles.statCard}`}>
            <span className={styles.statIcon}>⏮</span>
            <span className={styles.statValue}>{stats.pastEvents}</span>
            <span className={styles.statLabel}>Events Attended</span>
          </div>
        </div>

        {/* Next Event Spotlight */}
        {nextEvent?.event && (
          <div className={`card ${styles.nextEvent}`}>
            <div className={styles.nextEventLabel}>
              <span className={styles.pulse} />
              Your Next Event
            </div>
            <div className={styles.nextEventContent}>
              <div>
                <h2 className={styles.nextEventTitle}>{nextEvent.event.title}</h2>
                <div className={styles.nextEventMeta}>
                  <span>📅 {format(new Date(nextEvent.event.date), 'MMMM d, yyyy • h:mm a')}</span>
                  <span>📍 {nextEvent.event.location}</span>
                </div>
              </div>
              <Link to={`/events/${nextEvent.event._id}`} className="btn btn-outline">
                View Event
              </Link>
            </div>
          </div>
        )}

        {/* Content grid */}
        <div className={styles.contentGrid}>
          {/* Upcoming */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Upcoming Events</h2>
              <Link to="/my-registrations" className={styles.viewAll}>View all →</Link>
            </div>

            {upcomingEvents.length === 0 ? (
              <div className={`card ${styles.emptyCard}`}>
                <p>🔜</p>
                <p>No upcoming events</p>
                <Link to="/events" className="btn btn-outline btn-sm">Browse Events</Link>
              </div>
            ) : (
              <div className={styles.eventList}>
                {upcomingEvents.map(reg => reg.event && (
                  <Link key={reg._id} to={`/events/${reg.event._id}`} className={`card ${styles.eventItem}`}>
                    <div className={styles.eventDate}>
                      <span className={styles.eventDay}>{format(new Date(reg.event.date), 'd')}</span>
                      <span className={styles.eventMonth}>{format(new Date(reg.event.date), 'MMM')}</span>
                    </div>
                    <div className={styles.eventInfo}>
                      <p className={styles.eventName}>{reg.event.title}</p>
                      <p className={styles.eventLoc}>📍 {reg.event.location}</p>
                    </div>
                    <span className="badge badge-success">Registered</span>
                  </Link>
                ))}
              </div>
            )}
          </section>

          {/* Past events */}
          <section className={styles.section}>
            <div className={styles.sectionHeader}>
              <h2 className={styles.sectionTitle}>Past Events</h2>
            </div>

            {pastEvents.length === 0 ? (
              <div className={`card ${styles.emptyCard}`}>
                <p>⏮</p>
                <p>No past events yet</p>
              </div>
            ) : (
              <div className={styles.eventList}>
                {pastEvents.map(reg => reg.event && (
                  <Link key={reg._id} to={`/events/${reg.event._id}`} className={`card ${styles.eventItem} ${styles.pastItem}`}>
                    <div className={`${styles.eventDate} ${styles.pastDate}`}>
                      <span className={styles.eventDay}>{format(new Date(reg.event.date), 'd')}</span>
                      <span className={styles.eventMonth}>{format(new Date(reg.event.date), 'MMM')}</span>
                    </div>
                    <div className={styles.eventInfo}>
                      <p className={styles.eventName}>{reg.event.title}</p>
                      <p className={styles.eventLoc}>📍 {reg.event.location}</p>
                    </div>
                    <span className="badge badge-muted">Attended</span>
                  </Link>
                ))}
              </div>
            )}
          </section>
        </div>

      </div>
    </main>
  );
}
