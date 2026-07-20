import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { 
  FiUser, FiBook, FiAward, FiCalendar, FiBarChart2, 
  FiClock, FiCheckCircle, FiMapPin, FiPhone, FiMail,
  FiTrendingUp, FiTarget, FiStar, FiChevronRight, FiDownload,
  FiEye, FiEyeOff, FiInfo, FiAlertCircle, FiBookOpen,
  FiPieChart, FiActivity, FiFilter, FiSearch, FiRefreshCw,
  FiBell, FiSettings, FiLogOut, FiHelpCircle, FiShare2,
  FiGithub, FiLinkedin, FiTwitter, FiGlobe, FiMoreVertical,
  FiMaximize2, FiMinimize2, FiSun, FiMoon, FiChevronDown
} from 'react-icons/fi';
import { 
  BsTrophyFill, BsClockHistory, BsGraphUp, BsPeopleFill,
  BsCheckCircleFill, BsXCircleFill, BsExclamationTriangle,
  BsLightningChargeFill, BsRocketTakeoff, BsShieldCheck,
  BsDatabase, BsCloudCheck, BsLockFill
} from 'react-icons/bs';
import { 
  HiOutlineAcademicCap, HiOutlineChartBar, HiOutlineDocumentText,
  HiOutlineCalendar, HiOutlineClock, HiOutlineUserGroup,
  HiOutlineSparkles, HiOutlineCog, HiOutlineBell,
  HiOutlineShieldCheck, HiOutlineLockClosed
} from "react-icons/hi2";
import { 
  TbCertificate, TbSchool, TbPinned, TbBellRinging,
  TbDeviceAnalytics, TbChartArcs, TbChartInfographic,
  TbBusinessplan, TbReportAnalytics, TbTimeline
} from "react-icons/tb";
import { 
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  Legend, ResponsiveContainer, RadarChart, PolarGrid,
  PolarAngleAxis, PolarRadiusAxis, Radar
} from 'recharts';

import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { format, subDays, subWeeks, subMonths, isAfter } from 'date-fns';

// Helpers
import {
  API,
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
    boxShadow: "0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)",
    transition: { duration: 0.2 }
  },
  tap: { 
    scale: 0.98,
    transition: { duration: 0.1 }
  }
};

const gradientColors = {
  teal: 'from-teal-500 to-teal-600',
  blue: 'from-blue-500 to-blue-600',
  emerald: 'from-emerald-500 to-emerald-600',
  purple: 'from-purple-500 to-purple-600',
  amber: 'from-amber-500 to-amber-600',
  red: 'from-red-500 to-red-600',
  indigo: 'from-indigo-500 to-indigo-600'
};

// Enterprise Stat Card Component with Micro-interactions
const EnterpriseStatCard = ({ label, value, icon: Icon, color = "teal", trend, subtitle, details, onClick }) => {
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
    teal: { 
      bg: 'bg-gradient-to-br from-teal-50 to-teal-100/50',
      text: 'text-teal-700',
      iconBg: 'bg-gradient-to-br from-teal-500 to-teal-600',
      iconColor: 'text-white',
      border: 'border-teal-200',
      shadow: 'shadow-teal-500/20',
      light: 'teal'
    },
    blue: { 
      bg: 'bg-gradient-to-br from-blue-50 to-blue-100/50',
      text: 'text-blue-700',
      iconBg: 'bg-gradient-to-br from-blue-500 to-blue-600',
      iconColor: 'text-white',
      border: 'border-blue-200',
      shadow: 'shadow-blue-500/20',
      light: 'blue'
    },
    emerald: { 
      bg: 'bg-gradient-to-br from-emerald-50 to-emerald-100/50',
      text: 'text-emerald-700',
      iconBg: 'bg-gradient-to-br from-emerald-500 to-emerald-600',
      iconColor: 'text-white',
      border: 'border-emerald-200',
      shadow: 'shadow-emerald-500/20',
      light: 'emerald'
    },
    purple: { 
      bg: 'bg-gradient-to-br from-purple-50 to-purple-100/50',
      text: 'text-purple-700',
      iconBg: 'bg-gradient-to-br from-purple-500 to-purple-600',
      iconColor: 'text-white',
      border: 'border-purple-200',
      shadow: 'shadow-purple-500/20',
      light: 'purple'
    }
  };

  const theme = colors[color] || colors.teal;

  return (
    <motion.div
      style={{ scale, y }}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
      className={`relative group cursor-pointer overflow-hidden rounded-2xl border ${theme.border} bg-white/90 backdrop-blur-xl shadow-lg ${theme.shadow} transition-all duration-300`}
    >
      {/* Animated Background Pattern */}
      <motion.div
        animate={{
          scale: isHovered ? 1.2 : 1,
          rotate: isHovered ? 45 : 0,
        }}
        transition={{ duration: 0.4 }}
        className="absolute -right-8 -top-8 w-32 h-32 bg-gradient-to-br from-teal-500/5 to-teal-600/5 rounded-full"
      />
      
      {/* Shine Effect */}
      <motion.div
        animate={{ x: isHovered ? '100%' : '-100%' }}
        transition={{ duration: 0.6 }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent"
      />

      <div className="relative p-6">
        <div className="flex items-start justify-between mb-4">
          <motion.div
            animate={{ scale: isHovered ? 1.1 : 1 }}
            transition={{ duration: 0.2 }}
          >
            <p className="text-xxs font-semibold text-slate-500 uppercase tracking-wider mb-1">
              {label}
            </p>
            <div className="flex items-baseline gap-2">
              <span className={`text-3xl font-bold ${theme.text}`}>{value}</span>
              {subtitle && <span className="text-xxs text-slate-400">{subtitle}</span>}
            </div>
          </motion.div>

          <motion.div
            animate={{ 
              rotate: isHovered ? 360 : 0,
              scale: isHovered ? 1.1 : 1
            }}
            transition={{ duration: 0.4 }}
            className={`w-12 h-12 rounded-xl ${theme.iconBg} flex items-center justify-center shadow-lg ${theme.shadow}`}
          >
            <Icon className="w-6 h-6 text-white" />
          </motion.div>
        </div>

        {trend && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-2 mt-2"
          >
            <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${
              trend.value > 0 ? 'bg-emerald-100' : 'bg-red-100'
            }`}>
              {trend.value > 0 ? (
                <FiTrendingUp className="w-3 h-3 text-emerald-600" />
              ) : (
                <FiTrendingDown className="w-3 h-3 text-red-600" />
              )}
              <span className={`text-xxs font-bold ${
                trend.value > 0 ? 'text-emerald-600' : 'text-red-600'
              }`}>
                {Math.abs(trend.value)}%
              </span>
            </div>
            <span className="text-xxs text-slate-400">vs last period</span>
          </motion.div>
        )}

        {details && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: isHovered ? 1 : 0 }}
            className="absolute bottom-3 left-6 right-6"
          >
            <div className="h-1 bg-slate-200 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: isHovered ? '100%' : 0 }}
                transition={{ duration: 0.4 }}
                className={`h-full bg-gradient-to-r ${gradientColors[color]}`}
              />
            </div>
          </motion.div>
        )}
      </div>

      {/* Corner Accent */}
      <div className={`absolute top-0 right-0 w-16 h-16 overflow-hidden`}>
        <div className={`absolute -top-8 -right-8 w-16 h-16 bg-gradient-to-br ${gradientColors[color]} opacity-20 rotate-45`} />
      </div>
    </motion.div>
  );
};

// Enterprise Performance Chart Component
const PerformanceChart = ({ data }) => {
  const [hoveredData, setHoveredData] = useState(null);

  return (
    <ResponsiveContainer width="100%" height={300}>
      <AreaChart data={data} margin={{ top: 10, right: 30, left: 0, bottom: 0 }}>
        <defs>
          <linearGradient id="performanceGradient" x1="0" y1="0" x2="0" y2="1">
            <stop offset="5%" stopColor="#0d9488" stopOpacity={0.3}/>
            <stop offset="95%" stopColor="#0d9488" stopOpacity={0}/>
          </linearGradient>
        </defs>
        <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
        <XAxis 
          dataKey="name" 
          tick={{ fontSize: 10, fill: '#64748b' }}
          axisLine={{ stroke: '#e2e8f0' }}
        />
        <YAxis 
          tick={{ fontSize: 10, fill: '#64748b' }}
          axisLine={{ stroke: '#e2e8f0' }}
        />
        <Tooltip
          content={({ active, payload, label }) => {
            if (active && payload && payload.length) {
              return (
                <div className="bg-white p-3 rounded-lg shadow-xl border border-slate-200">
                  <p className="text-xs font-semibold text-slate-800">{label}</p>
                  <p className="text-xxs text-teal-600 mt-1">
                    Score: {payload[0].value}%
                  </p>
                </div>
              );
            }
            return null;
          }}
        />
        <Area 
          type="monotone" 
          dataKey="score" 
          stroke="#0d9488" 
          strokeWidth={2}
          fill="url(#performanceGradient)" 
        />
      </AreaChart>
    </ResponsiveContainer>
  );
};

// Enterprise Test Card with Advanced Features
const EnterpriseTestCard = ({ test, type, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  const isUpcoming = type === 'upcoming';
  const days = isUpcoming ? Math.ceil((new Date(test.date) - new Date()) / (1000 * 60 * 60 * 24)) : null;
  const isUrgent = days <= 2;
  const passed = test.userResult?.score >= test.passingScore;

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
      <div className={`absolute inset-0 rounded-2xl bg-gradient-to-r ${
        isUpcoming 
          ? isUrgent ? 'from-red-500 to-red-600' : 'from-blue-500 to-blue-600'
          : passed ? 'from-emerald-500 to-emerald-600' : 'from-red-500 to-red-600'
      } opacity-0 group-hover:opacity-10 transition-opacity duration-300`} />

      <div className="relative bg-white/90 backdrop-blur-xl rounded-2xl border border-slate-200 p-5 shadow-lg hover:shadow-xl transition-all duration-300">
        {/* Status Indicator */}
        <motion.div
          animate={{ scale: isHovered ? [1, 1.2, 1] : 1 }}
          transition={{ duration: 0.4 }}
          className={`absolute top-4 right-4 w-2 h-2 rounded-full ${
            isUpcoming 
              ? isUrgent ? 'bg-red-500' : 'bg-blue-500'
              : passed ? 'bg-emerald-500' : 'bg-red-500'
          }`}
        >
          <motion.div
            animate={{ scale: [1, 1.5, 1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className={`absolute inset-0 rounded-full ${
              isUpcoming 
                ? isUrgent ? 'bg-red-500' : 'bg-blue-500'
                : passed ? 'bg-emerald-500' : 'bg-red-500'
            } opacity-50`}
          />
        </motion.div>

        {/* Progress Ring for Completed Tests */}
        {!isUpcoming && (
          <div className="absolute bottom-4 right-4">
            <svg className="w-12 h-12 transform -rotate-90">
              <circle
                cx="24"
                cy="24"
                r="20"
                stroke="#e2e8f0"
                strokeWidth="3"
                fill="none"
              />
              <circle
                cx="24"
                cy="24"
                r="20"
                stroke={passed ? '#10b981' : '#ef4444'}
                strokeWidth="3"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 20}`}
                strokeDashoffset={`${2 * Math.PI * 20 * (1 - test.userResult.score / 100)}`}
                className="transition-all duration-1000"
              />
              <text
                x="24"
                y="24"
                textAnchor="middle"
                dy="0.3em"
                className="text-xxs font-bold"
                fill={passed ? '#10b981' : '#ef4444'}
              >
                {test.userResult.score}%
              </text>
            </svg>
          </div>
        )}

        <div className="pr-12">
          <h3 className="text-sm font-bold text-slate-800 mb-1">{test.title}</h3>
          <p className="text-xxs text-slate-500 flex items-center gap-1 mb-3">
            <FiBook className="text-teal-500" size={10} />
            {test.subject}
          </p>

          <div className="flex items-center gap-3 text-xxs">
            <div className="flex items-center gap-1 text-slate-500">
              <FiCalendar size={10} />
              {format(new Date(test.date), 'MMM d, yyyy')}
            </div>
            <div className="flex items-center gap-1 text-slate-500">
              <FiClock size={10} />
              {test.time}
            </div>
          </div>

          {isUpcoming && (
            <motion.div
              animate={{ scale: isUrgent ? [1, 1.05, 1] : 1 }}
              transition={{ duration: 1, repeat: isUrgent ? Infinity : 0 }}
              className={`mt-3 inline-flex items-center gap-1 px-2 py-1 rounded-full ${
                isUrgent ? 'bg-red-100' : 'bg-blue-100'
              }`}
            >
              <BsLightningChargeFill className={`w-3 h-3 ${
                isUrgent ? 'text-red-600' : 'text-blue-600'
              }`} />
              <span className={`text-xxs font-medium ${
                isUrgent ? 'text-red-700' : 'text-blue-700'
              }`}>
                {days <= -1 ? 'Missed' : `${days} day${days !== 1 ? 's' : ''} left`}
              </span>
            </motion.div>
          )}
        </div>

        {/* Hover Overlay with Quick Actions */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 10 }}
              className="absolute inset-x-0 bottom-0 p-3 bg-gradient-to-t from-white via-white to-transparent rounded-b-2xl"
            >
              <div className="flex items-center justify-center gap-2">
                <button className="p-2 rounded-lg bg-teal-600 text-white hover:bg-teal-700 transition-colors text-xxs font-medium">
                  {isUpcoming ? 'Start Test' : 'View Results'}
                </button>
                <button className="p-2 rounded-lg bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors">
                  <FiShare2 size={14} />
                </button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// Enterprise Activity Timeline Component
const ActivityTimeline = ({ activities }) => {
  return (
    <div className="relative">
      {/* Timeline Line */}
      <div className="absolute left-4 top-0 bottom-0 w-0.5 bg-gradient-to-b from-teal-500 via-teal-400 to-teal-500 opacity-30" />

      <div className="space-y-4">
        {activities.map((activity, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.1 }}
            className="relative flex items-start gap-4 pl-10"
          >
            {/* Timeline Dot */}
            <motion.div
              whileHover={{ scale: 1.2 }}
              className={`absolute left-3 w-3 h-3 rounded-full border-2 border-white ${
                activity.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'
              }`}
            >
              <motion.div
                animate={{ scale: [1, 1.5, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                className={`absolute inset-0 rounded-full ${
                  activity.type === 'success' ? 'bg-emerald-500' : 'bg-red-500'
                } opacity-30`}
              />
            </motion.div>

            <div className="flex-1 bg-white/50 backdrop-blur-sm rounded-xl p-4 border border-slate-200 hover:shadow-md transition-all">
              <div className="flex items-center justify-between mb-2">
                <p className="text-xs font-semibold text-slate-800">{activity.title}</p>
                <span className="text-xxs text-slate-400">
                  {format(new Date(activity.date), 'MMM d, HH:mm')}
                </span>
              </div>
              <p className="text-xxs text-slate-600">{activity.description}</p>
              {activity.score && (
                <div className="mt-2 flex items-center gap-2">
                  <span className="text-xxs text-slate-500">Score:</span>
                  <span className={`text-xs font-bold ${
                    activity.score >= activity.passingScore ? 'text-emerald-600' : 'text-red-600'
                  }`}>
                    {activity.score}%
                  </span>
                </div>
              )}
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

// Enterprise Notifications Panel
const NotificationsPanel = ({ notifications, onClose }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className="absolute right-0 mt-2 w-96 bg-white/95 backdrop-blur-xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden z-50"
    >
      <div className="p-4 bg-gradient-to-r from-teal-600 to-teal-700 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <FiBell size={18} />
            <h3 className="text-sm font-semibold">Notifications</h3>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white">
            <FiEyeOff size={16} />
          </button>
        </div>
        <p className="text-xxs text-teal-100 mt-1">You have {notifications.length} unread notifications</p>
      </div>

      <div className="max-h-96 overflow-y-auto">
        {notifications.map((notif, index) => (
          <motion.div
            key={index}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            className="p-4 hover:bg-slate-50 border-b border-slate-100 last:border-0 cursor-pointer group"
          >
            <div className="flex gap-3">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                notif.type === 'success' ? 'bg-emerald-100' :
                notif.type === 'warning' ? 'bg-amber-100' : 'bg-blue-100'
              }`}>
                {notif.type === 'success' && <FiCheckCircle className="w-5 h-5 text-emerald-600" />}
                {notif.type === 'warning' && <FiAlertCircle className="w-5 h-5 text-amber-600" />}
                {notif.type === 'info' && <FiInfo className="w-5 h-5 text-blue-600" />}
              </div>
              <div className="flex-1">
                <p className="text-xs font-medium text-slate-800">{notif.title}</p>
                <p className="text-xxs text-slate-500 mt-1">{notif.message}</p>
                <p className="text-xxs text-slate-400 mt-1">{notif.time}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="p-3 bg-slate-50 border-t border-slate-200">
        <button className="w-full text-center text-xxs text-teal-600 hover:text-teal-800 font-medium py-1">
          Mark all as read
        </button>
      </div>
    </motion.div>
  );
};

const Dashboard = () => {
  
  const [activeTab, setActiveTab] = useState('overview');
  const [tests, setTests] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [showNotifications, setShowNotifications] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Enterprise notifications
  const [notifications, setNotifications] = useState([
    {
      type: 'success',
      title: 'Test Completed',
      message: 'You scored 85% on Mathematics Test',
      time: '5 minutes ago'
    },
    {
      type: 'warning',
      title: 'Upcoming Test',
      message: 'Physics Test in 2 days',
      time: '1 hour ago'
    },
    {
      type: 'info',
      title: 'New Material Available',
      message: 'Study guide for Chemistry uploaded',
      time: '2 hours ago'
    }
  ]);

  // Performance data for charts
  const performanceData = useMemo(() => {
    return [
      { name: 'Week 1', score: 65 },
      { name: 'Week 2', score: 75 },
      { name: 'Week 3', score: 80 },
      { name: 'Week 4', score: 85 },
      { name: 'Week 5', score: 78 },
      { name: 'Week 6', score: 92 },
    ];
  }, []);

  const fetchTests = useCallback(() => {
    if (currentUser) {
      setIsLoading(true);
      dispatch(showLoading());
      API.get(EXAM_ENDPOINTS.getStudentTests)
        .then((response) => {
          setTests(response || []);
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

  // Process test data
  const testsWithUserResults = useMemo(
    () =>
      (Array.isArray(tests) ? tests : []).map(test => ({
        ...test,
        userResult: test.results?.find(
          result => result.student === currentUser?._id
        ),
      })),
    [tests, currentUser]
  );

  // const testsWithUserResults = useMemo(() => {
  //   if (!Array.isArray(tests)) return [];
  //   return tests?.map(test => {
  //     const userResult = test.results?.find(result => result.student === currentUser?._id);
  //     return { ...test, userResult };
  //   });
  // }, [tests, currentUser]);

  const completedTests = useMemo(() => 
    testsWithUserResults.filter(test => test.userResult),
    [testsWithUserResults]
  );

  const upcomingTests = useMemo(() => 
    testsWithUserResults.filter(test => !test.userResult && test.status === 'upcoming'),
    [testsWithUserResults]
  );

  // Calculate statistics
  const statistics = useMemo(() => {
    const avgScore = completedTests.length > 0 
      ? Math.round(completedTests.reduce((sum, test) => sum + test.userResult.score, 0) / completedTests.length) 
      : 0;
    
    const passed = completedTests.filter(test => test.userResult.score >= test.passingScore).length;
    const passRate = completedTests.length > 0 ? Math.round((passed / completedTests.length) * 100) : 0;
    const progress = Math.min(100, Math.round((completedTests.length / 10) * 100));

    return { avgScore, passRate, progress, passed, total: completedTests.length };
  }, [completedTests]);

  const recentActivity = useMemo(() => 
    completedTests
      .sort((a, b) => new Date(b.userResult.submittedAt) - new Date(a.userResult.submittedAt))
      .slice(0, 5)
      .map(test => ({
        title: test.title,
        description: `Test completed with score ${test.userResult.score}%`,
        score: test.userResult.score,
        passingScore: test.passingScore,
        date: test.userResult.submittedAt,
        type: test.userResult.score >= test.passingScore ? 'success' : 'error'
      })),
    [completedTests]
  );

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  // Toggle fullscreen
  const toggleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  };

  const enterpriseStats = [
    { 
      label: 'Tests Completed', 
      value: statistics.total, 
      icon: FiBook, 
      color: 'teal', 
      trend: { value: 12 },
      details: 'Total assessments taken'
    },
    { 
      label: 'Average Score', 
      value: `${statistics.avgScore}%`, 
      icon: FiTrendingUp, 
      color: 'blue', 
      trend: { value: 5 },
      details: 'Overall performance'
    },
    { 
      label: 'Pass Rate', 
      value: `${statistics.passRate}%`, 
      icon: FiTarget, 
      color: 'emerald', 
      trend: { value: 8 },
      details: `${statistics.passed} out of ${statistics.total} passed`
    },
    { 
      label: 'Progress', 
      value: `${statistics.progress}%`, 
      icon: FiBarChart2, 
      color: 'purple', 
      trend: { value: 15 },
      details: 'Towards completion'
    },
  ];

  if (isLoading && !tests.length) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 to-teal-900 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-20 h-20 border-4 border-teal-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
        
        * {
          font-family: 'Inter', system-ui, sans-serif;
        }
        
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
        
        ::-webkit-scrollbar {
          width: 8px;
          height: 8px;
        }
        
        ::-webkit-scrollbar-track {
          background: #f1f5f9;
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb {
          background: #94a3b8;
          border-radius: 4px;
        }
        
        ::-webkit-scrollbar-thumb:hover {
          background: #64748b;
        }
      `}</style>

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className={`min-h-screen bg-gradient-to-br from-slate-50 to-teal-50/30 ${isDarkMode ? 'dark' : ''}`}
      >   

        <main className="p-6 max-w-7xl mx-auto">
          {/* Welcome Section */}
          <motion.div variants={itemVariants} className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-2xl font-bold text-slate-800 flex items-center gap-2">
                  Welcome back, {currentUser?.learnerName}
                  <motion.span
                    animate={{ rotate: [0, 10, -10, 0] }}
                    transition={{ duration: 1, delay: 1 }}
                    className="inline-block"
                  >
                    👋
                  </motion.span>
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Here's your comprehensive overview for {format(new Date(), 'MMMM d, yyyy')}
                </p>
              </div>

              {/* Period Selector */}
              <div className="flex items-center gap-1 bg-white/70 backdrop-blur-sm rounded-xl p-1 border border-slate-200">
                {['week', 'month', 'quarter', 'year'].map(period => (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`px-3 py-1.5 text-xxs font-medium rounded-lg transition-all ${
                      selectedPeriod === period
                        ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white shadow-md'
                        : 'text-slate-500 hover:text-teal-600 hover:bg-teal-50'
                    }`}
                  >
                    {period.charAt(0).toUpperCase() + period.slice(1)}
                  </button>
                ))}
              </div>
            </div>
          </motion.div>

          {/* Enterprise Stats Grid */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 mb-8">
            {enterpriseStats.map((stat, index) => (
              <EnterpriseStatCard key={index} {...stat} />
            ))}
          </motion.div>

          {/* Performance Chart */}
          <motion.div variants={itemVariants} className="mb-8">
            <div className="bg-white/70 backdrop-blur-xl rounded-2xl border border-slate-200 p-6 shadow-xl">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-600/20">
                    <TbChartInfographic className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Performance Analytics</h3>
                    <p className="text-xxs text-slate-400 mt-0.5">Your learning progress over time</p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <button className="px-3 py-1.5 text-xxs font-medium bg-teal-50 text-teal-700 rounded-lg hover:bg-teal-100 transition-colors">
                    Export Data
                  </button>
                  <button className="p-1.5 rounded-lg hover:bg-slate-100 transition-colors">
                    <FiRefreshCw size={14} className="text-slate-400" />
                  </button>
                </div>
              </div>
              <PerformanceChart data={performanceData} />
            </div>
          </motion.div>

          {/* Main Content Grid */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left Column - Tests */}
            <div className="lg:col-span-2 space-y-6">
              {/* Completed Tests Section */}
              <motion.div variants={itemVariants}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <FiAward className="text-teal-600" size={20} />
                    <h3 className="text-sm font-bold text-slate-800">Completed Assessments</h3>
                  </div>
                  <span className="text-xs font-medium bg-teal-100 text-teal-700 px-2 py-1 rounded-lg">
                    {completedTests.length} total
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <AnimatePresence>
                    {completedTests.slice(0, 4).map((test, idx) => (
                      <EnterpriseTestCard
                        key={idx}
                        test={test}
                        type="completed"
                        onClick={() => navigate(`/test-results/${test._id}`)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>

              {/* Upcoming Tests Section */}
              <motion.div variants={itemVariants}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <FiCalendar className="text-teal-600" size={20} />
                    <h3 className="text-sm font-bold text-slate-800">Upcoming Assessments</h3>
                  </div>
                  <span className="text-xs font-medium bg-blue-100 text-blue-700 px-2 py-1 rounded-lg">
                    {upcomingTests.length} scheduled
                  </span>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <AnimatePresence>
                    {upcomingTests.slice(0, 4).map((test, idx) => (
                      <EnterpriseTestCard
                        key={idx}
                        test={test}
                        type="upcoming"
                        onClick={() => navigate(`/test/${test._id}`)}
                      />
                    ))}
                  </AnimatePresence>
                </div>
              </motion.div>
            </div>

            {/* Right Column - Analytics & Activity */}
            <div className="space-y-6">
              {/* Learner Profile Card */}
              <motion.div variants={itemVariants} className="bg-white/70 backdrop-blur-xl rounded-2xl border border-slate-200 p-6 shadow-xl">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-teal-600 to-teal-700 flex items-center justify-center text-white text-xl font-bold shadow-lg shadow-teal-600/30">
                    {currentUser?.learnerName?.charAt(0)}{currentUser?.surname?.charAt(0)}
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">
                      {currentUser?.learnerName} {currentUser?.surname}
                    </h3>
                    <p className="text-xxs text-slate-500 mt-1 flex items-center gap-1">
                      <BsShieldCheck className="text-teal-600" size={10} />
                      Verified Learner • Tier 3
                    </p>
                  </div>
                </div>

                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 bg-gradient-to-r from-teal-50 to-teal-100/50 rounded-xl">
                    <div>
                      <p className="text-xxs text-slate-500">Account Status</p>
                      <p className="text-xs font-semibold text-emerald-600">Active</p>
                    </div>
                    <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-xxs text-slate-400">Trade</p>
                      <p className="text-xs font-semibold text-slate-800 truncate">
                        {currentUser?.tradeDescription || 'N/A'}
                      </p>
                    </div>
                    <div className="p-3 bg-slate-50 rounded-xl">
                      <p className="text-xxs text-slate-400">SETA</p>
                      <p className="text-xs font-semibold text-slate-800 truncate">
                        {currentUser?.seta || 'N/A'}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <InfoRow icon={FiMail} label="Email" value={currentUser?.email} />
                    <InfoRow icon={FiPhone} label="Phone" value={currentUser?.phoneNumber} />
                    <InfoRow icon={FiMapPin} label="Location" value="Cape Town, SA" />
                  </div>
                </div>
              </motion.div>

              {/* Activity Timeline */}
              <motion.div variants={itemVariants} className="bg-white/70 backdrop-blur-xl rounded-2xl border border-slate-200 p-6 shadow-xl">
                <div className="flex items-center gap-2 mb-6">
                  <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-600/20">
                    <TbTimeline className="w-4 h-4 text-white" />
                  </div>
                  <div>
                    <h3 className="text-sm font-bold text-slate-800">Activity Timeline</h3>
                    <p className="text-xxs text-slate-400">Your recent learning activities</p>
                  </div>
                </div>
                <ActivityTimeline activities={recentActivity} />
              </motion.div>

              {/* Quick Actions */}
              <motion.div variants={itemVariants} className="bg-white/70 backdrop-blur-xl rounded-2xl border border-slate-200 p-6 shadow-xl">
                <h3 className="text-sm font-bold text-slate-800 mb-4">Quick Actions</h3>
                <div className="grid grid-cols-2 gap-3">
                  {[
                    { icon: FiBook, label: 'Study Guide', color: 'teal' },
                    { icon: FiCalendar, label: 'Schedule', color: 'blue' },
                    { icon: FiDownload, label: 'Resources', color: 'emerald' },
                    { icon: FiHelpCircle, label: 'Support', color: 'purple' },
                  ].map((action, idx) => (
                    <motion.button
                      key={idx}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="p-4 rounded-xl bg-gradient-to-br from-slate-50 to-white border border-slate-200 hover:border-teal-300 transition-all group"
                    >
                      <action.icon className={`w-5 h-5 text-${action.color}-600 mb-2 group-hover:scale-110 transition-transform`} />
                      <span className="text-xxs font-medium text-slate-600">{action.label}</span>
                    </motion.button>
                  ))}
                </div>
              </motion.div>
            </div>
          </div>
        </main>
      </motion.div>
    </>
  );
};

// Helper component for info rows
const InfoRow = ({ icon: Icon, label, value }) => (
  <div className="flex items-start gap-3 py-2">
    <div className="w-6 h-6 rounded-lg bg-slate-100 flex items-center justify-center flex-shrink-0">
      <Icon className="w-3 h-3 text-teal-600" />
    </div>
    <div>
      <p className="text-xxs text-slate-400 uppercase tracking-wider">{label}</p>
      <p className="text-xs font-medium text-slate-700 mt-0.5">{value || 'Not provided'}</p>
    </div>
  </div>
);

export default Dashboard;