import { Link } from 'react-router-dom';
import { format } from 'date-fns';
import styles from './EventCard.module.css';

const CATEGORY_COLORS = {
  Technology: { bg: 'rgba(96, 165, 250, 0.1)', color: '#60a5fa', border: 'rgba(96, 165, 250, 0.2)' },
  Business: { bg: 'rgba(52, 211, 153, 0.1)', color: '#34d399', border: 'rgba(52, 211, 153, 0.2)' },
  Music: { bg: 'rgba(167, 139, 250, 0.1)', color: '#a78bfa', border: 'rgba(167, 139, 250, 0.2)' },
  Sports: { bg: 'rgba(251, 146, 60, 0.1)', color: '#fb923c', border: 'rgba(251, 146, 60, 0.2)' },
  Art: { bg: 'rgba(244, 114, 182, 0.1)', color: '#f472b6', border: 'rgba(244, 114, 182, 0.2)' },
  Education: { bg: 'rgba(232, 197, 71, 0.1)', color: '#e8c547', border: 'rgba(232, 197, 71, 0.2)' },
  Health: { bg: 'rgba(74, 222, 128, 0.1)', color: '#4ade80', border: 'rgba(74, 222, 128, 0.2)' },
  Food: { bg: 'rgba(251, 191, 36, 0.1)', color: '#fbbf24', border: 'rgba(251, 191, 36, 0.2)' },
  Networking: { bg: 'rgba(20, 184, 166, 0.1)', color: '#14b8a6', border: 'rgba(20, 184, 166, 0.2)' },
  Other: { bg: 'rgba(148, 163, 184, 0.1)', color: '#94a3b8', border: 'rgba(148, 163, 184, 0.2)' }
};

const CATEGORY_ICONS = {
  Technology: '💻', Business: '📊', Music: '🎵', Sports: '⚽',
  Art: '🎨', Education: '📚', Health: '💪', Food: '🍽️',
  Travel: '✈️', Networking: '🤝', Other: '📅'
};

export default function EventCard({ event, isRegistered = false }) {
  const colors = CATEGORY_COLORS[event.category] || CATEGORY_COLORS.Other;
  const icon = CATEGORY_ICONS[event.category] || '📅';
  const spotsLeft = event.capacity - event.registeredCount;
  const isFull = spotsLeft <= 0;
  const isAlmostFull = spotsLeft > 0 && spotsLeft <= 10;
  const isPast = new Date(event.date) < new Date();

  return (
    <Link to={`/events/${event._id}`} className={styles.card}>
      {/* Category bar */}
      <div className={styles.categoryBar} style={{ background: colors.bg }} />

      {/* Content */}
      <div className={styles.content}>
        {/* Header */}
        <div className={styles.header}>
          <span
            className={styles.categoryBadge}
            style={{ color: colors.color, background: colors.bg, borderColor: colors.border }}
          >
            {icon} {event.category}
          </span>
          {isRegistered && (
            <span className={`badge badge-success ${styles.regBadge}`}>✓ Registered</span>
          )}
          {event.isFeatured && !isRegistered && (
            <span className={styles.featuredBadge}>★ Featured</span>
          )}
        </div>

        {/* Title */}
        <h3 className={styles.title}>{event.title}</h3>

        {/* Organizer */}
        <p className={styles.organizer}>by {event.organizer}</p>

        {/* Meta */}
        <div className={styles.meta}>
          <div className={styles.metaItem}>
            <span className={styles.metaIcon}>📅</span>
            <span>{format(new Date(event.date), 'MMM d, yyyy')}</span>
          </div>
          <div className={styles.metaItem}>
            <span className={styles.metaIcon}>🕐</span>
            <span>{format(new Date(event.date), 'h:mm a')}</span>
          </div>
          <div className={`${styles.metaItem} ${styles.locationItem}`}>
            <span className={styles.metaIcon}>📍</span>
            <span className={styles.locationText}>{event.location}</span>
          </div>
        </div>

        {/* Footer */}
        <div className={styles.footer}>
          {/* Seats indicator */}
          <div className={styles.seats}>
            {isFull ? (
              <span className={styles.fullBadge}>Fully Booked</span>
            ) : isPast ? (
              <span className={styles.pastBadge}>Event Ended</span>
            ) : (
              <>
                <div className={styles.seatBar}>
                  <div
                    className={styles.seatFill}
                    style={{
                      width: `${(event.registeredCount / event.capacity) * 100}%`,
                      background: isAlmostFull ? 'var(--warning)' : colors.color
                    }}
                  />
                </div>
                <span className={`${styles.seatText} ${isAlmostFull ? styles.almostFull : ''}`}>
                  {isFull ? 'Full' : `${spotsLeft} spots left`}
                </span>
              </>
            )}
          </div>

          {/* Price */}
          <div className={styles.price}>
            {event.price === 0 ? (
              <span className={styles.free}>Free</span>
            ) : (
              <span className={styles.priceAmt}>₹{event.price.toLocaleString()}</span>
            )}
          </div>
        </div>
      </div>
    </Link>
  );
}
