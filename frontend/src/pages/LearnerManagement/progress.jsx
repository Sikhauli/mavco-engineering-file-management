import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiBarChart2, FiCheckCircle, FiBook, FiCalendar, 
  FiClock, FiDownload, FiTrendingUp, FiTrendingDown, 
  FiTarget, FiStar, FiEye, FiChevronRight, FiAlertCircle,
  FiActivity, FiAward
} from 'react-icons/fi';
import { 
  PiGraduationCapLight, PiChartLineUpLight 
} from 'react-icons/pi';
import { 
  HiOutlineChartBar, HiOutlineAcademicCap 
} from "react-icons/hi2";
import { 
  TbAward, TbTarget, TbStar, TbRocket 
} from "react-icons/tb";
import { 
  BsLightningChargeFill, BsRocketTakeoff, BsTrophyFill 
} from 'react-icons/bs';
import { useNavigate } from 'react-router-dom';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { format, differenceInDays, isAfter, subDays } from 'date-fns';

// API & Helpers
import { API, EXAM_ENDPOINTS, getAxiosError } from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useTestAccess } from '../../hooks/useTestAccess';

// Sub-components
import TestCards from './components/TestCards';
import TestProgress from './components/TestProgress';
import TestMilestones from './components/TestMilestones';

// ==========================================
// ENTERPRISE DESIGN SYSTEM - TEAL & SLATE
// ==========================================

const DESIGN_TOKENS = {
  colors: {
    primary: {
      50: '#f0fdfa',
      100: '#ccfbf1',
      200: '#99f6e4',
      300: '#5eead4',
      400: '#2dd4bf',
      500: '#14b8a6', // teal-500
      600: '#0d9488', // teal-600
      700: '#0f766e',
      800: '#115e59',
      900: '#134e4a',
    },
    slate: {
      50: '#f8fafc',
      100: '#f1f5f9',
      200: '#e2e8f0',
      300: '#cbd5e1',
      400: '#94a3b8',
      500: '#64748b', // Main text color
      600: '#475569',
      700: '#334155',
      800: '#1e293b',
      900: '#0f172a',
    }
  },
  typography: {
    xxs: 'text-[0.625rem] leading-[0.875rem]',
    xs: 'text-xs leading-4',
    sm: 'text-sm leading-5',
    base: 'text-base leading-6',
  },
  shadows: {
    sm: 'shadow-sm',
    md: 'shadow-md',
    lg: 'shadow-lg',
    xl: 'shadow-xl',
    glow: 'shadow-lg shadow-teal-500/20',
  }
};

// ==========================================
// ANIMATION VARIANTS
// ==========================================

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.05,
      delayChildren: 0.1,
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

const cardHoverVariants = {
  rest: { y: 0, boxShadow: '0 1px 3px 0 rgb(0 0 0 / 0.1)' },
  hover: { 
    y: -4, 
    boxShadow: '0 20px 25px -5px rgb(0 0 0 / 0.1), 0 8px 10px -6px rgb(0 0 0 / 0.1)',
    transition: { duration: 0.2 }
  }
};

// ==========================================
// UTILITY COMPONENTS
// ==========================================

const AnimatedCounter = ({ value, duration = 1.5, className = "" }) => {
  const [displayValue, setDisplayValue] = useState(0);

  useEffect(() => {
    let startTime = null;
    const startValue = displayValue;

    const animate = (timestamp) => {
      if (!startTime) startTime = timestamp;
      const progress = Math.min((timestamp - startTime) / (duration * 1000), 1);
      const easeOutQuart = 1 - Math.pow(1 - progress, 4);
      const currentValue = startValue + (value - startValue) * easeOutQuart;
      
      setDisplayValue(Math.round(currentValue));

      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };

    requestAnimationFrame(animate);
  }, [value, duration]);

  return <span className={className}>{displayValue}</span>;
};

const ProgressRing = ({ progress, size = 60, color = "teal" }) => {
  const radius = (size - 4) / 2;
  const circumference = radius * 2 * Math.PI;
  const offset = circumference - (progress / 100) * circumference;

  const colorClasses = {
    teal: 'stroke-teal-500',
    emerald: 'stroke-emerald-500',
    amber: 'stroke-amber-500',
  };

  return (
    <div className="relative inline-flex items-center justify-center">
      <svg width={size} height={size} className="transform -rotate-90">
        <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#e2e8f0" strokeWidth="4" />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth="4"
          strokeDasharray={circumference}
          strokeDashoffset={offset}
          strokeLinecap="round"
          className={`transition-all duration-1000 ${colorClasses[color]}`}
        />
      </svg>
      <div className="absolute inset-0 flex items-center justify-center">
        <span className="text-xs font-bold text-slate-700">{progress}%</span>
      </div>
    </div>
  );
};

// ==========================================
// ENTERPRISE STAT CARDS
// ==========================================

const StatCard = ({ title, value, subtitle, icon: Icon, color = "teal", trend, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);

  const colorMap = {
    teal: {
      gradient: 'from-teal-500 to-teal-600',
      bg: 'bg-teal-50',
      text: 'text-teal-700',
      border: 'border-teal-200',
      shadow: 'shadow-teal-500/20',
    },
    emerald: {
      gradient: 'from-emerald-500 to-emerald-600',
      bg: 'bg-emerald-50',
      text: 'text-emerald-700',
      border: 'border-emerald-200',
      shadow: 'shadow-emerald-500/20',
    },
    amber: {
      gradient: 'from-amber-500 to-amber-600',
      bg: 'bg-amber-50',
      text: 'text-amber-700',
      border: 'border-amber-200',
      shadow: 'shadow-amber-500/20',
    },
  };

  const theme = colorMap[color];

  return (
    <motion.div
      initial="rest"
      whileHover="hover"
      animate="rest"
      variants={cardHoverVariants}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
      className="relative cursor-pointer overflow-hidden rounded-xl border border-slate-200 bg-white p-6"
    >
      {/* Background Glow */}
      <motion.div
        animate={{ opacity: isHovered ? 0.1 : 0 }}
        className={`absolute -right-8 -top-8 w-32 h-32 rounded-full bg-gradient-to-br ${theme.gradient}`}
      />

      <div className="relative flex items-start justify-between">
        <div>
          <p className={`${DESIGN_TOKENS.typography.xxs} font-semibold text-slate-500 uppercase tracking-wider mb-1`}>
            {title}
          </p>
          <div className="flex items-baseline gap-2">
            <AnimatedCounter 
              value={value} 
              duration={1.5}
              className="text-3xl font-bold text-slate-800"
            />
            {subtitle && <span className="text-xs text-slate-400">{subtitle}</span>}
          </div>
          
          {trend && (
            <div className="flex items-center gap-2 mt-3">
              <div className={`flex items-center gap-1 px-2 py-1 rounded-full ${
                trend.value > 0 ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
              }`}>
                {trend.value > 0 ? <FiTrendingUp size={12} /> : <FiTrendingDown size={12} />}
                <span className="text-xs font-semibold">{Math.abs(trend.value)}%</span>
              </div>
              <span className="text-xs text-slate-400">vs last period</span>
            </div>
          )}
        </div>

        <motion.div
          animate={{ rotate: isHovered ? 360 : 0 }}
          transition={{ duration: 0.5 }}
          className={`w-12 h-12 rounded-xl bg-gradient-to-br ${theme.gradient} flex items-center justify-center shadow-lg ${theme.shadow}`}
        >
          <Icon className="w-6 h-6 text-white" />
        </motion.div>
      </div>
    </motion.div>
  );
};

// ==========================================
// TESTS SUMMARY DASHBOARD
// ==========================================

const TestsDashboard = ({ tests = [], currentUser }) => {
  const navigate = useNavigate();
  const { handleTestAccess } = useTestAccess();

  const stats = useMemo(() => {
    const completed = tests.filter(t => 
      t.results?.find(r => r.student === currentUser?._id)
    );

    const upcoming = tests.filter(t => {
      const hasResult = t.results?.find(r => r.student === currentUser?._id);
      return !hasResult && isAfter(new Date(t.date), new Date());
    });

    const scores = completed.map(t => {
      const result = t.results?.find(r => r.student === currentUser?._id);
      return result?.score || 0;
    });

    const avgScore = scores.length > 0 
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;

    // Calculate trend
    const recentScores = scores.slice(-3);
    const previousScores = scores.slice(-6, -3);
    const recentAvg = recentScores.length > 0 
      ? recentScores.reduce((a, b) => a + b, 0) / recentScores.length 
      : 0;
    const previousAvg = previousScores.length > 0 
      ? previousScores.reduce((a, b) => a + b, 0) / previousScores.length 
      : 0;
    const scoreTrend = Math.round(recentAvg - previousAvg);

    // Performance distribution
    const distribution = {
      excellent: scores.filter(s => s >= 90).length,
      good: scores.filter(s => s >= 75 && s < 90).length,
      average: scores.filter(s => s >= 60 && s < 75).length,
      poor: scores.filter(s => s < 60).length,
    };

    return {
      completed: completed.length,
      upcoming: upcoming.length,
      avgScore,
      scoreTrend,
      distribution,
      nextTest: upcoming.sort((a, b) => new Date(a.date) - new Date(b.date))[0],
      highestScore: Math.max(...scores, 0),
      lowestScore: Math.min(...scores, 0),
    };
  }, [tests, currentUser]);

  const getTrendConfig = () => {
    if (stats.scoreTrend > 5) return { icon: BsRocketTakeoff, color: 'emerald', text: 'Excellent improvement' };
    if (stats.scoreTrend > 0) return { icon: FiTrendingUp, color: 'teal', text: 'Slight improvement' };
    if (stats.scoreTrend < -5) return { icon: FiAlertCircle, color: 'red', text: 'Needs attention' };
    if (stats.scoreTrend < 0) return { icon: FiTrendingDown, color: 'amber', text: 'Slight decline' };
    return { icon: FiActivity, color: 'blue', text: 'Consistent performance' };
  };

  const trend = getTrendConfig();
  const TrendIcon = trend.icon;

  const getDaysUntil = () => {
    if (!stats.nextTest) return null;
    const days = differenceInDays(new Date(stats.nextTest.date), new Date());
    if (days === 0) return 'Today';
    if (days === 1) return 'Tomorrow';
    return `${days} days`;
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {/* Tests Completed Card */}
      <StatCard
        title="Tests Completed"
        value={stats.completed}
        subtitle="total"
        icon={FiBook}
        color="teal"
        trend={{ value: stats.scoreTrend }}
      >
        <div className="mt-4 space-y-3">
          <p className={`${DESIGN_TOKENS.typography.xxs} font-medium text-slate-500`}>Performance Breakdown</p>
          
          {[
            { label: 'Excellent (90%+)', value: stats.distribution.excellent, color: 'emerald' },
            { label: 'Good (75-89%)', value: stats.distribution.good, color: 'teal' },
            { label: 'Average (60-74%)', value: stats.distribution.average, color: 'amber' },
            { label: 'Needs Work (<60%)', value: stats.distribution.poor, color: 'red' },
          ].map((item, idx) => (
            <div key={idx} className="space-y-1">
              <div className="flex justify-between text-xs">
                <span className="text-slate-600">{item.label}</span>
                <span className={`font-semibold text-${item.color}-600`}>{item.value}</span>
              </div>
              <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: stats.completed > 0 ? `${(item.value / stats.completed) * 100}%` : '0%' }}
                  transition={{ duration: 0.8, delay: idx * 0.1 }}
                  className={`h-full rounded-full bg-gradient-to-r from-${item.color}-500 to-${item.color}-600`}
                />
              </div>
            </div>
          ))}
        </div>
      </StatCard>

      {/* Next Test Card */}
      <div className="relative overflow-hidden rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-amber-500/10 to-amber-600/10 rounded-bl-full" />
        
        <div className="relative">
          <div className="flex items-start justify-between mb-4">
            <div>
              <p className={`${DESIGN_TOKENS.typography.xxs} font-semibold text-slate-500 uppercase tracking-wider mb-1`}>
                Next Test
              </p>
              {stats.nextTest ? (
                <>
                  <h3 className="text-lg font-bold text-slate-800 line-clamp-1">{stats.nextTest.title}</h3>
                  <p className="text-xs text-slate-500">{stats.nextTest.subject}</p>
                </>
              ) : (
                <p className="text-lg font-bold text-slate-400">No upcoming tests</p>
              )}
            </div>
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-amber-500 to-amber-600 flex items-center justify-center shadow-lg shadow-amber-500/20">
              <FiCalendar className="w-6 h-6 text-white" />
            </div>
          </div>

          {stats.nextTest ? (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <BsLightningChargeFill className={`w-5 h-5 ${getDaysUntil() === 'Today' ? 'text-red-500' : 'text-amber-500'}`} />
                <span className={`text-sm font-bold ${getDaysUntil() === 'Today' ? 'text-red-600' : 'text-amber-600'}`}>
                  {getDaysUntil()}
                </span>
                <span className="text-xs text-slate-400">
                  {format(new Date(stats.nextTest.date), 'EEE, MMM d')}
                </span>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="bg-amber-50 rounded-lg p-3">
                  <p className="text-xs text-amber-600 mb-1">Duration</p>
                  <p className="text-sm font-bold text-amber-800">{stats.nextTest.duration} mins</p>
                </div>
                <div className="bg-amber-50 rounded-lg p-3">
                  <p className="text-xs text-amber-600 mb-1">Questions</p>
                  <p className="text-sm font-bold text-amber-800">{stats.nextTest.questions?.length || 0}</p>
                </div>
              </div>

              <button
                onClick={() => handleTestAccess(stats.nextTest)}
                className="w-full py-3 bg-gradient-to-r from-amber-600 to-amber-700 text-white rounded-xl text-sm font-semibold shadow-lg shadow-amber-600/30 hover:from-amber-700 hover:to-amber-800 transition-all flex items-center justify-center gap-2"
              >
                <BsRocketTakeoff className="w-4 h-4" />
                Start Preparation
              </button>
            </div>
          ) : (
            <div className="text-center py-6">
              <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                <FiCalendar className="w-8 h-8 text-slate-400" />
              </div>
              <p className="text-sm font-medium text-slate-800">No tests scheduled</p>
              <p className="text-xs text-slate-500">Check back later for updates</p>
            </div>
          )}
        </div>
      </div>

      {/* Average Score Card */}
      <StatCard
        title="Average Score"
        value={stats.avgScore}
        subtitle="%"
        icon={FiTarget}
        color="emerald"
        trend={{ value: stats.scoreTrend }}
      >
        <div className="mt-4 flex items-center justify-center">
          <div className="relative">
            <svg className="w-28 h-28 transform -rotate-90">
              <circle cx="56" cy="56" r="48" stroke="#e2e8f0" strokeWidth="8" fill="none" />
              <circle
                cx="56"
                cy="56"
                r="48"
                stroke="url(#scoreGradient)"
                strokeWidth="8"
                fill="none"
                strokeDasharray={`${2 * Math.PI * 48}`}
                strokeDashoffset={`${2 * Math.PI * 48 * (1 - stats.avgScore / 100)}`}
                strokeLinecap="round"
                className="transition-all duration-1000"
              />
              <defs>
                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" stopColor="#10b981" />
                  <stop offset="100%" stopColor="#0d9488" />
                </linearGradient>
              </defs>
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <span className="text-2xl font-bold text-emerald-600">{stats.avgScore}%</span>
              <span className="text-xs text-slate-400">average</span>
            </div>
          </div>
        </div>

        <div className="mt-4 grid grid-cols-2 gap-3">
          <div className="bg-emerald-50 rounded-lg p-3">
            <p className="text-xs text-emerald-600 mb-1">Highest</p>
            <p className="text-lg font-bold text-emerald-800">{stats.highestScore}%</p>
          </div>
          <div className="bg-emerald-50 rounded-lg p-3">
            <p className="text-xs text-emerald-600 mb-1">Lowest</p>
            <p className="text-lg font-bold text-emerald-800">{stats.lowestScore}%</p>
          </div>
        </div>
      </StatCard>
    </div>
  );
};

// ==========================================
// COURSE PROGRESS CARD
// ==========================================

const CourseProgressCard = ({ course, progress, tests, onClick }) => {
  const [isHovered, setIsHovered] = useState(false);
  const completedTests = tests.filter(t => t.status === 'completed').length;

  return (
    <motion.div
      initial="rest"
      whileHover="hover"
      animate="rest"
      variants={cardHoverVariants}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      onClick={onClick}
      className="relative group cursor-pointer bg-white rounded-xl border border-slate-200 p-5 shadow-sm hover:shadow-md transition-all overflow-hidden"
    >
      <motion.div
        animate={{ width: isHovered ? '100%' : '0%' }}
        className="absolute top-0 left-0 h-1 bg-gradient-to-r from-teal-500 to-teal-600"
      />

      <div className="flex items-center gap-4">
        <ProgressRing progress={progress} size={64} color="teal" />
        
        <div className="flex-1 min-w-0">
          <h3 className="text-sm font-bold text-slate-800 truncate mb-1">{course}</h3>
          
          <div className="flex items-center gap-3 text-xs text-slate-500 mb-2">
            <span className="flex items-center gap-1">
              <FiBook size={12} className="text-teal-500" />
              {tests.length} tests
            </span>
            <span className="flex items-center gap-1">
              <FiCheckCircle size={12} className="text-emerald-500" />
              {completedTests} completed
            </span>
          </div>

          <div className="flex gap-1">
            {tests.slice(0, 5).map((test, idx) => (
              <div
                key={idx}
                className={`w-2 h-2 rounded-full ${
                  test.status === 'completed' ? 'bg-emerald-500' : 'bg-slate-200'
                }`}
              />
            ))}
            {tests.length > 5 && (
              <span className="text-xs text-slate-400">+{tests.length - 5}</span>
            )}
          </div>
        </div>

        <motion.div animate={{ x: isHovered ? 4 : 0 }} className="text-slate-400">
          <FiChevronRight size={20} />
        </motion.div>
      </div>
    </motion.div>
  );
};

// ==========================================
// ACHIEVEMENT BADGE
// ==========================================

const AchievementBadge = ({ icon: Icon, label, date, color = "teal" }) => {
  const colorMap = {
    teal: 'bg-teal-100 text-teal-700 border-teal-200',
    emerald: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    amber: 'bg-amber-100 text-amber-700 border-amber-200',
    purple: 'bg-purple-100 text-purple-700 border-purple-200',
  };

  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`relative p-4 rounded-xl border ${colorMap[color]} bg-white shadow-sm`}
    >
      <div className="flex flex-col items-center text-center">
        <div className={`w-12 h-12 rounded-full bg-gradient-to-br from-${color}-500 to-${color}-600 flex items-center justify-center mb-3 shadow-lg`}>
          <Icon className="w-6 h-6 text-white" />
        </div>
        <p className="text-xs font-bold text-slate-800 mb-1">{label}</p>
        <p className="text-xs text-slate-500">{date}</p>
      </div>
    </motion.div>
  );
};

// ==========================================
// UPCOMING TEST ITEM
// ==========================================

const UpcomingTestItem = ({ test, daysLeft, onClick }) => {
  const isUrgent = daysLeft <= 2;
  const isToday = daysLeft === 0;
  const isTomorrow = daysLeft === 1;

  const getDayText = () => {
    if (isToday) return 'Today';
    if (isTomorrow) return 'Tomorrow';
    return `in ${daysLeft} days`;
  };

  return (
    <motion.div
      whileHover={{ x: 4 }}
      onClick={onClick}
      className="flex items-center justify-between p-3 bg-slate-50 rounded-xl border border-slate-200 cursor-pointer hover:shadow-md transition-all"
    >
      <div className="flex items-center gap-3">
        <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${
          isUrgent ? 'bg-red-100' : 'bg-amber-100'
        }`}>
          {isUrgent ? (
            <BsLightningChargeFill className="w-5 h-5 text-red-600" />
          ) : (
            <FiClock className="w-5 h-5 text-amber-600" />
          )}
        </div>
        <div className="min-w-0">
          <h4 className="text-xs font-bold text-slate-800 truncate">{test.title}</h4>
          <p className="text-xs text-slate-500 flex items-center gap-1 mt-0.5">
            <FiCalendar size={10} />
            {format(new Date(test.date), 'MMM d')} • {test.time}
          </p>
        </div>
      </div>
      <div className="flex items-center gap-2 flex-shrink-0">
        <span className={`text-xs font-bold px-2 py-1 rounded-full ${
          isUrgent ? 'bg-red-100 text-red-700' : 'bg-amber-100 text-amber-700'
        }`}>
          {getDayText()}
        </span>
        <FiChevronRight className="text-slate-400" size={16} />
      </div>
    </motion.div>
  );
};

// ==========================================
// LOADING SKELETON
// ==========================================

const LoadingSkeleton = () => (
  <div className="space-y-6">
    <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
      {[...Array(3)].map((_, i) => (
        <div key={i} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
          <div className="flex items-start justify-between mb-4">
            <div className="space-y-2">
              <div className="w-20 h-3 bg-slate-200 rounded animate-pulse" />
              <div className="w-16 h-8 bg-slate-200 rounded animate-pulse" />
            </div>
            <div className="w-12 h-12 bg-slate-200 rounded-xl animate-pulse" />
          </div>
          <div className="w-full h-20 bg-slate-200 rounded animate-pulse" />
        </div>
      ))}
    </div>
  </div>
);

// ==========================================
// MAIN COMPONENT
// ==========================================

const LearnerProgress = () => {
  const [tests, setTests] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedPeriod, setSelectedPeriod] = useState('month');
  const [showAllAchievements, setShowAllAchievements] = useState(false);

  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { handleTestAccess } = useTestAccess();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Fetch tests
  const fetchTests = useCallback(() => {
    if (!currentUser) return;
    
    setIsLoading(true);
    dispatch(showLoading());
    
    API.get(EXAM_ENDPOINTS.getStudentTests)
      .then((response) => setTests(response || []))
      .catch((error) => enqueueSnackbar(getAxiosError(error), { variant: "error" }))
      .finally(() => {
        setIsLoading(false);
        dispatch(hideLoading());
      });
  }, [currentUser, dispatch, enqueueSnackbar]);

  useEffect(() => {
    fetchTests();
  }, [fetchTests]);

  // Group tests by course
  const courses = useMemo(() => {
    const courseMap = new Map();
    
    tests.forEach(test => {
      const subject = test.subject || 'Uncategorized';
      if (!courseMap.has(subject)) {
        courseMap.set(subject, []);
      }
      const userResult = test.results?.find(r => r.student === currentUser?._id);
      courseMap.get(subject).push({
        ...test,
        status: userResult ? 'completed' : test.status
      });
    });

    return Array.from(courseMap.entries()).map(([name, courseTests]) => ({
      name,
      tests: courseTests,
      progress: Math.round((courseTests.filter(t => t.status === 'completed').length / courseTests.length) * 100) || 0
    }));
  }, [tests, currentUser]);

  // Get upcoming tests
  const upcomingTests = useMemo(() => {
    return tests
      .filter(t => {
        const hasResult = t.results?.find(r => r.student === currentUser?._id);
        return !hasResult && isAfter(new Date(t.date), new Date());
      })
      .sort((a, b) => new Date(a.date) - new Date(b.date))
      .slice(0, 3);
  }, [tests, currentUser]);

  // Mock achievements
  const achievements = [
    { icon: TbAward, label: 'First Test Completed', date: '2 days ago', color: 'teal' },
    { icon: TbTarget, label: '90%+ Score', date: '1 week ago', color: 'emerald' },
    { icon: TbStar, label: 'Perfect Attendance', date: '2 weeks ago', color: 'amber' },
    { icon: TbRocket, label: 'Fast Learner', date: '1 month ago', color: 'purple' },
  ];

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
          className="w-12 h-12 border-4 border-teal-500 border-t-transparent rounded-full"
        />
      </div>
    );
  }

  return (
    <motion.div
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-slate-50 p-6"
    >
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <motion.div variants={itemVariants} className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center shadow-lg shadow-teal-500/20">
              <PiGraduationCapLight className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-800">My Learning Progress</h1>
              <p className="text-sm text-slate-500">Track your journey towards mastery</p>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="bg-white rounded-xl p-1 border border-slate-200 shadow-sm">
              {['week', 'month', 'year'].map(period => (
                <button
                  key={period}
                  onClick={() => setSelectedPeriod(period)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-lg transition-all ${
                    selectedPeriod === period
                      ? 'bg-teal-600 text-white shadow-md'
                      : 'text-slate-500 hover:text-teal-600 hover:bg-teal-50'
                  }`}
                >
                  {period.charAt(0).toUpperCase() + period.slice(1)}
                </button>
              ))}
            </div>

            <button className="flex items-center gap-2 px-4 py-2 bg-teal-600 text-white rounded-xl text-sm font-medium shadow-lg shadow-teal-500/20 hover:bg-teal-700 transition-all">
              <FiDownload size={14} />
              Export
            </button>
          </div>
        </motion.div>

        {/* Tests Dashboard */}
        <TestsDashboard tests={tests} currentUser={currentUser} />

        {/* Main Content */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-2 space-y-6">
            {/* Course Progress */}
            <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-6">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center">
                    <HiOutlineChartBar className="w-4 h-4 text-teal-600" />
                  </div>
                  <div>
                    <h2 className="text-sm font-bold text-slate-800">Course Progress</h2>
                    <p className="text-xs text-slate-500">Your learning journey across subjects</p>
                  </div>
                </div>
                <button className="text-xs font-medium text-teal-600 hover:text-teal-700">
                  View All
                </button>
              </div>

              <div className="space-y-3">
                {courses.map((course, idx) => (
                  <CourseProgressCard
                    key={idx}
                    course={course.name}
                    progress={course.progress}
                    tests={course.tests}
                    onClick={() => navigate(`/courses/${course.name}`)}
                  />
                ))}
              </div>
            </motion.div>

            {/* Test Cards */}
            <TestCards tests={tests} currentUser={currentUser} />
          </div>

          {/* Right Column */}
          <div className="space-y-6">
            {/* Achievements */}
            <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-lg bg-amber-100 flex items-center justify-center">
                    <TbAward className="w-4 h-4 text-amber-600" />
                  </div>
                  <h2 className="text-sm font-bold text-slate-800">Achievements</h2>
                </div>
                <button
                  onClick={() => setShowAllAchievements(!showAllAchievements)}
                  className="text-xs font-medium text-teal-600 hover:text-teal-700"
                >
                  {showAllAchievements ? 'Show Less' : 'View All'}
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                {(showAllAchievements ? achievements : achievements.slice(0, 2)).map((achievement, idx) => (
                  <AchievementBadge key={idx} {...achievement} />
                ))}
              </div>
            </motion.div>

            {/* Upcoming Tests */}
            <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-blue-100 flex items-center justify-center">
                  <FiClock className="w-4 h-4 text-blue-600" />
                </div>
                <h2 className="text-sm font-bold text-slate-800">Upcoming Tests</h2>
              </div>

              <div className="space-y-3">
                {upcomingTests.length > 0 ? (
                  upcomingTests.map((test, idx) => (
                    <UpcomingTestItem
                      key={idx}
                      test={test}
                      daysLeft={differenceInDays(new Date(test.date), new Date())}
                      onClick={() => handleTestAccess(test)}
                    />
                  ))
                ) : (
                  <div className="text-center py-6">
                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mx-auto mb-3">
                      <FiCalendar className="w-6 h-6 text-slate-400" />
                    </div>
                    <p className="text-sm font-medium text-slate-800">No upcoming tests</p>
                    <p className="text-xs text-slate-500">You're all caught up!</p>
                  </div>
                )}
              </div>
            </motion.div>

            {/* Test Milestones */}
            <TestMilestones tests={tests} currentUserId={currentUser?._id} />
          </div>
        </div>
      </div>
    </motion.div>
  );
};

export default LearnerProgress;