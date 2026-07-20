import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  ArrowLeft, Send, AlertTriangle, CheckCircle, Clock, 
  User, Mail, Phone, MapPin, Building, X, Calendar, 
  Flag, MessageCircle, Tag 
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

const TicketDetails = ({ ticket, onBack, onEscalate, onResolve, onClose, onAddComment, loading }) => {
  const [comment, setComment] = useState('');
  const [showResolution, setShowResolution] = useState(false);
  const [resolutionData, setResolutionData] = useState({ 
    resolution: '', 
    details: '', 
    rootCause: '', 
    preventiveActions: '' 
  });

  const handleAddComment = (e) => {
    e.preventDefault();
    if (comment.trim()) { 
      onAddComment(ticket._id, 'Current User', comment); 
      setComment(''); 
    }
  };

  const handleResolve = (e) => {
    e.preventDefault();
    onResolve(ticket._id, resolutionData);
    setShowResolution(false);
  };

  const getPriorityBadge = (priority) => {
    const config = {
      P1: { bg: 'bg-red-50', text: 'text-red-600', border: 'border-red-200' },
      P2: { bg: 'bg-amber-50', text: 'text-amber-600', border: 'border-amber-200' },
      P3: { bg: 'bg-blue-50', text: 'text-blue-600', border: 'border-blue-200' },
      P4: { bg: 'bg-purple-50', text: 'text-purple-600', border: 'border-purple-200' },
    };
    return config[priority] || config.P3;
  };

  const getStatusConfig = (status) => {
    const config = {
      'new': { icon: Clock, color: 'text-blue-600', bg: 'bg-blue-50', label: 'New' },
      'under-review': { icon: Clock, color: 'text-purple-600', bg: 'bg-purple-50', label: 'Under review' },
      'assigned': { icon: User, color: 'text-blue-600', bg: 'bg-blue-50', label: 'Assigned' },
      'in-progress': { icon: Clock, color: 'text-slate-600', bg: 'bg-slate-50', label: 'In progress' },
      'resolved': { icon: CheckCircle, color: 'text-emerald-600', bg: 'bg-emerald-50', label: 'Resolved' },
      'pending-confirmation': { icon: AlertTriangle, color: 'text-slate-600', bg: 'bg-slate-50', label: 'Pending confirmation' },
      'closed': { icon: CheckCircle, color: 'text-slate-400', bg: 'bg-slate-50', label: 'Closed' },
    };
    return config[status] || config['new'];
  };

  if (!ticket) return null;

  const statusConfig = getStatusConfig(ticket.status);
  const StatusIcon = statusConfig.icon;
  const pri = getPriorityBadge(ticket.priority);

  return (
    <motion.div initial="hidden" animate="visible" variants={containerVariants} className="max-w-4xl mx-auto space-y-4">
      {/* Header */}
      <motion.div variants={itemVariants} className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex items-center gap-3">
          <button 
            onClick={onBack} 
            className="p-2 rounded-lg hover:bg-slate-50 transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-slate-500" strokeWidth={1.8} />
          </button>
          <div>
            <h2 className="flex items-center gap-2.5 font-semibold text-slate-800 text-base">
              {ticket.ticketNumber}
              <span className={`px-2 py-0.5 rounded-full border font-medium text-xxs ${pri.bg} ${pri.text} ${pri.border}`}>
                {ticket.priority}
              </span>
            </h2>
            <p className="flex items-center gap-1.5 mt-0.5 text-xxs text-slate-400">
              <Calendar className="w-3 h-3" strokeWidth={1.8} />
              Created {new Date(ticket.createdAt).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
            </p>
          </div>
        </div>
        <div className="flex gap-2 flex-wrap">
          {ticket.status !== 'closed' && ticket.status !== 'resolved' && (
            <motion.button 
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }}
              onClick={() => onEscalate(ticket._id)} 
              disabled={ticket.escalationLevel >= 5 || loading}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl font-medium text-xxs bg-amber-50 text-amber-600 hover:bg-amber-100 transition-colors disabled:opacity-40"
            >
              <AlertTriangle className="w-3.5 h-3.5" strokeWidth={1.8} />
              Escalate (Lvl {ticket.escalationLevel || 1}/5)
            </motion.button>
          )}
          {ticket.status === 'resolved' && (
            <motion.button 
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }}
              onClick={() => onClose(ticket._id)} 
              disabled={loading}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl font-medium text-xxs bg-emerald-50 text-emerald-600 hover:bg-emerald-100 transition-colors"
            >
              <CheckCircle className="w-3.5 h-3.5" strokeWidth={1.8} /> Close ticket
            </motion.button>
          )}
          {ticket.status !== 'resolved' && ticket.status !== 'closed' && (
            <motion.button 
              whileHover={{ scale: 1.02 }} 
              whileTap={{ scale: 0.98 }}
              onClick={() => setShowResolution(true)}
              className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-medium shadow-sm shadow-emerald-200 hover:bg-emerald-700 transition-all text-xxs"
            >
              <CheckCircle className="w-3.5 h-3.5" strokeWidth={1.8} /> Resolve
            </motion.button>
          )}
        </div>
      </motion.div>

      {/* Status & Escalation */}
      <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="font-medium uppercase tracking-wider text-xxs text-slate-400 mb-2">Status</p>
          <div className="flex items-center gap-2.5">
            <div className={`p-1.5 rounded-lg ${statusConfig.bg}`}>
              <StatusIcon className={`w-4 h-4 ${statusConfig.color}`} strokeWidth={1.8} />
            </div>
            <span className="font-medium text-sm text-slate-800">{statusConfig.label}</span>
          </div>
        </div>
        <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
          <p className="font-medium uppercase tracking-wider text-xxs text-slate-400 mb-2">Escalation level</p>
          <div className="flex items-center gap-1.5">
            {[1,2,3,4,5].map(level => (
              <div 
                key={level} 
                className="w-6 h-6 rounded-full flex items-center justify-center font-medium border text-xxs transition-colors"
                style={{
                  backgroundColor: level <= (ticket.escalationLevel || 1) ? '#059669' : 'white',
                  color: level <= (ticket.escalationLevel || 1) ? 'white' : '#9ca3af',
                  borderColor: level <= (ticket.escalationLevel || 1) ? '#059669' : '#e5e7eb',
                }}
              >
                {level}
              </div>
            ))}
          </div>
        </div>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-4">
        {/* Main Content */}
        <div className="lg:col-span-3 space-y-4">
          {/* Issue Details */}
          <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
              <Flag className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> Issue details
            </h3>
            <div className="space-y-3">
              <div>
                <p className="font-medium uppercase tracking-wider text-xxs text-slate-400 mb-1">Description</p>
                <p className="text-sm text-slate-700 leading-relaxed">{ticket.issue?.description}</p>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <p className="font-medium uppercase tracking-wider text-xxs text-slate-400 mb-1">What happened</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{ticket.issue?.whatHappened}</p>
                </div>
                <div>
                  <p className="font-medium uppercase tracking-wider text-xxs text-slate-400 mb-1">Expected outcome</p>
                  <p className="text-xs text-slate-600 leading-relaxed">{ticket.issue?.expectedOutcome}</p>
                </div>
              </div>
              <div>
                <p className="font-medium uppercase tracking-wider text-xxs text-slate-400 mb-1">Actual outcome</p>
                <p className="text-xs text-slate-600 leading-relaxed">{ticket.issue?.actualOutcome}</p>
              </div>
            </div>
          </motion.div>

          {/* Steps to Reproduce */}
          {ticket.stepsToReproduce && ticket.stepsToReproduce.length > 0 && (
            <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
              <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
                <Tag className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> Steps to reproduce
              </h3>
              <ol className="space-y-2">
                {ticket.stepsToReproduce.map((step, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <span className="w-5 h-5 rounded-full flex items-center justify-center font-medium flex-shrink-0 mt-0.5 text-xxs bg-slate-100 text-slate-400">
                      {index + 1}
                    </span>
                    <span className="text-xs text-slate-600 leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </motion.div>
          )}

          {/* Resolution Details */}
          {ticket.status === 'resolved' && ticket.resolutionDetails && (
            <motion.div variants={itemVariants} className="bg-emerald-50 rounded-xl border border-emerald-200 p-4">
              <h3 className="flex items-center gap-2 font-semibold text-xs text-emerald-700 mb-3">
                <CheckCircle className="w-3.5 h-3.5" strokeWidth={1.8} /> Resolution details
              </h3>
              <div className="space-y-2 text-xs text-slate-600">
                <p><span className="font-medium text-slate-700">Type:</span> {ticket.resolution}</p>
                <p><span className="font-medium text-slate-700">Details:</span> {ticket.resolutionDetails}</p>
                {ticket.rootCause && <p><span className="font-medium text-slate-700">Root cause:</span> {ticket.rootCause}</p>}
                {ticket.preventiveActions && <p><span className="font-medium text-slate-700">Preventive actions:</span> {ticket.preventiveActions}</p>}
              </div>
            </motion.div>
          )}

          {/* Comments */}
          <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
              <MessageCircle className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} />
              Comments ({ticket.comments?.length || 0})
            </h3>
            <div className="space-y-3 max-h-[260px] overflow-y-auto mb-4">
              {ticket.comments?.map((comment, index) => (
                <div key={index} className="flex gap-3">
                  <div className="w-7 h-7 rounded-full flex items-center justify-center flex-shrink-0 bg-emerald-600 text-white">
                    <span className="font-medium text-xxs">{comment.user?.charAt(0) || 'U'}</span>
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-0.5">
                      <span className="font-medium text-xs text-slate-800">{comment.user}</span>
                      <span className="text-xxs text-slate-400">
                        {new Date(comment.timestamp).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                    <p className="text-xs text-slate-600 leading-relaxed">{comment.message}</p>
                  </div>
                </div>
              ))}
              {(!ticket.comments || ticket.comments.length === 0) && (
                <p className="text-center py-4 text-xs text-slate-400">No comments yet</p>
              )}
            </div>
            <form onSubmit={handleAddComment} className="flex gap-2 pt-3 border-t border-slate-200">
              <input 
                type="text" 
                placeholder="Add a comment..."
                className="flex-1 px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-xs text-slate-700 bg-white"
                value={comment} 
                onChange={e => setComment(e.target.value)} 
              />
              <button 
                type="submit" 
                disabled={!comment.trim() || loading}
                className="px-3.5 py-2 rounded-xl bg-emerald-600 text-white font-medium shadow-sm shadow-emerald-200 hover:bg-emerald-700 transition-all disabled:opacity-40 flex items-center gap-1.5 text-xs"
              >
                <Send className="w-3.5 h-3.5" strokeWidth={1.8} /> Send
              </button>
            </form>
          </motion.div>
        </div>

        {/* Sidebar */}
        <div className="lg:col-span-2 space-y-4">
          {/* Reporter Info */}
          <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
              <User className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> Reporter information
            </h3>
            <div className="space-y-3">
              {[
                { icon: User, label: 'Name', value: ticket.reporter?.fullName },
                { icon: Building, label: 'Department', value: ticket.reporter?.department },
                { icon: Mail, label: 'Email', value: ticket.reporter?.email },
                { icon: Phone, label: 'Contact', value: ticket.reporter?.contactNumber },
                ...(ticket.reporter?.location ? [{ icon: MapPin, label: 'Location', value: ticket.reporter.location }] : []),
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-2.5">
                  <item.icon className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-slate-300" strokeWidth={1.8} />
                  <div>
                    <p className="font-medium uppercase tracking-wider text-xxs text-slate-400">{item.label}</p>
                    <p className="font-medium text-xs text-slate-800">{item.value}</p>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* System Info */}
          <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
            <h3 className="flex items-center gap-2 font-semibold text-xs text-slate-800 mb-4">
              <Building className="w-3.5 h-3.5 text-slate-400" strokeWidth={1.8} /> System information
            </h3>
            <div className="space-y-2.5">
              {[
                { label: 'Application', value: ticket.systemInfo?.application },
                { label: 'Module', value: ticket.systemInfo?.module },
                { label: 'Device', value: ticket.systemInfo?.deviceType },
                { label: 'OS', value: ticket.systemInfo?.operatingSystem },
                { label: 'Browser', value: ticket.systemInfo?.browser },
                { label: 'Version', value: ticket.systemInfo?.version },
              ].filter(i => i.value).map((item, i) => (
                <div key={i} className="flex justify-between items-center">
                  <span className="font-medium uppercase tracking-wider text-xxs text-slate-400">{item.label}</span>
                  <span className="font-medium text-xs text-slate-800">{item.value}</span>
                </div>
              ))}
            </div>
          </motion.div>
        </div>
      </div>

      {/* Resolution Modal */}
      <AnimatePresence>
        {showResolution && (
          <motion.div 
            initial={{ opacity: 0 }} 
            animate={{ opacity: 1 }} 
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/40 flex items-center justify-center z-50 p-4"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }} 
              animate={{ scale: 1, opacity: 1 }} 
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-white rounded-xl max-w-md w-full shadow-xl border border-slate-200"
            >
              <div className="flex items-center justify-between p-4 border-b border-slate-200">
                <h3 className="font-semibold text-sm text-slate-800">Resolve ticket</h3>
                <button 
                  onClick={() => setShowResolution(false)} 
                  className="p-1 rounded-lg hover:bg-slate-50 transition-colors"
                >
                  <X className="w-4 h-4 text-slate-400" strokeWidth={1.8} />
                </button>
              </div>
              <form onSubmit={handleResolve} className="p-4 space-y-3">
                <div>
                  <label className="block font-medium uppercase tracking-wider text-xxs text-slate-400 mb-1.5">Resolution type</label>
                  <select 
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-xs text-slate-700 bg-white cursor-pointer"
                    value={resolutionData.resolution} 
                    onChange={e => setResolutionData({...resolutionData, resolution: e.target.value})} 
                    required
                  >
                    <option value="">Select type</option>
                    <option value="configuration">Configuration change</option>
                    <option value="software-fix">Software fix</option>
                    <option value="database-correction">Database correction</option>
                    <option value="infrastructure-repair">Infrastructure repair</option>
                    <option value="user-guidance">User guidance</option>
                    <option value="workaround">Workaround</option>
                  </select>
                </div>
                <div>
                  <label className="block font-medium uppercase tracking-wider text-xxs text-slate-400 mb-1.5">Resolution details</label>
                  <textarea 
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-xs text-slate-700 bg-white resize-none"
                    rows="3" 
                    value={resolutionData.details} 
                    onChange={e => setResolutionData({...resolutionData, details: e.target.value})} 
                    required 
                  />
                </div>
                <div>
                  <label className="block font-medium uppercase tracking-wider text-xxs text-slate-400 mb-1.5">Root cause</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-xs text-slate-700 bg-white"
                    value={resolutionData.rootCause} 
                    onChange={e => setResolutionData({...resolutionData, rootCause: e.target.value})} 
                  />
                </div>
                <div>
                  <label className="block font-medium uppercase tracking-wider text-xxs text-slate-400 mb-1.5">Preventive actions</label>
                  <input 
                    type="text" 
                    className="w-full px-3 py-2 border border-slate-200 rounded-lg outline-none focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 transition-colors text-xs text-slate-700 bg-white"
                    value={resolutionData.preventiveActions} 
                    onChange={e => setResolutionData({...resolutionData, preventiveActions: e.target.value})} 
                  />
                </div>
                <div className="flex justify-end gap-2 pt-2">
                  <button 
                    type="button" 
                    onClick={() => setShowResolution(false)}
                    className="px-4 py-2 rounded-xl text-xs font-medium text-slate-600 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                  <button 
                    type="submit" 
                    disabled={loading}
                    className="px-4 py-2 rounded-xl bg-emerald-600 text-white font-medium shadow-sm shadow-emerald-200 hover:bg-emerald-700 transition-all disabled:opacity-40 text-xs"
                  >
                    {loading ? 'Resolving...' : 'Resolve ticket'}
                  </button>
                </div>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
};

export default TicketDetails;