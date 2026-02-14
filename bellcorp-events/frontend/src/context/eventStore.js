import { create } from 'zustand';
import api from '../utils/api';

const useEventStore = create((set, get) => ({
  events: [],
  event: null,
  pagination: null,
  isLoading: false,
  isFetchingMore: false,
  error: null,
  filters: {
    search: '',
    category: 'all',
    location: '',
    dateFrom: '',
    dateTo: '',
    sort: '-date',
    status: 'upcoming'
  },

  setFilters: (newFilters) => {
    set({ filters: { ...get().filters, ...newFilters }, events: [] });
  },

  fetchEvents: async (page = 1, append = false) => {
    const { filters } = get();
    set(append ? { isFetchingMore: true } : { isLoading: true, error: null });

    try {
      const params = new URLSearchParams({
        page,
        limit: 12,
        ...Object.fromEntries(
          Object.entries(filters).filter(([_, v]) => v && v !== 'all')
        )
      });

      const { data } = await api.get(`/events?${params}`);

      set((state) => ({
        events: append ? [...state.events, ...data.events] : data.events,
        pagination: data.pagination,
        isLoading: false,
        isFetchingMore: false
      }));
    } catch (err) {
      set({
        error: err.response?.data?.message || 'Failed to load events',
        isLoading: false,
        isFetchingMore: false
      });
    }
  },

  fetchEvent: async (id) => {
    set({ isLoading: true, error: null, event: null });
    try {
      const { data } = await api.get(`/events/${id}`);
      set({ event: data.event, isLoading: false });
    } catch (err) {
      set({
        error: err.response?.data?.message || 'Event not found',
        isLoading: false
      });
    }
  },

  fetchFeatured: async () => {
    try {
      const { data } = await api.get('/events/featured');
      return data.events;
    } catch {
      return [];
    }
  },

  loadMore: () => {
    const { pagination, fetchEvents } = get();
    if (pagination?.hasNextPage) {
      fetchEvents(pagination.currentPage + 1, true);
    }
  },

  resetFilters: () => {
    set({
      filters: {
        search: '',
        category: 'all',
        location: '',
        dateFrom: '',
        dateTo: '',
        sort: '-date',
        status: 'upcoming'
      },
      events: []
    });
  }
}));

export default useEventStore;
