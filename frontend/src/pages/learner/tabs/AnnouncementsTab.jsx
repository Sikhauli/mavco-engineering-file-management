import React, { useState, useEffect } from 'react';
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from 'framer-motion';

import {
  API,
  LEARNER_ENDPOINTS,
  USER_TYPES,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../../helpers/constants";

import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

// Modal
import AddAnnouncementModal from '../modals/addAnnouncement';

// Icons
import { 
  BsThreeDotsVertical, BsMegaphone, BsCalendar, BsPerson,
  BsChatDots, BsPin, BsPinAngleFill, BsExclamationCircle
} from 'react-icons/bs';
import { 
  HiOutlineChatBubbleOvalLeftEllipsis, HiOutlineBell,
  HiOutlineSpeakerphone, HiOutlineCalendar, HiOutlineUser
} from "react-icons/hi2";
import { 
  FiClock, FiMoreVertical, FiEdit2, FiTrash2, FiCopy,
  FiEye, FiEyeOff, FiArchive, FiStar, FiBell, FiBellOff,
  FiAlertCircle, FiInfo, FiCheckCircle
} from "react-icons/fi";
import { 
  TbPinned, TbPinnedOff, TbBell, TbBellRinging,
  TbCalendarStats, TbUser, TbMessageCircle
} from "react-icons/tb";

// Animation variants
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

const announcementVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: { 
    opacity: 1, y: 0,
    transition: { duration: 0.3 }
  },
  exit: { 
    opacity: 0, x: -100,
    transition: { duration: 0.2 }
  },
  hover: { 
    y: -2,
    transition: { duration: 0.2 }
  }
};

// Announcement Card Component
const AnnouncementCard = ({ announcement, index, onEdit, onDelete, onPin, onArchive }) => {
  const [showActions, setShowActions] = useState(false);
  const [isRead, setIsRead] = useState(false);

  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffTime = Math.abs(now - date);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Today';
    if (diffDays === 1) return 'Yesterday';
    if (diffDays < 7) return `${diffDays} days ago`;
    return date.toLocaleDateString('en-ZA', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const getPriorityColor = () => {
    if (announcement.priority === 'high') return 'bg-red-100 text-red-700 border-red-200';
    if (announcement.priority === 'medium') return 'bg-amber-100 text-amber-700 border-amber-200';
    return 'bg-teal-100 text-teal-700 border-teal-200';
  };

  const getInitials = (name) => {
    return name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'UN';
  };

  return (
    <motion.div
      variants={announcementVariants}
      initial="hidden"
      animate="visible"
      exit="exit"
      whileHover="hover"
      onHoverStart={() => setShowActions(true)}
      onHoverEnd={() => setShowActions(false)}
      className={`relative bg-white rounded-xl border ${
        announcement.pinned 
          ? 'border-teal-300 shadow-md shadow-teal-600/10' 
          : 'border-slate-200 shadow-sm hover:shadow-md'
      } transition-all overflow-hidden group`}
    >
      {/* Priority/Type Indicator Bar */}
      <div className={`absolute top-0 left-0 w-1 h-full ${
        announcement.pinned 
          ? 'bg-gradient-to-b from-teal-500 to-teal-600' 
          : 'bg-gradient-to-b from-teal-400 to-teal-500'
      }`} />

      {/* Pinned Badge */}
      {announcement.pinned && (
        <div className="absolute top-3 right-3">
          <span className="flex items-center gap-1 px-2 py-1 bg-teal-100 text-teal-700 rounded-full text-xxs font-medium border border-teal-200">
            <TbPinned size={12} />
            Pinned
          </span>
        </div>
      )}

      <div className="pl-4 pr-4 py-4">
        {/* Header with Title and Actions */}
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <h3 className={`text-base font-semibold capitalize ${
                announcement.pinned ? 'text-teal-800' : 'text-slate-800'
              }`}>
                {announcement.title}
              </h3>
              
              {/* Priority Badge */}
              {announcement.priority && (
                <span className={`px-2 py-0.5 rounded-full text-xxs font-medium border ${getPriorityColor()}`}>
                  {announcement.priority}
                </span>
              )}
            </div>
            
            {/* Meta Information */}
            <div className="flex flex-wrap items-center gap-3 text-xxs text-slate-500">
              <span className="flex items-center gap-1">
                <BsCalendar className="text-teal-500" size={10} />
                {formatDate(announcement.date)}
              </span>
              <span className="flex items-center gap-1">
                <BsPerson className="text-teal-500" size={10} />
                {announcement.author}
              </span>
              {announcement.category && (
                <span className="flex items-center gap-1">
                  <FiInfo className="text-teal-500" size={10} />
                  {announcement.category}
                </span>
              )}
            </div>
          </div>

          {/* Action Buttons (Desktop) */}
          <AnimatePresence>
            {showActions && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className="hidden md:flex items-center gap-1 bg-white rounded-lg border border-slate-200 shadow-sm p-1"
              >
                {onPin && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onPin(announcement);
                    }}
                    className={`p-1.5 rounded-md transition-colors ${
                      announcement.pinned
                        ? 'text-teal-600 hover:text-teal-800 hover:bg-teal-50'
                        : 'text-slate-400 hover:text-teal-600 hover:bg-teal-50'
                    }`}
                    title={announcement.pinned ? 'Unpin' : 'Pin'}
                  >
                    {announcement.pinned ? <TbPinned size={14} /> : <TbPinnedOff size={14} />}
                  </button>
                )}
                {onEdit && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onEdit(announcement);
                    }}
                    className="p-1.5 rounded-md text-slate-400 hover:text-teal-600 hover:bg-teal-50 transition-colors"
                    title="Edit"
                  >
                    <FiEdit2 size={14} />
                  </button>
                )}
                {onArchive && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onArchive(announcement);
                    }}
                    className="p-1.5 rounded-md text-slate-400 hover:text-amber-600 hover:bg-amber-50 transition-colors"
                    title="Archive"
                  >
                    <FiArchive size={14} />
                  </button>
                )}
                {onDelete && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onDelete(announcement);
                    }}
                    className="p-1.5 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                    title="Delete"
                  >
                    <FiTrash2 size={14} />
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>

          {/* Mobile Menu Button */}
          <button className="md:hidden p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
            <FiMoreVertical size={16} className="text-slate-400" />
          </button>
        </div>

        {/* Content */}
        <p className="text-sm text-slate-600 leading-relaxed mb-3 pl-0">
          {announcement.content}
        </p>

        {/* Attachments or Additional Info */}
        {announcement.attachments && announcement.attachments.length > 0 && (
          <div className="flex items-center gap-2 mt-2">
            <span className="text-xxs text-slate-400">Attachments:</span>
            <div className="flex gap-1">
              {announcement.attachments.map((file, idx) => (
                <span
                  key={idx}
                  className="px-2 py-0.5 bg-slate-100 text-slate-600 rounded-md text-xxs font-medium"
                >
                  {file.name}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Footer with Engagement */}
        <div className="flex items-center justify-between mt-3 pt-2 border-t border-slate-100">
          <div className="flex items-center gap-3">
            <button className="flex items-center gap-1 text-xxs text-slate-400 hover:text-teal-600 transition-colors">
              <HiOutlineChatBubbleOvalLeftEllipsis size={14} />
              <span>{announcement.comments || 0} comments</span>
            </button>
            <button className="flex items-center gap-1 text-xxs text-slate-400 hover:text-teal-600 transition-colors">
              <FiEye size={14} />
              <span>{announcement.views || 0} views</span>
            </button>
          </div>
          
          {/* Read Status (for current user) */}
          <button
            onClick={() => setIsRead(!isRead)}
            className={`flex items-center gap-1 text-xxs transition-colors ${
              isRead ? 'text-teal-600' : 'text-slate-300 hover:text-slate-400'
            }`}
          >
            {isRead ? (
              <>
                <FiCheckCircle size={12} />
                <span>Read</span>
              </>
            ) : (
              <>
                <FiEyeOff size={12} />
                <span>Mark as read</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Hover Glow Effect */}
      <div className="absolute inset-0 -z-10 bg-gradient-to-br from-teal-50/20 to-slate-50/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
    </motion.div>
  );
};

// Stats Card Component
const StatsCard = ({ title, value, icon: Icon, color = "teal", change }) => {
  const colors = {
    teal: { bg: 'bg-teal-50', text: 'text-teal-700', iconBg: 'bg-teal-100', iconColor: 'text-teal-600' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-700', iconBg: 'bg-blue-100', iconColor: 'text-blue-600' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-700', iconBg: 'bg-amber-100', iconColor: 'text-amber-600' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-700', iconBg: 'bg-emerald-100', iconColor: 'text-emerald-600' }
  };
  const theme = colors[color] || colors.teal;

  return (
    <motion.div variants={itemVariants} className={`${theme.bg} rounded-xl p-4 border border-slate-200`}>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xxs font-medium text-slate-500 uppercase tracking-wider">{title}</p>
          <p className={`text-xl font-bold ${theme.text} mt-1`}>{value}</p>
          {change && (
            <p className="text-xxs text-slate-400 mt-1">
              <span className={change > 0 ? 'text-emerald-600' : 'text-red-600'}>
                {change > 0 ? '+' : ''}{change}%
              </span> vs last month
            </p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-lg ${theme.iconBg} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${theme.iconColor}`} />
        </div>
      </div>
    </motion.div>
  );
};

// Filter Chip Component
const FilterChip = ({ label, icon: Icon, active, onClick }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xxs font-medium transition-all ${
      active 
        ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white shadow-md shadow-teal-600/20' 
        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-teal-300'
    }`}
  >
    {Icon && <Icon size={12} />}
    {label}
  </motion.button>
);

const AnnouncementsTab = () => {
  const [openModal, setOpenModal] = useState(false);
  const [announcements, setAnnouncements] = useState([
    { 
      id: 1, 
      title: 'College Holiday Notice', 
      content: 'The college will be closed on Friday, November 10th for scheduled maintenance. All classes are canceled. Normal operations will resume on Monday.',
      date: '2023-11-05', 
      author: 'Dr. Sarah Johnson',
      priority: 'high',
      pinned: true,
      category: 'Holiday',
      comments: 5,
      views: 128
    },
    { 
      id: 2, 
      title: 'Final Exam Schedule', 
      content: 'The final examination schedule for the Fall semester has been posted. Please check your student portal for your personalized timetable. Contact the administration office if you notice any scheduling conflicts.',
      date: '2023-11-01', 
      author: 'Academic Office',
      priority: 'medium',
      pinned: false,
      category: 'Academic',
      comments: 12,
      views: 256
    },
    { 
      id: 3, 
      title: 'New Library Hours', 
      content: 'Starting next week, the library will be open until 10 PM on weekdays to accommodate exam preparation. Weekend hours remain unchanged.',
      date: '2023-10-28', 
      author: 'Library Staff',
      priority: 'low',
      pinned: false,
      category: 'Facilities',
      comments: 3,
      views: 89
    },
  ]);

  const [filteredAnnouncements, setFilteredAnnouncements] = useState(announcements);
  const [filter, setFilter] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  // Stats
  const stats = [
    { title: 'Total Announcements', value: announcements.length, icon: BsMegaphone, color: 'teal' },
    { title: 'Unread', value: 5, icon: FiBell, color: 'amber', change: 12 },
    { title: 'Pinned', value: announcements.filter(a => a.pinned).length, icon: TbPinned, color: 'emerald' },
    { title: 'This Month', value: 8, icon: FiClock, color: 'blue' }
  ];

  const filters = [
    { label: 'All', value: 'all', icon: BsMegaphone },
    { label: 'Pinned', value: 'pinned', icon: TbPinned },
    { label: 'Unread', value: 'unread', icon: FiBell },
    { label: 'High Priority', value: 'high', icon: FiAlertCircle },
  ];

  // Filter announcements
  useEffect(() => {
    let filtered = [...announcements];
    
    // Apply filter
    if (filter === 'pinned') {
      filtered = filtered.filter(a => a.pinned);
    } else if (filter === 'high') {
      filtered = filtered.filter(a => a.priority === 'high');
    }
    
    // Apply search
    if (searchTerm) {
      filtered = filtered.filter(a => 
        a.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
        a.author.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }
    
    // Sort pinned first
    filtered.sort((a, b) => (a.pinned === b.pinned ? 0 : a.pinned ? -1 : 1));
    
    setFilteredAnnouncements(filtered);
  }, [announcements, filter, searchTerm]);

  const toggleAnnouncementModel = () => setOpenModal(!openModal);

  const handlePin = (announcement) => {
    setAnnouncements(prev => 
      prev.map(a => 
        a.id === announcement.id 
          ? { ...a, pinned: !a.pinned } 
          : a
      )
    );
    enqueueSnackbar(
      announcement.pinned ? 'Announcement unpinned' : 'Announcement pinned', 
      { variant: "success" }
    );
  };

  const handleDelete = (announcement) => {
    setAnnouncements(prev => prev.filter(a => a.id !== announcement.id));
    enqueueSnackbar('Announcement deleted', { variant: "success" });
  };

  const handleEdit = (announcement) => {
    // Open modal with announcement data for editing
    console.log('Edit:', announcement);
  };

  const handleArchive = (announcement) => {
    enqueueSnackbar('Announcement archived', { variant: "success" });
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="bg-transparent rounded-xl p-4 font-sans"
      >
        {/* Header */}
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Announcements</h2>
            <p className="text-xs text-slate-500 mt-1">Keep everyone informed with important updates</p>
          </div>
          
          <button 
            onClick={toggleAnnouncementModel}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-md shadow-teal-600/20"
          >
            <HiOutlineChatBubbleOvalLeftEllipsis size={14} />
            <span>New Announcement</span>
          </button>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          {stats.map((stat, index) => (
            <StatsCard key={index} {...stat} />
          ))}
        </motion.div>

        {/* Filters and Search */}
        <motion.div variants={itemVariants} className="bg-white/70 backdrop-blur-xl rounded-xl border border-slate-200 p-4 mb-6">
          <div className="flex flex-col md:flex-row gap-4">
            {/* Search */}
            <div className="relative flex-1">
              <input
                type="text"
                placeholder="Search announcements..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400"
              />
              <BsMegaphone className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
            </div>

            {/* Filter Chips */}
            <div className="flex items-center gap-2 flex-wrap">
              {filters.map((f) => (
                <FilterChip
                  key={f.value}
                  label={f.label}
                  icon={f.icon}
                  active={filter === f.value}
                  onClick={() => setFilter(f.value)}
                />
              ))}
            </div>
          </div>
        </motion.div>

        {/* Announcements List */}
        <div className="overflow-hidden">
          <div className="h-full overflow-y-auto pr-2 space-y-4">
            <AnimatePresence mode="popLayout">
              {filteredAnnouncements.length > 0 ? (
                filteredAnnouncements.map((announcement, index) => (
                  <AnnouncementCard
                    key={announcement.id}
                    announcement={announcement}
                    index={index}
                    onPin={handlePin}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onArchive={handleArchive}
                  />
                ))
              ) : (
                <motion.div
                  variants={itemVariants}
                  className="flex flex-col items-center justify-center py-12 px-4 text-center"
                >
                  <div className="w-16 h-16 bg-slate-100 rounded-2xl flex items-center justify-center mb-4">
                    <BsMegaphone className="w-8 h-8 text-slate-400" />
                  </div>
                  <h3 className="text-sm font-semibold text-slate-800 mb-2">No announcements found</h3>
                  <p className="text-xs text-slate-500 max-w-md">
                    {searchTerm || filter !== 'all' 
                      ? "Try adjusting your search or filters" 
                      : "Get started by creating your first announcement"}
                  </p>
                  {(searchTerm || filter !== 'all') && (
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setFilter('all');
                      }}
                      className="mt-4 px-4 py-2 text-xs font-medium text-teal-600 bg-teal-50 border border-teal-200 rounded-lg hover:bg-teal-100 transition-colors"
                    >
                      Clear Filters
                    </button>
                  )}
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>

        {/* Modal */}
        <AddAnnouncementModal 
          isOpen={openModal} 
          handleOpen={toggleAnnouncementModel}
          fetchAnnouncements={() => {}}
          setAnnouncements={setAnnouncements}
          announcements={announcements}
        />
      </motion.div>
    </>
  );
};

export default AnnouncementsTab;