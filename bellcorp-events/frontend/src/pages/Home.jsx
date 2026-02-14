import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import EventCard from '../components/events/EventCard';
import useEventStore from '../context/eventStore';
import styles from './Home.module.css';

const STATS = [
  { value: '200+', label: 'Events Hosted' },
  { value: '50K+', label: 'Registrations' },
  { value: '120+', label: 'Cities' },
  { value: '98%', label: 'Satisfaction' }
];

export default function Home() {
  const { fetchFeatured } = useEventStore();
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeatured().then(events => {
      setFeatured(events.slice(0, 3));
      setLoading(false);
    });
  }, []);

  return (
    <main className={styles.main}>
      {/* Hero */}
      <section className={styles.hero}>
        <div className={styles.heroBg}>
          <div className={styles.orb1} />
          <div className={styles.orb2} />
          <div className={styles.grid} />
        </div>

        <div className={`container ${styles.heroContent}`}>
          <div className={styles.heroLabel}>
            <span className={styles.dot} />
            <span>India's Premier Event Platform</span>
          </div>

          <h1 className={styles.heroTitle}>
            Discover Events That
            <span className={styles.heroAccent}> Move You</span>
          </h1>

          <p className={styles.heroSub}>
            From cutting-edge tech conferences to unforgettable music festivals —
            find your next extraordinary experience.
          </p>

          <div className={styles.heroActions}>
            <Link to="/events" className="btn btn-primary btn-lg">
              Explore Events
            </Link>
            <Link to="/register" className="btn btn-outline btn-lg">
              Create Account
            </Link>
          </div>

          {/* Stats */}
          <div className={styles.stats}>
            {STATS.map(s => (
              <div key={s.label} className={styles.stat}>
                <span className={styles.statValue}>{s.value}</span>
                <span className={styles.statLabel}>{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Featured Events */}
      <section className={`section ${styles.featuredSection}`}>
        <div className="container">
          <div className={styles.sectionHeader}>
            <div>
              <p className={styles.sectionTag}>★ Handpicked for You</p>
              <h2 className="heading-lg">Featured Events</h2>
            </div>
            <Link to="/events" className="btn btn-ghost">
              View All →
            </Link>
          </div>

          {loading ? (
            <div className="page-loading">
              <div className="spinner spinner-lg" />
            </div>
          ) : featured.length > 0 ? (
            <div className="events-grid fade-in">
              {featured.map(event => (
                <EventCard key={event._id} event={event} />
              ))}
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-icon">📅</div>
              <p className="text-secondary">No featured events right now.</p>
              <Link to="/events" className="btn btn-primary">Browse All Events</Link>
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      <section className={`section ${styles.ctaSection}`}>
        <div className="container">
          <div className={styles.ctaCard}>
            <div className={styles.ctaContent}>
              <h2 className="heading-lg">Ready to find your next event?</h2>
              <p className={styles.ctaSub}>
                Join thousands of attendees discovering amazing experiences every day.
              </p>
              <div className={styles.ctaActions}>
                <Link to="/events" className="btn btn-primary btn-lg">Get Started Free</Link>
              </div>
            </div>
            <div className={styles.ctaDecor}>
              <div className={styles.decor1}>◈</div>
              <div className={styles.decor2}>◈</div>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
