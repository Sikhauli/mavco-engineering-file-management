const ticketService = require('../services/ticketService');
const { validationResult } = require('express-validator');

exports.createTicket = async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ success: false, errors: errors.array() });
    }
    const ticket = await ticketService.createTicket(req.body);
    res.status(201).json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getTicket = async (req, res) => {
  try {
    const ticket = await ticketService.getTicketById(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }
    res.json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getTicketByNumber = async (req, res) => {
  try {
    const ticket = await ticketService.getTicketByNumber(req.params.ticketNumber);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }
    res.json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getAllTickets = async (req, res) => {
  try {
    const tickets = await ticketService.getAllTickets(req.query);
    res.json({ success: true, count: tickets.length, data: tickets });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.updateTicket = async (req, res) => {
  try {
    const ticket = await ticketService.updateTicket(req.params.id, req.body);
    res.json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.deleteTicket = async (req, res) => {
  try {
    const ticket = await ticketService.deleteTicket(req.params.id);
    if (!ticket) {
      return res.status(404).json({ success: false, message: 'Ticket not found' });
    }
    res.json({ success: true, message: 'Ticket deleted successfully' });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.addComment = async (req, res) => {
  try {
    const { userId, message } = req.body;
    const ticket = await ticketService.addComment(req.params.id, userId, message);
    res.json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.escalateTicket = async (req, res) => {
  try {
    const ticket = await ticketService.escalateTicket(req.params.id);
    res.json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.resolveTicket = async (req, res) => {
  try {
    const ticket = await ticketService.resolveTicket(req.params.id, req.body);
    res.json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.closeTicket = async (req, res) => {
  try {
    const ticket = await ticketService.closeTicket(req.params.id);
    res.json({ success: true, data: ticket });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.getStatistics = async (req, res) => {
  try {
    const stats = await ticketService.getStatistics();
    res.json({ success: true, data: stats });
  } catch (error) {
    console.log(error)
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.bulkUpdateTickets = async (req, res) => {
  try {
    const { ids, action } = req.body;
    if (!ids || !Array.isArray(ids) || ids.length === 0) {
      return res.status(400).json({ success: false, message: 'No ticket IDs provided' });
    }
    const result = await ticketService.bulkUpdateTickets(ids, action);
    res.json({ success: true, message: `${result.modifiedCount} tickets updated` });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

exports.exportTickets = async (req, res) => {
  try {
    const { format = 'csv', status, priority } = req.query;
    const tickets = await ticketService.getAllTickets({ status, priority, limit: 1000 });
    
    if (format === 'csv') {
      const fields = ['ticketNumber', 'issue.description', 'status', 'priority', 'reporter.fullName', 'reporter.email', 'createdAt', 'updatedAt'];
      const json2csvParser = new Parser({ fields });
      const csv = json2csvParser.parse(tickets.tickets);
      
      res.header('Content-Type', 'text/csv');
      res.attachment(`tickets-export-${new Date().toISOString().split('T')[0]}.csv`);
      return res.send(csv);
    }
    
    res.json({ success: true, data: tickets });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};