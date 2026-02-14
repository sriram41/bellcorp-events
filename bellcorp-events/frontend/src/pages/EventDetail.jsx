import { useEffect, useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { format } from 'date-fns';
import toast from 'react-hot-toast';
import useEventStore from '../context/eventStore';
import useAuthStore from '../context/authStore';
import api from '../utils/api';
import styles from './EventDetail.module.css';

const CATEGORY_ICONS = {
  Technology: '💻', Business: '📊', Music: '🎵', Sports: '⚽',
  Art: '🎨', Education: '📚', Health: '💪', Food: '🍽️',
  Travel: '✈️', Networking: '🤝', Other: '📅'
};

export default function EventDetail() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { event, isLoading, error, fetchEvent } = useEventStore();
  const { isAuthenticated, user } = useAuthStore();
  const [isRegistered, setIsRegistered] = useState(false);
  const [registering, setRegistering] = useState(false);
  const [cancelling, setCancelling] = useState(false);
  const [checkLoading, setCheckLoading] = useState(true);

  useEffect(() => {
    fetchEvent(id);
  }, [id]);

  // Check registration status
  useEffect(() => {
    if (isAuthenticated() && id) {
      setCheckLoading(true);
      api.get(`/registrations/check/${id}`)
        .then(({ data }) => setIsRegistered(data.isRegistered))
        .catch(() => {})
        .finally(() => setCheckLoading(false));
    } else {
      setCheckLoading(false);
    }
  }, [id, isAuthenticated()]);

  const handleRegister = async () => {
    if (!isAuthenticated()) {
      navigate('/login', { state: { from: { pathname: `/events/${id}` } } });
      return;
    }
    setRegistering(true);
    try {
      await api.post(`/registrations/${id}`);
      setIsRegistered(true);
      toast.success('Successfully registered! 🎉');
      fetchEvent(id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setRegistering(false);
    }
  };

  const handleCancel = async () => {
    if (!confirm('Are you sure you want to cancel your registration?')) return;
    setCancelling(true);
    try {
      await api.delete(`/registrations/${id}`);
      setIsRegistered(false);
      toast.success('Registration cancelled');
      fetchEvent(id);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to cancel');
    } finally {
      setCancelling(false);
    }
  };

  if (isLoading) return (
    <div className="page-loading" style={{ paddingTop: '100px' }}>
      <div className="spinner spinner-lg" />
    </div>
  );

  if (error || !event) return (
    <div className={styles.error}>
      <h2>Event not found</h2>
      <Link to="/events" className="btn btn-outline">Back to Events</Link>
    </div>
  );

  const isPast = new Date(event.date) < new Date();
  const isFull = event.registeredCount >= event.capacity;
  const spotsLeft = event.capacity - event.registeredCount;
  const fillPercent = Math.min((event.registeredCount / event.capacity) * 100, 100);

  return (
    <main className={styles.main}>
      <div className="container">
        {/* Back link */}
        <Link to="/events" className={styles.backLink}>
          ← Back to Events
        </Link>

        <div className={styles.layout}>
          {/* Left: Details */}
          <div className={styles.details}>
            {/* Header */}
            <div className={styles.eventHeader}>
              <div className={styles.badges}>
                <span className="badge badge-muted">
                  {CATEGORY_ICONS[event.category]} {event.category}
                </span>
                {event.isFeatured && <span className="badge badge-accent">★ Featured</span>}
                {isPast && <span className="badge badge-muted">Event Ended</span>}
              </div>

              <h1 className={styles.title}>{event.title}</h1>

              <p className={styles.organizer}>
                Organized by <strong>{event.organizer}</strong>
              </p>
            </div>

            {/* Tags */}
            {event.tags?.length > 0 && (
              <div className={styles.tags}>
                {event.tags.map(tag => (
                  <span key={tag} className={styles.tag}>#{tag}</span>
                ))}
              </div>
            )}

            <div className="divider" />

            {/* Description */}
            <div className={styles.description}>
              <h2 className={styles.sectionTitle}>About This Event</h2>
              <p className={styles.descText}>{event.description}</p>
            </div>
          </div>

          {/* Right: Registration card */}
          <div className={styles.sidebar}>
            <div className={`card ${styles.regCard}`}>
              {/* Price */}
              <div className={styles.price}>
                {event.price === 0 ? (
                  <span className={styles.free}>Free</span>
                ) : (
                  <span className={styles.priceAmt}>₹{event.price.toLocaleString()}</span>
                )}
              </div>

              <div className="divider" />

              {/* Event info */}
              <div className={styles.infoList}>
                <div className={styles.infoItem}>
                  <span className={styles.infoIcon}>📅</span>
                  <div>
                    <p className={styles.infoLabel}>Date & Time</p>
                    <p className={styles.infoValue}>
                      {format(new Date(event.date), 'EEEE, MMMM d, yyyy')}
                    </p>
                    <p className={styles.infoSubValue}>
                      {format(new Date(event.date), 'h:mm a')}
                      {event.endDate && ` – ${format(new Date(event.endDate), 'h:mm a')}`}
                    </p>
                  </div>
                </div>

                <div className={styles.infoItem}>
                  <span className={styles.infoIcon}>📍</span>
                  <div>
                    <p className={styles.infoLabel}>Location</p>
                    <p className={styles.infoValue}>{event.location}</p>
                  </div>
                </div>

                <div className={styles.infoItem}>
                  <span className={styles.infoIcon}>👥</span>
                  <div>
                    <p className={styles.infoLabel}>Capacity</p>
                    <div className={styles.capacityBar}>
                      <div className={styles.capacityTrack}>
                        <div
                          className={styles.capacityFill}
                          style={{
                            width: `${fillPercent}%`,
                            background: isFull ? 'var(--error)' : spotsLeft <= 10 ? 'var(--warning)' : 'var(--accent-primary)'
                          }}
                        />
                      </div>
                      <p className={styles.infoValue}>
                        {isFull ? 'Fully Booked' : `${spotsLeft} of ${event.capacity} spots available`}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              <div className="divider" />

              {/* Registration button */}
              {checkLoading ? (
                <div style={{ display: 'flex', justifyContent: 'center', padding: '12px 0' }}>
                  <div className="spinner" />
                </div>
              ) : isPast ? (
                <button className="btn btn-ghost" disabled style={{ width: '100%' }}>
                  This event has ended
                </button>
              ) : isRegistered ? (
                <div className={styles.registeredState}>
                  <div className={styles.registeredBadge}>
                    <span>✓</span> You're registered!
                  </div>
                  <button
                    className={`btn btn-danger btn-sm ${styles.cancelBtn}`}
                    onClick={handleCancel}
                    disabled={cancelling}
                  >
                    {cancelling ? 'Cancelling...' : 'Cancel Registration'}
                  </button>
                </div>
              ) : (
                <button
                  className={`btn btn-primary ${styles.registerBtn}`}
                  onClick={handleRegister}
                  disabled={registering || isFull}
                >
                  {registering ? (
                    <><div className="spinner" /> Registering...</>
                  ) : isFull ? 'Fully Booked' : (
                    isAuthenticated() ? 'Register Now' : 'Sign In to Register'
                  )}
                </button>
              )}

              {!isAuthenticated() && !isPast && (
                <p className={styles.loginHint}>
                  <Link to="/login">Sign in</Link> or{' '}
                  <Link to="/register">create an account</Link> to register
                </p>
              )}
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}
