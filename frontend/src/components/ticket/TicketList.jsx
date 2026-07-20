import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Search, Filter, ChevronDown, Eye, Clock, AlertCircle, CheckCircle, XCircle, Download, Trash2, UserCheck, RefreshCw } from 'lucide-react';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.3,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

const priorityConfig = {
  P1: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200' },
  P2: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' },
  P3: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  P4: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
};

const statusConfig = {
  'new': { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  'under-review': { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
  'assigned': { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
  'in-progress': { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200' },
  'resolved': { bg: 'bg-emerald-50', text: 'text-emerald-600', border: 'border-emerald-200' },
  'pending-confirmation': { bg: 'bg-slate-50', text: 'text-slate-600', border: 'border-slate-200' },
  'closed': { bg: 'bg-slate-50', text: 'text-slate-400', border: 'border-slate-200' },
};

const TicketList = ({ 
  tickets, 
  onViewTicket, 
  loading, 
  searchKeyword, 
  onSearch, 
  filterStatus, 
  setFilterStatus, 
  filterPriority, 
  setFilterPriority, 
  onDelete, 
  onBulkUpdate, 
  onExport 
}) => {
  const [selectedTickets, setSelectedTickets] = useState([]);
  const [showBulkActions, setShowBulkActions] = useState(false);
  const ticketList = Array.isArray(tickets) ? tickets : [];

  const filtered = ticketList.filter(t => {
    if (filterStatus !== 'all' && t.status !== filterStatus) return false;
    if (filterPriority !== 'all' && t.priority !== filterPriority) return false;
    if (searchKeyword) {
      const kw = searchKeyword.toLowerCase();
      return (t.ticketNumber?.toLowerCase().includes(kw) || 
              t.issue?.description?.toLowerCase().includes(kw) || 
              t.reporter?.fullName?.toLowerCase().includes(kw));
    }
    return true;
  });

  const inputClasses = "w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-xs text-slate-700 bg-white";

  return (
    <motion.div initial="hidden" animate="visible" variants={containerVariants} className="space-y-4">
      {/* Filters */}
      <motion.div variants={itemVariants} className="flex flex-wrap items-center gap-3 bg-white rounded-xl border border-slate-200 p-3 shadow-sm">
        <div className="flex-1 min-w-[200px] relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-300" strokeWidth={1.8} />
          <input 
            type="text" 
            placeholder="Search tickets..." 
            className={`${inputClasses} pl-9`}
            value={searchKeyword} 
            onChange={e => onSearch(e.target.value)} 
          />
        </div>
        
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-300" strokeWidth={1.8} />
          <select 
            className={`${inputClasses} cursor-pointer min-w-[120px]`}
            value={filterStatus} 
            onChange={e => setFilterStatus(e.target.value)}
          >
            <option value="all">All status</option>
            <option value="new">New</option>
            <option value="under-review">Under review</option>
            <option value="assigned">Assigned</option>
            <option value="in-progress">In progress</option>
            <option value="resolved">Resolved</option>
            <option value="pending-confirmation">Pending</option>
            <option value="closed">Closed</option>
          </select>
        </div>

        <div className="flex items-center gap-2">
          <ChevronDown className="w-3.5 h-3.5 text-slate-300" strokeWidth={1.8} />
          <select 
            className={`${inputClasses} cursor-pointer min-w-[120px]`}
            value={filterPriority} 
            onChange={e => setFilterPriority(e.target.value)}
          >
            <option value="all">All priority</option>
            <option value="P1">Critical (P1)</option>
            <option value="P2">High (P2)</option>
            <option value="P3">Medium (P3)</option>
            <option value="P4">Low (P4)</option>
          </select>
        </div>

        <button 
          onClick={onExport} 
          className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-600 hover:bg-slate-50 transition-colors"
        >
          <Download className="w-3.5 h-3.5" strokeWidth={1.8} /> Export
        </button>

        {selectedTickets.length > 0 && (
          <button 
            onClick={() => setShowBulkActions(!showBulkActions)}
            className="flex items-center gap-2 px-3 py-2 rounded-lg text-xs text-slate-600 bg-slate-50 hover:bg-slate-100 transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" strokeWidth={1.8} /> 
            Bulk actions ({selectedTickets.length})
          </button>
        )}

        <div className="ml-auto text-xxs text-slate-400 font-medium">
          {filtered.length} tickets found
        </div>
      </motion.div>

      {/* Bulk Actions */}
      {showBulkActions && (
        <motion.div 
          initial={{ opacity: 0, y: -8 }} 
          animate={{ opacity: 1, y: 0 }}
          className="bg-white rounded-xl border border-slate-200 p-3 shadow-sm flex items-center gap-2 flex-wrap"
        >
          <span className="text-xs font-medium text-slate-600">Bulk actions:</span>
          <button 
            onClick={() => { onBulkUpdate(selectedTickets, 'assign'); setSelectedTickets([]); }}
            className="px-2.5 py-1 rounded-lg text-xxs font-medium bg-blue-50 text-blue-600 hover:bg-blue-100 transition-colors"
          >
            <UserCheck className="w-3 h-3 inline mr-1" strokeWidth={1.8} /> Assign
          </button>
          <button 
            onClick={() => { onBulkUpdate(selectedTickets, 'resolve'); setSelectedTickets([]); }}
            className="px-2.5 py-1 rounded-lg text-xxs font-medium bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
          >
            <CheckCircle className="w-3 h-3 inline mr-1" strokeWidth={1.8} /> Resolve
          </button>
          <button 
            onClick={() => { onBulkUpdate(selectedTickets, 'close'); setSelectedTickets([]); }}
            className="px-2.5 py-1 rounded-lg text-xxs font-medium bg-slate-50 text-slate-600 hover:bg-slate-100 transition-colors"
          >
            <XCircle className="w-3 h-3 inline mr-1" strokeWidth={1.8} /> Close
          </button>
          <button 
            onClick={() => { onBulkUpdate(selectedTickets, 'delete'); setSelectedTickets([]); }}
            className="px-2.5 py-1 rounded-lg text-xxs font-medium bg-red-50 text-red-600 hover:bg-red-100 transition-colors"
          >
            <Trash2 className="w-3 h-3 inline mr-1" strokeWidth={1.8} /> Delete
          </button>
        </motion.div>
      )}

      {/* Table */}
      {loading ? (
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
          <div className="inline-block animate-spin rounded-full h-7 w-7 border-2 border-emerald-600 border-t-transparent"></div>
          <p className="mt-3 text-xs text-slate-400">Loading tickets...</p>
        </motion.div>
      ) : filtered.length === 0 ? (
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-12 text-center shadow-sm">
          <AlertCircle className="w-10 h-10 mx-auto mb-3 text-slate-300" strokeWidth={1.5} />
          <p className="text-sm font-medium text-slate-600">No tickets found</p>
          <p className="mt-1 text-xxs text-slate-400">Try adjusting your filters or create a new ticket</p>
        </motion.div>
      ) : (
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 overflow-hidden shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="px-3 py-2.5 w-8">
                    <input 
                      type="checkbox" 
                      onChange={e => setSelectedTickets(e.target.checked ? filtered.map(t=>t._id) : [])}
                      checked={selectedTickets.length === filtered.length && filtered.length > 0}
                      className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                    />
                  </th>
                  {['Ticket', 'Issue', 'Reporter', 'Priority', 'Status', 'Created', 'Actions'].map(h => (
                    <th key={h} className="px-3 py-2.5 text-left font-medium uppercase tracking-wider text-xxs text-slate-400">
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(ticket => {
                  const pri = priorityConfig[ticket.priority] || priorityConfig.P3;
                  const st = statusConfig[ticket.status] || statusConfig['new'];
                  return (
                    <tr key={ticket._id} className="border-b border-slate-100 hover:bg-slate-50 transition-colors">
                      <td className="px-3 py-2.5">
                        <input 
                          type="checkbox" 
                          checked={selectedTickets.includes(ticket._id)}
                          onChange={() => setSelectedTickets(prev => 
                            prev.includes(ticket._id) 
                              ? prev.filter(id => id !== ticket._id) 
                              : [...prev, ticket._id]
                          )}
                          className="rounded border-slate-300 text-emerald-600 focus:ring-emerald-500"
                        />
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-2">
                          <Clock className="w-3 h-3 text-slate-300" strokeWidth={1.8} />
                          <span className="font-medium text-xs text-slate-700 font-mono">
                            {ticket.ticketNumber}
                          </span>
                        </div>
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="truncate max-w-[200px] text-xs text-slate-600">
                          {ticket.issue?.description || 'No description'}
                        </p>
                      </td>
                      <td className="px-3 py-2.5">
                        <p className="text-xs text-slate-700">{ticket.reporter?.fullName || 'Unknown'}</p>
                        <p className="text-xxs text-slate-400">{ticket.reporter?.department || ''}</p>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full border font-medium text-xxs ${pri.bg} ${pri.text} ${pri.border}`}>
                          {ticket.priority}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className={`inline-flex items-center px-2 py-0.5 rounded-full border font-medium text-xxs ${st.bg} ${st.text} ${st.border}`}>
                          {ticket.status?.replace('-', ' ') || 'Unknown'}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <span className="text-xxs text-slate-400 font-mono">
                          {new Date(ticket.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
                        </span>
                      </td>
                      <td className="px-3 py-2.5">
                        <div className="flex items-center gap-1">
                          <button 
                            onClick={() => onViewTicket(ticket)} 
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-emerald-50 hover:text-emerald-600 transition-colors"
                          >
                            <Eye className="w-3.5 h-3.5" strokeWidth={1.8} />
                          </button>
                          <button 
                            onClick={() => onDelete(ticket._id)} 
                            className="p-1.5 rounded-lg text-slate-400 hover:bg-red-50 hover:text-red-600 transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" strokeWidth={1.8} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </motion.div>
      )}
    </motion.div>
  );
};

export default TicketList;