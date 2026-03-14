import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { LEAVE_ENDPOINTS, API, getAxiosError, PAYSLIP_ENDPOINTS, USER_ENDPOINTS, ATTENDANCE_ENDPOINTS } from '../../helpers/constants';
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { motion, AnimatePresence } from 'framer-motion';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format, parseISO, differenceInDays, differenceInHours, differenceInMinutes, isAfter, isBefore, startOfMonth, endOfMonth, eachDayOfInterval, isWeekend, isSameDay, addDays, subDays, startOfWeek, endOfWeek } from 'date-fns';

import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// Icons
import {
  FiUser, FiCalendar, FiClock, FiDollarSign,
  FiDownload, FiSend, FiCheckCircle, FiXCircle, FiFileText,
  FiHome, FiAward, FiBell, FiChevronRight, FiGift,
  FiSun, FiSearch, FiX, FiLoader, FiFolder, FiHelpCircle,
  FiInfo, FiEdit2, FiRefreshCw, FiPlusCircle,
  FiBarChart2, FiTrendingUp, FiAlertCircle, FiEye, FiHeart,
  FiChevronLeft, FiCoffee, FiGrid, FiPlay, FiPause
} from 'react-icons/fi';

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.03, delayChildren: 0.1 }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }
  }
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 }
};

// Utility Components
const LoadingSpinner = ({ size = 'md' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };
  return (
    <div className="flex justify-center items-center">
      <FiLoader className={`${sizes[size]} animate-spin text-emerald-600`} />
    </div>
  );
};

const EmptyState = ({ icon: Icon, title, description, action }) => (
  <div className="text-center py-12">
    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
      <Icon className="w-10 h-10 text-slate-400" />
    </div>
    <h3 className="text-sm font-medium text-slate-700 mb-2">{title}</h3>
    <p className="text-xs text-slate-400 mb-4">{description}</p>
    {action}
  </div>
);

const Badge = ({ status, children }) => {
  const variants = {
    approved: 'bg-emerald-100 text-emerald-700',
    pending: 'bg-amber-100 text-amber-700',
    rejected: 'bg-red-100 text-red-700',
    cancelled: 'bg-slate-100 text-slate-700',
    paid: 'bg-emerald-100 text-emerald-700',
    overtime: 'bg-purple-100 text-purple-700',
    weekend: 'bg-blue-100 text-blue-700',
    holiday: 'bg-indigo-100 text-indigo-700',
    sick: 'bg-amber-100 text-amber-700',
    annual: 'bg-emerald-100 text-emerald-700',
    clockedIn: 'bg-green-100 text-green-700',
    clockedOut: 'bg-slate-100 text-slate-700',
    late: 'bg-red-100 text-red-700',
    early: 'bg-orange-100 text-orange-700',
    absent: 'bg-red-100 text-red-700',
    present: 'bg-emerald-100 text-emerald-700',
    open: 'bg-blue-100 text-blue-700',
    on_break: 'bg-amber-100 text-amber-700',
    completed: 'bg-emerald-100 text-emerald-700'
  };
  
  return (
    <span className={`inline-flex items-center px-2 py-1 text-xxs font-medium rounded-full ${variants[status] || variants.pending}`}>
      {children}
    </span>
  );
};

const StatCard = ({ icon: Icon, label, value, subValue, color = "emerald", trend, onClick }) => {
  const colors = {
    emerald: { bg: "bg-emerald-50", text: "text-emerald-600", icon: "text-emerald-500" },
    blue: { bg: "bg-blue-50", text: "text-blue-600", icon: "text-blue-500" },
    purple: { bg: "bg-purple-50", text: "text-purple-600", icon: "text-purple-500" },
    amber: { bg: "bg-amber-50", text: "text-amber-600", icon: "text-amber-500" },
    red: { bg: "bg-red-50", text: "text-red-600", icon: "text-red-500" },
    indigo: { bg: "bg-indigo-50", text: "text-indigo-600", icon: "text-indigo-500" }
  };
  const theme = colors[color] || colors.emerald;

  return (
    <motion.div 
      variants={itemVariants}
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-all ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className="flex items-start justify-between">
        <div className={`w-10 h-10 ${theme.bg} rounded-lg flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${theme.icon}`} />
        </div>
        {trend && (
          <span className={`text-xxs font-medium px-1.5 py-0.5 rounded-full ${
            trend > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
          }`}>
            {trend > 0 ? '↑' : '↓'} {Math.abs(trend)}%
          </span>
        )}
      </div>
      <div className="mt-3">
        <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider">{label}</p>
        <div className="flex items-baseline gap-1 mt-1">
          <p className="text-xl font-bold text-slate-800">{value}</p>
          {subValue && <span className="text-xxs text-slate-400">{subValue}</span>}
        </div>
      </div>
    </motion.div>
  );
};

const QuickActionButton = ({ icon: Icon, label, onClick, color = "emerald", disabled }) => {
  const colors = {
    emerald: "bg-emerald-50 text-emerald-600 hover:bg-emerald-100",
    blue: "bg-blue-50 text-blue-600 hover:bg-blue-100",
    purple: "bg-purple-50 text-purple-600 hover:bg-purple-100",
    amber: "bg-amber-50 text-amber-600 hover:bg-amber-100",
    red: "bg-red-50 text-red-600 hover:bg-red-100",
    slate: "bg-slate-50 text-slate-600 hover:bg-slate-100"
  };

  return (
    <motion.button
      whileHover={{ y: -2 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      disabled={disabled}
      className={`flex flex-col items-center justify-center p-4 bg-white border border-slate-200 rounded-xl hover:shadow-md transition-all group ${disabled ? 'opacity-50 cursor-not-allowed' : ''}`}
    >
      <div className={`w-10 h-10 ${colors[color]} rounded-lg flex items-center justify-center mb-2 group-hover:scale-110 transition-transform`}>
        <Icon className="w-5 h-5" />
      </div>
      <span className="text-xs font-medium text-slate-700">{label}</span>
    </motion.button>
  );
};

const BreakHistory = ({ shifts }) => {
  if (!shifts || shifts.length === 0) return null;

  // Get today's breaks from current shift
  const todayShift = shifts.find(s => s.status === 'open' || s.status === 'completed');
  const breaks = todayShift?.breaks?.filter(b => b.start && b.end) || [];

  function hoursToDuration(hours) {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  }

  if (breaks.length === 0) return null;
  
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 mt-4">
      <h3 className="text-xs font-semibold text-slate-800 mb-3">Today's Breaks</h3>
      <div className="space-y-2">
        {breaks.map((b, index) => {
          const duration = hoursToDuration(0.5) || '0';
          const startTime = b.start || '--:--';
          const endTime = b.end || '--:--';
          
          return (
            <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
              <div>
                <p className="text-xs font-medium text-slate-700">Break #{index + 1}</p>
                <p className="text-xxs text-slate-400">{startTime} - {endTime}</p>
              </div>
              <span className="text-xs font-medium text-amber-600">{duration}h</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

const ActivityItem = ({ icon: Icon, title, description, time, status, statusColor = "emerald", onClick }) => {
  const statusColors = {
    emerald: { bg: "bg-emerald-50", text: "text-emerald-700" },
    red: { bg: "bg-red-50", text: "text-red-700" },
    amber: { bg: "bg-amber-50", text: "text-amber-700" },
    blue: { bg: "bg-blue-50", text: "text-blue-700" },
    purple: { bg: "bg-purple-50", text: "text-purple-700" },
    green: { bg: "bg-green-50", text: "text-green-700" }
  };
  const theme = statusColors[statusColor] || statusColors.emerald;

  return (
    <div 
      onClick={onClick}
      className={`flex items-start gap-3 p-3 hover:bg-slate-50 rounded-lg transition ${onClick ? 'cursor-pointer' : ''}`}
    >
      <div className={`w-8 h-8 ${theme.bg} rounded-lg flex items-center justify-center flex-shrink-0`}>
        <Icon className={`w-4 h-4 ${theme.text}`} />
      </div>
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-slate-800">{title}</p>
          {status && <Badge status={status}>{status}</Badge>}
        </div>
        <p className="text-xxs text-slate-500 mt-0.5">{description}</p>
        <p className="text-xxs text-slate-400 mt-1">{time}</p>
      </div>
    </div>
  );
};

const ProgressBar = ({ label, value, max, color = "emerald", showPercentage = false }) => {
  const safeValue = value || 0;
  const safeMax = max || 1;
  const percentage = Math.min((safeValue / safeMax) * 100, 100);
  const colors = {
    emerald: "bg-emerald-500",
    blue: "bg-blue-500",
    purple: "bg-purple-500",
    amber: "bg-amber-500",
    red: "bg-red-500"
  };

  return (
    <div>
      <div className="flex items-center justify-between mb-1">
        <span className="text-xxs font-medium text-slate-700">{label}</span>
        <span className="text-xxs text-slate-500">{safeValue}/{safeMax} {showPercentage && `(${Math.round(percentage)}%)`}</span>
      </div>
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <motion.div 
          initial={{ width: 0 }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5 }}
          className={`h-full ${colors[color]} rounded-full`}
        />
      </div>
    </div>
  );
};

const Modal = ({ isOpen, onClose, title, children, size = 'md' }) => {
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl'
  };

  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      >
        <motion.div
          variants={modalVariants}
          initial="hidden"
          animate="visible"
          exit="exit"
          className={`bg-white rounded-xl shadow-xl w-full ${sizes[size]} max-h-[90vh] overflow-hidden`}
          onClick={e => e.stopPropagation()}
        >
          <div className="flex items-center justify-between p-4 border-b border-slate-200">
            <h3 className="text-sm font-semibold text-slate-800">{title}</h3>
            <button
              onClick={onClose}
              className="p-1.5 hover:bg-slate-100 rounded-lg transition"
            >
              <FiX className="w-4 h-4 text-slate-400" />
            </button>
          </div>
          <div className="p-4 overflow-y-auto max-h-[calc(90vh-120px)]">
            {children}
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const DateRangePicker = ({ startDate, endDate, onStartChange, onEndChange, label }) => (
  <div className="space-y-2">
    {label && <p className="text-xs font-medium text-slate-700">{label}</p>}
    <div className="grid grid-cols-2 gap-4">
      <div>
        <label className="block text-xxs text-slate-500 mb-1">Start Date</label>
        <input
          type="date"
          value={startDate}
          onChange={onStartChange}
          className="w-full px-3 py-2 text-xs text-gray-500 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>
      <div>
        <label className="block text-xxs text-slate-500 mb-1">End Date</label>
        <input
          type="date"
          value={endDate}
          onChange={onEndChange}
          min={startDate}
          className="w-full px-3 py-2 text-xs text-gray-500 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        />
      </div>
    </div>
  </div>
);

const TimePicker = ({ value, onChange, label }) => (
  <div>
    {label && <label className="block text-xxs text-slate-500 mb-1">{label}</label>}
    <input
      type="time"
      value={value}
      onChange={onChange}
      className="w-full px-3 py-2 text-xs text-gray-500 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
    />
  </div>
);

// Main Component
const EmployeePortal = () => {
  // State Management
  const [activeTab, setActiveTab] = useState('dashboard');
  const [notification, setNotification] = useState(null);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedWeek, setSelectedWeek] = useState(startOfWeek(new Date(), { weekStartsOn: 1 }));
  
  // Modal States
  const [showLeaveModal, setShowLeaveModal] = useState(false);
  const [showLeaveDetailsModal, setShowLeaveDetailsModal] = useState(false);
  const [showPayslipModal, setShowPayslipModal] = useState(false);
  const [showOvertimeModal, setShowOvertimeModal] = useState(false);
  const [renderKey, setRenderKey] = useState(0);
  const [showManualEntryModal, setShowManualEntryModal] = useState(false);
  const [showReportModal, setShowReportModal] = useState(false);
  
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [selectedPayslip, setSelectedPayslip] = useState(null);
  
  // Form States
  const [leaveForm, setLeaveForm] = useState({
    leaveType: 'annual',
    startDate: '',
    endDate: '',
    reason: '',
    documents: []
  });

  const [attendanceForm, setAttendanceForm] = useState({
    date: format(new Date(), 'yyyy-MM-dd'),
    checkIn: '',
    checkOut: '',
    breakStart: '',
    breakEnd: '',
    notes: '',
    location: ''
  });

  const [overtimeForm, setOvertimeForm] = useState({
    workDate: format(new Date(), 'yyyy-MM-dd'),
    startTime: '',
    endTime: '',
    reason: '',
    approved: false
  });

  const [manualEntryForm, setManualEntryForm] = useState({
    workDate: format(new Date(), 'yyyy-MM-dd'),
    checkIn: '09:00',
    checkOut: '17:00',
    reason: '',
    approved: false
  });

  // Clock State
  const [currentTime, setCurrentTime] = useState(new Date());

  // Hooks
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Update current time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // Notification Helper
  const showNotification = useCallback((message, type = 'success') => {
    setNotification({ message, type, id: Date.now() });
    setTimeout(() => setNotification(null), 5000);
    enqueueSnackbar(message, { variant: type });
  }, [enqueueSnackbar]);

  // Current Status Query
  const { data: currentStatusData, refetch: refetchStatus} = useQuery({
    queryKey: ['currentStatus'],
    queryFn: async () => {
      try {
        const response = await ATTENDANCE_ENDPOINTS.getCurrentStatus();
        return response.data;
      } catch (err) {
        console.error('Error fetching status:', err);
        return null;
      }
    },
    refetchInterval: 30000, // Refetch every minute
    staleTime: 0,         // Always consider data stale
    cacheTime: 0,         // Don't cache, always fetch fresh
    onSuccess: (data) => {
      // Force re-render when data changes
      setRenderKey(prev => prev + 1);
    }
  });

  // DERIVE state from database data - NEVER store locally
  const isClockedIn = currentStatusData?.isClockedIn || false;
  const hasOpenShift = currentStatusData?.hasOpenShift || false;
  const isOnBreak = currentStatusData?.isOnBreak || false;
  const currentShift = currentStatusData?.currentShift || null;
  const currentBreak = currentStatusData?.currentBreak || null;
  const clockInTime = currentShift?.checkInTimestamp ? new Date(currentShift.checkInTimestamp) : null;
  const breakStartTime = currentBreak?.startedAtTimestamp ? new Date(currentBreak.startedAtTimestamp) : null;

  // My Leaves Query
  const { data: myLeavesData, isLoading: leavesLoading, refetch: refetchLeaves } = useQuery({
    queryKey: ['myLeaves', filterStatus],
    queryFn: async () => {
      try {
        const params = { page: 1, limit: 20 };
        if (filterStatus !== 'all') params.status = filterStatus;
        const response = await LEAVE_ENDPOINTS.getMyLeaves(params);
        return response;
      } catch (err) {
        showNotification(getAxiosError(err), 'error');
        throw err;
      }
    }
  });

  // Leave Balance Query
  const { data: leaveBalanceData, isLoading: balanceLoading, refetch: refetchBalance } = useQuery({
    queryKey: ['leaveBalance', currentUser?._id],
    queryFn: async () => {
      try {
        if (!currentUser?._id) return null;
        const response = await LEAVE_ENDPOINTS.getLeaveBalance(currentUser?._id);
        return response;
      } catch (err) {
        console.error('Error fetching leave balance:', err);
        return null;
      }
    },
    enabled: !!currentUser?._id
  });

  // Payslips Query
  const { data: payslipsData, isLoading: payslipsLoading, refetch: refetchPayslips } = useQuery({
    queryKey: ['employeePayslips', selectedYear],
    queryFn: async () => {
      try {
        const response = await PAYSLIP_ENDPOINTS.getMyPayslips({ 
          year: selectedYear 
        });

        return response;
      } catch (err) {
        showNotification(getAxiosError(err), 'error');
        throw err;
      }
    }
  });

  // Attendance Query
  const { data: attendanceData, isLoading: attendanceLoading, refetch: refetchAttendance } = useQuery({
    queryKey: ['myAttendance', selectedMonth, selectedYear],
    queryFn: async () => {
      try {
        const response = await ATTENDANCE_ENDPOINTS.getMyAttendance({
          month: selectedMonth + 1,
          year: selectedYear
        });
        return response;
      } catch (err) {
        showNotification(getAxiosError(err), 'error');
        throw err;
      }
    }
  });

  // Overtime Query
  const { data: overtimeData, isLoading: overtimeLoading, refetch: refetchOvertime } = useQuery({
    queryKey: ['myOvertime', selectedMonth, selectedYear],
    queryFn: async () => {
      try {
        const response = await ATTENDANCE_ENDPOINTS.getMyOvertime({
          month: selectedMonth + 1,
          year: selectedYear
        });
        return response;
      } catch (err) {
        showNotification(getAxiosError(err), 'error');
        throw err;
      }
    }
  });

  // Timesheet Query
  const { data: timesheetData, isLoading: timesheetLoading, refetch: refetchTimesheet } = useQuery({
    queryKey: ['myTimesheet', selectedWeek],
    queryFn: async () => {
      try {
        const start = format(selectedWeek, 'yyyy-MM-dd');
        const end = format(endOfWeek(selectedWeek, { weekStartsOn: 1 }), 'yyyy-MM-dd');
        const response = await ATTENDANCE_ENDPOINTS.getMyTimesheet({ start, end });
        return response.data;
      } catch (err) {
        showNotification(getAxiosError(err), 'error');
        throw err;
      }
    }
  });

  // Apply for Leave Mutation
  const applyForLeaveMutation = useMutation({
    mutationFn: async (leaveData) => {
      const response = await LEAVE_ENDPOINTS.applyForLeave(leaveData);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['myLeaves']);
      queryClient.invalidateQueries(['leaveBalance']);
      showNotification('Leave application submitted successfully!', 'success');
      setShowLeaveModal(false);
      setLeaveForm({
        leaveType: 'annual',
        startDate: '',
        endDate: '',
        reason: '',
        documents: []
      });
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  // Cancel Leave Mutation
  const cancelLeaveMutation = useMutation({
    mutationFn: async (leaveId) => {
      const response = await LEAVE_ENDPOINTS.cancelLeave(leaveId);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['myLeaves']);
      queryClient.invalidateQueries(['leaveBalance']);
      showNotification('Leave request cancelled successfully', 'success');
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  // Clock In Mutation
  const clockInMutation = useMutation({
    mutationFn: async (data) => {
      // Enterprise API expects deviceInfo and location object
      const payload = {
        deviceInfo: {
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          language: navigator.language
        },
        location: data.location && data.location !== 'Manual Entry' && data.location !== 'Location unavailable' ? {
          coordinates: data.location.split(',').map(Number),
          accuracy: data.accuracy
        } : undefined
      };
      const response = await ATTENDANCE_ENDPOINTS.clockIn(payload);
      return response;
    },
    onSuccess: (data) => {
      showNotification('Clocked in successfully', 'success');
      queryClient.invalidateQueries(['myAttendance']);
      queryClient.invalidateQueries(['currentStatus']);
      refetchStatus();
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  // Clock Out Mutation
  const clockOutMutation = useMutation({
    mutationFn: async () => {
      const payload = {
        deviceInfo: {
          userAgent: navigator.userAgent,
          platform: navigator.platform,
          language: navigator.language
        }
      };
      const response = await ATTENDANCE_ENDPOINTS.clockOut(payload);
      return response;
    },
    onSuccess: (data) => {
      showNotification('Clocked out successfully', 'success');
      
      if (data.data?.overtimeHours > 0) {
        showNotification(`You earned ${data.overtimeHours} hours of overtime!`, 'info');
      }
      
      queryClient.invalidateQueries(['myAttendance']);
      queryClient.invalidateQueries(['currentStatus']);
      queryClient.invalidateQueries(['myOvertime']);
      refetchStatus();
    },
    onError: (err) => {
      showNotification(getAxiosError(err), 'error');
    }
  });

  // Start Break Mutation
  const startBreakMutation = useMutation({
    mutationFn: async () => {
      const response = await ATTENDANCE_ENDPOINTS.startBreak();
      return response;
    },
    onSuccess: (data) => {
      showNotification('Break started', 'success');
      queryClient.invalidateQueries(['currentStatus']);
      refetchStatus()
    },
    onError: (err) => {
      showNotification(err.message, 'error');
    }
  });

  // End Break Mutation
  const endBreakMutation = useMutation({
    mutationFn: async () => {
      const response = await ATTENDANCE_ENDPOINTS.endBreak();
      return response;
    },
    onSuccess: (data) => {
      showNotification(`Break ended. Duration: ${data?.breakDuration || 0} hours`, 'success');
      queryClient.invalidateQueries(['currentStatus']);
      queryClient.invalidateQueries(['myAttendance']);
      refetchStatus();
    },
    onError: (err) => {
      showNotification(err.message, 'error');
    }
  });

  // Request Overtime Mutation
  const requestOvertimeMutation = useMutation({
    mutationFn: async (data) => {
      const response = await ATTENDANCE_ENDPOINTS.requestOvertime(data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['myOvertime']);
      showNotification('Overtime request submitted', 'success');
      setShowOvertimeModal(false);
      setOvertimeForm({
        workDate: format(new Date(), 'yyyy-MM-dd'),
        startTime: '',
        endTime: '',
        reason: '',
        approved: false
      });
    },
    onError: (err) => {
      showNotification(err.message, 'error');
    }
  });

  // Manual Entry Mutation
  const manualEntryMutation = useMutation({
    mutationFn: async (data) => {
      const response = await ATTENDANCE_ENDPOINTS.manualEntry(data);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['myAttendance']);
      queryClient.invalidateQueries(['myTimesheet']);
      showNotification('Manual entry submitted for approval', 'success');
      setShowManualEntryModal(false);
    },
    onError: (err) => {
      showNotification(err.message, 'error');
    }
  });

  // Data Extraction with Safe Access
  const user = currentUser?.user || {};
  
  const myLeaves = useMemo(() => {
    const leaves = myLeavesData?.leaves || myLeavesData?.data?.leaves || [];
    return Array.isArray(leaves) ? leaves : [];
  }, [myLeavesData]);
  
  const leaveBalance = useMemo(() => {
    const balance = leaveBalanceData?.balance || leaveBalanceData?.data?.balance || {
      annual: { entitlement: 15, taken: 0, balance: 15, pending: 0 },
      sick: { entitlement: 30, taken: 0, balance: 30, pending: 0 },
      family: { entitlement: 3, taken: 0, balance: 3, pending: 0 }
    };
    return balance;
  }, [leaveBalanceData]);
  
  const payslips = useMemo(() => {
    const slips = payslipsData?.payslips || payslipsData?.data?.payslips || [];
    return Array.isArray(slips) ? slips : [];
  }, [payslipsData]);
  
  const attendance = useMemo(() => {
    const records = attendanceData?.attendance || attendanceData?.data?.attendance || [];
    return Array.isArray(records) ? records : [];
  }, [attendanceData]);
  
  const overtime = useMemo(() => {
    const records = overtimeData?.overtime || overtimeData?.data?.overtime || [];
    return Array.isArray(records) ? records : [];
  }, [overtimeData]);
  
  const timesheet = useMemo(() => {
    const days = timesheetData?.timesheet || timesheetData?.data?.days || [];
    return Array.isArray(days) ? days : [];
  }, [timesheetData]);

  // Safe date parsing function
  const safeParseDate = (dateString) => {
    if (!dateString) return null;
    try {
      return parseISO(dateString);
    } catch (e) {
      console.error('Error parsing date:', dateString);
      return null;
    }
  };

  // Computed Values with Safe Access
  const totalLeaveBalance = useMemo(() => {
    return (leaveBalance.annual?.balance || 0) + 
           (leaveBalance.sick?.balance || 0) + 
           (leaveBalance.family?.balance || 0);
  }, [leaveBalance]);

  const pendingLeaves = useMemo(() => {
    return myLeaves.filter(l => l?.status === 'pending').length;
  }, [myLeaves]);

  const approvedLeaves = useMemo(() => {
    return myLeaves.filter(l => l?.status === 'approved').length;
  }, [myLeaves]);

  const totalHoursThisMonth = useMemo(() => {
    return attendance.reduce((acc, curr) => {
      const hours = curr.totalHours || curr.summary?.totalHours || 0;
      return acc + (typeof hours === 'number' ? hours : 0);
    }, 0);
  }, [attendance]);

  const totalOvertimeThisMonth = useMemo(() => {
    return attendance.reduce((acc, curr) => {
      const overtime = curr.overtime || curr.summary?.totalOvertimeHours || 0;
      return acc + (typeof overtime === 'number' ? overtime : 0);
    }, 0);
  }, [attendance]);

  const totalWeekendHours = useMemo(() => {
    return attendance
      .filter(a => {
        const dateStr = a.workDate || a.date;
        if (!dateStr) return false;
        const date = safeParseDate(dateStr);
        return date ? isWeekend(date) : false;
      })
      .reduce((acc, curr) => {
        const hours = curr.totalHours || curr.summary?.totalHours || 0;
        return acc + (typeof hours === 'number' ? hours : 0);
      }, 0);
  }, [attendance]);

  const averageHoursPerDay = useMemo(() => {
    const daysWorked = attendance.filter(a => 
      a.status === 'present' || a.summary?.status === 'present'
    ).length;
    return daysWorked > 0 ? (totalHoursThisMonth / daysWorked).toFixed(1) : 0;
  }, [attendance, totalHoursThisMonth]);

  const lateDays = useMemo(() => {
    return attendance.filter(a => 
      a.status === 'late' || a.summary?.status === 'late'
    ).length;
  }, [attendance]);

  const earlyDepartures = useMemo(() => {
    return attendance.filter(a => 
      a.status === 'early' || a.summary?.status === 'early'
    ).length;
  }, [attendance]);

  const absentDays = useMemo(() => {
    return attendance.filter(a => 
      a.status === 'absent' || a.summary?.status === 'absent'
    ).length;
  }, [attendance]);

  const pendingOvertime = useMemo(() => {
    return overtime.filter(o => o?.status === 'pending').length;
  }, [overtime]);

  const approvedOvertime = useMemo(() => {
    return overtime.filter(o => o?.status === 'approved').length;
  }, [overtime]);

  const years = useMemo(() => {
    const currentYear = new Date().getFullYear();
    return [currentYear, currentYear - 1, currentYear - 2, currentYear - 3];
  }, []);

  const filteredPayslips = useMemo(() => {
    if (!payslips || payslips.length === 0) return [];
    
    if (!searchQuery) return payslips;
    
    const query = searchQuery.toLowerCase();
    return payslips.filter(payslip => {
      try {
        const startDate = payslip.period?.startDate || payslip.startDate;
        const periodText = startDate 
          ? format(parseISO(startDate), 'MMMM yyyy').toLowerCase()
          : '';
        const netAmount = payslip.totals?.net?.toString() || '';
        
        return periodText.includes(query) || netAmount.includes(query);
      } catch (e) {
        return false;
      }
    });
  }, [payslips, searchQuery]);

  const filteredLeaves = useMemo(() => {
    if (!myLeaves || myLeaves.length === 0) return [];
    
    if (filterStatus === 'all') return myLeaves;
    
    return myLeaves.filter(leave => leave?.status === filterStatus);
  }, [myLeaves, filterStatus]);

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: FiHome },
    { id: 'attendance', label: 'Attendance', icon: FiClock },
    { id: 'timesheet', label: 'Timesheet', icon: FiGrid },
    { id: 'leave', label: 'Leave', icon: FiCalendar },
    { id: 'overtime', label: 'Overtime', icon: FiTrendingUp },
    { id: 'payslips', label: 'Payslips', icon: FiFileText },
    { id: 'reports', label: 'Reports', icon: FiBarChart2 },
    { id: 'documents', label: 'Documents', icon: FiFolder },
  ];

  const months = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];

  // Handlers
  const handleClockIn = () => {
    if (!navigator.geolocation) {
      clockInMutation.mutate({
        location: 'Manual Entry'
      });
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        clockInMutation.mutate({
          location: `${position.coords.latitude},${position.coords.longitude}`,
          accuracy: position.coords.accuracy
        });
      },
      (error) => {
        clockInMutation.mutate({
          location: 'Location unavailable'
        });
      }
    );
  };

  const handleClockOut = () => {
    if (!isClockedIn) return;
    clockOutMutation.mutate();
  };

  const handleStartBreak = () => {
    startBreakMutation.mutate();
  };

  const handleEndBreak = () => {
    if (!currentBreak) return;
    endBreakMutation.mutate();
  };

  const handleLeaveSubmit = (e) => {
    e.preventDefault();
    
    if (!leaveForm.startDate || !leaveForm.endDate) {
      showNotification('Please select dates', 'error');
      return;
    }
    
    if (isAfter(parseISO(leaveForm.startDate), parseISO(leaveForm.endDate))) {
      showNotification('End date must be after start date', 'error');
      return;
    }
    
    if (!leaveForm.reason.trim()) {
      showNotification('Please provide a reason', 'error');
      return;
    }
    
    applyForLeaveMutation.mutate(leaveForm);
  };

  const handleOvertimeSubmit = (e) => {
    e.preventDefault();
    
    if (!overtimeForm.workDate || !overtimeForm.startTime || !overtimeForm.endTime) {
      showNotification('Please fill all fields', 'error');
      return;
    }
    
    requestOvertimeMutation.mutate(overtimeForm);
  };

  const handleManualEntrySubmit = (e) => {
    e.preventDefault();
    manualEntryMutation.mutate(manualEntryForm);
  };

  const handleCancelLeave = (leaveId) => {
    confirmAlert({
      customUI: ({ onClose }) => (
        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
          {/* Header */}
          <div className="bg-linear-to-r from-yellow-500 to-yellow-700 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 rounded-full p-2">
                <svg className="w-6 h-6 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-white">Cancel Leave Request</h3>
            </div>
          </div>
          
          {/* Content */}
          <div className="px-6 py-4">
            <p className="text-slate-600 mb-2">
              Are you sure you want to cancel this leave request?
            </p>
            <p className="text-sm text-slate-500 mb-6">
              This action cannot be undone. The leave days will be returned to your balance.
            </p>
            
            {/* Buttons */}
            <div className="flex gap-3">
              <button
                onClick={() => {
                  cancelLeaveMutation.mutate(leaveId);
                  onClose();
                }}
                className="flex-1 px-4 py-2.5 bg-yellow-500 hover:bg-yellow-600 text-white font-medium rounded-xl transition duration-200 ease-in-out transform hover:scale-[1.02] active:scale-[0.98] shadow-lg shadow-red-500/25"
              >
                Yes, Cancel Request
              </button>
              <button
                onClick={onClose}
                className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition duration-200 ease-in-out"
              >
                No, Keep It
              </button>
            </div>
          </div>
        </div>
      ),
      closeOnEscape: true,
      closeOnClickOutside: true,
    });
  };

  const handleViewLeaveDetails = async (leaveId) => {
    try {
      dispatch(showLoading());
      const response = await LEAVE_ENDPOINTS.getLeaveById(leaveId);
      setSelectedLeave(response.leave || response.data?.leave);
      setShowLeaveDetailsModal(true);
    } catch (err) {
      showNotification(getAxiosError(err), 'error');
    } finally {
      dispatch(hideLoading());
    }
  };

  const downloadPayslipPdf = async (payslip) => {
    try {
      dispatch(showLoading());
      const doc = new jsPDF();
      
      // Header
      doc.setFillColor(16, 185, 129);
      doc.rect(0, 0, 210, 30, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.text('PAYSLIP', 105, 15, { align: 'center' });
      
      doc.setFontSize(9);
      doc.text('Mavco Engineering', 105, 22, { align: 'center' });
      
      doc.setTextColor(0, 0, 0);
      
      // Employee Details
      doc.setFontSize(10);
      doc.text(`Employee: ${user.firstName || ''} ${user.lastName || ''}`, 14, 40);
      doc.text(`Employee No: ${user.employeeNumber || ''}`, 14, 46);
      
      const startDate = payslip.period?.startDate || payslip.startDate;
      const endDate = payslip.period?.endDate || payslip.endDate;
      
      if (startDate && endDate) {
        doc.text(`Period: ${format(parseISO(startDate), 'dd MMM yyyy')} - ${format(parseISO(endDate), 'dd MMM yyyy')}`, 14, 52);
      }
      
      // Earnings Table
      autoTable(doc, {
        head: [['Earnings', 'Amount (R)']],
        body: (payslip.earnings || []).map(e => [e.type || 'Earnings', Number(e.amount || 0).toFixed(2)]),
        startY: 60,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [16, 185, 129] }
      });

      // Deductions Table
      const afterEarningsY = doc.lastAutoTable.finalY + 4;
      autoTable(doc, {
        head: [['Deductions', 'Amount (R)']],
        body: (payslip.deductions || []).map(d => [d.type || 'Deductions', Number(d.amount || 0).toFixed(2)]),
        startY: afterEarningsY,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [239, 68, 68] }
      });

      // Totals
      const totalsY = doc.lastAutoTable.finalY + 6;
      doc.setFontSize(9);
      doc.setFont(undefined, 'bold');
      doc.text(`Gross Pay: R${Number(payslip.totals?.gross || 0).toFixed(2)}`, 14, totalsY);
      doc.text(`Total Deductions: R${Number(payslip.totals?.deductions || 0).toFixed(2)}`, 14, totalsY + 5);
      doc.setTextColor(16, 185, 129);
      doc.text(`Net Pay: R${Number(payslip.totals?.net || 0).toFixed(2)}`, 14, totalsY + 10);
      
      // Footer
      doc.setTextColor(150, 150, 150);
      doc.setFontSize(7);
      doc.text('System generated document', 105, 280, { align: 'center' });

      doc.save(`payslip_${user.employeeNumber || 'EMP'}_${startDate ? format(parseISO(startDate), 'MMM_yyyy') : 'payslip'}.pdf`);
      showNotification('Payslip downloaded successfully');
    } catch (e) {
      console.error('Download error:', e);
      showNotification('Failed to download payslip', 'error');
    } finally {
      dispatch(hideLoading());
    }
  };

  const downloadTimesheetPdf = async () => {
    try {
      dispatch(showLoading());
      const doc = new jsPDF();
      
      // Header
      doc.setFillColor(16, 185, 129);
      doc.rect(0, 0, 210, 30, 'F');
      doc.setTextColor(255, 255, 255);
      doc.setFontSize(16);
      doc.text('TIMESHEET', 105, 15, { align: 'center' });
      
      doc.setTextColor(0, 0, 0);
      
      // Employee Details
      doc.setFontSize(10);
      doc.text(`Employee: ${user.firstName || ''} ${user.lastName || ''}`, 14, 40);
      doc.text(`Employee No: ${user.employeeNumber || ''}`, 14, 46);
      doc.text(`Week: ${format(selectedWeek, 'dd MMM yyyy')} - ${format(endOfWeek(selectedWeek, { weekStartsOn: 1 }), 'dd MMM yyyy')}`, 14, 52);
      
      // Timesheet Table
      const tableData = weekDays.map((day, index) => {
        const date = addDays(selectedWeek, index);
        const dateStr = format(date, 'yyyy-MM-dd');
        const entry = timesheet.find(t => {
          const entryDate = t.workDate || t.date;
          return entryDate === dateStr;
        }) || {};
        
        return [
          day,
          format(date, 'dd MMM'),
          entry.checkIn || '-',
          entry.checkOut || '-',
          entry.breakHours ? `${entry.breakHours}h` : (entry.breakMinutes ? `${Math.round(entry.breakMinutes / 60 * 10) / 10}h` : '-'),
          entry.totalHours || '0',
          entry.overtime || '0'
        ];
      });

      autoTable(doc, {
        head: [['Day', 'Date', 'Check In', 'Check Out', 'Break', 'Hours', 'Overtime']],
        body: tableData,
        startY: 60,
        styles: { fontSize: 8 },
        headStyles: { fillColor: [16, 185, 129] }
      });

      // Summary
      const summaryY = doc.lastAutoTable.finalY + 10;
      doc.setFontSize(9);
      doc.setFont(undefined, 'bold');
      doc.text('Weekly Summary:', 14, summaryY);
      
      const totalWeeklyHours = timesheet.reduce((acc, curr) => acc + (curr.totalHours || 0), 0);
      const totalWeeklyOvertime = timesheet.reduce((acc, curr) => acc + (curr.overtime || 0), 0);
      
      doc.setFontSize(8);
      doc.setFont(undefined, 'normal');
      doc.text(`Total Hours: ${totalWeeklyHours.toFixed(1)}`, 14, summaryY + 6);
      doc.text(`Total Overtime: ${totalWeeklyOvertime.toFixed(1)}`, 14, summaryY + 12);
      doc.text(`Regular Hours: ${(totalWeeklyHours - totalWeeklyOvertime).toFixed(1)}`, 14, summaryY + 18);
      
      // Footer
      doc.setTextColor(150, 150, 150);
      doc.setFontSize(7);
      doc.text('System generated document', 105, 280, { align: 'center' });

      doc.save(`timesheet_${user.employeeNumber || 'EMP'}_${format(selectedWeek, 'ww_yyyy')}.pdf`);
      showNotification('Timesheet downloaded successfully');
    } catch (e) {
      console.error('Download error:', e);
      showNotification('Failed to download timesheet', 'error');
    } finally {
      dispatch(hideLoading());
    }
  };

  const calculateDuration = (start, end) => {
    if (!start || !end) return 0;
    try {
      const startDate = parseISO(`2000-01-01T${start}`);
      const endDate = parseISO(`2000-01-01T${end}`);
      
      // Get total minutes difference and convert to hours
      const totalMinutes = differenceInMinutes(endDate, startDate);
      return totalMinutes / 60;
    } catch (e) {
      return 0;
    }
  };

  // Helper function to convert time string to number for sorting
  const parseTimeToNumber = (timeStr) => {
    if (!timeStr) return 0;
    const [hours, minutes] = timeStr.split(':').map(Number);
    return hours + (minutes / 60);
  };

  function hoursToDuration(hours) {
    const h = Math.floor(hours);
    const m = Math.round((hours - h) * 60);
    return `${h}h ${m}m`;
  }

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-slate-50 font-sans"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      {/* Notification */}
      <AnimatePresence>
        {notification && (
          <motion.div
            key={notification.id}
            initial={{ opacity: 0, x: 300 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 300 }}
            className={`fixed top-4 right-4 z-50 max-w-sm p-3 rounded-lg shadow-lg border ${
              notification.type === 'error' 
                ? 'bg-red-50 border-red-200' 
                : 'bg-emerald-50 border-emerald-200'
            }`}
          >
            <div className="flex items-start gap-2">
              <div className={`flex-shrink-0 ${
                notification.type === 'error' ? 'text-red-500' : 'text-emerald-500'
              }`}>
                {notification.type === 'error' ? (
                  <FiXCircle className="w-4 h-4" />
                ) : (
                  <FiCheckCircle className="w-4 h-4" />
                )}
              </div>
              <p className={`text-xxs flex-1 ${
                notification.type === 'error' ? 'text-red-800' : 'text-emerald-800'
              }`}>
                {notification.message}
              </p>
              <button
                onClick={() => setNotification(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <FiX className="w-3 h-3" />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="border-b border-slate-200 sticky top-0 z-20 backdrop-blur-xl bg-white/70">
        <div className="px-6">
          {/* User Info Bar */}
          <div className="flex items-center justify-between py-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-emerald-100 rounded-lg flex items-center justify-center">
                <FiUser className="w-4 h-4 text-emerald-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-800">
                  {user.firstName || ''} {user.lastName || ''}
                </p>
                <p className="text-xxs text-slate-400">{user.employeeNumber || 'Employee'} • {user.department || 'Department'}</p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right mr-2">
                <p className="text-xs font-medium text-slate-800">{format(currentTime, 'hh:mm:ss a')}</p>
                <p className="text-xxs text-slate-400">{format(currentTime, 'EEEE, MMMM d, yyyy')}</p>
              </div>
              <button className="p-2 hover:bg-slate-100 rounded-lg relative">
                <FiBell className="w-4 h-4 text-slate-400" />
                {(pendingLeaves > 0 || pendingOvertime > 0) && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>
              <button className="p-2 hover:bg-slate-100 rounded-lg">
                <FiHelpCircle className="w-4 h-4 text-slate-400" />
              </button>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="relative border-b border-slate-200">
            <div className="flex items-center gap-1 overflow-x-auto hide-scrollbar">
              {tabs.map((tab) => {
                const isActive = activeTab === tab.id;
                const Icon = tab.icon;

                return (
                  <motion.button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    whileTap={{ scale: 0.96 }}
                    className={`relative flex items-center gap-1.5 px-3 py-2 text-xs font-medium whitespace-nowrap transition-colors
                      ${isActive
                        ? "text-emerald-600"
                        : "text-slate-500 hover:text-slate-700"
                      }`}
                  >
                    <Icon className="w-3.5 h-3.5" />

                    <span className="text-xxs xs:text-xs tracking-wide">
                      {tab.label}
                    </span>

                    {isActive && (
                      <motion.div
                        layoutId="activeTabIndicator"
                        className="absolute bottom-0 left-0 right-0 h-[2px] bg-emerald-500 rounded-full"
                        transition={{ type: "spring", stiffness: 500, damping: 35 }}
                      />
                    )}
                  </motion.button>
                );
              })}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="p-6">
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Quick Stats Row - Always visible */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-4 gap-4">
            <StatCard 
              icon={FiClock} 
              label="Today's Hours" 
              value={isClockedIn && clockInTime ? 
                `${differenceInHours(new Date(), clockInTime)}h ${differenceInMinutes(new Date(), clockInTime) % 60}m` : 
                '0h'}
              subValue={isClockedIn ? 'Clocked In' : 'Not Clocked'}
              color={isClockedIn ? "emerald" : "slate"}
              onClick={() => setActiveTab('attendance')}
            />
            <StatCard 
              icon={FiCalendar} 
              label="Annual Leave" 
              value={`${leaveBalance.annual?.balance || 0}d`}
              subValue={`${leaveBalance.annual?.taken || 0} used`}
              color="blue"
              onClick={() => setActiveTab('leave')}
            />
            <StatCard 
              icon={FiTrendingUp} 
              label="Overtime" 
              value={`${totalOvertimeThisMonth.toFixed(1)}h`}
              subValue={`${pendingOvertime} pending`}
              color="purple"
              trend={totalOvertimeThisMonth > 10 ? 15 : 5}
              onClick={() => setActiveTab('overtime')}
            />
            <StatCard 
              icon={FiBarChart2} 
              label="Avg Hours/Day" 
              value={`${averageHoursPerDay}h`}
              subValue={`${lateDays} late days`}
              color="indigo"
              trend={averageHoursPerDay > 8 ? 10 : -5}
              onClick={() => setActiveTab('reports')}
            />
          </motion.div>

          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <motion.div variants={itemVariants} className="space-y-6">
              {/* Welcome Banner */}
              <div className="bg-gradient-to-r from-emerald-600 to-teal-600 rounded-xl p-6 text-white">
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-lg font-semibold mb-1">
                      Good {currentTime.getHours() < 12 ? 'Morning' : currentTime.getHours() < 17 ? 'Afternoon' : 'Evening'}, {user.firstName || 'Employee'}!
                    </h2>
                    <p className="text-sm text-emerald-50/90">Here's your work summary</p>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg">
                    <p className="text-xs font-medium">
                      {format(currentTime, 'EEEE, MMMM d, yyyy')}
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-6 gap-4">
                  <div>
                    <p className="text-xxs text-emerald-100/80">Current Time</p>
                    <p className="text-sm font-semibold">{format(currentTime, 'hh:mm:ss a')}</p>
                  </div>
                  <div>
                    <p className="text-xxs text-emerald-100/80">Status</p>
                    <p className="text-sm font-semibold flex items-center gap-1">
                      <span className={`w-2 h-2 rounded-full ${isClockedIn ? 'bg-green-400 animate-pulse' : 'bg-slate-400'}`}></span>
                      {isClockedIn ? 'Clocked In' : 'Not Clocked'}
                    </p>
                  </div>
                  <div>
                    <p className="text-xxs text-emerald-100/80">Pending Leave</p>
                    <p className="text-sm font-semibold">{pendingLeaves}</p>
                  </div>
                  <div>
                    <p className="text-xxs text-emerald-100/80">Approved Leave</p>
                    <p className="text-sm font-semibold">{approvedLeaves}</p>
                  </div>
                  <div>
                    <p className="text-xxs text-emerald-100/80">Overtime This Month</p>
                    <p className="text-sm font-semibold">{totalOvertimeThisMonth.toFixed(1)}h</p>
                  </div>
                  <div>
                    <p className="text-xxs text-emerald-100/80">Leave Balance</p>
                    <p className="text-sm font-semibold">{totalLeaveBalance} days</p>
                  </div>
                </div>
              </div>

              {/* Quick Actions */}
              <div>
                <h3 className="text-sm font-semibold text-slate-800 mb-3">Quick Actions</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-3">
                  <QuickActionButton 
                    icon={isClockedIn ? FiXCircle : FiCheckCircle} 
                    label={isClockedIn ? 'Clock Out' : 'Clock In'} 
                    onClick={isClockedIn ? handleClockOut : handleClockIn} 
                    color={isClockedIn ? "red" : "emerald"} 
                  />
                  {isClockedIn && (
                    <QuickActionButton 
                      icon={currentBreak ? FiPlay : FiPause} 
                      label={currentBreak ? 'Resume' : 'Break'} 
                      onClick={currentBreak ? handleEndBreak : handleStartBreak} 
                      color={currentBreak ? "blue" : "amber"} 
                    />
                  )}
                  <QuickActionButton 
                    icon={FiCalendar} 
                    label="Apply Leave" 
                    onClick={() => setShowLeaveModal(true)} 
                    color="blue" 
                  />
                  <QuickActionButton 
                    icon={FiTrendingUp} 
                    label="Request Overtime" 
                    onClick={() => setShowOvertimeModal(true)} 
                    color="purple" 
                  />
                  <QuickActionButton 
                    icon={FiClock} 
                    label="Timesheet" 
                    onClick={() => setActiveTab('timesheet')} 
                    color="indigo" 
                  />
                  <QuickActionButton 
                    icon={FiFileText} 
                    label="Payslips" 
                    onClick={() => setActiveTab('payslips')} 
                    color="emerald" 
                  />
                  <QuickActionButton 
                    icon={FiEdit2} 
                    label="Manual Entry" 
                    onClick={() => setShowManualEntryModal(true)} 
                    color="amber" 
                  />
                  <QuickActionButton 
                    icon={FiBarChart2} 
                    label="Reports" 
                    onClick={() => setShowReportModal(true)} 
                    color="slate" 
                  />
                </div>
              </div>

              {/* Current Shift Status */}
              {isClockedIn && (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 rounded-xl p-4 text-white"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="text-sm font-semibold">Current Shift</h3>
                    <Badge status={currentBreak ? 'on_break' : 'open'}>
                      {currentBreak ? 'On Break' : 'Active'}
                    </Badge>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div>
                      <p className="text-xxs text-blue-100">Started At</p>
                      <p className="text-sm font-semibold">{clockInTime ? format(clockInTime, 'hh:mm a') : '-'}</p>
                    </div>
                    <div>
                      <p className="text-xxs text-blue-100">Duration</p>
                      <p className="text-sm font-semibold">
                        {clockInTime ? 
                          `${differenceInHours(new Date(), clockInTime)}h ${differenceInMinutes(new Date(), clockInTime) % 60}m` : 
                          '0h'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xxs text-blue-100">Break Status</p>
                      <p className="text-sm font-semibold">
                        {currentBreak ? 'On Break' : 'Working'}
                      </p>
                    </div>
                    <div>
                      <p className="text-xxs text-blue-100">Break Duration</p>
                      <p className="text-sm font-semibold">
                        {currentBreak && breakStartTime ? 
                          `${differenceInMinutes(new Date(), breakStartTime)}m` : 
                          '0m'}
                      </p>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Activity Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Recent Attendance */}
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-slate-800">Recent Attendance</h3>
                    <button 
                      onClick={() => setActiveTab('attendance')}
                      className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
                    >
                      View All
                      <FiChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                  
                  {attendanceLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : attendance.slice(0, 5).length > 0 ? (
                    <div className="space-y-2">
                      {attendance.slice(0, 5).map((record, idx) => {
                        const dateStr = record.workDate || record.date;
                        const status = record.summary?.status || record.status;
                        
                        // Get the most relevant shift (current shift if active, otherwise first shift)
                        const activeShift = record.shifts?.find(s => s.isCurrentShift) || record.shifts?.[0];
                        
                        // Calculate totals for the day from the record's summary
                        const totalHours = record.summary?.totalHours || 0;
                        const breakHours = record.summary?.breakHours || 0;
                        
                        // Format check-in/out times
                        const checkInTime = activeShift?.checkIn || '--:--';
                        const checkOutTime = activeShift?.checkOut || '--:--';
                        
                        // Determine status color and icon
                        const getStatusDetails = (status) => {
                          switch(status) {
                            case 'present (active)':
                              return {
                                icon: FiCheckCircle,
                                color: 'emerald',
                                displayStatus: 'Active'
                              };
                            case 'present':
                              return {
                                icon: FiCheckCircle,
                                color: 'emerald',
                                displayStatus: 'Present'
                              };
                            case 'late':
                              return {
                                icon: FiAlertCircle,
                                color: 'amber',
                                displayStatus: 'Late'
                              };
                            case 'absent':
                              return {
                                icon: FiXCircle,
                                color: 'red',
                                displayStatus: 'Absent'
                              };
                            default:
                              return {
                                icon: FiClock,
                                color: 'blue',
                                displayStatus: status || 'Unknown'
                              };
                          }
                        };
                        
                        const statusDetails = getStatusDetails(status);
                                       
                        return (
                          <ActivityItem
                            key={record.attendanceId || record._id || idx}
                            icon={statusDetails.icon}
                            title={dateStr ? format(parseISO(dateStr), 'EEEE, MMMM d, yyyy') : 'Unknown date'}
                            description={`${checkInTime} - ${checkOutTime} (${totalHours}h)`}
                            time={`${breakHours}h breaks`}
                            status={statusDetails.displayStatus}
                            statusColor={statusDetails.color}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 text-center py-4">No attendance records</p>
                  )}
                </div>

                {/* Recent Leave Requests */}
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-slate-800">Recent Leave</h3>
                    <button 
                      onClick={() => setActiveTab('leave')}
                      className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
                    >
                      View All
                      <FiChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                  
                  {leavesLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : myLeaves.slice(0, 5).length > 0 ? (
                    <div className="space-y-2">
                      {myLeaves.slice(0, 5).map((leave) => (
                        <ActivityItem
                          key={leave._id}
                          icon={leave.leaveType === 'annual' ? FiSun : 
                                leave.leaveType === 'sick' ? FiHeart : FiGift}
                          title={`${leave.leaveType?.charAt(0).toUpperCase() + leave.leaveType?.slice(1) || 'Leave'} Leave`}
                          description={`${leave.startDate ? format(parseISO(leave.startDate), 'dd MMM') : ''} - ${leave.endDate ? format(parseISO(leave.endDate), 'dd MMM yyyy') : ''}`}
                          time={`${leave.duration || 0} days`}
                          status={leave.status}
                          statusColor={leave.status === 'approved' ? 'emerald' : 
                                      leave.status === 'rejected' ? 'red' : 'amber'}
                          onClick={() => handleViewLeaveDetails(leave._id)}
                        />
                      ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 text-center py-4">No leave requests</p>
                  )}
                </div>

                {/* Recent Overtime */}
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-slate-800">Recent Overtime</h3>
                    <button 
                      onClick={() => setActiveTab('overtime')}
                      className="text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center gap-1"
                    >
                      View All
                      <FiChevronRight className="w-3 h-3" />
                    </button>
                  </div>
                  
                  {overtimeLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : overtime.slice(0, 5).length > 0 ? (
                    <div className="space-y-2">
                      {overtime.slice(0, 5).map((record) => {
                        const dateStr = record.workDate || record.date;
                        return (
                          <ActivityItem
                            key={record._id}
                            icon={FiTrendingUp}
                            title={dateStr ? format(parseISO(dateStr), 'EEEE, MMMM d, yyyy') : 'Unknown date'}
                            description={`${record.startTime || '--:--'} - ${record.endTime || '--:--'}`}
                            time={`${record.hours || record.minutes ? (record.minutes ? (record.minutes/60).toFixed(1) : record.hours) : 0}h overtime`}
                            status={record.status}
                            statusColor={record.status === 'approved' ? 'emerald' : 
                                        record.status === 'rejected' ? 'red' : 'amber'}
                          />
                        );
                      })}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 text-center py-4">No overtime records</p>
                  )}
                </div>
              </div>

              {/* Weekly Summary */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">This Week Summary</h3>
                <div className="grid grid-cols-7 gap-2">
                  {weekDays.map((day, index) => {
                    const date = addDays(selectedWeek, index);
                    const dateStr = format(date, 'yyyy-MM-dd');
                    const entry = timesheet.find(t => {
                      const entryDate = t.workDate || t.date;
                      return entryDate === dateStr;
                    });
                    const isToday = isSameDay(date, new Date());
                    
                    return (
                      <div 
                        key={day} 
                        className={`p-3 rounded-lg text-center ${
                          isToday ? 'bg-emerald-50 border border-emerald-200' : 
                          entry ? 'bg-slate-50' : 'bg-slate-50/50'
                        }`}
                      >
                        <p className="text-xxs font-medium text-slate-500 mb-1">{day.substring(0, 3)}</p>
                        <p className="text-xs font-semibold text-slate-700 mb-2">{format(date, 'd')}</p>
                        {entry ? (
                          <>
                            <p className="text-xxs text-emerald-600 font-medium">{entry.totalHours || 0}h</p>
                            {entry.overtime > 0 && (
                              <p className="text-xxs text-purple-600">+{entry.overtime}h OT</p>
                            )}
                          </>
                        ) : (
                          <p className="text-xxs text-slate-400">—</p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </motion.div>
          )}

          {/* Attendance Tab */}
          {activeTab === 'attendance' && (
            <motion.div variants={itemVariants} className="space-y-6">
              {/* Attendance Controls */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Clock In/Out Card */}
                <div className="lg:col-span-1">
                  <div className="bg-white rounded-xl border border-slate-200 p-6 text-center">
                    <div className="w-24 h-24 mx-auto mb-4 relative">
                      <div className={`w-24 h-24 rounded-full flex items-center justify-center ${
                        isClockedIn ? 'bg-green-100' : 'bg-slate-100'
                      }`}>
                        <FiClock className={`w-12 h-12 ${
                          isClockedIn ? 'text-green-600 animate-pulse' : 'text-slate-400'
                        }`} />
                      </div>
                      {isClockedIn && (
                        <div className="absolute -top-1 -right-1 w-4 h-4 bg-green-500 rounded-full border-2 border-white"></div>
                      )}
                    </div>
                    
                    <h3 className="text-lg font-semibold text-slate-800 mb-1">
                      {format(currentTime, 'hh:mm:ss a')}
                    </h3>
                    <p className="text-xs text-slate-400 mb-4">
                      {format(currentTime, 'EEEE, MMMM d, yyyy')}
                    </p>
                    
                    <div className="space-y-3">
                      {!isClockedIn ? (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          onClick={handleClockIn}
                          className="w-full py-3 bg-linear-to-r from-emerald-600 to-teal-600 text-white text-sm font-medium rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                        >
                          <FiCheckCircle className="w-4 h-4" />
                          Clock In
                        </motion.button>
                      ) : (
                        <>
                          <motion.button
                            whileHover={{ scale: 1.02 }}
                            whileTap={{ scale: 0.98 }}
                            onClick={handleClockOut}
                            className="w-full py-3 bg-linear-to-r from-red-600 to-red-500 text-white text-sm font-medium rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                          >
                            <FiXCircle className="w-4 h-4" />
                            Clock Out
                          </motion.button>
                          
                          {!currentBreak ? (
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={handleStartBreak}
                              className="w-full py-3 bg-linear-to-r from-amber-500 to-orange-500 text-white text-sm font-medium rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                            >
                              <FiCoffee className="w-4 h-4" />
                              Start Break
                            </motion.button>
                          ) : (
                            <motion.button
                              whileHover={{ scale: 1.02 }}
                              whileTap={{ scale: 0.98 }}
                              onClick={handleEndBreak}
                              className="w-full py-3 bg-linear-to-r from-blue-500 to-indigo-500 text-white text-sm font-medium rounded-xl shadow-md hover:shadow-lg transition-all flex items-center justify-center gap-2"
                            >
                              <FiPlay className="w-4 h-4" />
                              End Break
                            </motion.button>
                          )}
                        </>
                      )}
                      {!isClockedIn && (
                        <button
                        onClick={() => setShowManualEntryModal(true)}
                        className="w-full py-3 bg-slate-100 text-slate-600 text-sm font-medium rounded-xl hover:bg-slate-200 transition-all flex items-center justify-center gap-2"
                        >
                          <FiEdit2 className="w-4 h-4" />
                          Manual Entry
                        </button>
                      )}
                    
                    </div>

                    {isClockedIn && (
                      <div className="mt-4 p-3 bg-slate-50 rounded-lg text-left">
                        <p className="text-xxs text-slate-500 mb-1">Current Shift</p>
                        <p className="text-xs font-medium text-slate-700">
                          Started: {clockInTime ? format(clockInTime, 'hh:mm a') : '-'}
                        </p>
                        <p className="text-xs font-medium text-slate-700">
                          Duration: {clockInTime ? 
                            `${differenceInHours(new Date(), clockInTime)}h ${differenceInMinutes(new Date(), clockInTime) % 60}m` : 
                            '0h'}
                        </p>
                        {currentBreak && (
                          <p className="text-xs font-medium text-amber-600">
                            On break: {breakStartTime ? 
                              `${differenceInMinutes(new Date(), breakStartTime)}m` : 
                              '0m'}
                          </p>
                        )}
                      </div>
                    )}
                  </div>
                </div>

                {/* Today's Status & Stats */}
                <div className="lg:col-span-2 space-y-6">
                  {/* Today's Status Cards */}
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                      <p className="text-xxs text-slate-500 mb-1">Status</p>
                      <div className="flex items-center gap-2">
                        <span className={`w-2 h-2 rounded-full ${isClockedIn ? 'bg-green-500 animate-pulse' : 'bg-slate-400'}`}></span>
                        <span className="text-sm font-semibold text-slate-800">
                          {isClockedIn ? 'Clocked In' : 'Not Clocked'}
                        </span>
                      </div>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                      <p className="text-xxs text-slate-500 mb-1">Today's Hours</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {isClockedIn && clockInTime ? 
                          `${differenceInHours(new Date(), clockInTime)}h ${differenceInMinutes(new Date(), clockInTime) % 60}m` : 
                          '0h'}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                      <p className="text-xxs text-slate-500 mb-1">Break Time</p>
                      <p className="text-sm font-semibold text-slate-800">
                        {currentBreak && breakStartTime ? 
                          `${differenceInMinutes(new Date(), breakStartTime)}m` : 
                          '0m'}
                      </p>
                    </div>
                    <div className="bg-white rounded-xl border border-slate-200 p-4">
                      <p className="text-xxs text-slate-500 mb-1">Location</p>
                      <p className="text-sm font-semibold text-slate-800">Office</p>
                    </div>
                  </div>

                  {/* Weekly Progress */}
                  <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <h3 className="text-sm font-semibold text-slate-800 mb-4">Weekly Progress</h3>
                    <div className="space-y-4">
                      <ProgressBar 
                        label="Hours Worked"
                        value={totalHoursThisMonth}
                        max={160}
                        color="emerald"
                        showPercentage
                      />
                      <ProgressBar 
                        label="Overtime"
                        value={totalOvertimeThisMonth}
                        max={20}
                        color="purple"
                        showPercentage
                      />
                      <ProgressBar 
                        label="Attendance"
                        value={attendance.filter(a => a.status === 'present' || a.summary?.status === 'present' || a.status === 'late').length}
                        max={22}
                        color="blue"
                        showPercentage
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* Attendance History */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-slate-800">Attendance History</h3>
                  <div className="flex items-center gap-2">
                    <select
                      value={selectedMonth}
                      onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
                      className="px-3 py-2 text-xs text-gray-500 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      {months.map((month, index) => (
                        <option key={month} value={index}>{month}</option>
                      ))}
                    </select>
                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                      className="px-3 py-2 text-xs text-gray-500 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      {years.map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                    <button 
                      onClick={() => refetchAttendance()}
                      className="p-2 hover:bg-slate-100 rounded-lg"
                    >
                      <FiRefreshCw className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>
                </div>

                {attendanceLoading ? (
                  <LoadingSpinner />
                ) : attendance.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Date</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Day</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Check In</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Check Out</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Break</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Hours</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Overtime</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {attendance.map((record) => {
                          const dateStr = record.workDate;
                          
                          // Get the first shift or find active shift
                          const firstShift = record.shifts && record.shifts[0];
                          const activeShift = record.shifts?.find(s => s.isCurrentShift) || firstShift;
                          
                          // Calculate totals from summary
                          const totalHours = record.summary?.totalHours || 0;
                          const regularHours = record.summary?.regularHours || 0;
                          const breakHours = record.summary?.breakHours || 0;
                          const overtimeHours = record.summary?.overtimeHours || 0;
                          const status = record.summary?.status || 'unknown';
                          
                          // For days with multiple shifts, show first shift times
                          // You might want to show range instead (earliest check-in to latest check-out)
                          const checkIn = activeShift?.checkIn || 
                                          (record.shifts && record.shifts.length > 0 ? 
                                            `${Math.min(...record.shifts.map(s => parseTimeToNumber(s.checkIn)))}:00` : '-');
                          const checkOut = activeShift?.checkOut || 
                                          (record.shifts && record.shifts.length > 0 && record.shifts.every(s => s.checkOut) ? 
                                            `${Math.max(...record.shifts.map(s => parseTimeToNumber(s.checkOut)))}:00` : '-');
                          
                          return (
                            <tr key={record.attendanceId} className="border-b border-slate-100 hover:bg-slate-50">
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {dateStr ? format(parseISO(dateStr), 'dd MMM yyyy') : '-'}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {dateStr ? format(parseISO(dateStr), 'EEEE') : '-'}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {checkIn || '-'}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {checkOut || '-'}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {breakHours ? `${breakHours.toFixed(1)}h` : '0h'}
                              </td>
                              <td className="py-3 px-4 text-xs font-medium text-slate-700">
                                {hoursToDuration(regularHours)}
                              </td>
                              <td className="py-3 px-4">
                                {overtimeHours > 0 ? (
                                  <span className="text-xs font-medium text-purple-600">
                                    +{overtimeHours.toFixed(1)}h
                                  </span>
                                ) : (
                                  <span className="text-xs text-slate-400">-</span>
                                )}
                              </td>
                              <td className="py-3 px-4">
                                <Badge status={status}>{status}</Badge>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <EmptyState
                    icon={FiClock}
                    title="No attendance records"
                    description="Your attendance records will appear here"
                  />
                )}
              </div>
              <BreakHistory shifts={attendance[0]?.shifts} />
            </motion.div>
          )}

          {/* Timesheet Tab */}
          {activeTab === 'timesheet' && (
            <motion.div variants={itemVariants} className="space-y-6">
              {/* Timesheet Header */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="text-sm font-semibold text-slate-800 mb-1">Weekly Timesheet</h3>
                    <p className="text-xs text-slate-400">
                      {timesheetData?.weekStart ? format(parseISO(timesheetData.weekStart), 'dd MMM yyyy') : format(selectedWeek, 'dd MMM yyyy')} - {timesheetData?.weekEnd ? format(parseISO(timesheetData.weekEnd), 'dd MMM yyyy') : format(endOfWeek(selectedWeek, { weekStartsOn: 1 }), 'dd MMM yyyy')}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => setSelectedWeek(subDays(selectedWeek, 7))}
                      className="p-2 hover:bg-slate-100 rounded-lg"
                    >
                      <FiChevronLeft className="w-4 h-4 text-slate-400" />
                    </button>
                    <button
                      onClick={() => setSelectedWeek(startOfWeek(new Date(), { weekStartsOn: 1 }))}
                      className="px-3 py-2 text-xs bg-slate-100 text-slate-600 rounded-lg hover:bg-slate-200 transition"
                    >
                      This Week
                    </button>
                    <button
                      onClick={() => setSelectedWeek(addDays(selectedWeek, 7))}
                      className="p-2 hover:bg-slate-100 rounded-lg"
                    >
                      <FiChevronRight className="w-4 h-4 text-slate-400" />
                    </button>
                    <button
                      onClick={downloadTimesheetPdf}
                      className="px-4 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition flex items-center gap-2"
                    >
                      <FiDownload className="w-4 h-4" />
                      Export PDF
                    </button>
                  </div>
                </div>
              </div>

              {/* Timesheet Grid */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                {timesheetLoading ? (
                  <LoadingSpinner />
                ) : timesheetData?.days ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Day</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Date</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Check In</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Check Out</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Break</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Regular</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Overtime</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Total</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {timesheetData.days.map((entry, index) => {
                          const entryDate = parseISO(entry.workDate);
                          const isWeekendDay = entry.isWeekend || entryDate.getDay() === 0 || entryDate.getDay() === 6;
                          
                          return (
                            <tr key={index} className={`border-b border-slate-100 hover:bg-slate-50 ${
                              isWeekendDay ? 'bg-purple-50/30' : ''
                            }`}>
                              <td className="py-3 px-4">
                                <span className={`text-xs font-medium ${
                                  isWeekendDay ? 'text-purple-600' : 'text-slate-700'
                                }`}>
                                  {entry.dayOfWeek}
                                </span>
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {format(entryDate, 'dd MMM yyyy')}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {entry.checkIn || '-'}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {entry.checkOut || '-'}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {entry.breakHours ? `${entry.breakHours}h` : '0h'}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {entry.regularHours || 0}h
                              </td>
                              <td className="py-3 px-4">
                                {entry.overtimeHours > 0 ? (
                                  <span className="text-xs font-medium text-purple-600">
                                    +{entry.overtimeHours}h
                                  </span>
                                ) : (
                                  <span className="text-xs text-slate-400">-</span>
                                )}
                              </td>
                              <td className="py-3 px-4 text-xs font-medium text-slate-700">
                                {entry.totalHours || 0}h
                              </td>
                              <td className="py-3 px-4">
                                {entry.checkIn ? (
                                  <Badge status={entry.status || 'present'}>{entry.status || 'present'}</Badge>
                                ) : (
                                  <span className="text-xs text-slate-400">
                                    {entry.isWeekend ? 'Weekend' : entry.isHoliday ? 'Holiday' : 'Absent'}
                                  </span>
                                )}
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                      <tfoot className="bg-slate-50">
                        <tr>
                          <td colSpan="5" className="py-3 px-4 text-xs font-medium text-slate-700">
                            Weekly Totals
                          </td>
                          <td className="py-3 px-4 text-xs font-medium text-slate-700">
                            {timesheetData.summary?.totalRegularHours?.toFixed(1) || '0.0'}h
                          </td>
                          <td className="py-3 px-4 text-xs font-medium text-purple-600">
                            +{timesheetData.summary?.totalOvertimeHours?.toFixed(1) || '0.0'}h
                          </td>
                          <td className="py-3 px-4 text-xs font-bold text-emerald-600">
                            {timesheetData.summary?.totalHours?.toFixed(1) || '0.0'}h
                          </td>
                          <td></td>
                        </tr>
                      </tfoot>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <p className="text-sm text-slate-500">No timesheet data available for this week</p>
                  </div>
                )}
              </div>

              {/* Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Total Hours</p>
                  <p className="text-lg font-bold text-slate-800">
                    {timesheetData?.summary?.totalHours?.toFixed(1) || '0.0'}h
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Regular Hours</p>
                  <p className="text-lg font-bold text-slate-800">
                    {timesheetData?.summary?.totalRegularHours?.toFixed(1) || '0.0'}h
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Overtime Hours</p>
                  <p className="text-lg font-bold text-purple-600">
                    {timesheetData?.summary?.totalOvertimeHours?.toFixed(1) || '0.0'}h
                  </p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Break Hours</p>
                  <p className="text-lg font-bold text-blue-600">
                    {timesheetData?.summary?.totalBreakHours?.toFixed(1) || '0.0'}h
                  </p>
                </div>
              </div>

              {/* Attendance Stats */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-3">
                  <p className="text-xxs text-slate-500 mb-1">Present</p>
                  <p className="text-sm font-bold text-emerald-600">{timesheetData?.summary?.daysPresent || 0} days</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-3">
                  <p className="text-xxs text-slate-500 mb-1">Absent</p>
                  <p className="text-sm font-bold text-red-600">{timesheetData?.summary?.daysAbsent || 0} days</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-3">
                  <p className="text-xxs text-slate-500 mb-1">Weekend</p>
                  <p className="text-sm font-bold text-purple-600">{timesheetData?.summary?.weekendDays || 0} days</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-3">
                  <p className="text-xxs text-slate-500 mb-1">Holiday</p>
                  <p className="text-sm font-bold text-blue-600">{timesheetData?.summary?.holidayDays || 0} days</p>
                </div>
              </div>
            </motion.div>
          )}

          {/* Leave Tab */}
          {activeTab === 'leave' && (
            <motion.div variants={itemVariants} className="space-y-6">
              {/* Leave Balance Cards */}
              <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
                {/* Annual Leave */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                      <FiSun className="w-5 h-5 text-emerald-600" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-700">Annual Leave</p>
                      <p className="text-xxs text-slate-400">{leaveBalance?.annual?.entitlement || 15} days entitlement</p>
                    </div>
                  </div>
                  
                  <ProgressBar 
                    label="Used" 
                    value={leaveBalance?.annual?.taken || 0} 
                    max={leaveBalance?.annual?.entitlement || 15} 
                    color="emerald"
                  />
                  
                  <div className="mt-3 flex justify-between items-center text-xs">
                    <span className="text-slate-500">Remaining:</span>
                    <span className="font-semibold text-emerald-600">{leaveBalance?.annual?.balance || 0} days</span>
                  </div>
                </div>

                {/* Sick Leave */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                      <FiHeart className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-700">Sick Leave</p>
                      <p className="text-xxs text-slate-400">{leaveBalance?.sick?.entitlement || 30} days entitlement</p>
                    </div>
                  </div>
                  
                  <ProgressBar 
                    label="Used" 
                    value={leaveBalance?.sick?.taken || 0} 
                    max={leaveBalance?.sick?.entitlement || 30} 
                    color="blue"
                  />
                  
                  <div className="mt-3 flex justify-between items-center text-xs">
                    <span className="text-slate-500">Remaining:</span>
                    <span className="font-semibold text-blue-600">{leaveBalance?.sick?.balance || 0} days</span>
                  </div>
                </div>

                {/* Family Responsibility */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                      <FiGift className="w-5 h-5 text-purple-600" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-700">Family Responsibility</p>
                      <p className="text-xxs text-slate-400">{leaveBalance?.family?.entitlement || 3} days entitlement</p>
                    </div>
                  </div>
                  
                  <ProgressBar 
                    label="Used" 
                    value={leaveBalance?.family?.taken || 0} 
                    max={leaveBalance?.family?.entitlement || 3} 
                    color="purple"
                  />
                  
                  <div className="mt-3 flex justify-between items-center text-xs">
                    <span className="text-slate-500">Remaining:</span>
                    <span className="font-semibold text-purple-600">{leaveBalance?.family?.balance || 0} days</span>
                  </div>
                </div>

                {/* Maternity Leave */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-pink-100 rounded-lg flex items-center justify-center">
                      <FiHeart className="w-5 h-5 text-pink-600" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-700">Maternity Leave</p>
                      <p className="text-xxs text-slate-400">{leaveBalance?.maternity?.entitlement || 120} days entitlement</p>
                    </div>
                  </div>
                  
                  <ProgressBar 
                    label="Used" 
                    value={leaveBalance?.maternity?.taken || 0} 
                    max={leaveBalance?.maternity?.entitlement || 120} 
                    color="pink"
                  />
                  
                  <div className="mt-3 flex justify-between items-center text-xs">
                    <span className="text-slate-500">Remaining:</span>
                    <span className="font-semibold text-pink-600">{leaveBalance?.maternity?.balance || 0} days</span>
                  </div>
                </div>

                {/* Paternity Leave */}
                <div className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center gap-3 mb-3">
                    <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                      <FiHeart className="w-5 h-5 text-indigo-600" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-slate-700">Paternity Leave</p>
                      <p className="text-xxs text-slate-400">{leaveBalance?.paternity?.entitlement || 10} days entitlement</p>
                    </div>
                  </div>
                  
                  <ProgressBar 
                    label="Used" 
                    value={leaveBalance?.paternity?.taken || 0} 
                    max={leaveBalance?.paternity?.entitlement || 10} 
                    color="indigo"
                  />
                  
                  <div className="mt-3 flex justify-between items-center text-xs">
                    <span className="text-slate-500">Remaining:</span>
                    <span className="font-semibold text-indigo-600">{leaveBalance?.paternity?.balance || 0} days</span>
                  </div>
                </div>
              </div>

              {/* Leave Requests */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                  <h3 className="text-sm font-semibold text-slate-800">Leave Requests</h3>
                  <div className="flex items-center gap-2">
                    <select
                      value={filterStatus}
                      onChange={(e) => setFilterStatus(e.target.value)}
                      className="px-3 py-2 text-xs text-gray-500 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      <option value="all">All Status</option>
                      <option value="pending">Pending</option>
                      <option value="approved">Approved</option>
                      <option value="rejected">Rejected</option>
                      <option value="cancelled">Cancelled</option>
                    </select>
                    <button
                      onClick={() => setShowLeaveModal(true)}
                      className="px-4 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition flex items-center gap-2"
                    >
                      <FiPlusCircle className="w-4 h-4" />
                      Apply Leave
                    </button>
                  </div>
                </div>

                {leavesLoading ? (
                  <LoadingSpinner />
                ) : filteredLeaves.length > 0 ? (
                  <div className="space-y-3">
                    {filteredLeaves.map((leave) => (
                      <div 
                        key={leave._id} 
                        className="flex items-center justify-between p-4 bg-slate-50 rounded-lg hover:bg-slate-100 transition cursor-pointer"
                        onClick={() => handleViewLeaveDetails(leave._id)}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${
                            leave.leaveType === 'annual' ? 'bg-emerald-100' :
                            leave.leaveType === 'sick' ? 'bg-blue-100' : 'bg-purple-100'
                          }`}>
                            {leave.leaveType === 'annual' && <FiSun className="w-5 h-5 text-emerald-600" />}
                            {leave.leaveType === 'sick' && <FiHeart className="w-5 h-5 text-blue-600" />}
                            {leave.leaveType === 'family' && <FiGift className="w-5 h-5 text-purple-600" />}
                          </div>
                          <div>
                            <div className="flex items-center gap-2 mb-1">
                              <p className="text-sm font-medium text-slate-800">
                                {leave.leaveType?.charAt(0).toUpperCase() + leave.leaveType?.slice(1) || 'Leave'} Leave
                              </p>
                              <Badge status={leave.status}>{leave.status}</Badge>
                            </div>
                            <p className="text-xs text-slate-500 mb-1">
                              {leave.startDate ? format(parseISO(leave.startDate), 'dd MMM yyyy') : ''} - {leave.endDate ? format(parseISO(leave.endDate), 'dd MMM yyyy') : ''}
                            </p>
                            <p className="text-xxs text-slate-400">
                              {leave.duration || 0} days • Applied {leave.createdAt ? format(parseISO(leave.createdAt), 'dd MMM yyyy') : ''}
                            </p>
                          </div>
                        </div>
                        {leave.status === 'pending' && (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              handleCancelLeave(leave._id);
                            }}
                            className="p-2 hover:bg-red-100 rounded-lg transition group"
                          >
                            <FiXCircle className="w-4 h-4 text-red-400 group-hover:text-red-600" />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <EmptyState
                    icon={FiCalendar}
                    title="No leave requests"
                    description="You haven't applied for any leave yet"
                    action={
                      <button
                        onClick={() => setShowLeaveModal(true)}
                        className="mt-4 px-4 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition"
                      >
                        Apply for Leave
                      </button>
                    }
                  />
                )}
              </div>
            </motion.div>
          )}

          {/* Overtime Tab */}
          {activeTab === 'overtime' && (
            <motion.div variants={itemVariants} className="space-y-6">
              {/* Overtime Summary */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Approved</p>
                  <p className="text-lg font-bold text-emerald-600">{approvedOvertime || 0}</p>
                  <p className="text-xxs text-slate-400">Ready for payout</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Pending</p>
                  <p className="text-lg font-bold text-amber-600">{pendingOvertime || 0}</p>
                  <p className="text-xxs text-slate-400">Awaiting approval</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Total Overtime</p>
                  <p className="text-lg font-bold text-purple-600">{totalOvertimeThisMonth.toFixed(1)}h</p>
                  <p className="text-xxs text-slate-400">This month</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Rate</p>
                  <p className="text-lg font-bold text-slate-800">1.5x</p>
                  <p className="text-xxs text-slate-400">Weekday rate</p>
                </div>
              </div>

              {/* Overtime Requests */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-semibold text-slate-800">Overtime History</h3>
                  <button
                    onClick={() => setShowOvertimeModal(true)}
                    className="px-4 py-2 bg-purple-600 text-white text-xs font-medium rounded-lg hover:bg-purple-700 transition flex items-center gap-2"
                  >
                    <FiPlusCircle className="w-4 h-4" />
                    Request Overtime
                  </button>
                </div>

                {overtimeLoading ? (
                  <LoadingSpinner />
                ) : overtime.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Date</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Day</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Start Time</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">End Time</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Hours</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Reason</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Status</th>
                        </tr>
                      </thead>
                      <tbody>
                        {overtime.map((record) => {
                          const dateStr = record.workDate || record.date;
                          const hours = record.hours || (record.minutes ? (record.minutes / 60).toFixed(1) : 0);
                          
                          return (
                            <tr key={record._id} className="border-b border-slate-100 hover:bg-slate-50">
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {dateStr ? format(parseISO(dateStr), 'dd MMM yyyy') : '-'}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {dateStr ? format(parseISO(dateStr), 'EEEE') : '-'}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {record.startTime || '-'}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {record.endTime || '-'}
                              </td>
                              <td className="py-3 px-4 text-xs font-medium text-purple-600">
                                {hours}h
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                {record.reason || '-'}
                              </td>
                              <td className="py-3 px-4">
                                <Badge status={record.status}>{record.status}</Badge>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <EmptyState
                    icon={FiTrendingUp}
                    title="No overtime records"
                    description="You haven't recorded any overtime yet"
                    action={
                      <button
                        onClick={() => setShowOvertimeModal(true)}
                        className="mt-4 px-4 py-2 bg-purple-600 text-white text-xs font-medium rounded-lg hover:bg-purple-700 transition"
                      >
                        Request Overtime
                      </button>
                    }
                  />
                )}
              </div>
            </motion.div>
          )}

          {/* Payslips Tab */}
          {activeTab === 'payslips' && (
            <motion.div variants={itemVariants}>
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                  <h3 className="text-sm font-semibold text-slate-800">Payslip History</h3>
                  <div className="flex items-center gap-2">
                    <div className="relative">
                      <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
                      <input
                        type="text"
                        placeholder="Search payslips..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="pl-9 pr-4 py-2 text-xs text-gray-500 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 w-48"
                      />
                    </div>
                    <select
                      value={selectedYear}
                      onChange={(e) => setSelectedYear(parseInt(e.target.value))}
                      className="px-3 py-2 text-xs text-gray-500 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
                    >
                      {years.map(year => (
                        <option key={year} value={year}>{year}</option>
                      ))}
                    </select>
                    <button 
                      onClick={() => refetchPayslips()}
                      className="p-2 hover:bg-slate-100 rounded-lg"
                    >
                      <FiRefreshCw className="w-4 h-4 text-slate-400" />
                    </button>
                  </div>
                </div>

                {payslipsLoading ? (
                  <LoadingSpinner />
                ) : filteredPayslips.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b border-slate-200">
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Period</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Gross</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Deductions</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Net</th>
                          <th className="text-left py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Status</th>
                          <th className="text-right py-3 px-4 text-xxs font-medium text-slate-500 uppercase">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredPayslips.map((payslip) => {
                          const startDate = payslip.period?.startDate || payslip.startDate;
                          const endDate = payslip.period?.endDate || payslip.endDate;
                          
                          return (
                            <tr 
                              key={payslip._id} 
                              className="border-b border-slate-100 hover:bg-slate-50 cursor-pointer"
                              onClick={() => {
                                setSelectedPayslip(payslip);
                                setShowPayslipModal(true);
                              }}
                            >
                              <td className="py-3 px-4">
                                <div className="text-xs font-medium text-slate-700">
                                  {startDate ? format(parseISO(startDate), 'MMMM yyyy') : 'Unknown'}
                                </div>
                                <div className="text-xxs text-slate-400">
                                  {startDate ? format(parseISO(startDate), 'dd MMM') : ''} - {endDate ? format(parseISO(endDate), 'dd MMM yyyy') : ''}
                                </div>
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                R{payslip.totals?.gross?.toLocaleString() || '0'}
                              </td>
                              <td className="py-3 px-4 text-xs text-slate-700">
                                R{payslip.totals?.deductions?.toLocaleString() || '0'}
                              </td>
                              <td className="py-3 px-4">
                                <span className="text-xs font-semibold text-emerald-600">
                                  R{payslip.totals?.net?.toLocaleString() || '0'}
                                </span>
                              </td>
                              <td className="py-3 px-4">
                                <Badge status="paid">Paid</Badge>
                              </td>
                              <td className="py-3 px-4 text-right">
                                <div className="flex items-center justify-end gap-2">
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      downloadPayslipPdf(payslip);
                                    }}
                                    className="p-1.5 hover:bg-slate-200 rounded-lg transition"
                                    title="Download"
                                  >
                                    <FiDownload className="w-4 h-4 text-slate-400" />
                                  </button>
                                  <button
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      setSelectedPayslip(payslip);
                                      setShowPayslipModal(true);
                                    }}
                                    className="p-1.5 hover:bg-slate-200 rounded-lg transition"
                                    title="View"
                                  >
                                    <FiEye className="w-4 h-4 text-slate-400" />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <EmptyState
                    icon={FiFileText}
                    title="No payslips found"
                    description="Your payslips will appear here once processed"
                  />
                )}
              </div>
            </motion.div>
          )}

          {/* Reports Tab */}
          {activeTab === 'reports' && (
            <motion.div variants={itemVariants} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Attendance Summary */}
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <h3 className="text-sm font-semibold text-slate-800 mb-4">Attendance Summary</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Present Days</span>
                      <span className="text-sm font-semibold text-emerald-600">
                        {attendance.filter(a => a.status === 'present' || a.summary?.status === 'present').length}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Late Days</span>
                      <span className="text-sm font-semibold text-amber-600">{lateDays}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Absent Days</span>
                      <span className="text-sm font-semibold text-red-600">{absentDays}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Early Departures</span>
                      <span className="text-sm font-semibold text-orange-600">{earlyDepartures}</span>
                    </div>
                  </div>
                </div>

                {/* Leave Summary */}
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <h3 className="text-sm font-semibold text-slate-800 mb-4">Leave Summary</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Annual Leave Used</span>
                      <span className="text-sm font-semibold text-emerald-600">{leaveBalance.annual?.taken || 0} days</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Sick Leave Used</span>
                      <span className="text-sm font-semibold text-blue-600">{leaveBalance.sick?.taken || 0} days</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Family Leave Used</span>
                      <span className="text-sm font-semibold text-purple-600">{leaveBalance.family?.taken || 0} days</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Pending Requests</span>
                      <span className="text-sm font-semibold text-amber-600">{pendingLeaves}</span>
                    </div>
                  </div>
                </div>

                {/* Overtime Summary */}
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <h3 className="text-sm font-semibold text-slate-800 mb-4">Overtime Summary</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Weekday Overtime</span>
                      <span className="text-sm font-semibold text-purple-600">
                        {overtime
                          .filter(o => {
                            const dateStr = o.workDate || o.date;
                            if (!dateStr) return false;
                            const date = parseISO(dateStr);
                            return date.getDay() !== 0 && date.getDay() !== 6;
                          })
                          .reduce((acc, curr) => {
                            const hours = curr.hours || (curr.minutes ? curr.minutes / 60 : 0);
                            return acc + hours;
                          }, 0)
                          .toFixed(1)}h
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Weekend Overtime</span>
                      <span className="text-sm font-semibold text-blue-600">
                        {overtime
                          .filter(o => {
                            const dateStr = o.workDate || o.date;
                            if (!dateStr) return false;
                            const date = parseISO(dateStr);
                            return date.getDay() === 0 || date.getDay() === 6;
                          })
                          .reduce((acc, curr) => {
                            const hours = curr.hours || (curr.minutes ? curr.minutes / 60 : 0);
                            return acc + hours;
                          }, 0)
                          .toFixed(1)}h
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Holiday Overtime</span>
                      <span className="text-sm font-semibold text-indigo-600">0h</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Total Overtime</span>
                      <span className="text-sm font-semibold text-emerald-600">{totalOvertimeThisMonth.toFixed(1)}h</span>
                    </div>
                  </div>
                </div>

                {/* Earnings Summary */}
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <h3 className="text-sm font-semibold text-slate-800 mb-4">Earnings Summary</h3>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Base Salary</span>
                      <span className="text-sm font-semibold text-slate-800">
                        R{payslips[0]?.totals?.gross?.toLocaleString() || '0'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Overtime Pay</span>
                      <span className="text-sm font-semibold text-purple-600">
                        R{(totalOvertimeThisMonth * 150).toLocaleString()}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Deductions</span>
                      <span className="text-sm font-semibold text-red-600">
                        R{payslips[0]?.totals?.deductions?.toLocaleString() || '0'}
                      </span>
                    </div>
                    <div className="flex justify-between items-center pt-2 border-t border-slate-200">
                      <span className="text-xs font-medium text-slate-700">Net Pay</span>
                      <span className="text-sm font-bold text-emerald-600">
                        R{payslips[0]?.totals?.net?.toLocaleString() || '0'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Export Options */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">Export Reports</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <button className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition text-center">
                    <FiFileText className="w-5 h-5 text-slate-400 mx-auto mb-2" />
                    <span className="text-xxs text-slate-600">Attendance Report</span>
                  </button>
                  <button className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition text-center">
                    <FiClock className="w-5 h-5 text-slate-400 mx-auto mb-2" />
                    <span className="text-xxs text-slate-600">Timesheet</span>
                  </button>
                  <button className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition text-center">
                    <FiTrendingUp className="w-5 h-5 text-slate-400 mx-auto mb-2" />
                    <span className="text-xxs text-slate-600">Overtime Report</span>
                  </button>
                  <button className="p-3 bg-slate-50 rounded-lg hover:bg-slate-100 transition text-center">
                    <FiCalendar className="w-5 h-5 text-slate-400 mx-auto mb-2" />
                    <span className="text-xxs text-slate-600">Leave Summary</span>
                  </button>
                </div>
              </div>
            </motion.div>
          )}

          {/* Documents Tab */}
          {activeTab === 'documents' && (
            <motion.div variants={itemVariants}>
              <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
                <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
                  <FiFolder className="w-10 h-10 text-slate-400" />
                </div>
                <h3 className="text-sm font-medium text-slate-700 mb-2">Documents Module</h3>
                <p className="text-xs text-slate-400">This section is coming soon. Check back later.</p>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* Apply Leave Modal */}
      <Modal isOpen={showLeaveModal} onClose={() => setShowLeaveModal(false)} title="Apply for Leave" size="lg">
        <form onSubmit={handleLeaveSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Leave Type *
            </label>
            <select
              required
              value={leaveForm.leaveType}
              onChange={(e) => setLeaveForm({...leaveForm, leaveType: e.target.value})}
              className="w-full px-4 py-2.5 text-sm text-gray-500 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            >
              <option value="annual">Annual Leave</option>
              <option value="sick">Sick Leave</option>
              <option value="family">Family Responsibility</option>
            </select>
          </div>

          <DateRangePicker
            startDate={leaveForm.startDate}
            endDate={leaveForm.endDate}
            onStartChange={(e) => setLeaveForm({...leaveForm, startDate: e.target.value})}
            onEndChange={(e) => setLeaveForm({...leaveForm, endDate: e.target.value})}
            label="Leave Period"
          />

          {leaveForm.startDate && leaveForm.endDate && (
            <div className="p-3 bg-emerald-50 rounded-lg">
              <p className="text-xs text-emerald-700">
                Duration: <span className="font-semibold">{differenceInDays(parseISO(leaveForm.endDate), parseISO(leaveForm.startDate)) + 1} days</span>
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Reason *
            </label>
            <textarea
              rows={4}
              required
              value={leaveForm.reason}
              onChange={(e) => setLeaveForm({...leaveForm, reason: e.target.value})}
              placeholder="Please provide a detailed reason for your leave request..."
              className="w-full px-4 py-2.5 text-sm text-gray-500 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setShowLeaveModal(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              disabled={applyForLeaveMutation.isLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-4 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-sm font-medium rounded-lg shadow-md hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {applyForLeaveMutation.isLoading ? (
                <>
                  <FiLoader className="animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <FiSend />
                  <span>Submit Request</span>
                </>
              )}
            </motion.button>
          </div>
        </form>
      </Modal>

      {/* Overtime Modal */}
      <Modal isOpen={showOvertimeModal} onClose={() => setShowOvertimeModal(false)} title="Request Overtime" size="md">
        <form onSubmit={handleOvertimeSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              required
              value={overtimeForm.workDate}
              onChange={(e) => setOvertimeForm({...overtimeForm, workDate: e.target.value})}
              max={format(new Date(), 'yyyy-MM-dd')}
              className="w-full px-4 py-2.5 text-sm text-gray-500 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <TimePicker
              label="Start Time *"
              value={overtimeForm.startTime}
              onChange={(e) => setOvertimeForm({...overtimeForm, startTime: e.target.value})}
            />
            <TimePicker
              label="End Time *"
              value={overtimeForm.endTime}
              onChange={(e) => setOvertimeForm({...overtimeForm, endTime: e.target.value})}
            />
          </div>

          {overtimeForm.startTime && overtimeForm.endTime && (
            <div className="p-3 bg-purple-50 rounded-lg">
              <p className="text-xs text-purple-700">
                Overtime Hours: <span className="font-semibold">
                  {calculateDuration(overtimeForm.startTime, overtimeForm.endTime).toFixed(1)} hours
                </span>
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Reason for Overtime *
            </label>
            <textarea
              rows={3}
              required
              value={overtimeForm.reason}
              onChange={(e) => setOvertimeForm({...overtimeForm, reason: e.target.value})}
              placeholder="Explain why overtime is needed..."
              className="w-full px-4 py-2.5 text-sm text-gray-500 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setShowOvertimeModal(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              disabled={requestOvertimeMutation.isLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-4 py-2 bg-linear-to-r from-purple-600 to-indigo-600 text-white text-sm font-medium rounded-lg shadow-md hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {requestOvertimeMutation.isLoading ? (
                <>
                  <FiLoader className="animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <FiTrendingUp />
                  <span>Submit Request</span>
                </>
              )}
            </motion.button>
          </div>
        </form>
      </Modal>

      {/* Manual Entry Modal */}
      <Modal isOpen={showManualEntryModal} onClose={() => setShowManualEntryModal(false)} title="Manual Time Entry" size="md">
        <form onSubmit={handleManualEntrySubmit} className="space-y-4">
          <div className="p-3 bg-amber-50 rounded-lg mb-4">
            <p className="text-xs text-amber-700 flex items-start gap-2">
              <FiInfo className="w-4 h-4 shrink-0 mt-0.5" />
              <span>Manual entries require approval from your supervisor. Please provide accurate information.</span>
            </p>
          </div>

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Date *
            </label>
            <input
              type="date"
              required
              value={manualEntryForm.workDate}
              onChange={(e) => setManualEntryForm({...manualEntryForm, workDate: e.target.value})}
              max={format(new Date(), 'yyyy-MM-dd')}
              className="w-full px-4 py-2.5 text-sm text-gray-500 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <TimePicker
              label="Check In Time *"
              value={manualEntryForm.checkIn}
              onChange={(e) => setManualEntryForm({...manualEntryForm, checkIn: e.target.value})}
            />
            <TimePicker
              label="Check Out Time *"
              value={manualEntryForm.checkOut}
              onChange={(e) => setManualEntryForm({...manualEntryForm, checkOut: e.target.value})}
            />
          </div>

          {manualEntryForm.checkIn && manualEntryForm.checkOut && (
            <div className="p-3 bg-blue-50 rounded-lg">
              <p className="text-xs text-blue-700">
                Total Hours: <span className="font-semibold">
                  {calculateDuration(manualEntryForm.checkIn, manualEntryForm.checkOut).toFixed(1)} hours
                </span>
              </p>
            </div>
          )}

          <div>
            <label className="block text-xs font-medium text-slate-700 mb-2">
              Reason for Manual Entry *
            </label>
            <textarea
              rows={3}
              required
              value={manualEntryForm.reason}
              onChange={(e) => setManualEntryForm({...manualEntryForm, reason: e.target.value})}
              placeholder="Explain why you need to manually enter this time..."
              className="w-full px-4 py-2.5 text-sm text-gray-500 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 resize-none"
            />
          </div>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
            <button
              type="button"
              onClick={() => setShowManualEntryModal(false)}
              className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
            >
              Cancel
            </button>
            <motion.button
              type="submit"
              disabled={manualEntryMutation.isLoading}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              className="px-4 py-2 bg-gradient-to-r from-blue-600 to-indigo-600 text-white text-sm font-medium rounded-lg shadow-md hover:shadow-lg transition-all disabled:opacity-50 flex items-center gap-2"
            >
              {manualEntryMutation.isLoading ? (
                <>
                  <FiLoader className="animate-spin" />
                  <span>Submitting...</span>
                </>
              ) : (
                <>
                  <FiEdit2 />
                  <span>Submit for Approval</span>
                </>
              )}
            </motion.button>
          </div>
        </form>
      </Modal>

      {/* Leave Details Modal */}
      <Modal isOpen={showLeaveDetailsModal} onClose={() => setShowLeaveDetailsModal(false)} title="Leave Request Details" size="md">
        {selectedLeave && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <Badge status={selectedLeave.status}>{selectedLeave.status}</Badge>
              <p className="text-xxs text-slate-400">
                Applied on {selectedLeave.createdAt ? format(parseISO(selectedLeave.createdAt), 'dd MMM yyyy') : ''}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xxs text-slate-500 mb-1">Leave Type</p>
                <p className="text-sm font-medium text-slate-800 capitalize">{selectedLeave.leaveType || 'N/A'}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xxs text-slate-500 mb-1">Duration</p>
                <p className="text-sm font-medium text-slate-800">{selectedLeave.duration || 0} days</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xxs text-slate-500 mb-1">Start Date</p>
                <p className="text-sm font-medium text-slate-800">
                  {selectedLeave.startDate ? format(parseISO(selectedLeave.startDate), 'dd MMM yyyy') : 'N/A'}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xxs text-slate-500 mb-1">End Date</p>
                <p className="text-sm font-medium text-slate-800">
                  {selectedLeave.endDate ? format(parseISO(selectedLeave.endDate), 'dd MMM yyyy') : 'N/A'}
                </p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xxs text-slate-500 mb-1">Reason</p>
              <p className="text-sm text-slate-700">{selectedLeave.reason || 'N/A'}</p>
            </div>

            {selectedLeave.approvedBy && (
              <div className="p-3 bg-emerald-50 rounded-lg">
                <p className="text-xxs text-emerald-600 mb-1">Approved By</p>
                <p className="text-sm font-medium text-emerald-700">
                  {selectedLeave.approvedBy.firstName} {selectedLeave.approvedBy.lastName}
                </p>
                {selectedLeave.approvedAt && (
                  <p className="text-xxs text-emerald-500 mt-1">
                    on {format(parseISO(selectedLeave.approvedAt), 'dd MMM yyyy')}
                  </p>
                )}
              </div>
            )}

            {selectedLeave.rejectionReason && (
              <div className="p-3 bg-red-50 rounded-lg">
                <p className="text-xxs text-red-600 mb-1">Rejection Reason</p>
                <p className="text-sm text-red-700">{selectedLeave.rejectionReason}</p>
              </div>
            )}

            {selectedLeave.status === 'pending' && (
              <div className="pt-4 border-t border-slate-200">
                <button
                  onClick={() => {
                    handleCancelLeave(selectedLeave._id);
                    setShowLeaveDetailsModal(false);
                  }}
                  className="w-full px-4 py-2 bg-red-600 text-white text-sm font-medium rounded-lg hover:bg-red-700 transition"
                >
                  Cancel Request
                </button>
              </div>
            )}
          </div>
        )}
      </Modal>

      {/* Payslip Details Modal */}
      <Modal isOpen={showPayslipModal} onClose={() => setShowPayslipModal(false)} title="Payslip Details" size="lg">
        {selectedPayslip && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-semibold text-slate-800">
                {selectedPayslip.period?.startDate ? format(parseISO(selectedPayslip.period.startDate), 'MMMM yyyy') : 'Payslip Details'}
              </h4>
              <Badge status="paid">Paid</Badge>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xxs text-slate-500 mb-1">Payment Date</p>
              <p className="text-sm font-medium text-slate-800">
                {selectedPayslip.paymentDate ? format(parseISO(selectedPayslip.paymentDate), 'dd MMM yyyy') : 'N/A'}
              </p>
            </div>

            <div>
              <h5 className="text-xs font-medium text-slate-700 mb-2">Earnings</h5>
              <div className="space-y-2">
                {(selectedPayslip.earnings || []).length > 0 ? (
                  selectedPayslip.earnings.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                      <span className="text-xs text-slate-600">{item.type || 'Earnings'}</span>
                      <span className="text-xs font-medium text-slate-800">R{Number(item.amount || 0).toFixed(2)}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 text-center py-2">No earnings data</p>
                )}
              </div>
            </div>

            <div>
              <h5 className="text-xs font-medium text-slate-700 mb-2">Deductions</h5>
              <div className="space-y-2">
                {(selectedPayslip.deductions || []).length > 0 ? (
                  selectedPayslip.deductions.map((item, index) => (
                    <div key={index} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                      <span className="text-xs text-slate-600">{item.type || 'Deductions'}</span>
                      <span className="text-xs font-medium text-red-600">-R{Number(item.amount || 0).toFixed(2)}</span>
                    </div>
                  ))
                ) : (
                  <p className="text-xs text-slate-400 text-center py-2">No deductions data</p>
                )}
              </div>
            </div>

            <div className="pt-4 border-t border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Gross Pay</span>
                <span className="text-sm font-medium text-slate-800">R{Number(selectedPayslip.totals?.gross || 0).toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-xs text-slate-500">Total Deductions</span>
                <span className="text-sm font-medium text-red-600">-R{Number(selectedPayslip.totals?.deductions || 0).toFixed(2)}</span>
              </div>
              <div className="flex items-center justify-between pt-2">
                <span className="text-sm font-semibold text-slate-800">Net Pay</span>
                <span className="text-lg font-bold text-emerald-600">R{Number(selectedPayslip.totals?.net || 0).toFixed(2)}</span>
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 pt-4 border-t border-slate-200">
              <button
                onClick={() => downloadPayslipPdf(selectedPayslip)}
                className="px-4 py-2 bg-emerald-600 text-white text-sm font-medium rounded-lg hover:bg-emerald-700 transition flex items-center gap-2"
              >
                <FiDownload className="w-4 h-4" />
                Download PDF
              </button>
            </div>
          </div>
        )}
      </Modal>
    </motion.div>
  );
};

export default EmployeePortal;