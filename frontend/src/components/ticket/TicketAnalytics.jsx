// TicketAnalytics.jsx
import React from 'react';
import { motion } from 'framer-motion';
import { BarChart3, PieChart, TrendingUp, Activity, Clock, Target } from 'lucide-react';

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

const TicketAnalytics = ({ tickets = [], statistics, loading }) => {
  // Ensure tickets is always an array
  const ticketArray = Array.isArray(tickets) ? tickets : [];
  
  const totalTickets = ticketArray.length;
  const resolvedTickets = ticketArray.filter(t => ['resolved', 'closed'].includes(t.status));
  const avgResolutionTime = resolvedTickets.length
    ? resolvedTickets.reduce((acc, t) => acc + (t.timeToResolution || 0), 0) / resolvedTickets.length
    : 0;

  const priorityDistribution = {
    P1: ticketArray.filter(t => t.priority === 'P1').length,
    P2: ticketArray.filter(t => t.priority === 'P2').length,
    P3: ticketArray.filter(t => t.priority === 'P3').length,
    P4: ticketArray.filter(t => t.priority === 'P4').length,
  };

  const statusDistribution = {
    new: ticketArray.filter(t => t.status === 'new').length,
    'in-progress': ticketArray.filter(t => ['under-review', 'assigned', 'in-progress'].includes(t.status)).length,
    resolved: ticketArray.filter(t => ['resolved', 'closed'].includes(t.status)).length,
  };

  const escalationStats = {
    level1: ticketArray.filter(t => (t.escalationLevel || 1) === 1).length,
    level2: ticketArray.filter(t => (t.escalationLevel || 1) === 2).length,
    level3: ticketArray.filter(t => (t.escalationLevel || 1) === 3).length,
    level4: ticketArray.filter(t => (t.escalationLevel || 1) === 4).length,
    level5: ticketArray.filter(t => (t.escalationLevel || 1) === 5).length,
  };

  const metrics = [
    { label: 'Total tickets', value: totalTickets, icon: BarChart3, color: 'emerald' },
    { label: 'Avg resolution', value: `${Math.round(avgResolutionTime / (1000 * 60 * 60))}h`, icon: Clock, color: 'blue' },
    { label: 'Escalation rate', value: `${totalTickets ? Math.round((ticketArray.filter(t => (t.escalationLevel || 1) > 2).length / totalTickets) * 100) : 0}%`, icon: TrendingUp, color: 'purple' },
    { label: 'Resolution rate', value: `${totalTickets ? Math.round((statusDistribution.resolved / totalTickets) * 100) : 0}%`, icon: Target, color: 'amber' },
  ];

  const colors = {
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: 'text-emerald-600' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', icon: 'text-blue-600' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', icon: 'text-purple-600' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600', icon: 'text-amber-600' },
  };

  const priorityBarColors = { P1: 'bg-red-500', P2: 'bg-amber-500', P3: 'bg-blue-500', P4: 'bg-purple-500' };
  const statusBarColors = { new: 'bg-blue-500', 'in-progress': 'bg-slate-500', resolved: 'bg-emerald-500' };
  const statusLabels = { new: 'New / Open', 'in-progress': 'In progress', resolved: 'Resolved / Closed' };
  const escalationBarColors = { 
    level1: 'bg-emerald-500', 
    level2: 'bg-blue-500', 
    level3: 'bg-amber-500', 
    level4: 'bg-red-500', 
    level5: 'bg-red-600' 
  };
  const maxEscalation = Math.max(...Object.values(escalationStats), 1);

  return (
    <motion.div initial="hidden" animate="visible" variants={containerVariants} className="space-y-4">
      {/* Metrics Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {metrics.map((metric, index) => {
          const theme = colors[metric.color] || colors.emerald;
          const Icon = metric.icon;
          return (
            <motion.div key={index} variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <div className="flex items-center gap-3">
                <div className={`w-10 h-10 ${theme.bg} rounded-xl flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${theme.icon}`} strokeWidth={1.8} />
                </div>
                <div>
                  <p className="font-medium uppercase tracking-wider text-xxs text-slate-400">{metric.label}</p>
                  <p className="font-bold text-lg text-slate-800">{metric.value}</p>
                </div>
              </div>
            </motion.div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Priority Distribution */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
            <PieChart className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> Priority distribution
          </h3>
          <div className="space-y-3">
            {Object.entries(priorityDistribution).map(([priority, count]) => {
              const percentage = totalTickets ? Math.round((count / totalTickets) * 100) : 0;
              return (
                <div key={priority}>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-slate-600 font-medium">Priority {priority}</span>
                    <span className="text-xxs text-slate-400 font-medium">{count} ({percentage}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${priorityBarColors[priority]}`} style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Status Distribution */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
            <Activity className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> Status distribution
          </h3>
          <div className="space-y-3">
            {Object.entries(statusDistribution).map(([status, count]) => {
              const percentage = totalTickets ? Math.round((count / totalTickets) * 100) : 0;
              return (
                <div key={status}>
                  <div className="flex justify-between mb-1">
                    <span className="text-xs text-slate-600 font-medium">{statusLabels[status]}</span>
                    <span className="text-xxs text-slate-400 font-medium">{count} ({percentage}%)</span>
                  </div>
                  <div className="w-full h-1.5 bg-slate-100 rounded-full overflow-hidden">
                    <div className={`h-full rounded-full ${statusBarColors[status]}`} style={{ width: `${percentage}%` }} />
                  </div>
                </div>
              );
            })}
          </div>
        </motion.div>

        {/* Escalation Levels */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm lg:col-span-2">
          <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
            <TrendingUp className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> Escalation levels
          </h3>
          <div className="flex items-end gap-3 h-28 px-2">
            {Object.entries(escalationStats).map(([level, count]) => {
              const height = maxEscalation ? Math.round((count / maxEscalation) * 100) : 0;
              return (
                <div key={level} className="flex-1 flex flex-col items-center gap-2">
                  <span className="text-xxs text-slate-400 font-medium">{count}</span>
                  <div 
                    className={`w-full rounded-t-lg transition-all duration-500 ${escalationBarColors[level]}`}
                    style={{ height: `${Math.max(height, 4)}%` }}
                  />
                  <span className="font-medium text-xxs text-slate-600">L{level.replace('level', '')}</span>
                </div>
              );
            })}
          </div>
        </motion.div>
      </div>
    </motion.div>
  );
};

export default TicketAnalytics;