const Ticket = require('../models/Ticket');

class TicketService {
  async createTicket(data) {
    const count = await Ticket.countDocuments();
    const ticketNumber = `TKT-${String(count + 1).padStart(5, '0')}`;
    const ticket = new Ticket({ ...data, ticketNumber });
    return await ticket.save();
  }

  async getTicketById(id) {
    return await Ticket.findById(id);
  }

  async getTicketByNumber(ticketNumber) {
    return await Ticket.findOne({ ticketNumber });
  }

  async getAllTickets(filters = {}) {
    const query = {};
    const { page = 1, limit = 10, status, priority, keyword, assignedTeam } = filters;
    
    if (status) query.status = status;
    if (priority) query.priority = priority;
    if (assignedTeam) query.assignedTeam = assignedTeam;
    
    // Search by keyword (ticketNumber or description)
    if (keyword) {
      query.$or = [
        { ticketNumber: { $regex: keyword, $options: 'i' } },
        { 'issue.description': { $regex: keyword, $options: 'i' } },
        { 'reporter.fullName': { $regex: keyword, $options: 'i' } },
        { 'reporter.email': { $regex: keyword, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;
    const total = await Ticket.countDocuments(query);
    const tickets = await Ticket.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    return {
      tickets,
      total,
      page,
      totalPages: Math.ceil(total / limit)
    };
  }

  async updateTicket(id, data) {
    const ticket = await Ticket.findById(id);
    if (!ticket) throw new Error('Ticket not found');
    Object.assign(ticket, data);
    ticket.updatedAt = Date.now();
    return await ticket.save();
  }

  // ADDED: Delete ticket
  async deleteTicket(id) {
    const ticket = await Ticket.findByIdAndDelete(id);
    return ticket;
  }

  async addComment(id, user, message) {
    const ticket = await Ticket.findById(id);
    if (!ticket) throw new Error('Ticket not found');
    ticket.comments.push({ user, message, timestamp: new Date() });
    ticket.updatedAt = Date.now();
    return await ticket.save();
  }

  async escalateTicket(id) {
    const ticket = await Ticket.findById(id);
    if (!ticket) throw new Error('Ticket not found');
    if (ticket.escalationLevel < 5) {
      ticket.escalationLevel += 1;
      ticket.updatedAt = Date.now();
      await ticket.save();
    }
    return ticket;
  }

  async resolveTicket(id, data) {
    const ticket = await Ticket.findById(id);
    if (!ticket) throw new Error('Ticket not found');
    ticket.status = 'resolved';
    ticket.resolution = data.resolution;
    ticket.resolutionDetails = data.details;
    ticket.rootCause = data.rootCause;
    ticket.preventiveActions = data.preventiveActions;
    ticket.timeToResolution = Date.now() - ticket.createdAt;
    ticket.updatedAt = Date.now();
    return await ticket.save();
  }

  async closeTicket(id) {
    const ticket = await Ticket.findById(id);
    if (!ticket) throw new Error('Ticket not found');
    ticket.status = 'closed';
    ticket.closedAt = Date.now();
    ticket.updatedAt = Date.now();
    return await ticket.save();
  }

  async getStatistics() {
    const total = await Ticket.countDocuments();
    
    const byStatus = await Ticket.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);
    
    const byPriority = await Ticket.aggregate([
      { $group: { _id: '$priority', count: { $sum: 1 } } }
    ]);
    
    const byEscalation = await Ticket.aggregate([
      { $group: { _id: '$escalationLevel', count: { $sum: 1 } } }
    ]);
    
    // Average resolution time
    const resolvedTickets = await Ticket.find({ 
      status: { $in: ['resolved', 'closed'] },
      timeToResolution: { $exists: true }
    });
    const avgResolutionTime = resolvedTickets.length > 0
      ? resolvedTickets.reduce((acc, t) => acc + (t.timeToResolution || 0), 0) / resolvedTickets.length
      : 0;

    return { 
      total, 
      byStatus, 
      byPriority,
      byEscalation,
      avgResolutionTime,
      resolvedCount: resolvedTickets.length
    };
  }

  // ADDED: Bulk update
  async bulkUpdateTickets(ids, action) {
    let updateData = {};
    switch (action) {
      case 'assign':
        updateData = { status: 'assigned' };
        break;
      case 'resolve':
        updateData = { status: 'resolved' };
        break;
      case 'close':
        updateData = { status: 'closed', closedAt: new Date() };
        break;
      case 'delete':
        return await Ticket.deleteMany({ _id: { $in: ids } });
      default:
        throw new Error('Invalid action');
    }
    return await Ticket.updateMany(
      { _id: { $in: ids } },
      { ...updateData, updatedAt: new Date() }
    );
  }
}

module.exports = new TicketService();