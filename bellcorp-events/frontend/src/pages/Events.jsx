import { useEffect, useRef, useCallback } from 'react';
import EventCard from '../components/events/EventCard';
import EventFilters from '../components/events/EventFilters';
import useEventStore from '../context/eventStore';
import useAuthStore from '../context/authStore';
import api from '../utils/api';
import { useState } from 'react';
import styles from './Events.module.css';

export default function Events() {
  const { events, pagination, isLoading, isFetchingMore, error, filters, fetchEvents, loadMore } = useEventStore();
  const { isAuthenticated } = useAuthStore();
  const [registeredIds, setRegisteredIds] = useState(new Set());
  const observerRef = useRef(null);
  const loadMoreRef = useRef(null);

  // Fetch on filter change
  useEffect(() => {
    fetchEvents(1, false);
  }, [filters]);

  // Fetch registered events if logged in
  useEffect(() => {
    if (isAuthenticated()) {
      api.get('/registrations/my/all').then(({ data }) => {
        const ids = new Set(data.registrations.map(r => r.event?._id).filter(Boolean));
        setRegisteredIds(ids);
      }).catch(() => {});
    }
  }, [isAuthenticated()]);

  // Infinite scroll observer
  const handleObserver = useCallback((entries) => {
    const [target] = entries;
    if (target.isIntersecting && pagination?.hasNextPage && !isFetchingMore) {
      loadMore();
    }
  }, [pagination, isFetchingMore, loadMore]);

  useEffect(() => {
    const element = loadMoreRef.current;
    if (!element) return;

    observerRef.current = new IntersectionObserver(handleObserver, { threshold: 0.1 });
    observerRef.current.observe(element);

    return () => {
      if (observerRef.current) observerRef.current.disconnect();
    };
  }, [handleObserver, events.length]);

  return (
    <main className={styles.main}>
      <div className="container">
        {/* Page header */}
        <div className={styles.pageHeader}>
          <h1 className="heading-lg">Browse Events</h1>
          {pagination && (
            <p className="text-secondary">
              {pagination.totalEvents.toLocaleString()} events found
            </p>
          )}
        </div>

        {/* Filters */}
        <EventFilters />

        {/* Events grid */}
        {isLoading ? (
          <div className="page-loading">
            <div className="spinner spinner-lg" />
            <p className="text-muted">Loading events...</p>
          </div>
        ) : error ? (
          <div className="empty-state">
            <div className="empty-icon">⚠️</div>
            <p className="text-secondary">{error}</p>
            <button className="btn btn-outline" onClick={() => fetchEvents(1, false)}>
              Try Again
            </button>
          </div>
        ) : events.length === 0 ? (
          <div className="empty-state fade-in">
            <div className="empty-icon">🔍</div>
            <h3 className="heading-md">No events found</h3>
            <p className="text-secondary">Try adjusting your filters or search terms</p>
          </div>
        ) : (
          <>
            <div className={`events-grid fade-in`}>
              {events.map(event => (
                <EventCard
                  key={event._id}
                  event={event}
                  isRegistered={registeredIds.has(event._id)}
                />
              ))}
            </div>

            {/* Infinite scroll trigger */}
            <div ref={loadMoreRef} className={styles.loadMoreTrigger}>
              {isFetchingMore && (
                <div className={styles.loadingMore}>
                  <div className="spinner" />
                  <span className="text-muted">Loading more...</span>
                </div>
              )}
              {!isFetchingMore && pagination?.hasNextPage && (
                <button className={`btn btn-ghost ${styles.loadBtn}`} onClick={loadMore}>
                  Load More Events
                </button>
              )}
              {!pagination?.hasNextPage && events.length > 0 && (
                <p className={styles.endText}>✓ You've seen all {pagination?.totalEvents} events</p>
              )}
            </div>
          </>
        )}
      </div>
    </main>
  );
}
