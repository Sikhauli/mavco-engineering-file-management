import { API_URL } from '../helpers/constants'

export const apiService = {
  async createTicket(ticketData) {
    const response = await fetch(`${API_URL}/tickets`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(ticketData),
    });
    return await response.json();
  },

  async getAllTickets(filters = {}) {
    const queryParams = new URLSearchParams(filters).toString();
    const url = queryParams ? `${API_URL}/tickets?${queryParams}` : `${API_URL}/tickets`;
    const response = await fetch(url);
    return await response.json();
  },

  async getTicket(id) {
    const response = await fetch(`${API_URL}/tickets/${id}`);
    return await response.json();
  },

  async updateTicket(id, updateData) {
    const response = await fetch(`${API_URL}/tickets/${id}`, {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(updateData),
    });
    return await response.json();
  },

  async addComment(id, userId, message) {
    const response = await fetch(`${API_URL}/tickets/${id}/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ userId, message }),
    });
    return await response.json();
  },

  async escalateTicket(id) {
    const response = await fetch(`${API_URL}/tickets/${id}/escalate`, {
      method: 'POST',
    });
    return await response.json();
  },

  async resolveTicket(id, resolutionData) {
    const response = await fetch(`${API_URL}/tickets/${id}/resolve`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(resolutionData),
    });
    return await response.json();
  },

  async closeTicket(id) {
    const response = await fetch(`${API_URL}/tickets/${id}/close`, {
      method: 'POST',
    });
    return await response.json();
  },

  async getStatistics() {
    const response = await fetch(`${API_URL}/statistics`);
    return await response.json();
  },
};