import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiMoreVertical, FiPlus, FiClock, FiEdit2, FiTrash2, 
  FiCalendar, FiCheckCircle, FiRefreshCw, FiUsers,
  FiFileText, FiSearch, FiFilter, FiGrid, FiList,
  FiChevronDown, FiEye, FiEyeOff, FiCopy, FiDownload,
  FiAlertCircle, FiInfo, FiBarChart2, FiStar
} from 'react-icons/fi';
import { BsThreeDotsVertical } from 'react-icons/bs';
import { FaPlus } from 'react-icons/fa';
import { TbFileImport, TbCertificate } from "react-icons/tb";

import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// modals 
import TestEditorModal from './modals/TestEditorModal';

// Helpers
import {
  API,
  USER_ENDPOINTS,
  EXAM_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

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

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { 
    opacity: 1, scale: 1,
    transition: { duration: 0.2 }
  },
  hover: { 
    y: -2,
    transition: { duration: 0.2 }
  }
};

// Status badge component with teal/slate theme
const StatusBadge = ({ status }) => {
  const config = {
    upcoming: {
      label: 'Upcoming',
      color: 'bg-amber-100 text-amber-700 border-amber-200',
      dot: 'bg-amber-500',
      icon: FiClock
    },
    completed: {
      label: 'Completed',
      color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
      dot: 'bg-emerald-500',
      icon: FiCheckCircle
    },
    draft: {
      label: 'Draft',
      color: 'bg-slate-100 text-slate-600 border-slate-200',
      dot: 'bg-slate-500',
      icon: FiFileText
    }
  };

  const { label, color, dot, icon: Icon } = config[status] || config.draft;

  return (
    <span className={`inline-flex items-center px-2.5 py-1.5 rounded-lg text-xxs font-medium border ${color}`}>
      <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${dot}`}></span>
      {label}
    </span>
  );
};

// Action dropdown component
const TestActions = ({ test, onEdit, onDelete, onStatusChange }) => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = React.useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="relative" ref={dropdownRef}>
      <motion.button 
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={(e) => {
          e.stopPropagation();
          setIsOpen(!isOpen);
        }}
        className="p-1.5 rounded-lg text-slate-400 hover:text-teal-600 hover:bg-teal-50 transition-colors"
      >
        <FiMoreVertical size={16} />
      </motion.button>
      
      <AnimatePresence>
        {isOpen && (
          <motion.div 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute right-0 bottom-full mb-2 w-48 bg-white rounded-lg shadow-xl border border-slate-200 z-50 overflow-hidden"
          >
            <div className="py-1">
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onEdit(test);
                  setIsOpen(false);
                }}
                className="flex items-center px-4 py-2.5 text-xs text-slate-700 hover:bg-teal-50 hover:text-teal-600 w-full text-left transition-colors"
              >
                <FiEdit2 className="mr-2.5" size={14} />
                Edit Test
              </button>
              
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  navigator.clipboard.writeText(test._id);
                  enqueueSnackbar('Test ID copied to clipboard', { variant: "success" });
                  setIsOpen(false);
                }}
                className="flex items-center px-4 py-2.5 text-xs text-slate-700 hover:bg-teal-50 hover:text-teal-600 w-full text-left transition-colors"
              >
                <FiCopy className="mr-2.5" size={14} />
                Copy ID
              </button>
              
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onStatusChange(test._id, test.status === 'active' ? 'draft' : 'active');
                  setIsOpen(false);
                }}
                className="flex items-center px-4 py-2.5 text-xs text-slate-700 hover:bg-teal-50 hover:text-teal-600 w-full text-left transition-colors"
              >
                {test.status === 'active' ? (
                  <>
                    <FiEyeOff className="mr-2.5" size={14} />
                    Move to Draft
                  </>
                ) : (
                  <>
                    <FiEye className="mr-2.5" size={14} />
                    Publish Test
                  </>
                )}
              </button>
              
              <div className="border-t border-slate-100 my-1"></div>
              
              <button 
                onClick={(e) => {
                  e.stopPropagation();
                  onDelete(test);
                  setIsOpen(false);
                }}
                className="flex items-center px-4 py-2.5 text-xs text-red-600 hover:bg-red-50 w-full text-left transition-colors"
              >
                <FiTrash2 className="mr-2.5" size={14} />
                Delete Test
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Stat Card Component
const StatCard = ({ title, value, icon: Icon, color = "teal", change }) => {
  const colors = {
    teal: { bg: 'bg-teal-50', text: 'text-teal-600', iconBg: 'bg-teal-100' },
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', iconBg: 'bg-emerald-100' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600', iconBg: 'bg-amber-100' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', iconBg: 'bg-blue-100' }
  };
  const theme = colors[color] || colors.teal;

  return (
    <motion.div 
      variants={itemVariants}
      className={`${theme.bg} rounded-xl p-4 border border-slate-200 hover:shadow-md transition-all`}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-xxs font-medium text-slate-500 uppercase tracking-wider">{title}</p>
          <p className={`text-xl font-bold ${theme.text} mt-1`}>{value}</p>
          {change && (
            <p className="text-xxs text-slate-400 mt-1">
              <span className={change > 0 ? 'text-emerald-600' : 'text-red-600'}>
                {change > 0 ? '+' : ''}{change}%
              </span> from last month
            </p>
          )}
        </div>
        <div className={`w-10 h-10 rounded-lg ${theme.iconBg} flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${theme.text}`} />
        </div>
      </div>
    </motion.div>
  );
};

// Quick Filter Chip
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

const TestManagement = () => {
  const [visibleTests, setVisibleTests] = useState(10);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [currentTest, setCurrentTest] = useState(null);
  const [isEditing, setIsEditing] = useState(false);
  const [tests, setTests] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [statusFilter, setStatusFilter] = useState('all');
  const [isLoading, setIsLoading] = useState(false);

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Load more tests when scrolling
  const handleScroll = () => {
    if (window.innerHeight + document.documentElement.scrollTop !== document.documentElement.offsetHeight) return;
    setVisibleTests(prev => Math.min(prev + 10, tests.length));
  };

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [tests.length]);

  const fetchTest = () => {
    if (currentUser) {
      setIsLoading(true);
      dispatch(showLoading());
      API.get(EXAM_ENDPOINTS.get)
        .then((response) => {
          setTests(response);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          setIsLoading(false);
          dispatch(hideLoading());
        });
    }
  };

  // Effects
  useEffect(() => {
    fetchTest();
  }, [currentUser]);

  // Filter tests based on search and status
  const filteredTests = tests.filter(test => {
    const matchesSearch = test.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         test.subject?.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || test.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const displayedTests = filteredTests.slice(0, visibleTests);

  // Stats calculations
  const stats = [
    { title: 'Total Tests', value: tests.length, icon: FiFileText, color: 'teal' },
    { title: 'Upcoming', value: tests.filter(t => t.status === 'upcoming').length, icon: FiClock, color: 'amber' },
    { title: 'Completed', value: tests.filter(t => t.status === 'completed').length, icon: FiCheckCircle, color: 'emerald' },
    { title: 'Drafts', value: tests.filter(t => t.status === 'draft').length, icon: FiEdit2, color: 'blue' }
  ];

  const quickFilters = [
    { label: 'All Tests', value: 'all', icon: FiGrid },
    { label: 'Upcoming', value: 'upcoming', icon: FiClock },
    { label: 'Completed', value: 'completed', icon: FiCheckCircle },
    { label: 'Drafts', value: 'draft', icon: FiFileText }
  ];

  const handleDelete = (test) => {
    confirmAlert({
      customUI: ({ onClose }) => (
        <div className="bg-white rounded-2xl p-6 max-w-md mx-auto shadow-2xl border border-slate-200">
          <div className="w-14 h-14 mx-auto bg-red-100 rounded-xl flex items-center justify-center mb-4">
            <FiAlertCircle className="w-7 h-7 text-red-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 text-center mb-2">Delete Test</h3>
          <p className="text-sm text-slate-500 text-center mb-6">
            Are you sure you want to delete "{test.title}"? This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-xl hover:bg-slate-200 transition-colors text-sm font-medium"
            >
              Cancel
            </button>
            <button
              onClick={() => {
                dispatch(showLoading());
                API.delete(`${EXAM_ENDPOINTS.delete}${test._id}`)
                  .then(() => {
                    enqueueSnackbar('Test deleted successfully', { variant: "success" });
                    fetchTest();
                  })
                  .catch(error => {
                    enqueueSnackbar('Failed to delete test', { variant: "error" });
                  })
                  .finally(() => {
                    dispatch(hideLoading());
                  });
                onClose();
              }}
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-xl hover:from-red-700 hover:to-rose-700 transition-colors text-sm font-medium shadow-md shadow-red-600/20"
            >
              Delete
            </button>
          </div>
        </div>
      )
    });
  };

  const handleEdit = (test) => {
    setCurrentTest(test);
    setIsEditing(true);
    setIsModalOpen(true);
  };

  const handleCreate = () => {
    setCurrentTest(null);
    setIsEditing(false);
    setIsModalOpen(true);
  };

  const changeStatus = (id, newStatus) => {
    dispatch(showLoading());
    API.patch(`${EXAM_ENDPOINTS.update}${id}`, { status: newStatus })
      .then(() => {
        fetchTest();
        enqueueSnackbar(`Test status updated to ${newStatus}!`, { variant: "success" });
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="min-h-screen bg-gradient-to-br from-slate-50 to-teal-50/30 p-6 font-sans"
      >
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h1 className="text-xl font-bold text-slate-800">Test Management</h1>
              <p className="text-xs text-slate-500 mt-1">Create and manage assessments for your learners</p>
            </div>
            
            <div className="flex items-center gap-3">
              {/* View toggle */}
              <div className="bg-white rounded-lg border border-slate-200 p-1 flex gap-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <FiGrid size={14} />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded-md transition-colors ${viewMode === 'list' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <FiList size={14} />
                </button>
              </div>

              <button 
                onClick={handleCreate}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-md shadow-teal-600/20"
              >
                <FiPlus size={14} />
                <span>New Test</span>
              </button>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {stats.map((stat, index) => (
              <StatCard key={index} {...stat} />
            ))}
          </motion.div>

          {/* Search and Filters */}
          <motion.div variants={itemVariants} className="bg-white/70 backdrop-blur-xl rounded-xl border border-slate-200 p-4">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="relative flex-1">
                <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                <input
                  type="text"
                  placeholder="Search tests by title or subject..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400"
                />
              </div>

              {/* Quick Filters */}
              <div className="flex items-center gap-2 flex-wrap">
                {quickFilters.map((filter) => (
                  <FilterChip
                    key={filter.value}
                    label={filter.label}
                    icon={filter.icon}
                    active={statusFilter === filter.value}
                    onClick={() => setStatusFilter(filter.value)}
                  />
                ))}
              </div>
            </div>
          </motion.div>

          {/* Test Cards Grid/List */}
          <AnimatePresence mode="wait">
            {isLoading ? (
              <motion.div 
                key="loading"
                variants={itemVariants}
                className="flex justify-center items-center py-12"
              >
                <div className="flex flex-col items-center gap-3">
                  <div className="w-10 h-10 border-3 border-teal-600 border-t-transparent rounded-full animate-spin"></div>
                  <p className="text-xs text-slate-500">Loading tests...</p>
                </div>
              </motion.div>
            ) : displayedTests.length > 0 ? (
              viewMode === 'grid' ? (
                /* Grid View */
                <motion.div 
                  key="grid"
                  variants={containerVariants}
                  className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5"
                >
                  {displayedTests.map((test) => (
                    <motion.div
                      key={test._id}
                      variants={cardVariants}
                      whileHover="hover"
                      onClick={() => navigate(`exam/${test._id}`)}
                      className={`relative rounded-xl overflow-hidden bg-white border cursor-pointer transition-all ${
                        test.status === 'completed' ? 'border-emerald-200 hover:border-emerald-300' :
                        test.status === 'upcoming' ? 'border-amber-200 hover:border-amber-300' :
                        'border-slate-200 hover:border-teal-300'
                      }`}
                    >
                      {/* Status bar */}
                      <div className={`absolute top-0 left-0 w-full h-1 ${
                        test.status === 'completed' ? 'bg-emerald-500' :
                        test.status === 'upcoming' ? 'bg-amber-500' :
                        'bg-slate-400'
                      }`} />

                      <div className="p-5">
                        {/* Header */}
                        <div className="flex justify-between items-start mb-3">
                          <div>
                            <h3 className={`text-sm font-semibold capitalize group-hover:text-teal-600 transition-colors ${
                              test.status === 'completed' ? 'text-emerald-800' :
                              test.status === 'upcoming' ? 'text-amber-800' :
                              'text-slate-800'
                            }`}>
                              {test.title}
                            </h3>
                            <p className={`text-xs capitalize mt-0.5 ${
                              test.status === 'completed' ? 'text-emerald-600' :
                              test.status === 'upcoming' ? 'text-amber-600' :
                              'text-slate-500'
                            }`}>
                              {test.subject}
                            </p>
                          </div>
                          <StatusBadge status={test.status} />
                        </div>

                        {/* Details */}
                        <div className="space-y-2 mb-4">
                          <div className="flex items-center text-xs">
                            <FiCalendar className={`mr-2 flex-shrink-0 ${
                              test.status === 'completed' ? 'text-emerald-400' :
                              test.status === 'upcoming' ? 'text-amber-400' :
                              'text-slate-400'
                            }`} size={12} />
                            <span className={test.status === 'completed' ? 'text-emerald-700' :
                              test.status === 'upcoming' ? 'text-amber-700' :
                              'text-slate-600'}>
                              {new Date(test.date).toLocaleDateString('en-ZA')}
                            </span>
                          </div>
                          
                          <div className="flex items-center text-xs">
                            <FiClock className={`mr-2 flex-shrink-0 ${
                              test.status === 'completed' ? 'text-emerald-400' :
                              test.status === 'upcoming' ? 'text-amber-400' :
                              'text-slate-400'
                            }`} size={12} />
                            <span className={test.status === 'completed' ? 'text-emerald-700' :
                              test.status === 'upcoming' ? 'text-amber-700' :
                              'text-slate-600'}>
                              {test.time} ({test.duration} mins)
                            </span>
                          </div>
                          
                          <div className="flex items-center text-xs">
                            <FiUsers className={`mr-2 flex-shrink-0 ${
                              test.status === 'completed' ? 'text-emerald-400' :
                              test.status === 'upcoming' ? 'text-amber-400' :
                              'text-slate-400'
                            }`} size={12} />
                            <span className={test.status === 'completed' ? 'text-emerald-700' :
                              test.status === 'upcoming' ? 'text-amber-700' :
                              'text-slate-600'}>
                              {test.participants || 0} participants
                            </span>
                          </div>
                        </div>

                        {/* Description */}
                        {test.description && (
                          <p className={`text-xxs mb-4 line-clamp-2 ${
                            test.status === 'completed' ? 'text-emerald-600' :
                            test.status === 'upcoming' ? 'text-amber-600' :
                            'text-slate-500'
                          }`}>
                            {test.description}
                          </p>
                        )}

                        {/* Actions */}
                        <div className={`flex justify-between items-center pt-3 border-t ${
                          test.status === 'completed' ? 'border-emerald-100' :
                          test.status === 'upcoming' ? 'border-amber-100' :
                          'border-slate-100'
                        }`}>
                          <motion.button 
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={(e) => {
                              e.stopPropagation();
                              changeStatus(test._id, test.status === 'draft' ? 'upcoming' : 'draft');
                            }}
                            className={`px-3 py-1.5 text-xxs rounded-lg flex items-center gap-1.5 transition-colors ${
                              test.status === 'draft' 
                                ? 'bg-slate-100 text-slate-600 hover:bg-slate-200' 
                                : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                            }`}
                          >
                            {test.status === 'draft' ? (
                              <>
                                <FiEye size={12} />
                                Publish
                              </>
                            ) : (
                              <>
                                <FiEdit2 size={12} />
                                Draft
                              </>
                            )}
                          </motion.button>
                          
                          <TestActions 
                            test={test} 
                            onEdit={handleEdit}
                            onDelete={handleDelete}
                            onStatusChange={changeStatus}
                          />
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </motion.div>
              ) : (
                /* List View */
                <motion.div 
                  key="list"
                  variants={containerVariants}
                  className="bg-white rounded-xl border border-slate-200 overflow-hidden"
                >
                  <table className="min-w-full divide-y divide-slate-200">
                    <thead className="bg-slate-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase">Test</th>
                        <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase">Subject</th>
                        <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase">Date & Time</th>
                        <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase">Participants</th>
                        <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase">Status</th>
                        <th className="px-4 py-3 text-right text-xxs font-medium text-slate-500 uppercase">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200">
                      {displayedTests.map((test) => (
                        <motion.tr
                          key={test._id}
                          variants={itemVariants}
                          onClick={() => navigate(`exam/${test._id}`)}
                          className="hover:bg-slate-50 cursor-pointer transition-colors"
                        >
                          <td className="px-4 py-3">
                            <div>
                              <p className="text-xs font-medium text-slate-800">{test.title}</p>
                              {test.description && (
                                <p className="text-xxs text-slate-400 mt-0.5 truncate max-w-xs">{test.description}</p>
                              )}
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">{test.subject}</td>
                          <td className="px-4 py-3">
                            <div className="flex flex-col">
                              <span className="text-xs text-slate-600">{new Date(test.date).toLocaleDateString()}</span>
                              <span className="text-xxs text-slate-400">{test.time} ({test.duration} mins)</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-xs text-slate-600">{test.participants || 0}</td>
                          <td className="px-4 py-3">
                            <StatusBadge status={test.status} />
                          </td>
                          <td className="px-4 py-3 text-right">
                            <TestActions 
                              test={test} 
                              onEdit={handleEdit}
                              onDelete={handleDelete}
                              onStatusChange={changeStatus}
                            />
                          </td>
                        </motion.tr>
                      ))}
                    </tbody>
                  </table>
                </motion.div>
              )
            ) : (
              /* Empty State */
              <motion.div 
                key="empty"
                variants={itemVariants}
                className="bg-white/70 backdrop-blur-xl rounded-xl border-2 border-dashed border-slate-200 p-12"
              >
                <div className="flex flex-col items-center justify-center text-center max-w-md mx-auto">
                  <div className="w-20 h-20 bg-teal-100 rounded-2xl flex items-center justify-center mb-4">
                    <FiFileText className="w-10 h-10 text-teal-600" />
                  </div>
                  <h3 className="text-lg font-semibold text-slate-800 mb-2">No tests found</h3>
                  <p className="text-sm text-slate-500 mb-6">
                    {searchTerm || statusFilter !== 'all' 
                      ? "No tests match your search criteria. Try adjusting your filters."
                      : "You haven't created any tests yet. Get started by creating your first assessment."}
                  </p>
                  
                  {(searchTerm || statusFilter !== 'all') ? (
                    <button
                      onClick={() => {
                        setSearchTerm('');
                        setStatusFilter('all');
                      }}
                      className="px-4 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-md shadow-teal-600/20"
                    >
                      Clear Filters
                    </button>
                  ) : (
                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        onClick={handleCreate}
                        className="px-4 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-md shadow-teal-600/20 flex items-center gap-2"
                      >
                        <FiPlus size={14} />
                        Create New Test
                      </button>
                      <button
                        className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 transition-all text-xs font-medium flex items-center gap-2"
                      >
                        <TbFileImport size={14} />
                        Import from File
                      </button>
                    </div>
                  )}
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Load More */}
          {visibleTests < filteredTests.length && (
            <motion.div variants={itemVariants} className="text-center">
              <button 
                onClick={() => setVisibleTests(prev => prev + 10)}
                className="px-4 py-2 bg-white border border-slate-200 text-slate-600 rounded-lg hover:bg-slate-50 hover:border-teal-300 transition-all text-xs font-medium"
              >
                Load More Tests
              </button>
            </motion.div>
          )}
        </div>

        {/* Create/Edit Test Modal */}
        <TestEditorModal
          isOpen={isModalOpen}
          handleClose={() => {
            setIsModalOpen(false);
            setCurrentTest(null);
          }}
          currentTest={currentTest}
          isEditing={isEditing}
          fetchTest={fetchTest}
        />
      </motion.div>
    </>
  );
};

export default TestManagement;