// hooks/useTickets.js
import { useState, useCallback } from 'react';
import { useDispatch } from 'react-redux';
import { useSnackbar } from 'notistack';
import { API, TICKET_ENDPOINTS, getAxiosError } from '../helpers/constants';
import { showLoading, hideLoading } from '../redux/slices/loadingSlice';

export const useTickets = () => {
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  
  const [tickets, setTickets] = useState([]);
  const [statistics, setStatistics] = useState(null);
  const [loading, setLoading] = useState(false);
  const [pagination, setPagination] = useState({
    page: 1,
    total: 0,
    totalPages: 0,
    limit: 10
  });

  const fetchTickets = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const response = await API.get(TICKET_ENDPOINTS.get, { params });
      if (response.success) {
        if (response.data.tickets && Array.isArray(response.data.tickets)) {
          setTickets(response.data.tickets);
          setPagination({
            page: response.data.page || 1,
            total: response.data.total || response.data.length,
            totalPages: response.data.totalPages || 1,
            limit: response.limit || 10
          });
        } 
      } else {
        setTickets([]);
      }
    } catch (error) {
      console.error('Error fetching tickets:', error);
      enqueueSnackbar(getAxiosError(error) || 'Failed to fetch tickets', { variant: 'error' });
      setTickets([]);
    } finally {
      setLoading(false);
    }
  }, [enqueueSnackbar]);

  const fetchStatistics = useCallback(async () => {
    try {
      const response = await API.get(TICKET_ENDPOINTS.statistics);
      if (response.success) {
        setStatistics(response.data);
      }
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  }, []);

  const createTicket = useCallback(async (ticketData) => {
    setLoading(true);
    try {
      const response = await API.post(TICKET_ENDPOINTS.create, ticketData);
      if (response.success) {
        await fetchTickets();
        return response.data;
      }
      return null;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchTickets]);

  const updateTicket = useCallback(async (id, data) => {
    setLoading(true);
    try {
      const response = await API.put(TICKET_ENDPOINTS.update(id), data);
      if (response.success) {
        await fetchTickets();
        return response.data;
      }
      return null;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchTickets]);

  const deleteTicket = useCallback(async (id) => {
    setLoading(true);
    try {
      const response = await API.delete(TICKET_ENDPOINTS.delete(id));
      if (response.success) {
        await fetchTickets();
        return true;
      }
      return false;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchTickets]);

  const escalateTicket = useCallback(async (id) => {
    setLoading(true);
    try {
      const response = await API.post(TICKET_ENDPOINTS.escalate(id));
      if (response.success) {
        await fetchTickets();
        return response.data;
      }
      return null;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchTickets]);

  const resolveTicket = useCallback(async (id, data) => {
    setLoading(true);
    try {
      const response = await API.post(TICKET_ENDPOINTS.resolve(id), data);
      if (response.success) {
        await fetchTickets();
        return response.data;
      }
      return null;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchTickets]);

  const closeTicket = useCallback(async (id) => {
    setLoading(true);
    try {
      const response = await API.post(TICKET_ENDPOINTS.close(id));
      if (response.success) {
        await fetchTickets();
        return response.data;
      }
      return null;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchTickets]);

  const addComment = useCallback(async (id, commentData) => {
    try {
      const response = await API.post(TICKET_ENDPOINTS.comments(id), commentData);
      if (response.success) {
        await fetchTickets();
        return response.data;
      }
      return null;
    } catch (error) {
      throw error;
    }
  }, [fetchTickets]);

  const assignTicket = useCallback(async (id, assignData) => {
    setLoading(true);
    try {
      const response = await API.put(TICKET_ENDPOINTS.update(id), { 
        ...assignData,
        status: 'assigned' 
      });
      if (response.success) {
        await fetchTickets();
        return response.data;
      }
      return null;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchTickets]);

  const bulkUpdateTickets = useCallback(async (ids, action) => {
    setLoading(true);
    try {
      const response = await API.post(TICKET_ENDPOINTS.bulkUpdate, { ids, action });
      if (response.success) {
        await fetchTickets();
        return response;
      }
      return null;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, [fetchTickets]);

  const exportTickets = useCallback(async (params = {}) => {
    setLoading(true);
    try {
      const response = await API.get(TICKET_ENDPOINTS.export, { 
        params,
        responseType: 'blob' 
      });
      // Handle file download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `tickets-export-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      return true;
    } catch (error) {
      throw error;
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    tickets,
    statistics,
    loading,
    pagination,
    fetchTickets,
    fetchStatistics,
    createTicket,
    updateTicket,
    deleteTicket,
    escalateTicket,
    resolveTicket,
    closeTicket,
    addComment,
    assignTicket,
    bulkUpdateTickets,
    exportTickets
  };
};