import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { useSnackbar } from 'notistack';
import { 
  Ticket, Plus, Search, Filter, Eye, Clock, 
  AlertCircle, CheckCircle, XCircle, ArrowUpRight,
  ArrowDownRight, MoreVertical, ChevronRight,
  Calendar, User, Mail, Phone, MapPin, Building,
  Tag, Flag, MessageCircle, Send, Trash2,
  Download, Upload, Settings, Bell, Users,
  Target, Award, Wallet, TrendingUp, Activity,
  BarChart3, PieChart, Zap, Sparkles, Shield,
  ChevronDown, ChevronUp, ArrowLeft, RefreshCw,
  Save, AlertTriangle, X, FileText, UserCheck, UserX
} from 'lucide-react';

import { API, getAxiosError } from '../../helpers/constants';
import { showLoading, hideLoading } from '../../redux/slices/loadingSlice';

import TicketForm from '../../components/ticket/TicketForm';
import TicketList from '../../components/ticket/TicketList';
import TicketDetails from '../../components/ticket/TicketDetails';
import TicketDashboard from '../../components/ticket/TicketDashboard';
import TicketAnalytics from '../../components/ticket/TicketAnalytics';
import TicketSettings from '../../components/ticket/TicketSettings';

import { useTickets } from '../../hooks/useTickets';

// ─── ANIMATION VARIANTS ───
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

// ─── NAVIGATION COMPONENT ───
const TicketNav = ({ currentView, setCurrentView, counts, onCreateNew }) => {
  const views = [
    { id: 'dashboard', label: 'Dashboard', icon: BarChart3 },
    { id: 'list', label: 'All tickets', icon: Ticket, badge: counts.total },
    { id: 'analytics', label: 'Analytics', icon: TrendingUp },
  ];

  return (
    <motion.div 
      variants={itemVariants}
      className="flex items-center justify-between gap-3 mb-5 px-4 mt-4"
    >
      <div className="flex items-center gap-1 p-1 rounded-xl bg-emerald-50/50 border border-emerald-100">
        {views.map((view) => {
          const Icon = view.icon;
          const isActive = currentView === view.id;
          return (
            <motion.button
              key={view.id}
              whileHover={{ y: -1 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => setCurrentView(view.id)}
              className={`flex items-center gap-2 px-3.5 py-2 rounded-lg font-medium transition-all duration-150 ${
                isActive
                  ? 'bg-emerald-600 text-white shadow-sm shadow-emerald-200'
                  : 'text-slate-600 hover:bg-emerald-100/50'
              }`}
              style={{ fontSize: '11px' }}
            >
              <Icon className="w-3.5 h-3.5" strokeWidth={1.8} />
              <span className="hidden sm:inline">{view.label}</span>
              {view.badge !== undefined && (
                <span className={`px-1.5 py-0.5 rounded-full font-medium text-xxs ${
                  isActive ? 'bg-white/20 text-white' : 'bg-emerald-100 text-emerald-600'
                }`}>
                  {view.badge}
                </span>
              )}
            </motion.button>
          );
        })}
      </div>

      {currentView !== 'create' && (
        <motion.button
          whileHover={{ scale: 1.02 }}
          whileTap={{ scale: 0.98 }}
          onClick={onCreateNew}
          className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white font-medium shadow-sm shadow-emerald-200 hover:bg-emerald-700 transition-all"
          style={{ fontSize: '11px' }}
        >
          <Plus className="w-3.5 h-3.5" strokeWidth={1.8} />
          New ticket
        </motion.button>
      )}
    </motion.div>
  );
};

// ─── QUICK STATS ───
const QuickStats = ({ stats }) => {
  const statItems = [
    { label: 'Open tickets', value: stats.open || 0, icon: AlertCircle, color: 'emerald', change: '+5%', trend: 'up' },
    { label: 'In progress', value: stats.inProgress || 0, icon: Clock, color: 'amber', change: '-2%', trend: 'down' },
    { label: 'Resolved', value: stats.resolved || 0, icon: CheckCircle, color: 'emerald', change: '+18%', trend: 'up' },
    { label: 'Escalated', value: stats.escalated || 0, icon: TrendingUp, color: 'purple', change: '+1', trend: 'up' },
  ];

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

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mb-5 px-4">
      {statItems.map((stat, index) => {
        const theme = colors[stat.color] || colors.emerald;
        const Icon = stat.icon;
        const isUp = stat.trend === 'up';
        return (
          <motion.div
            key={index}
            variants={itemVariants}
            whileHover={{ y: -2 }}
            className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-lg transition-all"
          >
            <div className="flex items-center justify-between mb-3">
              <div className={`w-10 h-10 ${theme.bg} rounded-xl flex items-center justify-center`}>
                <Icon className={`w-5 h-5 ${theme.icon}`} />
              </div>
              {stat.change && (
                <span className={`flex items-center gap-0.5 text-xxs font-medium px-1.5 py-0.5 rounded-full ${
                  isUp ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
                }`}>
                  {isUp ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
                  {stat.change}
                </span>
              )}
            </div>
            <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">{stat.label}</p>
            <p className="text-lg font-bold text-slate-800">{stat.value}</p>
          </motion.div>
        );
      })}
    </div>
  );
};

// ─── MAIN TICKET MODULE ───
const TicketModule = () => {
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  const [currentView, setCurrentView] = useState('dashboard');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [searchKeyword, setSearchKeyword] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterPriority, setFilterPriority] = useState('all');

  const {
    tickets,
    statistics,
    loading,
    createTicket,
    updateTicket,
    escalateTicket,
    resolveTicket,
    closeTicket,
    addComment,
    fetchTickets,
    fetchStatistics,
    deleteTicket,
    assignTicket,
    bulkUpdateTickets,
    exportTickets
  } = useTickets();

  const stats = useMemo(() => {
    const ticketList = Array.isArray(tickets) ? tickets : [];
    return {
      total: ticketList.length,
      open: ticketList.filter(t => ['new', 'under-review', 'assigned'].includes(t.status)).length,
      inProgress: ticketList.filter(t => t.status === 'in-progress').length,
      resolved: ticketList.filter(t => ['resolved', 'closed'].includes(t.status)).length,
      escalated: ticketList.filter(t => (t.escalationLevel || 1) > 2).length,
    };
  }, [tickets]);

  useEffect(() => {
    fetchTickets();
    fetchStatistics();
  }, [fetchTickets, fetchStatistics]);

  const handleCreateTicket = async (ticketData) => {
    dispatch(showLoading());
    try {
      const result = await createTicket(ticketData);
      if (result) {
        setCurrentView('list');
        enqueueSnackbar('Ticket created successfully', { variant: 'success' });
      }
    } catch (err) {
      enqueueSnackbar(getAxiosError(err) || 'Failed to create ticket', { variant: 'error' });
    } finally {
      dispatch(hideLoading());
    }
  };

  const handleViewTicket = (ticket) => {
    setSelectedTicket(ticket);
    setCurrentView('details');
  };

  const handleBack = () => {
    setCurrentView('list');
    setSelectedTicket(null);
  };

  const handleExport = async () => {
    dispatch(showLoading());
    try {
      await exportTickets();
      enqueueSnackbar('Tickets exported successfully', { variant: 'success' });
    } catch (error) {
      enqueueSnackbar('Export failed', { variant: 'error' });
    } finally {
      dispatch(hideLoading());
    }
  };

  const handleDelete = async (id) => {
    dispatch(showLoading());
    try {
      await deleteTicket(id);
      enqueueSnackbar('Ticket deleted', { variant: 'success' });
      if (currentView === 'details') setCurrentView('list');
    } catch (err) {
      enqueueSnackbar('Delete failed', { variant: 'error' });
    } finally {
      dispatch(hideLoading());
    }
  };

  const handleBulkUpdate = async (ids, action) => {
    dispatch(showLoading());
    try {
      await bulkUpdateTickets(ids, action);
      enqueueSnackbar(`${ids.length} tickets updated`, { variant: 'success' });
    } catch (err) {
      enqueueSnackbar('Bulk update failed', { variant: 'error' });
    } finally {
      dispatch(hideLoading());
    }
  };

  const handleEscalate = async (id) => {
    dispatch(showLoading());
    try {
      await escalateTicket(id);
      enqueueSnackbar('Ticket escalated', { variant: 'warning' });
    } catch (err) {
      enqueueSnackbar('Escalation failed', { variant: 'error' });
    } finally {
      dispatch(hideLoading());
    }
  };

  const handleResolve = async (id, data) => {
    dispatch(showLoading());
    try {
      await resolveTicket(id, data);
      enqueueSnackbar('Ticket resolved', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar('Resolution failed', { variant: 'error' });
    } finally {
      dispatch(hideLoading());
    }
  };

  const handleClose = async (id) => {
    dispatch(showLoading());
    try {
      await closeTicket(id);
      enqueueSnackbar('Ticket closed', { variant: 'success' });
    } catch (err) {
      enqueueSnackbar('Close failed', { variant: 'error' });
    } finally {
      dispatch(hideLoading());
    }
  };

  const handleAddComment = async (id, user, message) => {
    try {
      await addComment(id, { user, message, timestamp: new Date().toISOString() });
    } catch (err) {
      enqueueSnackbar('Comment failed', { variant: 'error' });
    }
  };

  const renderView = () => {
    switch (currentView) {
      case 'create':
        return (
          <TicketForm 
            onSubmit={handleCreateTicket} 
            onCancel={() => setCurrentView('list')} 
            loading={loading}
            currentUser={currentUser}
          />
        );
      case 'details':
        return (
          <TicketDetails
            ticket={selectedTicket}
            onBack={handleBack}
            onEscalate={handleEscalate}
            onResolve={handleResolve}
            onClose={handleClose}
            onAddComment={handleAddComment}
            onAssign={assignTicket}
            loading={loading}
            currentUser={currentUser}
          />
        );
      case 'analytics':
        return (
          <TicketAnalytics 
            tickets={tickets} 
            statistics={statistics}
            loading={loading}
          />
        );
      case 'settings':
        return (
          <TicketSettings 
            currentUser={currentUser}
            onExport={handleExport}
          />
        );
      case 'list':
        return (
          <TicketList 
            tickets={tickets} 
            onViewTicket={handleViewTicket} 
            loading={loading}
            searchKeyword={searchKeyword}
            onSearch={setSearchKeyword}
            filterStatus={filterStatus}
            setFilterStatus={setFilterStatus}
            filterPriority={filterPriority}
            setFilterPriority={setFilterPriority}
            onDelete={handleDelete}
            onBulkUpdate={handleBulkUpdate}
            onExport={handleExport}
          />
        );
      default:
        return (
          <TicketDashboard 
            tickets={tickets}
            statistics={statistics}
            onViewTicket={handleViewTicket}
            onCreateNew={() => setCurrentView('create')}
            loading={loading}
            stats={stats}
          />
        );
    }
  };

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-slate-50 font-sans max-w-7xl mx-auto pb-8"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between py-4 px-8 border-b border-slate-200">
        <div>
          <h2 className="flex items-center gap-2.5 font-semibold text-slate-800 text-lg">
            <Ticket className="w-5 h-5 text-emerald-600" strokeWidth={1.8} />
            Ticket Management
          </h2>
          <p className="mt-1 text-xxs text-slate-400">Manage and track all support tickets across the organization</p>
        </div>
      </motion.div>

      {/* Navigation */}
      <TicketNav 
        currentView={currentView} 
        setCurrentView={setCurrentView}
        counts={stats}
        onCreateNew={() => setCurrentView('create')}
      />

      {/* Quick Stats (dashboard only) */}
      {currentView === 'dashboard' && <QuickStats stats={stats} />}

      {/* Main Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.2 }}
          className="px-4"
        >
          {renderView()}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
};

export default TicketModule;