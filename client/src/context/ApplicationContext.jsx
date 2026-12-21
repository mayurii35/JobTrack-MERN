import { createContext, useCallback, useEffect, useReducer, useRef } from 'react';
import { applicationApi } from '../services/api';

export const ApplicationContext = createContext(null);

const initialState = {
  applications: [],
  stats: {
    total: 0,
    byStatus: { Applied: 0, Interview: 0, Selected: 0, Rejected: 0 },
    responseRate: 0,
    interviewRate: 0,
    offerRate: 0,
    salary: { average: 0, max: 0, min: 0 },
    monthlyTrend: [],
  },
  filters: {
    search: '',
    status: '',
    sort: 'newest',
    page: 1,
    limit: 12,
  },
  pagination: {
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 0,
  },
  loading: false,
  submitting: false,
  error: null,
  toasts: [],
};

function reducer(state, action) {
  switch (action.type) {
    case 'SET_LOADING':
      return { ...state, loading: action.payload };
    case 'SET_SUBMITTING':
      return { ...state, submitting: action.payload };
    case 'SET_ERROR':
      return { ...state, error: action.payload };
    case 'SET_LIST_DATA':
      return {
        ...state,
        applications: action.payload.data,
        pagination: {
          total: action.payload.total,
          page: action.payload.page,
          limit: action.payload.limit,
          totalPages: action.payload.totalPages,
        },
        error: null,
      };
    case 'SET_STATS':
      return { ...state, stats: action.payload };
    case 'SET_FILTERS':
      return {
        ...state,
        filters: {
          ...state.filters,
          ...action.payload,
        },
      };
    case 'RESET_FILTERS':
      return {
        ...state,
        filters: {
          ...initialState.filters,
        },
      };
    case 'ADD_TOAST':
      return { ...state, toasts: [...state.toasts, action.payload] };
    case 'REMOVE_TOAST':
      return { ...state, toasts: state.toasts.filter((t) => t.id !== action.payload) };
    default:
      return state;
  }
}

export function ApplicationProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState);
  const toastIdRef = useRef(0);

  const dismissToast = useCallback((id) => {
    dispatch({ type: 'REMOVE_TOAST', payload: id });
  }, []);

  const addToast = useCallback((message, type = 'success') => {
    const id = ++toastIdRef.current;
    dispatch({ type: 'ADD_TOAST', payload: { id, message, type } });
    setTimeout(() => {
      dispatch({ type: 'REMOVE_TOAST', payload: id });
    }, 3500);
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const stats = await applicationApi.getStats();
      dispatch({ type: 'SET_STATS', payload: stats });
    } catch {
      // Keep previous stats if transient failure; list fetch reports error visibly
    }
  }, []);

  const fetchApplications = useCallback(
    async (overrideFilters) => {
      const query = overrideFilters || state.filters;
      dispatch({ type: 'SET_LOADING', payload: true });
      try {
        const res = await applicationApi.list(query);
        dispatch({ type: 'SET_LIST_DATA', payload: res });
      } catch (err) {
        dispatch({ type: 'SET_ERROR', payload: err.message || 'Failed to load applications' });
      } finally {
        dispatch({ type: 'SET_LOADING', payload: false });
      }
    },
    [state.filters]
  );

  const refreshAll = useCallback(async () => {
    await Promise.all([fetchApplications(), fetchStats()]);
  }, [fetchApplications, fetchStats]);

  useEffect(() => {
    fetchApplications();
  }, [fetchApplications]);

  useEffect(() => {
    fetchStats();
  }, [fetchStats]);

  const setFilters = useCallback((partial) => {
    const shouldResetPage = !('page' in partial);
    dispatch({
      type: 'SET_FILTERS',
      payload: shouldResetPage ? { ...partial, page: 1 } : partial,
    });
  }, []);

  const resetFilters = useCallback(() => {
    dispatch({ type: 'RESET_FILTERS' });
  }, []);

  const createApplication = useCallback(
    async (payload) => {
      dispatch({ type: 'SET_SUBMITTING', payload: true });
      try {
        const created = await applicationApi.create(payload);
        addToast(`Added ${created.company} — ${created.role}`);
        if (state.filters.page !== 1) {
          dispatch({ type: 'SET_FILTERS', payload: { page: 1 } });
          await fetchStats();
        } else {
          await refreshAll();
        }
        return created;
      } catch (err) {
        addToast(err.message || 'Failed to add application', 'error');
        throw err;
      } finally {
        dispatch({ type: 'SET_SUBMITTING', payload: false });
      }
    },
    [addToast, fetchStats, refreshAll, state.filters.page]
  );

  const updateApplication = useCallback(
    async (id, payload) => {
      dispatch({ type: 'SET_SUBMITTING', payload: true });
      try {
        const updated = await applicationApi.update(id, payload);
        addToast(`Updated ${updated.company}`);
        await refreshAll();
        return updated;
      } catch (err) {
        addToast(err.message || 'Failed to update application', 'error');
        throw err;
      } finally {
        dispatch({ type: 'SET_SUBMITTING', payload: false });
      }
    },
    [addToast, refreshAll]
  );

  const updateApplicationStatus = useCallback(
    async (id, status) => {
      try {
        await applicationApi.updateStatus(id, status);
        addToast(`Status updated to ${status}`);
        await refreshAll();
      } catch (err) {
        addToast(err.message || 'Failed to update status', 'error');
        throw err;
      }
    },
    [addToast, refreshAll]
  );

  const deleteApplication = useCallback(
    async (id, companyName) => {
      dispatch({ type: 'SET_SUBMITTING', payload: true });
      try {
        await applicationApi.remove(id);
        addToast(companyName ? `Deleted ${companyName}` : 'Application deleted');
        const nextPage =
          state.applications.length === 1 && state.filters.page > 1
            ? state.filters.page - 1
            : state.filters.page;
        if (nextPage !== state.filters.page) {
          dispatch({ type: 'SET_FILTERS', payload: { page: nextPage } });
          await fetchStats();
        } else {
          await refreshAll();
        }
      } catch (err) {
        addToast(err.message || 'Failed to delete application', 'error');
        throw err;
      } finally {
        dispatch({ type: 'SET_SUBMITTING', payload: false });
      }
    },
    [addToast, fetchStats, refreshAll, state.applications.length, state.filters.page]
  );

  const value = {
    ...state,
    setFilters,
    resetFilters,
    refreshAll,
    createApplication,
    updateApplication,
    updateApplicationStatus,
    deleteApplication,
    addToast,
    dismissToast,
  };

  return <ApplicationContext.Provider value={value}>{children}</ApplicationContext.Provider>;
}
