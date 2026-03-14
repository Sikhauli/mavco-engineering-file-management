import React, { useState, useEffect, useMemo, useCallback, useRef } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { 
  BsClock, BsCalendar, BsCheckCircle, BsClockHistory,
  BsLightningChargeFill, BsRocketTakeoff, BsShieldCheck,
  BsGraphUp, BsTrophyFill, BsExclamationTriangle,
  BsArrowRight, BsArrowLeft, BsThreeDots
} from 'react-icons/bs';
import { 
  FiUsers, FiSearch, FiFilter, FiGrid, FiList,
  FiChevronDown, FiChevronUp, FiInfo, FiAlertCircle,
  FiEye, FiEyeOff, FiDownload, FiShare2, FiStar,
  FiTrendingUp, FiTrendingDown, FiBarChart2, FiClock,
  FiCalendar, FiCheckCircle, FiXCircle, FiLoader
} from 'react-icons/fi';
import { 
  HiOutlineAcademicCap, HiOutlineSparkles, HiOutlineBell,
  HiOutlineChartBar, HiOutlineCalendar, HiOutlineClock
} from "react-icons/hi2";
import { 
  TbCertificate, TbSchool, TbPinned, TbBellRinging,
  TbDeviceAnalytics, TbChartInfographic, TbTimeline,
  TbLock, TbLockOpen, TbAlertCircle, TbChecklist
} from "react-icons/tb";

import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { format, differenceInDays, isAfter, isBefore, addDays } from 'date-fns';

// Helpers
import {
  API,
  EXAM_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

import { useTestAccess } from '../../hooks/useTestAccess';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.1,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95, y: 20 },
  visible: { 
    opacity: 1, scale: 1, y: 0,
    transition: { 
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  },
  hover: { 
    y: -4,
    boxShadow: "0 25px 30px -12px rgba(0, 0, 0, 0.15)",
    transition: { duration: 0.2 }
  },
  tap: { 
    scale: 0.98,
    transition: { duration: 0.1 }
  }
};

// Status configuration
const statusConfig = {
  upcoming: {
    label: 'Upcoming',
    color: 'from-amber-500 to-amber-600',
    bgColor: 'bg-amber-50',
    textColor: 'text-amber-700',
    borderColor: 'border-amber-200',
    icon: FiClock,
    gradient: 'from-amber-500 to-amber-600'
  },
  completed: {
    label: 'Completed',
    color: 'from-emerald-500 to-emerald-600',
    bgColor: 'bg-emerald-50',
    textColor: 'text-emerald-700',
    borderColor: 'border-emerald-200',
    icon: FiCheckCircle,
    gradient: 'from-emerald-500 to-emerald-600'
  },
  draft: {
    label: 'Draft',
    color: 'from-slate-500 to-slate-600',
    bgColor: 'bg-slate-50',
    textColor: 'text-slate-700',
    borderColor: 'border-slate-200',
    icon: FiEyeOff,
    gradient: 'from-slate-500 to-slate-600'
  },
  missed: {
    label: 'Missed',
    color: 'from-red-500 to-red-600',
    bgColor: 'bg-red-50',
    textColor: 'text-red-700',
    borderColor: 'border-red-200',
    icon: FiXCircle,
    gradient: 'from-red-500 to-red-600'
  }
};

// Enterprise Stat Card
const EnterpriseStatCard = ({ label, value, icon: Icon, color = "teal", trend, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  const scale = useSpring(1, { stiffness: 400, damping: 30 });
  const y = useSpring(0, { stiffness: 400, damping: 30 });

  useEffect(() => {
    if (isHovered) {
      scale.set(1.02);
      y.set(-2);
    } else {
      scale.set(1);
      y.set(0);
    }
  }, [isHovered]);

  const colors = {
    teal: { bg: 'bg-gradient-to-br from-teal-50 to-teal-100/50', text: 'text-teal-700', iconBg: 'bg-gradient-to-br from-teal-500 to-teal-600' },
    amber: { bg: 'bg-gradient-to-br from-amber-50 to-amber-100/50', text: 'text-amber-700', iconBg: 'bg-gradient-to-br from-amber-500 to-amber-600' },
    emerald: { bg: 'bg-gradient-to-br from-emerald-50 to-emerald-100/50', text: 'text-emerald-700', iconBg: 'bg-gradient-to-br from-emerald-500 to-emerald-600' },
    red: { bg: 'bg-gradient-to-br from-red-50 to-red-100/50', text: 'text-red-700', iconBg: 'bg-gradient-to-br from-red-500 to-red-600' }
  };

  const theme = colors[color] || colors.teal;

  return (
    <motion.div
      style={{ scale, y }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
      className="relative cursor-pointer overflow-hidden rounded-2xl border border-slate-200 bg-white/90 backdrop-blur-xl shadow-lg hover:shadow-xl transition-all duration-300"
    >
      <div className="relative p-5">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-xxs font-semibold text-slate-500 uppercase tracking-wider mb-1">{label}</p>
            <div className="flex items-baseline gap-2">
              <span className={`text-2xl font-bold ${theme.text}`}>{value}</span>
            </div>
            {trend && (
              <div className="flex items-center gap-1 mt-2">
                {trend.value > 0 ? (
                  <FiTrendingUp className="w-3 h-3 text-emerald-600" />
                ) : (
                  <FiTrendingDown className="w-3 h-3 text-red-600" />
                )}
                <span className={`text-xxs font-medium ${trend.value > 0 ? 'text-emerald-600' : 'text-red-600'}`}>
                  {Math.abs(trend.value)}% vs last week
                </span>
              </div>
            )}
          </div>
          <motion.div
            animate={{ rotate: isHovered ? 360 : 0 }}
            transition={{ duration: 0.4 }}
            className={`w-12 h-12 rounded-xl ${theme.iconBg} flex items-center justify-center shadow-lg`}
          >
            <Icon className="w-6 h-6 text-white" />
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

// Enterprise Test Card
const EnterpriseTestCard = ({ test, userResult, status, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  const config = statusConfig[status] || statusConfig.draft;
  const Icon = config.icon;
  
  const daysUntil = status === 'upcoming' 
    ? differenceInDays(new Date(test.date), new Date())
    : null;
  
  const isUrgent = daysUntil !== null && daysUntil <= 2;
  const isToday = daysUntil === 0;
  const isTomorrow = daysUntil === 1;

  const getUrgencyText = () => {
    if (isToday) return 'Today';
    if (isTomorrow) return 'Tomorrow';
    if (isUrgent) return `${daysUntil} days left`;
    return null;
  };

  const urgencyText = getUrgencyText();

  return (
    <motion.div
      variants={cardVariants}
      whileHover="hover"
      whileTap="tap"
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
      className="relative group cursor-pointer"
    >
      {/* Background Gradient on Hover */}
      <motion.div
        animate={{ opacity: isHovered ? 0.1 : 0 }}
        className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${config.gradient}`}
      />

      <div className={`relative bg-white/90 backdrop-blur-xl rounded-2xl border ${config.borderColor} p-5 shadow-lg hover:shadow-xl transition-all duration-300 overflow-hidden`}>
        {/* Status Indicator Bar */}
        <motion.div
          animate={{ scaleX: isHovered ? 1 : 0.3 }}
          className={`absolute top-0 left-0 right-0 h-1 bg-gradient-to-r ${config.gradient}`}
        />

        {/* Urgency Badge for Upcoming Tests */}
        {status === 'upcoming' && urgencyText && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{ type: "spring", stiffness: 500, damping: 30 }}
            className={`absolute top-4 right-4 flex items-center gap-1 px-2 py-1 rounded-full ${
              isUrgent ? 'bg-red-100' : 'bg-amber-100'
            }`}
          >
            {isUrgent && <BsLightningChargeFill className="w-3 h-3 text-red-600" />}
            <span className={`text-xxs font-bold ${isUrgent ? 'text-red-700' : 'text-amber-700'}`}>
              {urgencyText}
            </span>
          </motion.div>
        )}

        {/* Score Badge for Completed Tests */}
        {status === 'completed' && userResult && (
          <div className="absolute top-4 right-4">
            <div className="relative">
              <svg className="w-14 h-14 transform -rotate-90">
                <circle
                  cx="28"
                  cy="28"
                  r="24"
                  stroke="#e2e8f0"
                  strokeWidth="3"
                  fill="none"
                />
                <circle
                  cx="28"
                  cy="28"
                  r="24"
                  stroke={userResult.score >= test.passingScore ? '#10b981' : '#ef4444'}
                  strokeWidth="3"
                  fill="none"
                  strokeDasharray={`${2 * Math.PI * 24}`}
                  strokeDashoffset={`${2 * Math.PI * 24 * (1 - userResult.score / 100)}`}
                  className="transition-all duration-1000"
                />
              </svg>
              <div className="absolute inset-0 flex items-center justify-center">
                <span className={`text-xs font-bold ${userResult.score >= test.passingScore ? 'text-emerald-600' : 'text-red-600'}`}>
                  {userResult.score}%
                </span>
              </div>
            </div>
          </div>
        )}

        <div className="pr-16">
          {/* Title and Subject */}
          <h3 className="text-base font-bold text-slate-800 mb-1 line-clamp-1">
            {test.title}
          </h3>
          <p className="text-xs text-slate-500 flex items-center gap-1 mb-3">
            <HiOutlineAcademicCap className="text-teal-500" size={14} />
            {test.subject}
          </p>

          {/* Test Details Grid */}
          <div className="grid grid-cols-2 gap-2 mb-4">
            <div className="flex items-center gap-1.5 text-xxs text-slate-600">
              <FiCalendar size={12} className="text-teal-500" />
              {format(new Date(test.date), 'MMM d, yyyy')}
            </div>
            <div className="flex items-center gap-1.5 text-xxs text-slate-600">
              <FiClock size={12} className="text-teal-500" />
              {test.time}
            </div>
            <div className="flex items-center gap-1.5 text-xxs text-slate-600">
              <BsClockHistory size={12} className="text-teal-500" />
              {test.duration} mins
            </div>
            <div className="flex items-center gap-1.5 text-xxs text-slate-600">
              <FiUsers size={12} className="text-teal-500" />
              {test.participants || 0} enrolled
            </div>
          </div>

          {/* Description */}
          {test.description && (
            <p className="text-xxs text-slate-400 mb-3 line-clamp-2">
              {test.description}
            </p>
          )}

          {/* Progress Bar for Completed Tests */}
          {status === 'completed' && userResult && (
            <div className="mt-2">
              <div className="flex items-center justify-between mb-1">
                <span className="text-xxs text-slate-500">Passing Score: {test.passingScore}%</span>
                <span className={`text-xxs font-bold ${
                  userResult.score >= test.passingScore ? 'text-emerald-600' : 'text-red-600'
                }`}>
                  {userResult.score >= test.passingScore ? 'Passed' : 'Failed'}
                </span>
              </div>
              <div className="w-full bg-slate-100 rounded-full h-1.5">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${(userResult.score / test.passingScore) * 100}%` }}
                  transition={{ duration: 1, delay: 0.2 }}
                  className={`h-1.5 rounded-full ${
                    userResult.score >= test.passingScore ? 'bg-emerald-500' : 'bg-red-500'
                  }`}
                />
              </div>
            </div>
          )}
        </div>

        {/* Hover Overlay with Quick Action */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-white via-white to-transparent rounded-b-2xl"
            >
              <button className="w-full py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-xl text-xs font-medium shadow-lg shadow-teal-600/30 flex items-center justify-center gap-2 hover:from-teal-700 hover:to-teal-800 transition-all">
                {status === 'upcoming' ? 'Start Test' : 'View Results'}
                <BsArrowRight size={14} />
              </button>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// Filter Chip Component
const FilterChip = ({ label, icon: Icon, active, onClick, count }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`relative flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xxs font-medium transition-all ${
      active 
        ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white shadow-md shadow-teal-600/20' 
        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-teal-300'
    }`}
  >
    {Icon && <Icon size={12} />}
    {label}
    {count !== undefined && (
      <span className={`ml-1 px-1.5 py-0.5 rounded-full text-xxs ${
        active ? 'bg-white/20 text-white' : 'bg-slate-100 text-slate-600'
      }`}>
        {count}
      </span>
    )}
  </motion.button>
);

// Search Bar Component
const SearchBar = ({ value, onChange, onClear }) => (
  <div className="relative group">
    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 group-focus-within:text-teal-600 transition-colors" size={16} />
    <input
      type="text"
      placeholder="Search tests by title or subject..."
      value={value}
      onChange={onChange}
      className="w-full pl-10 pr-10 py-2.5 text-sm text-gray-500 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500 placeholder:text-slate-400 transition-all"
    />
    {value && (
      <button
        onClick={onClear}
        className="absolute right-3 top-1/2 -translate-y-1/2 p-1 rounded-full hover:bg-slate-100 transition-colors"
      >
        <FiXCircle size={14} className="text-slate-400" />
      </button>
    )}
  </div>
);

// View Toggle Component
const ViewToggle = ({ view, onChange }) => (
  <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl">
    <button
      onClick={() => onChange('grid')}
      className={`p-2 rounded-lg transition-all ${
        view === 'grid' 
          ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white shadow-md' 
          : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
      }`}
    >
      <FiGrid size={16} />
    </button>
    <button
      onClick={() => onChange('list')}
      className={`p-2 rounded-lg transition-all ${
        view === 'list' 
          ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white shadow-md' 
          : 'text-slate-400 hover:text-slate-600 hover:bg-slate-50'
      }`}
    >
      <FiList size={16} />
    </button>
  </div>
);

// Empty State Component
const EmptyState = ({ onClearFilters }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="flex flex-col items-center justify-center py-16 px-4"
  >
    <div className="w-24 h-24 bg-gradient-to-br from-teal-100 to-teal-200 rounded-3xl flex items-center justify-center mb-6 shadow-xl">
      <TbChecklist className="w-12 h-12 text-teal-600" />
    </div>
    <h3 className="text-lg font-bold text-slate-800 mb-2">No tests found</h3>
    <p className="text-sm text-slate-500 max-w-md text-center mb-6">
      You don't have any tests matching your current filters. Try adjusting your search or clear filters to see all tests.
    </p>
    {onClearFilters && (
      <button
        onClick={onClearFilters}
        className="px-4 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-xl text-sm font-medium shadow-lg shadow-teal-600/30 hover:from-teal-700 hover:to-teal-800 transition-all"
      >
        Clear Filters
      </button>
    )}
  </motion.div>
);

// Loading Skeleton
const LoadingSkeleton = () => (
  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    {[...Array(6)].map((_, i) => (
      <div key={i} className="bg-white/90 backdrop-blur-xl rounded-2xl border border-slate-200 p-5 shadow-lg">
        <div className="flex items-start justify-between mb-4">
          <div className="space-y-2">
            <div className="w-32 h-4 bg-slate-200 rounded animate-pulse" />
            <div className="w-24 h-3 bg-slate-200 rounded animate-pulse" />
          </div>
          <div className="w-10 h-10 bg-slate-200 rounded-xl animate-pulse" />
        </div>
        <div className="space-y-3">
          <div className="w-full h-2 bg-slate-200 rounded animate-pulse" />
          <div className="w-full h-2 bg-slate-200 rounded animate-pulse" />
          <div className="w-2/3 h-2 bg-slate-200 rounded animate-pulse" />
        </div>
      </div>
    ))}
  </div>
);

const StudentTestView = () => {
  const [tests, setTests] = useState([]);
  const [filteredTests, setFilteredTests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [viewMode, setViewMode] = useState('grid');
  const [sortBy, setSortBy] = useState('date');
  const [sortOrder, setSortOrder] = useState('asc');
  const [visibleCount, setVisibleCount] = useState(12);
  const [stats, setStats] = useState({
    total: 0,
    upcoming: 0,
    completed: 0,
    missed: 0
  });

  const observerRef = useRef();
  const [hasMore, setHasMore] = useState(true);

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { handleTestAccess } = useTestAccess();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Infinite scroll observer
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0].isIntersecting && hasMore) {
          setVisibleCount(prev => Math.min(prev + 6, filteredTests.length));
        }
      },
      { threshold: 0.1 }
    );

    if (observerRef.current) {
      observer.observe(observerRef.current);
    }

    return () => observer.disconnect();
  }, [hasMore, filteredTests.length]);

  const fetchTests = useCallback(() => {
    if (currentUser) {
      setIsLoading(true);
      dispatch(showLoading());
      API.get(EXAM_ENDPOINTS.getStudentTests)
        .then((response) => {
          setTests(response || []);
          
          // Calculate stats
          const testsWithStatus = (response || []).map(test => {
            const userResult = test.results?.find(r => r.student === currentUser._id);
            return { ...test, userResult, computedStatus: userResult ? 'completed' : test.status };
          });

          const stats = {
            total: testsWithStatus.length,
            upcoming: testsWithStatus.filter(t => t.computedStatus === 'upcoming').length,
            completed: testsWithStatus.filter(t => t.computedStatus === 'completed').length,
            missed: testsWithStatus.filter(t => {
              if (t.computedStatus === 'upcoming') {
                return isBefore(new Date(t.date), new Date());
              }
              return false;
            }).length
          };
          setStats(stats);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          setIsLoading(false);
          dispatch(hideLoading());
        });
    }
  }, [currentUser, dispatch, enqueueSnackbar]);

  // Filter and sort tests
  useEffect(() => {
    let filtered = [...tests];

    // Apply search filter
    if (searchQuery) {
      filtered = filtered.filter(test =>
        test.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        test.subject?.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(test => {
        const userResult = test.results?.find(r => r.student === currentUser?._id);
        const status = userResult ? 'completed' : test.status;
        
        if (statusFilter === 'missed') {
          return status === 'upcoming' && isBefore(new Date(test.date), new Date());
        }
        return status === statusFilter;
      });
    }

    // Apply sorting
    filtered.sort((a, b) => {
      let comparison = 0;
      switch (sortBy) {
        case 'date':
          comparison = new Date(a.date) - new Date(b.date);
          break;
        case 'title':
          comparison = (a.title || '').localeCompare(b.title || '');
          break;
        case 'duration':
          comparison = (a.duration || 0) - (b.duration || 0);
          break;
        default:
          comparison = 0;
      }
      return sortOrder === 'asc' ? comparison : -comparison;
    });

    setFilteredTests(filtered);
    setHasMore(filtered.length > visibleCount);
  }, [tests, searchQuery, statusFilter, sortBy, sortOrder, visibleCount, currentUser]);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setStatusFilter('all');
    setSortBy('date');
    setSortOrder('asc');
  };

  const visibleTests = filteredTests.slice(0, visibleCount);

  const filterOptions = [
    { label: 'All Tests', value: 'all', icon: FiGrid, count: stats.total },
    { label: 'Upcoming', value: 'upcoming', icon: FiClock, count: stats.upcoming },
    { label: 'Completed', value: 'completed', icon: FiCheckCircle, count: stats.completed },
    { label: 'Missed', value: 'missed', icon: FiXCircle, count: stats.missed }
  ];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
        
        * {
          font-family: 'Inter', system-ui, sans-serif;
        }
        
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
        .line-clamp-1 {
          display: -webkit-box;
          -webkit-line-clamp: 1;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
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
          {/* Header Section */}
          <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
            <div>
              <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                My Tests
                <motion.span
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="inline-block w-2 h-2 bg-teal-500 rounded-full"
                />
              </h2>
              <p className="text-xs text-slate-500 mt-1">
                Track and manage your assessments
              </p>
            </div>

            <div className="flex items-center gap-3">
              <ViewToggle view={viewMode} onChange={setViewMode} />
              
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-3 py-2 text-xs text-gray-500 bg-white border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500"
              >
                <option value="date">Sort by Date</option>
                <option value="title">Sort by Title</option>
                <option value="duration">Sort by Duration</option>
              </select>

              <button
                onClick={() => setSortOrder(prev => prev === 'asc' ? 'desc' : 'asc')}
                className="p-2 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 transition-colors"
              >
                {sortOrder === 'asc' ? <FiChevronUp size={16} /> : <FiChevronDown size={16} />}
              </button>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <EnterpriseStatCard
              label="Total Tests"
              value={stats.total}
              icon={TbChecklist}
              color="teal"
              trend={{ value: 12 }}
            />
            <EnterpriseStatCard
              label="Upcoming"
              value={stats.upcoming}
              icon={FiClock}
              color="amber"
              trend={{ value: 5 }}
            />
            <EnterpriseStatCard
              label="Completed"
              value={stats.completed}
              icon={FiCheckCircle}
              color="emerald"
              trend={{ value: 8 }}
            />
            <EnterpriseStatCard
              label="Missed"
              value={stats.missed}
              icon={FiXCircle}
              color="red"
              trend={{ value: -2 }}
            />
          </motion.div>

          {/* Search and Filters */}
          <motion.div variants={itemVariants} className="bg-white/70 backdrop-blur-xl rounded-2xl border border-slate-200 p-4 shadow-lg">
            <div className="flex flex-col lg:flex-row gap-4">
              <div className="flex-1">
                <SearchBar
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  onClear={() => setSearchQuery('')}
                />
              </div>
              <div className="flex items-center gap-2 flex-wrap">
                {filterOptions.map(option => (
                  <FilterChip
                    key={option.value}
                    label={option.label}
                    icon={option.icon}
                    active={statusFilter === option.value}
                    onClick={() => setStatusFilter(option.value)}
                    count={option.count}
                  />
                ))}
              </div>
            </div>
          </motion.div>

          {/* Test Cards Grid */}
          {isLoading ? (
            <LoadingSkeleton />
          ) : (
            <>
              {visibleTests.length > 0 ? (
                <motion.div
                  variants={itemVariants}
                  className={`grid ${
                    viewMode === 'grid' 
                      ? 'grid-cols-1 md:grid-cols-2 lg:grid-cols-3' 
                      : 'grid-cols-1'
                  } gap-6`}
                >
                  <AnimatePresence>
                    {visibleTests.map(test => {
                      const userResult = test.results?.find(r => r.student === currentUser?._id);
                      const status = userResult ? 'completed' : test.status;
                      const isMissed = status === 'upcoming' && isBefore(new Date(test.date), new Date());
                      
                      return (
                        <EnterpriseTestCard
                          key={test._id}
                          test={test}
                          userResult={userResult}
                          status={isMissed ? 'missed' : status}
                          onClick={() => handleTestAccess(test)}
                        />
                      );
                    })}
                  </AnimatePresence>
                </motion.div>
              ) : (
                <EmptyState onClearFilters={handleClearFilters} />
              )}

              {/* Infinite Scroll Trigger */}
              {hasMore && (
                <div ref={observerRef} className="h-10 flex items-center justify-center">
                  <motion.div
                    animate={{ rotate: 360 }}
                    transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                  >
                    <FiLoader className="w-6 h-6 text-teal-600" />
                  </motion.div>
                </div>
              )}
            </>
          )}
        </div>
      </motion.div>
    </>
  );
};

export default StudentTestView;