import React from 'react';
import { motion } from 'framer-motion';
import { 
  Ticket, Clock, CheckCircle, AlertCircle, 
  TrendingUp, ArrowUpRight, Eye, UserPlus,
  Target, Activity, BarChart3, ArrowDownRight,
  ChevronRight
} from 'lucide-react';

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

const colors = {
  emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: 'text-emerald-600', light: 'bg-emerald-100' },
  blue: { bg: 'bg-blue-50', text: 'text-blue-600', icon: 'text-blue-600', light: 'bg-blue-100' },
  purple: { bg: 'bg-purple-50', text: 'text-purple-600', icon: 'text-purple-600', light: 'bg-purple-100' },
  amber: { bg: 'bg-amber-50', text: 'text-amber-600', icon: 'text-amber-600', light: 'bg-amber-100' },
  pink: { bg: 'bg-pink-50', text: 'text-pink-600', icon: 'text-pink-600', light: 'bg-pink-100' },
  indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', icon: 'text-indigo-600', light: 'bg-indigo-100' },
  cyan: { bg: 'bg-cyan-50', text: 'text-cyan-600', icon: 'text-cyan-600', light: 'bg-cyan-100' },
  slate: { bg: 'bg-slate-50', text: 'text-slate-600', icon: 'text-slate-600', light: 'bg-slate-100' }
};

const StatCard = ({ icon: Icon, label, value, change, trend = 'up', color = 'emerald' }) => {
  const theme = colors[color] || colors.emerald;
  const isUp = trend === 'up';

  return (
    <motion.div 
      variants={itemVariants}
      whileHover={{ y: -2 }}
      className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-lg transition-all"
    >
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 ${theme.bg} rounded-xl flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${theme.icon}`} />
        </div>
        {change && (
          <span className={`flex items-center gap-0.5 text-xxs font-medium px-1.5 py-0.5 rounded-full ${
            isUp ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
          }`}>
            {isUp ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
            {change}
          </span>
        )}
      </div>
      <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">{label}</p>
      <p className="text-lg font-bold text-slate-800">{value}</p>
    </motion.div>
  );
};

const QuickAction = ({ icon: Icon, label, count, color = 'emerald', onClick }) => {
  const theme = colors[color] || colors.emerald;

  return (
    <motion.button
      variants={itemVariants}
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-white border border-slate-200 rounded-xl p-4 text-left hover:shadow-lg transition-all group"
    >
      <div className={`w-10 h-10 ${theme.bg} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
        <Icon className={`w-5 h-5 ${theme.icon}`} />
      </div>
      <h4 className="text-xs font-semibold text-slate-800 mb-1">{label}</h4>
      <p className="text-xxs text-slate-400">{count}</p>
    </motion.button>
  );
};

const RecentTicketRow = ({ ticket, onView }) => {
  const statusColors = {
    'new': 'bg-blue-500',
    'under-review': 'bg-purple-500',
    'assigned': 'bg-blue-500',
    'in-progress': 'bg-slate-500',
    'resolved': 'bg-emerald-500',
    'pending-confirmation': 'bg-slate-500',
    'closed': 'bg-slate-300',
  };

  const priorityConfig = {
    P1: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200' },
    P2: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' },
    P3: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
    P4: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
  };
  const pri = priorityConfig[ticket.priority] || priorityConfig.P3;

  return (
    <motion.div
      variants={itemVariants}
      className="flex items-center gap-3 p-2.5 rounded-lg transition-colors cursor-pointer group hover:bg-slate-50"
      onClick={() => onView(ticket)}
    >
      <div className={`w-2 h-2 rounded-full flex-shrink-0 ${statusColors[ticket.status] || 'bg-slate-300'}`} />
      <div className="flex-1 min-w-0">
        <p className="truncate font-medium text-xs text-slate-800">
          {ticket.ticketNumber} — {ticket.issue?.description}
        </p>
        <div className="flex items-center gap-2 mt-1">
          <span className={`text-xxs px-1.5 py-0.5 rounded-full border font-medium ${pri.bg} ${pri.text} ${pri.border}`}>
            {ticket.priority}
          </span>
          <span className="text-xxs text-slate-400">
            {new Date(ticket.createdAt).toLocaleDateString('en-US', { month: 'short', day: 'numeric' })}
          </span>
        </div>
      </div>
      <Eye className="w-3.5 h-3.5 text-slate-300 opacity-0 group-hover:opacity-100 transition-opacity" strokeWidth={1.8} />
    </motion.div>
  );
};

const TicketDashboard = ({ tickets, onViewTicket, onCreateNew, loading, stats }) => {
  const ticketList = Array.isArray(tickets) ? tickets : [];
  const recentTickets = ticketList.slice(0, 6);

  const quickActions = [
    { label: 'New ticket', icon: UserPlus, count: 'Create support request', color: 'emerald', onClick: onCreateNew },
    { label: 'View all', icon: Eye, count: `${tickets.length} total tickets`, color: 'blue', onClick: () => {} },
    { label: 'Analytics', icon: BarChart3, count: 'View detailed reports', color: 'purple', onClick: () => {} },
    { label: 'Export', icon: TrendingUp, count: 'CSV / PDF / Excel', color: 'amber', onClick: () => {} },
  ];

  const priorityBarColors = {
    P1: 'bg-red-500',
    P2: 'bg-amber-500',
    P3: 'bg-blue-500',
    P4: 'bg-purple-500',
  };

  const statusColors = {
    'new': 'bg-blue-500',
    'under-review': 'bg-purple-500',
    'assigned': 'bg-blue-500',
    'in-progress': 'bg-slate-500',
    'resolved': 'bg-emerald-500',
    'pending-confirmation': 'bg-slate-500',
    'closed': 'bg-slate-300',
  };

  const statusLabels = {
    'new': 'New',
    'under-review': 'Under review',
    'assigned': 'Assigned',
    'in-progress': 'In progress',
    'resolved': 'Resolved',
    'pending-confirmation': 'Pending',
    'closed': 'Closed',
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="space-y-5"
    >
      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        <StatCard icon={Ticket} label="Total tickets" value={stats.total} color="emerald" change="+12%" />
        <StatCard icon={AlertCircle} label="Open" value={stats.open} color="blue" change="+5%" />
        <StatCard icon={Clock} label="In progress" value={stats.inProgress} color="amber" change="-3%" trend="down" />
        <StatCard icon={CheckCircle} label="Resolved" value={stats.resolved} color="purple" change="+18%" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Priority Distribution */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-4 shadow-sm"
        >
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
            <Target className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} />
            Priority distribution
          </h3>
          <div className="space-y-3">
            {['P1', 'P2', 'P3', 'P4'].map((priority) => {
              const count = ticketList.filter(t => t.priority === priority).length;
              const percentage = tickets.length ? Math.round((count / tickets.length) * 100) : 0;
              return (
                <div key={priority}>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-slate-600 font-medium">Priority {priority}</span>
                    <span className="text-xxs text-slate-400 font-medium">{count} ({percentage}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <motion.div 
                      initial={{ width: 0 }}
                      animate={{ width: `${percentage}%` }}
                      transition={{ duration: 0.6, ease: [0.22, 0.61, 0.36, 1] }}
                      className={`h-full rounded-full ${priorityBarColors[priority]}`}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Recent Tickets */}
        <motion.div
          variants={itemVariants}
          className="lg:col-span-3 bg-white rounded-xl border border-slate-200 p-4 shadow-sm"
        >
          <div className="flex items-center justify-between mb-4">
            <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800">
              <Clock className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} />
              Recent tickets
            </h3>
            <button 
              onClick={() => {}}
              className="flex items-center gap-1 text-xxs text-slate-500 font-medium hover:text-slate-700 transition-colors"
            >
              View all
              <ChevronRight className="w-3 h-3" />
            </button>
          </div>

          <div className="space-y-0.5 max-h-[280px] overflow-y-auto">
            {recentTickets.length > 0 ? (
              recentTickets.map((ticket) => (
                <RecentTicketRow key={ticket._id} ticket={ticket} onView={onViewTicket} />
              ))
            ) : (
              <div className="text-center py-8">
                <Ticket className="w-8 h-8 mx-auto mb-2 text-slate-300" strokeWidth={1.5} />
                <p className="text-xs text-slate-400">No tickets yet</p>
                <button 
                  onClick={onCreateNew}
                  className="mt-2 text-xxs text-emerald-600 font-medium hover:text-emerald-700 transition-colors"
                >
                  Create your first ticket →
                </button>
              </div>
            )}
          </div>
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div
        variants={itemVariants}
        className="grid grid-cols-2 sm:grid-cols-4 gap-3"
      >
        {quickActions.map((action, index) => (
          <QuickAction
            key={index}
            icon={action.icon}
            label={action.label}
            count={action.count}
            color={action.color}
            onClick={action.onClick}
          />
        ))}
      </motion.div>

      {/* Status Distribution Bar */}
      <motion.div
        variants={itemVariants}
        className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm"
      >
        <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-3">
          <Activity className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} />
          Ticket status distribution
        </h3>
        <div className="flex h-5 rounded-lg overflow-hidden">
          {Object.entries(statusLabels).map(([status, label]) => {
            const count = ticketList.filter(t => t.status === status).length;
            const percentage = tickets.length ? Math.round((count / tickets.length) * 100) : 0;
            if (percentage === 0) return null;
            return (
              <div
                key={status}
                className={`${statusColors[status]} flex items-center justify-center text-white font-medium text-xxs`}
                style={{ width: `${percentage}%`, minWidth: percentage > 5 ? 'auto' : '0' }}
                title={`${label}: ${count} tickets`}
              >
                {percentage > 10 && `${percentage}%`}
              </div>
            );
          })}
        </div>
        <div className="flex flex-wrap gap-4 mt-3">
          {Object.entries(statusLabels).map(([status, label]) => {
            const count = ticketList.filter(t => t.status === status).length;
            if (count === 0) return null;
            return (
              <div key={status} className="flex items-center gap-1.5">
                <div className={`w-2 h-2 rounded-full ${statusColors[status]}`} />
                <span className="text-xxs text-slate-600">{label}</span>
                <span className="text-xxs text-slate-400 font-medium">({count})</span>
              </div>
            );
          })}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default TicketDashboard;