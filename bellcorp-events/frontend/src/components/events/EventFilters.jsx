import { useState, useEffect } from 'react';
import useEventStore from '../../context/eventStore';
import styles from './EventFilters.module.css';

const CATEGORIES = [
  'all', 'Technology', 'Business', 'Music', 'Sports',
  'Art', 'Education', 'Health', 'Food', 'Networking', 'Other'
];

export default function EventFilters() {
  const { filters, setFilters, resetFilters } = useEventStore();
  const [searchInput, setSearchInput] = useState(filters.search);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      if (searchInput !== filters.search) {
        setFilters({ search: searchInput });
      }
    }, 400);
    return () => clearTimeout(timer);
  }, [searchInput]);

  const hasActiveFilters = filters.search || filters.category !== 'all' ||
    filters.location || filters.dateFrom || filters.dateTo;

  return (
    <div className={styles.wrapper}>
      {/* Search */}
      <div className={styles.searchBar}>
        <span className={styles.searchIcon}>🔍</span>
        <input
          type="text"
          className={styles.searchInput}
          placeholder="Search events, topics, organizers..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
        />
        {searchInput && (
          <button
            className={styles.clearSearch}
            onClick={() => { setSearchInput(''); setFilters({ search: '' }); }}
          >✕</button>
        )}
      </div>

      {/* Filter row */}
      <div className={styles.filterRow}>
        {/* Category pills */}
        <div className={styles.categoryPills}>
          {CATEGORIES.map(cat => (
            <button
              key={cat}
              className={`${styles.pill} ${filters.category === cat ? styles.activePill : ''}`}
              onClick={() => setFilters({ category: cat })}
            >
              {cat === 'all' ? 'All Events' : cat}
            </button>
          ))}
        </div>

        {/* Additional filters */}
        <div className={styles.additionalFilters}>
          <input
            type="text"
            className={`form-input ${styles.locationInput}`}
            placeholder="📍 Location"
            value={filters.location}
            onChange={(e) => setFilters({ location: e.target.value })}
          />

          <input
            type="date"
            className={`form-input ${styles.dateInput}`}
            value={filters.dateFrom}
            onChange={(e) => setFilters({ dateFrom: e.target.value })}
          />

          <input
            type="date"
            className={`form-input ${styles.dateInput}`}
            value={filters.dateTo}
            onChange={(e) => setFilters({ dateTo: e.target.value })}
          />

          <select
            className={`form-select ${styles.sortSelect}`}
            value={filters.sort}
            onChange={(e) => setFilters({ sort: e.target.value })}
          >
            <option value="-date">Sort: Soonest</option>
            <option value="date">Sort: Latest</option>
            <option value="title">Sort: A-Z</option>
            <option value="price">Sort: Price ↑</option>
            <option value="-price">Sort: Price ↓</option>
          </select>

          {hasActiveFilters && (
            <button
              className={`btn btn-ghost btn-sm ${styles.resetBtn}`}
              onClick={resetFilters}
            >
              Clear All
            </button>
          )}
        </div>
      </div>

      {/* Status tabs */}
      <div className={styles.statusTabs}>
        {['upcoming', 'past', 'all'].map(s => (
          <button
            key={s}
            className={`${styles.statusTab} ${filters.status === s ? styles.activeTab : ''}`}
            onClick={() => setFilters({ status: s })}
          >
            {s === 'upcoming' ? '🔜 Upcoming' : s === 'past' ? '⏮ Past' : '📋 All'}
          </button>
        ))}
      </div>
    </div>
  );
}
