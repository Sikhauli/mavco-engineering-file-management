import React, { useState, useMemo, useCallback, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { 
  LEAVE_ENDPOINTS, 
  ATTENDANCE_ENDPOINTS, 
  USER_ENDPOINTS,
  API, 
  getAxiosError 
} from '../../helpers/constants';
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { motion, AnimatePresence } from 'framer-motion';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';
import { 
  format, 
  parseISO, 
  differenceInDays, 
  startOfMonth, 
  endOfMonth, 
  eachDayOfInterval,
  isToday,
  isYesterday,
  isThisWeek,
  subDays,
  addDays
} from 'date-fns';

import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// Icons
import {
  FiUser, FiCalendar, FiClock, FiSave,
  FiDownload, FiSend, FiCheckCircle, FiXCircle, FiFileText,
  FiHome, FiAward, FiBell, FiChevronRight, FiGift,
  FiSun, FiSearch, FiX, FiLoader, FiFolder, FiHelpCircle,
  FiInfo, FiEdit2, FiRefreshCw, FiPlusCircle,
  FiBarChart2, FiTrendingUp, FiAlertCircle, FiEye, FiHeart,
  FiChevronLeft, FiCoffee, FiGrid, FiPlay, FiPause,
  FiUsers, FiSettings, FiLogOut, FiFilter, FiPrinter,
  FiMail, FiPhone, FiMapPin, FiBriefcase, FiStar,
  FiThumbsUp, FiThumbsDown, FiUserCheck, FiUserX,
  FiShield, FiList,
  FiCopy, FiUpload, FiCamera, FiImage, FiPaperclip,
  FiArchive, FiDatabase, FiPieChart, FiActivity,
  FiCheckSquare, FiSquare, FiUserPlus,
  FiChevronDown, FiChevronUp, FiMoreVertical, FiMinusCircle,
  FiAlertTriangle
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

const tableRowVariants = {
  hidden: { opacity: 0, x: -20 },
  visible: (i) => ({
    opacity: 1,
    x: 0,
    transition: { delay: i * 0.03, duration: 0.3 }
  })
};

const modalVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { opacity: 1, scale: 1 },
  exit: { opacity: 0, scale: 0.95 }
};

// Reusable Components
const LoadingSpinner = ({ size = 'md' }) => {
  const sizes = {
    sm: 'w-4 h-4',
    md: 'w-8 h-8',
    lg: 'w-12 h-12'
  };
  return (
    <div className="flex justify-center items-center">
      <motion.div
        animate={{ rotate: 360 }}
        transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
      >
        <FiLoader className={`${sizes[size]} text-emerald-600`} />
      </motion.div>
    </div>
  );
};

const EmptyState = ({ icon: Icon, title, description, action }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.9 }}
    animate={{ opacity: 1, scale: 1 }}
    className="text-center py-12"
  >
    <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-4">
      <Icon className="w-10 h-10 text-slate-400" />
    </div>
    <h3 className="text-sm font-medium text-slate-700 mb-2">{title}</h3>
    <p className="text-xs text-slate-400 mb-4">{description}</p>
    {action && (
      <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
        {action}
      </motion.div>
    )}
  </motion.div>
);

const Badge = ({ status, children, variant = 'default' }) => {
  const variants = {
    default: {
      approved: 'bg-emerald-100 text-emerald-700',
      pending: 'bg-amber-100 text-amber-700',
      rejected: 'bg-red-100 text-red-700',
      cancelled: 'bg-slate-100 text-slate-700',
      paid: 'bg-emerald-100 text-emerald-700',
      overtime: 'bg-purple-100 text-purple-700',
      present: 'bg-green-100 text-green-700',
      absent: 'bg-red-100 text-red-700',
      late: 'bg-orange-100 text-orange-700',
      on_break: 'bg-blue-100 text-blue-700',
      active: 'bg-green-100 text-green-700',
      inactive: 'bg-slate-100 text-slate-700',
    },
    gradient: {
      approved: 'bg-gradient-to-r from-emerald-500 to-teal-500 text-white',
      pending: 'bg-gradient-to-r from-amber-500 to-orange-500 text-white',
      rejected: 'bg-gradient-to-r from-red-500 to-pink-500 text-white',
      present: 'bg-gradient-to-r from-green-500 to-emerald-500 text-white',
      absent: 'bg-gradient-to-r from-red-500 to-rose-500 text-white',
      late: 'bg-gradient-to-r from-orange-500 to-amber-500 text-white',
    }
  };

  return (
    <motion.span
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      className={`inline-flex items-center px-2 py-1 text-xxs font-medium rounded-full ${
        variants[variant][status] || variants.default.pending
      }`}
    >
      {children}
    </motion.span>
  );
};

const StatCard = ({ icon: Icon, label, value, subValue, color = "emerald", trend, onClick, loading }) => {
  const colors = {
    emerald: { bg: "bg-emerald-50", text: "text-emerald-600", icon: "text-emerald-500" },
    blue: { bg: "bg-blue-50", text: "text-blue-600", icon: "text-blue-500" },
    purple: { bg: "bg-purple-50", text: "text-purple-600", icon: "text-purple-500" },
    amber: { bg: "bg-amber-50", text: "text-amber-600", icon: "text-amber-500" },
    red: { bg: "bg-red-50", text: "text-red-600", icon: "text-red-500" },
    indigo: { bg: "bg-indigo-50", text: "text-indigo-600", icon: "text-indigo-500" },
  };
  const theme = colors[color] || colors.emerald;

  return (
    <motion.div 
      variants={itemVariants}
      whileHover={onClick ? { y: -2 } : {}}
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-md transition-all ${onClick ? 'cursor-pointer' : ''} ${loading ? 'animate-pulse' : ''}`}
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
          <p className="text-xl font-bold text-slate-800">{loading ? '...' : value}</p>
          {subValue && <span className="text-xxs text-slate-400">{loading ? '' : subValue}</span>}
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
    slate: "bg-slate-50 text-slate-600 hover:bg-slate-100",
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

const ActivityItem = ({ icon: Icon, title, description, time, status, statusColor = "emerald", onClick, avatar, badge }) => {
  const statusColors = {
    emerald: "bg-emerald-100 text-emerald-600",
    red: "bg-red-100 text-red-600",
    amber: "bg-amber-100 text-amber-600",
    blue: "bg-blue-100 text-blue-600",
    purple: "bg-purple-100 text-purple-600",
    green: "bg-green-100 text-green-600",
  };
  const theme = statusColors[statusColor] || statusColors.emerald;

  return (
    <motion.div 
      whileHover={{ x: 2 }}
      onClick={onClick}
      className={`flex items-start gap-3 p-3 hover:bg-slate-50 rounded-lg transition-all ${onClick ? 'cursor-pointer' : ''}`}
    >
      {avatar ? (
        <div className="w-8 h-8 rounded-lg overflow-hidden flex-shrink-0">
          <img src={avatar} alt="" className="w-full h-full object-cover" />
        </div>
      ) : (
        <div className={`w-8 h-8 ${theme} rounded-lg flex items-center justify-center flex-shrink-0`}>
          <Icon className="w-4 h-4" />
        </div>
      )}
      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between">
          <p className="text-xs font-medium text-slate-800">{title}</p>
          {badge ? badge : status && <Badge status={status}>{status}</Badge>}
        </div>
        <p className="text-xxs text-slate-500 mt-0.5">{description}</p>
        <p className="text-xxs text-slate-400 mt-1">{time}</p>
      </div>
    </motion.div>
  );
};

const ProgressBar = ({ label, value, max, color = "emerald", showPercentage = false, animate = true }) => {
  const safeValue = value || 0;
  const safeMax = max || 1;
  const percentage = Math.min((safeValue / safeMax) * 100, 100);
  const colors = {
    emerald: "bg-emerald-500",
    blue: "bg-blue-500",
    purple: "bg-purple-500",
    amber: "bg-amber-500",
    red: "bg-red-500",
  };

  return (
    <div>
      {label && (
        <div className="flex items-center justify-between mb-1">
          <span className="text-xxs font-medium text-slate-700">{label}</span>
          <span className="text-xxs text-slate-500">{safeValue}/{safeMax} {showPercentage && `(${Math.round(percentage)}%)`}</span>
        </div>
      )}
      <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
        <motion.div 
          initial={animate ? { width: 0 } : { width: `${percentage}%` }}
          animate={{ width: `${percentage}%` }}
          transition={{ duration: 0.5 }}
          className={`h-full ${colors[color]} rounded-full`}
        />
      </div>
    </div>
  );
};

const Modal = ({ isOpen, onClose, title, children, size = 'md', showClose = true }) => {
  const sizes = {
    sm: 'max-w-md',
    md: 'max-w-lg',
    lg: 'max-w-2xl',
    xl: 'max-w-4xl',
    '2xl': 'max-w-6xl',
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
            {showClose && (
              <motion.button
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={onClose}
                className="p-1.5 hover:bg-slate-100 rounded-lg transition"
              >
                <FiX className="w-4 h-4 text-slate-400" />
              </motion.button>
            )}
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

const SearchFilterBar = ({ 
  searchPlaceholder = "Search...", 
  searchValue, 
  onSearchChange,
  filters = [],
  onRefresh,
  onExport,
  exportOptions = []
}) => (
  <motion.div 
    initial={{ y: -10, opacity: 0 }}
    animate={{ y: 0, opacity: 1 }}
    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4"
  >
    <div className="flex-1 flex items-center gap-2">
      <div className="relative flex-1 max-w-md">
        <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-4 h-4 text-slate-400" />
        <input
          type="text"
          placeholder={searchPlaceholder}
          value={searchValue}
          onChange={onSearchChange}
          className="pl-9 pr-4 py-2 text-xs text-gray-500 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500 w-full"
        />
      </div>
      {filters.map((filter, index) => (
        <select
          key={index}
          value={filter.value}
          onChange={(e) => filter.onChange(e.target.value)}
          className="px-3 py-2 text-xs text-gray-500 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20"
        >
          {filter.options.map(option => (
            <option key={option.value} value={option.value}>{option.label}</option>
          ))}
        </select>
      ))}
    </div>
    <div className="flex items-center gap-2">
      {onRefresh && (
        <motion.button
          whileHover={{ rotate: 180 }}
          whileTap={{ scale: 0.9 }}
          onClick={onRefresh}
          className="p-2 hover:bg-slate-100 rounded-lg transition"
          title="Refresh"
        >
          <FiRefreshCw className="w-4 h-4 text-slate-400" />
        </motion.button>
      )}
      {onExport && (
        <div className="relative group">
          <motion.button
            whileHover={{ scale: 1.02 }}
            whileTap={{ scale: 0.98 }}
            onClick={onExport}
            className="px-3 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition flex items-center gap-2"
          >
            <FiDownload className="w-4 h-4" />
            Export
          </motion.button>
          {exportOptions.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="absolute right-0 mt-2 w-48 bg-white rounded-lg shadow-lg border border-slate-200 hidden group-hover:block z-10"
            >
              {exportOptions.map((option, index) => (
                <button
                  key={index}
                  onClick={option.onClick}
                  className="w-full px-4 py-2 text-left text-xs hover:bg-slate-50 first:rounded-t-lg last:rounded-b-lg"
                >
                  {option.label}
                </button>
              ))}
            </motion.div>
          )}
        </div>
      )}
    </div>
  </motion.div>
);

// Enhanced DataTable with XS font sizing and Weekly Attendance View
const DataTable = ({ 
  columns, 
  data, 
  loading, 
  onRowClick,
  selectable,
  selectedRows,
  onSelectAll,
  onSelectRow,
  emptyState,
  footer,
  title,
  subtitle,
  actions,
  viewMode = 'standard', // 'standard' | 'weekly'
  weekData = null, // For weekly view: { weekStart: '2024-03-04', days: ['Mon','Tue','Wed','Thu','Fri'] }
  onDayClick = null // Callback for day cell clicks
}) => {
  const [expandedRows, setExpandedRows] = useState([]);
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });

  // Extract actual data array from nested API response
  const extractData = (rawData) => {
    if (!rawData) return [];
    // Handle nested API response structure: { success: true, data: { attendance: [...] } }
    if (rawData.data?.attendance) return rawData.data.attendance;
    if (rawData.data?.data?.attendance) return rawData.data.data.attendance;
    if (rawData.attendance) return rawData.attendance;
    if (Array.isArray(rawData)) return rawData;
    return [];
  };

  const tableData = extractData(data);

  const toggleRow = (rowId) => {
    setExpandedRows(prev => 
      prev.includes(rowId) 
        ? prev.filter(id => id !== rowId)
        : [...prev, rowId]
    );
  };

  const sortedData = useMemo(() => {
    if (!sortConfig.key) return tableData;
    
    return [...tableData].sort((a, b) => {
      if (a[sortConfig.key] < b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? -1 : 1;
      }
      if (a[sortConfig.key] > b[sortConfig.key]) {
        return sortConfig.direction === 'asc' ? 1 : -1;
      }
      return 0;
    });
  }, [tableData, sortConfig]);

  // Weekly view: Group data by employee and show Mon-Fri
  const weeklyData = useMemo(() => {
    if (viewMode !== 'weekly' || !weekData || !tableData.length) return null;
    
    // Group by employee ID
    const grouped = tableData.reduce((acc, record) => {
      const empId = record.employee?._id || record.employeeId || record.id;
      if (!empId) return acc;
      
      if (!acc[empId]) {
        acc[empId] = {
          employee: record.employee,
          days: { Mon: null, Tue: null, Wed: null, Thu: null, Fri: null }
        };
      }
      
      // Map dayOfWeek to our day keys (handle both "Tuesday" and "Tue" formats)
      const dayMapping = {
        'Monday': 'Mon', 'Mon': 'Mon',
        'Tuesday': 'Tue', 'Tue': 'Tue',
        'Wednesday': 'Wed', 'Wed': 'Wed',
        'Thursday': 'Thu', 'Thu': 'Thu',
        'Friday': 'Fri', 'Fri': 'Fri'
      };
      
      const rawDay = record.dayOfWeek || record.day;
      const dayName = dayMapping[rawDay];
      
      if (dayName && acc[empId].days.hasOwnProperty(dayName)) {
        acc[empId].days[dayName] = {
          ...record,
          status: record.summary?.status || record.status || 'present'
        };
      }
      return acc;
    }, {});
    
    return Object.values(grouped);
  }, [tableData, viewMode, weekData]);

  if (loading) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-8">
        <LoadingSpinner />
      </div>
    );
  }

  if (!tableData || tableData.length === 0) {
    return emptyState || (
      <div className="bg-white rounded-xl border border-slate-200 p-8">
        <EmptyState
          icon={FiDatabase}
          title="No data available"
          description="There are no records to display at this time."
        />
      </div>
    );
  }

  // Render Weekly Attendance View
  if (viewMode === 'weekly' && weekData) {
    return (
      <motion.div 
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="bg-white rounded-xl border border-slate-200 overflow-hidden"
      >
        {(title || subtitle || actions) && (
          <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/50">
            <div className="flex items-center justify-between">
              <div>
                {title && <h3 className="text-xs font-semibold text-slate-800">{title}</h3>}
                {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
              </div>
              {actions && (
                <div className="flex items-center gap-2">
                  {actions}
                </div>
              )}
            </div>
          </div>
        )}

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50/50">
                {selectable && (
                  <th className="py-2 px-3 w-8">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={onSelectAll}
                      className="text-slate-400 hover:text-emerald-600 transition"
                    >
                      {selectedRows?.length === tableData.length ? (
                        <FiCheckSquare className="w-3.5 h-3.5" />
                      ) : (
                        <FiSquare className="w-3.5 h-3.5" />
                      )}
                    </motion.button>
                  </th>
                )}
                <th className="py-2 px-3 text-left min-w-[140px]">
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Employee</span>
                </th>
                {weekData.days.map((day, index) => (
                  <th key={day} className="py-2 px-2 text-center w-14">
                    <div className="flex flex-col items-center">
                      <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">{day}</span>
                      {weekData.weekStart && (
                        <span className="text-[10px] text-slate-400">
                          {format(addDays(parseISO(weekData.weekStart), index), 'dd')}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
                <th className="py-2 px-3 text-center w-16">
                  <span className="text-xs font-medium text-slate-500 uppercase tracking-wider">Total</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {weeklyData.map((row, rowIndex) => (
                <motion.tr
                  key={row.employee?._id || rowIndex}
                  custom={rowIndex}
                  variants={tableRowVariants}
                  whileHover={{ backgroundColor: '#f8fafc' }}
                  className="border-b border-slate-100 transition-colors"
                >
                  {selectable && (
                    <td className="py-2 px-3">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectRow?.(row);
                        }}
                        className="text-slate-400 hover:text-emerald-600 transition"
                      >
                        {selectedRows?.some(r => (r.employee?._id) === (row.employee?._id)) ? (
                          <FiCheckSquare className="w-3.5 h-3.5" />
                        ) : (
                          <FiSquare className="w-3.5 h-3.5" />
                        )}
                      </motion.button>
                    </td>
                  )}
                  <td className="py-2 px-3">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 bg-slate-200 rounded-lg overflow-hidden shrink-0">
                        {row.employee?.profileImage ? (
                          <img src={row.employee.profileImage} alt="" className="w-full h-full object-cover" />
                        ) : (
                          <FiUser className="w-3.5 h-3.5 text-slate-400 m-1.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-medium text-slate-700 truncate capitalize">
                          {row.employee?.firstName} {row.employee?.lastName}
                        </p>
                        <p className="text-[10px] text-slate-400">{row.employee?.employeeNumber}</p>
                      </div>
                    </div>
                  </td>
                  {weekData.days.map((day) => {
                    const dayRecord = row.days[day];
                    const status = dayRecord?.summary?.status || dayRecord?.status || 'absent';
                    const isPresent = status === 'present' || status === 'present (active)';
                    const isLate = status === 'late';
                    const isAbsent = status === 'absent';
                    const isOnLeave = status === 'on_leave' || status === 'leave';
                    
                    return (
                      <td key={day} className="py-2 px-2">
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            onDayClick?.(dayRecord, day, row.employee);
                          }}
                          className="w-full flex justify-center"
                          disabled={!dayRecord}
                          title={dayRecord ? `${day}: ${status} (${dayRecord.shifts || 0} shifts)` : `${day}: No record`}
                        >
                          {dayRecord ? (
                            <div className={`
                              w-7 h-7 rounded-lg flex items-center justify-center transition-colors
                              ${isPresent ? 'bg-emerald-100 text-emerald-600' : ''}
                              ${isLate ? 'bg-amber-100 text-amber-600' : ''}
                              ${isAbsent ? 'bg-red-100 text-red-600' : ''}
                              ${isOnLeave ? 'bg-blue-100 text-blue-600' : ''}
                              ${!isPresent && !isLate && !isAbsent && !isOnLeave ? 'bg-slate-100 text-slate-400' : ''}
                            `}>
                              {isPresent && <FiCheckCircle className="w-3.5 h-3.5" />}
                              {isLate && <FiClock className="w-3.5 h-3.5" />}
                              {isAbsent && <FiXCircle className="w-3.5 h-3.5" />}
                              {isOnLeave && <FiCalendar className="w-3.5 h-3.5" />}
                              {!isPresent && !isLate && !isAbsent && !isOnLeave && <FiMinusCircle className="w-3.5 h-3.5" />}
                            </div>
                          ) : (
                            <div className="w-7 h-7 rounded-lg bg-slate-50 border border-slate-100 flex items-center justify-center">
                              <span className="text-[10px] text-slate-300">-</span>
                            </div>
                          )}
                        </motion.button>
                      </td>
                    );
                  })}
                  <td className="py-2 px-3 text-center">
                    <span className="text-xs font-semibold text-slate-700">
                      {Object.values(row.days).filter(d => {
                        const s = d?.summary?.status || d?.status;
                        return s === 'present' || s === 'present (active)';
                      }).length}/5
                    </span>
                  </td>
                </motion.tr>
              ))}
            </tbody>
            {footer && (
              <tfoot className="bg-slate-50 border-t border-slate-200">
                <tr>
                  {selectable && <td className="py-2 px-3"></td>}
                  <td className="py-2 px-3 text-xs font-medium text-slate-600">Weekly Summary</td>
                  {weekData.days.map((day) => {
                    const dayTotal = weeklyData.reduce((acc, row) => {
                      const record = row.days[day];
                      const status = record?.summary?.status || record?.status;
                      return acc + (status === 'present' || status === 'present (active)' ? 1 : 0);
                    }, 0);
                    return (
                      <td key={day} className="py-2 px-2 text-center">
                        <span className="text-xs font-medium text-slate-600">{dayTotal}</span>
                      </td>
                    );
                  })}
                  <td className="py-2 px-3 text-center">
                    <span className="text-xs font-semibold text-emerald-600">
                      {weeklyData.reduce((acc, row) => acc + Object.values(row.days).filter(d => {
                        const s = d?.summary?.status || d?.status;
                        return s === 'present' || s === 'present (active)';
                      }).length, 0)}
                    </span>
                  </td>
                </tr>
              </tfoot>
            )}
          </table>
        </div>
      </motion.div>
    );
  }

  // Standard View (Original with XS font sizing)
  return (
    <motion.div 
      variants={containerVariants}
      initial="hidden"
      animate="visible"
      className="bg-white rounded-xl border border-slate-200 overflow-hidden"
    >
      {(title || subtitle || actions) && (
        <div className="px-4 py-3 border-b border-slate-200 bg-slate-50/50">
          <div className="flex items-center justify-between">
            <div>
              {title && <h3 className="text-xs font-semibold text-slate-800">{title}</h3>}
              {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
            </div>
            {actions && (
              <div className="flex items-center gap-2">
                {actions}
              </div>
            )}
          </div>
        </div>
      )}

      <div className="overflow-x-auto">
        <table className="w-full">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/50">
              {selectable && (
                <th className="py-2 px-3 w-8">
                  <motion.button
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.9 }}
                    onClick={onSelectAll}
                    className="text-slate-400 hover:text-emerald-600 transition"
                  >
                    {selectedRows?.length === tableData.length ? (
                      <FiCheckSquare className="w-3.5 h-3.5" />
                    ) : (
                      <FiSquare className="w-3.5 h-3.5" />
                    )}
                  </motion.button>
                </th>
              )}
              <th className="py-2 px-3 w-8">
                {/* Expand/collapse column */}
              </th>
              {columns.map((column, index) => (
                <th
                  key={index}
                  className={`py-2 px-3 text-xs font-medium text-slate-500 uppercase tracking-wider ${
                    column.align === 'right' ? 'text-right' : 'text-left'
                  } ${column.sortable ? 'cursor-pointer hover:text-emerald-600' : ''}`}
                  onClick={() => {
                    if (column.sortable) {
                      setSortConfig({
                        key: column.field,
                        direction: 
                          sortConfig.key === column.field && sortConfig.direction === 'asc' 
                            ? 'desc' 
                            : 'asc'
                      });
                    }
                  }}
                >
                  <div className="flex items-center gap-1">
                    {column.label}
                    {column.sortable && sortConfig.key === column.field && (
                      <motion.span
                        initial={{ rotate: 0 }}
                        animate={{ rotate: sortConfig.direction === 'asc' ? 0 : 180 }}
                      >
                        <FiChevronDown className="w-3 h-3" />
                      </motion.span>
                    )}
                  </div>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {sortedData.map((row, rowIndex) => (
              <React.Fragment key={row._id || row.id || rowIndex}>
                <motion.tr
                  custom={rowIndex}
                  variants={tableRowVariants}
                  whileHover={{ backgroundColor: '#f8fafc' }}
                  onClick={() => onRowClick?.(row)}
                  className={`border-b border-slate-100 transition-colors ${
                    onRowClick ? 'cursor-pointer' : ''
                  }`}
                >
                  {selectable && (
                    <td className="py-2 px-3">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          onSelectRow?.(row);
                        }}
                        className="text-slate-400 hover:text-emerald-600 transition"
                      >
                        {selectedRows?.some(r => (r._id || r.id) === (row._id || row.id)) ? (
                          <FiCheckSquare className="w-3.5 h-3.5" />
                        ) : (
                          <FiSquare className="w-3.5 h-3.5" />
                        )}
                      </motion.button>
                    </td>
                  )}
                  <td className="py-2 px-3">
                    <motion.button
                      whileHover={{ scale: 1.1 }}
                      whileTap={{ scale: 0.9 }}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleRow(row._id || row.id);
                      }}
                      className="text-slate-400 hover:text-emerald-600 transition"
                    >
                      {expandedRows.includes(row._id || row.id) ? (
                        <FiChevronUp className="w-3.5 h-3.5" />
                      ) : (
                        <FiChevronDown className="w-3.5 h-3.5" />
                      )}
                    </motion.button>
                  </td>
                  {columns.map((column, colIndex) => (
                    <td
                      key={colIndex}
                      className={`py-2 px-3 text-xs ${
                        column.align === 'right' ? 'text-right' : 'text-left'
                      }`}
                    >
                      {column.render ? column.render(row) : row[column.field]}
                    </td>
                  ))}
                </motion.tr>
                {expandedRows.includes(row._id || row.id) && (
                  <motion.tr
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    exit={{ opacity: 0, height: 0 }}
                  >
                    <td colSpan={columns.length + 2} className="bg-slate-50 p-3">
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-2">
                        <div className="bg-white p-2 rounded-lg border border-slate-200">
                          <p className="text-[10px] text-slate-500 uppercase mb-0.5">Status</p>
                          <p className="text-xs font-medium text-slate-700 capitalize">{row.summary?.status || row.status}</p>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-slate-200">
                          <p className="text-[10px] text-slate-500 uppercase mb-0.5">Shifts</p>
                          <p className="text-xs font-medium text-slate-700">{row.shifts || 0}</p>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-slate-200">
                          <p className="text-[10px] text-slate-500 uppercase mb-0.5">Hours</p>
                          <p className="text-xs font-medium text-slate-700">{row.summary?.totalHours || 0}h</p>
                        </div>
                        <div className="bg-white p-2 rounded-lg border border-slate-200">
                          <p className="text-[10px] text-slate-500 uppercase mb-0.5">Overtime</p>
                          <p className="text-xs font-medium text-slate-700">{row.summary?.overtimeHours || 0}h</p>
                        </div>
                      </div>
                    </td>
                  </motion.tr>
                )}
              </React.Fragment>
            ))}
          </tbody>
          {footer && (
            <tfoot className="bg-slate-50">
              <tr>
                {selectable && <td className="py-2 px-3"></td>}
                <td className="py-2 px-3"></td>
                {columns.map((column, index) => (
                  <td
                    key={index}
                    className={`py-2 px-3 text-xs font-medium ${
                      column.align === 'right' ? 'text-right' : 'text-left'
                    }`}
                  >
                    {column.footer?.(tableData)}
                  </td>
                ))}
              </tr>
            </tfoot>
          )}
        </table>
      </div>
    </motion.div>
  );
};

// Main Admin Portal Component
const AdminPortal = () => {
  // State Management
  const [activeTab, setActiveTab] = useState('dashboard');
  const [notification, setNotification] = useState(null);
  const [dateRange, setDateRange] = useState({
    startDate: format(startOfMonth(new Date()), 'yyyy-MM-dd'),
    endDate: format(endOfMonth(new Date()), 'yyyy-MM-dd')
  });
  const [filterStatus, setFilterStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [selectedItems, setSelectedItems] = useState([]);
  const [attendanceView, setAttendanceView] = useState('weekly'); // 'weekly' | 'daily'

  // Modal States
  const [showLeaveDetailsModal, setShowLeaveDetailsModal] = useState(false);
  const [showAttendanceDetailsModal, setShowAttendanceDetailsModal] = useState(false);
  const [showOvertimeDetailsModal, setShowOvertimeDetailsModal] = useState(false);
  const [showSettingsModal, setShowSettingsModal] = useState(false);
  const [showBulkActionModal, setShowBulkActionModal] = useState(false);
  
  const [selectedLeave, setSelectedLeave] = useState(null);
  const [selectedAttendance, setSelectedAttendance] = useState(null);
  const [selectedOvertime, setSelectedOvertime] = useState(null);
  
  // Settings State
  const [leaveSettings, setLeaveSettings] = useState({
    annual: { entitlement: 15, maxCarryOver: 5, accrualRate: 1.25 },
    sick: { entitlement: 30, maxCarryOver: 0, accrualRate: 2.5 },
    family: { entitlement: 3, maxCarryOver: 0, accrualRate: 0.25 }
  });

  const [attendanceSettings, setAttendanceSettings] = useState({
    workHoursPerDay: 8,
    workDaysPerWeek: 5,
    overtimeRate: 1.5,
    weekendRate: 2.0,
    lateGracePeriod: 15,
    breakDuration: 60,
    autoClockout: true,
    geoFencing: false
  });

  // Hooks
  const queryClient = useQueryClient();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Notification Helper
  const showNotification = useCallback((message, type = 'success') => {
    setNotification({ message, type, id: Date.now() });
    setTimeout(() => setNotification(null), 5000);
    enqueueSnackbar(message, { variant: type });
  }, [enqueueSnackbar]);

  // Fixed Queries with proper error handling based on your actual API response structure
const { data: dashboardStats, isLoading: statsLoading, refetch: refetchStats } = useQuery({
    queryKey: ['adminDashboard', dateRange],
    queryFn: async () => {
      try {
        // Fetch all data in parallel with error handling for each
        const [attendanceRes, leavesRes, overtimeRes] = await Promise.allSettled([
          ATTENDANCE_ENDPOINTS.getAllAttendance({ 
            startDate: dateRange.startDate, 
            endDate: dateRange.endDate,
            page: 1,
            limit: 1000
          }),
          LEAVE_ENDPOINTS.getAllLeaves({ 
            startDate: dateRange.startDate, 
            endDate: dateRange.endDate,
            page: 1,
            limit: 1000
          }),
          ATTENDANCE_ENDPOINTS.getOvertimeRequests({ 
            startDate: dateRange.startDate, 
            endDate: dateRange.endDate,
            page: 1,
            limit: 1000
          })
        ]);
                
        // Process attendance data
        let attendanceData = { 
          presentToday: 0, 
          absentToday: 0,
          totalPresent: 0,
          totalAbsent: 0,
          totalLate: 0,
          onLeaveToday: 0
        };
        
        if (attendanceRes.status === 'fulfilled') {
          // Based on your API response structure, the data might be nested differently
          const response = attendanceRes.value;
          const records = response?.data?.data?.attendance || // Check for nested data.data.attendance
                         response?.data?.attendance || // Check for data.attendance
                         response?.attendance || // Check for direct attendance
                         []; // Fallback to empty array
                    
          const today = format(new Date(), 'yyyy-MM-dd');
          
          attendanceData.presentToday = records.filter(a => 
            a.workDate === today && (a.status === 'present' || a.status === 'present (active)')
          ).length;
          
          attendanceData.absentToday = records.filter(a => 
            a.workDate === today && a.status === 'absent'
          ).length;
          
          attendanceData.totalPresent = records.filter(a => 
            a.status === 'present' || a.status === 'present (active)'
          ).length;
          
          attendanceData.totalAbsent = records.filter(a => a.status === 'absent').length;
          attendanceData.totalLate = records.filter(a => a.status === 'late').length;
        }
  
        // Process leave data
        let leaveData = { pending: 0, approved: 0, rejected: 0, total: 0 };
        if (leavesRes.status === 'fulfilled') {
          // Based on your API response structure
          const response = leavesRes.value;
          const leaves = response?.data?.data?.leaves || // Check for nested data.data.leaves
                        response?.data?.leaves || // Check for data.leaves
                        response?.leaves || // Check for direct leaves
                        []; // Fallback to empty array
                    
          leaveData.pending = leaves.filter(l => l.status === 'pending').length;
          leaveData.approved = leaves.filter(l => l.status === 'approved').length;
          leaveData.rejected = leaves.filter(l => l.status === 'rejected').length;
          leaveData.total = leaves.length;
          
          // Calculate on leave today
          const today = new Date().toISOString().split('T')[0];
          attendanceData.onLeaveToday = leaves.filter(l => 
            l.status === 'approved' && 
            l.startDate <= today && 
            l.endDate >= today
          ).length;
        }
  
        // Process overtime data
        let overtimeData = { total: 0, pending: 0, approved: 0 };
        if (overtimeRes.status === 'fulfilled') {
          // Based on your API response structure
          const response = overtimeRes.value;
          const overtime = response?.data?.data?.overtime || // Check for nested data.data.overtime
                          response?.data?.overtime || // Check for data.overtime
                          response?.overtime || // Check for direct overtime
                          []; // Fallback to empty array
                    
          overtimeData.total = overtime.length;
          overtimeData.pending = overtime.filter(o => o.status === 'pending').length;
          overtimeData.approved = overtime.filter(o => o.status === 'approved').length;
        }
        
        return {
          attendance: attendanceData,
          leaves: leaveData,
          overtime: overtimeData
        };
      } catch (err) {
        console.error('Error fetching dashboard stats:', err);
        return {
          attendance: { presentToday: 0, absentToday: 0, totalPresent: 0, totalAbsent: 0, totalLate: 0, onLeaveToday: 0 },
          leaves: { pending: 0, approved: 0, rejected: 0, total: 0 },
          overtime: { total: 0, pending: 0, approved: 0 }
        };
      }
    },
    staleTime: 5 * 60 * 1000,
  });
    
  // Also fix the other queries with the same pattern
  const { data: leaveRequests, isLoading: leavesLoading, refetch: refetchLeaves } = useQuery({
    queryKey: ['adminLeaves', filterStatus, dateRange],
    queryFn: async () => {
      try {
        const params = {
          status: filterStatus !== 'all' ? filterStatus : undefined,
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
          page: 1,
          limit: 100
        };
        const response = await LEAVE_ENDPOINTS.getAllLeaves(params);
        // Handle nested data structure
        return response?.data?.data?.leaves || response?.data?.leaves || response?.leaves || [];
      } catch (err) {
        console.error('Error fetching leaves:', err);
        showNotification(getAxiosError(err) || 'Failed to fetch leave requests', 'error');
        return [];
      }
    }
  });
  
  const { data: attendanceRecords, isLoading: attendanceLoading, refetch: refetchAttendance } = useQuery({
    queryKey: ['adminAttendance', dateRange, selectedEmployee],
    queryFn: async () => {
      try {
        const params = {
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
          ...(selectedEmployee?._id && { employeeId: selectedEmployee._id }),
          page: 1,
          limit: 100
        };
        const response = await ATTENDANCE_ENDPOINTS.getAllAttendance(params);
        // Handle nested data structure
        return response?.data?.data?.attendance || response?.data?.attendance || response?.attendance || [];
      } catch (err) {
        console.error('Error fetching attendance:', err);
        showNotification(getAxiosError(err) || 'Failed to fetch attendance records', 'error');
        return [];
      }
    }
  });
  
  const { data: overtimeRequests, isLoading: overtimeLoading, refetch: refetchOvertime } = useQuery({
    queryKey: ['adminOvertime', filterStatus, dateRange],
    queryFn: async () => {
      try {
        const params = {
          status: filterStatus !== 'all' ? filterStatus : undefined,
          startDate: dateRange.startDate,
          endDate: dateRange.endDate,
          page: 1,
          limit: 100
        };
        const response = await ATTENDANCE_ENDPOINTS.getOvertimeRequests(params);
        // Handle nested data structure
        return response?.data?.data?.overtime || response?.data?.overtime || response?.overtime || [];
      } catch (err) {
        console.error('Error fetching overtime:', err);
        showNotification(getAxiosError(err) || 'Failed to fetch overtime requests', 'error');
        return [];
      }
    }
  });

  const { data: pendingManualEntries, isLoading: manualLoading, refetch: refetchManual } = useQuery({
    queryKey: ['pendingManualEntries'],
    queryFn: async () => {
      try {
        // Commented out until endpoint is available
        // const response = await ATTENDANCE_ENDPOINTS.getPendingManualEntries();
        // return response.data?.entries || [];
        return [];
      } catch (err) {
        console.error('Error fetching manual entries:', err);
        return [];
      }
    }
  });

  // Mutations
  const approveLeaveMutation = useMutation({
    mutationFn: async (leaveId) => {
      const response = await LEAVE_ENDPOINTS.approveLeave(leaveId);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['adminLeaves']);
      queryClient.invalidateQueries(['adminDashboard']);
      showNotification('Leave request approved successfully', 'success');
    },
    onError: (err) => {
      showNotification(getAxiosError(err) || 'Failed to approve leave', 'error');
    }
  });

  const rejectLeaveMutation = useMutation({
    mutationFn: async ({ id, reason }) => {
      const response = await LEAVE_ENDPOINTS.rejectLeave(id, { reason });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['adminLeaves']);
      queryClient.invalidateQueries(['adminDashboard']);
      showNotification('Leave request rejected', 'success');
    },
    onError: (err) => {
      showNotification(getAxiosError(err) || 'Failed to reject leave', 'error');
    }
  });

  const approveOvertimeMutation = useMutation({
    mutationFn: async (overtimeId) => {
      const response = await ATTENDANCE_ENDPOINTS.approveOvertime(overtimeId);
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['adminOvertime']);
      queryClient.invalidateQueries(['adminDashboard']);
      showNotification('Overtime request approved', 'success');
    },
    onError: (err) => {
      showNotification(getAxiosError(err) || 'Failed to approve overtime', 'error');
    }
  });

  const rejectOvertimeMutation = useMutation({
    mutationFn: async ({ id, reason }) => {
      const response = await ATTENDANCE_ENDPOINTS.rejectOvertime(id, { reason });
      return response;
    },
    onSuccess: () => {
      queryClient.invalidateQueries(['adminOvertime']);
      queryClient.invalidateQueries(['adminDashboard']);
      showNotification('Overtime request rejected', 'success');
    },
    onError: (err) => {
      showNotification(getAxiosError(err) || 'Failed to reject overtime', 'error');
    }
  });

  // Computed Values
  const presentToday = dashboardStats?.attendance?.presentToday || 0;
  const absentToday = dashboardStats?.attendance?.absentToday || 0;
  const onLeaveToday = dashboardStats?.attendance?.onLeaveToday || 0;
  const pendingLeaves = dashboardStats?.leaves?.pending || 0;
  const pendingOvertime = dashboardStats?.overtime?.pending || 0;
  const pendingManual = pendingManualEntries?.length || 0;

  const totalEmployees = presentToday + absentToday + onLeaveToday;
  const attendanceRate = totalEmployees > 0 
    ? ((presentToday / totalEmployees) * 100).toFixed(1) 
    : 0;

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: FiHome },
    { id: 'attendance', label: 'Attendance', icon: FiClock },
    { id: 'leave', label: 'Leave Management', icon: FiCalendar },
    { id: 'overtime', label: 'Overtime', icon: FiTrendingUp },
    { id: 'reports', label: 'Reports', icon: FiBarChart2 },
    { id: 'settings', label: 'Settings', icon: FiSettings },
  ];

  // Handlers
  const handleApproveLeave = (leaveId) => {
    confirmAlert({
      customUI: ({ onClose }) => (
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden"
        >
          <div className="bg-gradient-to-r from-emerald-600 to-teal-600 px-6 py-4">
            <div className="flex items-center gap-3">
              <div className="bg-white/20 rounded-full p-2">
                <FiCheckCircle className="w-6 h-6 text-white" />
              </div>
              <h3 className="text-sm font-semibold text-white">Approve Leave Request</h3>
            </div>
          </div>
          
          <div className="px-6 py-4">
            <p className="text-sm text-slate-600 mb-6">
              Are you sure you want to approve this leave request? This will deduct from the employee's leave balance.
            </p>
            
            <div className="flex gap-3">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => {
                  approveLeaveMutation.mutate(leaveId);
                  onClose();
                }}
                className="flex-1 px-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-xl transition"
              >
                Yes, Approve
              </motion.button>
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={onClose}
                className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition"
              >
                Cancel
              </motion.button>
            </div>
          </div>
        </motion.div>
      ),
    });
  };

  const handleRejectLeave = (leaveId) => {
    // Create a wrapper component that has its own state
    const RejectModal = ({ onClose }) => {
      const [reason, setReason] = useState('');
      
      return (
        <motion.div 
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="fixed inset-0 z-[9999] flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm"
        >
          <motion.div
            initial={{ scale: 0.9, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-white rounded-2xl shadow-2xl w-full max-w-md mx-auto overflow-hidden"
          >
            <div className="bg-gradient-to-r from-red-600 to-rose-500 px-6 py-4">
              <div className="flex items-center gap-3">
                <div className="bg-white/20 rounded-full p-2">
                  <FiXCircle className="w-6 h-6 text-white" />
                </div>
                <h3 className="text-sm font-semibold text-white">Reject Leave Request</h3>
              </div>
            </div>
            
            <div className="px-6 py-4">
              <p className="text-sm text-slate-600 mb-4">
                Please provide a reason for rejection:
              </p>
              
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                placeholder="Enter rejection reason..."
                className="w-full px-4 py-2.5 text-xs text-gray-700 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500/20 focus:border-red-500 mb-4 resize-none"
                rows={3}
                autoFocus
              />
              
              <div className="flex gap-3">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => {
                    if (!reason.trim()) {
                      showNotification('Please provide a reason', 'error');
                      return;
                    }
                    rejectLeaveMutation.mutate({ id: leaveId, reason });
                    onClose();
                  }}
                  className="flex-1 px-4 py-2.5 bg-red-600 hover:bg-red-700 text-white font-medium rounded-xl transition"
                >
                  Reject
                </motion.button>
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={onClose}
                  className="flex-1 px-4 py-2.5 bg-slate-100 hover:bg-slate-200 text-slate-700 font-medium rounded-xl transition"
                >
                  Cancel
                </motion.button>
              </div>
            </div>
          </motion.div>
        </motion.div>
      );
    };
  
    confirmAlert({
      customUI: ({ onClose }) => <RejectModal onClose={onClose} />
    });
  };

  const handleExport = async (format, type) => {
    try {
      dispatch(showLoading());
      
      let data = [];
      let filename = '';
      let headers = [];
      
      switch(type) {
        case 'attendance':
          data = attendanceRecords || [];
          filename = 'attendance_report';
          headers = ['Employee', 'Date', 'Check In', 'Check Out', 'Hours', 'Overtime', 'Status'];
          break;
        case 'leave':
          data = leaveRequests || [];
          filename = 'leave_requests';
          headers = ['Employee', 'Leave Type', 'Start Date', 'End Date', 'Duration', 'Status', 'Reason'];
          break;
        case 'overtime':
          data = overtimeRequests || [];
          filename = 'overtime_report';
          headers = ['Employee', 'Date', 'Start Time', 'End Time', 'Hours', 'Reason', 'Status'];
          break;
      }
      
      if (format === 'pdf') {
        const doc = new jsPDF();
        
        // Header
        doc.setFillColor(16, 185, 129);
        doc.rect(0, 0, 210, 30, 'F');
        doc.setTextColor(255, 255, 255);
        doc.setFontSize(16);
        doc.text(`${type.toUpperCase()} REPORT`, 105, 15, { align: 'center' });
        
        doc.setFontSize(9);
        doc.text(`Generated: ${format(new Date(), 'dd MMM yyyy HH:mm')}`, 105, 22, { align: 'center' });
        
        doc.setTextColor(0, 0, 0);
        
        // Table
        const tableData = data.map(item => {
          if (type === 'attendance') {
            return [
              `${item.employee?.firstName || ''} ${item.employee?.lastName || ''}`,
              item.workDate ? format(parseISO(item.workDate), 'dd MMM yyyy') : '-',
              item.checkIn || '-',
              item.checkOut || '-',
              `${item.totalHours?.toFixed(1) || '0'}h`,
              `${item.overtimeHours?.toFixed(1) || '0'}h`,
              item.status || '-'
            ];
          }
          if (type === 'leave') {
            return [
              `${item.employee?.firstName || ''} ${item.employee?.lastName || ''}`,
              item.leaveType || '-',
              item.startDate ? format(parseISO(item.startDate), 'dd MMM yyyy') : '-',
              item.endDate ? format(parseISO(item.endDate), 'dd MMM yyyy') : '-',
              `${item.duration || 0} days`,
              item.status || '-',
              item.reason || '-'
            ];
          }
          if (type === 'overtime') {
            return [
              `${item.employee?.firstName || ''} ${item.employee?.lastName || ''}`,
              item.workDate ? format(parseISO(item.workDate), 'dd MMM yyyy') : '-',
              item.startTime || '-',
              item.endTime || '-',
              `${item.hours?.toFixed(1) || '0'}h`,
              item.reason || '-',
              item.status || '-'
            ];
          }
          return [];
        });
        
        autoTable(doc, {
          head: [headers],
          body: tableData,
          startY: 35,
          styles: { fontSize: 8 },
          headStyles: { fillColor: [16, 185, 129] }
        });
        
        doc.save(`${filename}_${format(new Date(), 'yyyyMMdd_HHmm')}.pdf`);
      } else if (format === 'excel') {
        const ws = XLSX.utils.json_to_sheet(data.map(item => {
          if (type === 'attendance') {
            return {
              'Employee': `${item.employee?.firstName || ''} ${item.employee?.lastName || ''}`,
              'Date': item.workDate,
              'Check In': item.checkIn,
              'Check Out': item.checkOut,
              'Hours': item.totalHours,
              'Overtime': item.overtimeHours,
              'Status': item.status
            };
          }
          if (type === 'leave') {
            return {
              'Employee': `${item.employee?.firstName || ''} ${item.employee?.lastName || ''}`,
              'Leave Type': item.leaveType,
              'Start Date': item.startDate,
              'End Date': item.endDate,
              'Duration': item.duration,
              'Status': item.status,
              'Reason': item.reason
            };
          }
          return item;
        }));
        
        const wb = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(wb, ws, 'Sheet1');
        XLSX.writeFile(wb, `${filename}_${format(new Date(), 'yyyyMMdd_HHmm')}.xlsx`);
      } else if (format === 'csv') {
        const ws = XLSX.utils.json_to_sheet(data);
        const csv = XLSX.utils.sheet_to_csv(ws);
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${filename}_${format(new Date(), 'yyyyMMdd_HHmm')}.csv`;
        a.click();
      }
      
      showNotification(`Export completed successfully`);
    } catch (err) {
      console.error('Export error:', err);
      showNotification('Failed to export data', 'error');
    } finally {
      dispatch(hideLoading());
    }
  };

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
                  <FiAlertCircle className="w-4 h-4" />
                ) : (
                  <FiCheckCircle className="w-4 h-4" />
                )}
              </div>
              <p className={`text-xxs flex-1 ${
                notification.type === 'error' ? 'text-red-800' : 'text-emerald-800'
              }`}>
                {notification.message}
              </p>
              <motion.button
                whileHover={{ rotate: 90 }}
                whileTap={{ scale: 0.9 }}
                onClick={() => setNotification(null)}
                className="text-slate-400 hover:text-slate-600"
              >
                <FiX className="w-3 h-3" />
              </motion.button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <header className="border-b border-slate-200 sticky top-0 z-20 backdrop-blur-xl bg-white/70">
        <div className="px-6">
          {/* Admin Info Bar */}
          <div className="flex items-center justify-between py-3 border-b border-slate-100">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-purple-100 rounded-lg flex items-center justify-center">
                <FiShield className="w-4 h-4 text-purple-600" />
              </div>
              <div>
                <p className="text-xs font-medium text-slate-800">
                  Admin Portal
                </p>
                <p className="text-xxs text-slate-400">
                  {currentUser?.user?.firstName || 'Admin'} • Super Administrator
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="text-right mr-2">
                <p className="text-xs font-medium text-slate-800">{format(new Date(), 'hh:mm:ss a')}</p>
                <p className="text-xxs text-slate-400">{format(new Date(), 'EEEE, MMMM d, yyyy')}</p>
              </div>
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="p-2 hover:bg-slate-100 rounded-lg relative"
              >
                <FiBell className="w-4 h-4 text-slate-400" />
                {(pendingLeaves > 0 || pendingOvertime > 0 || pendingManual > 0) && (
                  <motion.span 
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"
                  />
                )}
              </motion.button>
              <motion.button 
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                className="p-2 hover:bg-slate-100 rounded-lg"
              >
                <FiLogOut className="w-4 h-4 text-slate-400" />
              </motion.button>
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
                        layoutId="activeAdminTabIndicator"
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
          {/* Quick Stats Row */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-5 gap-4">
            <StatCard 
              icon={FiUsers} 
              label="Total Employees" 
              value={totalEmployees}
              subValue={`${presentToday} present`}
              color="emerald"
              loading={statsLoading}
            />
            <StatCard 
              icon={FiClock} 
              label="Present Today" 
              value={presentToday}
              subValue={`${attendanceRate}% rate`}
              color="blue"
              loading={statsLoading}
              onClick={() => setActiveTab('attendance')}
            />
            <StatCard 
              icon={FiUserX} 
              label="Absent Today" 
              value={absentToday}
              subValue={`${onLeaveToday} on leave`}
              color="amber"
              loading={statsLoading}
            />
            <StatCard 
              icon={FiCalendar} 
              label="Pending Leaves" 
              value={pendingLeaves}
              subValue="awaiting approval"
              color="purple"
              loading={statsLoading}
              onClick={() => {
                setActiveTab('leave');
                setFilterStatus('pending');
              }}
            />
            <StatCard 
              icon={FiTrendingUp} 
              label="Pending Overtime" 
              value={pendingOvertime + pendingManual}
              subValue={`${pendingOvertime} OT requests`}
              color="indigo"
              loading={statsLoading}
              onClick={() => {
                setActiveTab('overtime');
                setFilterStatus('pending');
              }}
            />
          </motion.div>

          {/* Dashboard Tab */}
          {activeTab === 'dashboard' && (
            <motion.div variants={itemVariants} className="space-y-6">
              {/* Welcome Banner */}
              <motion.div 
                variants={itemVariants}
                className="bg-linear-to-r from-emerald-600 to-emerald-600 rounded-xl p-6 text-white"
              >
                <div className="flex items-center justify-between">
                  <div>
                    <h2 className="text-lg font-semibold mb-1">
                      Welcome back, Admin!
                    </h2>
                    <p className="text-xs text-purple-100/90">
                      Here's what's happening with your organization today
                    </p>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm px-4 py-2 rounded-lg">
                    <p className="text-xs font-medium">
                      {format(new Date(), 'EEEE, MMMM d, yyyy')}
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-6">
                  <div>
                    <p className="text-xxs text-purple-100/80">Attendance Rate</p>
                    <p className="text-lg font-semibold">{attendanceRate}%</p>
                  </div>
                  <div>
                    <p className="text-xxs text-purple-100/80">Pending Actions</p>
                    <p className="text-lg font-semibold">{pendingLeaves + pendingOvertime + pendingManual}</p>
                  </div>
                  <div>
                    <p className="text-xxs text-purple-100/80">On Leave Today</p>
                    <p className="text-lg font-semibold">{onLeaveToday}</p>
                  </div>
                  <div>
                    <p className="text-xxs text-purple-100/80">Overtime Hours</p>
                    <p className="text-lg font-semibold">
                      {overtimeRequests?.reduce((acc, curr) => acc + (curr.hours || 0), 0).toFixed(1)}h
                    </p>
                  </div>
                </div>
              </motion.div>

              {/* Quick Actions */}
              <div>
                <h3 className="text-sm font-semibold text-slate-800 mb-3">Quick Actions</h3>
                <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 gap-3">
                  <QuickActionButton 
                    icon={FiCalendar} 
                    label="Pending Leaves" 
                    onClick={() => {
                      setActiveTab('leave');
                      setFilterStatus('pending');
                    }} 
                    color="amber" 
                  />
                  <QuickActionButton 
                    icon={FiTrendingUp} 
                    label="Overtime" 
                    onClick={() => setActiveTab('overtime')} 
                    color="purple" 
                  />
                  <QuickActionButton 
                    icon={FiClock} 
                    label="Attendance" 
                    onClick={() => setActiveTab('attendance')} 
                    color="blue" 
                  />
                  <QuickActionButton 
                    icon={FiBarChart2} 
                    label="Reports" 
                    onClick={() => setActiveTab('reports')} 
                    color="indigo" 
                  />
                  <QuickActionButton 
                    icon={FiSettings} 
                    label="Settings" 
                    onClick={() => setShowSettingsModal(true)} 
                    color="slate" 
                  />
                </div>
              </div>

              {/* Activity Grid */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                {/* Pending Leave Requests */}
                <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-slate-800">Pending Leave</h3>
                    <Badge status="pending">{pendingLeaves} pending</Badge>
                  </div>

                  {leavesLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : leaveRequests?.filter(l => l.status === 'pending').length > 0 ? (
                    <div className="space-y-2">
                      {leaveRequests
                        .filter(l => l.status === 'pending')
                        .slice(0, 5)
                        .map((leave, index) => (
                          <motion.div
                            key={leave._id}
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <ActivityItem
                              icon={leave.leaveType === 'annual' ? FiSun : 
                                    leave.leaveType === 'sick' ? FiHeart : FiGift}
                              title={`${leave.employee?.firstName || ''} ${leave.employee?.lastName || ''}`}
                              description={`${leave.leaveType} leave • ${leave.duration || 0} days`}
                              time={`${leave.startDate ? format(parseISO(leave.startDate), 'dd MMM') : ''} - ${leave.endDate ? format(parseISO(leave.endDate), 'dd MMM') : ''}`}
                              status="pending"
                              statusColor="amber"
                              onClick={() => {
                                setSelectedLeave(leave);
                                setShowLeaveDetailsModal(true);
                              }}
                            />
                          </motion.div>
                        ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 text-center py-4">No pending leave requests</p>
                  )}
                  
                  <motion.button
                    whileHover={{ x: 5 }}
                    onClick={() => {
                      setActiveTab('leave');
                      setFilterStatus('pending');
                    }}
                    className="mt-4 w-full py-2 text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center justify-center gap-1"
                  >
                    View All
                    <FiChevronRight className="w-3 h-3" />
                  </motion.button>
                </motion.div>

                {/* Pending Overtime */}
                <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="text-sm font-semibold text-slate-800">Pending Overtime</h3>
                    <Badge status="pending">{pendingOvertime} pending</Badge>
                  </div>

                  {overtimeLoading ? (
                    <LoadingSpinner size="sm" />
                  ) : overtimeRequests?.filter(o => o.status === 'pending').length > 0 ? (
                    <div className="space-y-2">
                      {overtimeRequests
                        .filter(o => o.status === 'pending')
                        .slice(0, 5)
                        .map((overtime, index) => (
                          <motion.div
                            key={overtime._id}
                            initial={{ x: -20, opacity: 0 }}
                            animate={{ x: 0, opacity: 1 }}
                            transition={{ delay: index * 0.05 }}
                          >
                            <ActivityItem
                              icon={FiTrendingUp}
                              title={`${overtime.employee?.firstName || ''} ${overtime.employee?.lastName || ''}`}
                              description={`${overtime.hours || 0}h overtime`}
                              time={overtime.workDate ? format(parseISO(overtime.workDate), 'dd MMM yyyy') : ''}
                              status="pending"
                              statusColor="amber"
                              onClick={() => {
                                setSelectedOvertime(overtime);
                                setShowOvertimeDetailsModal(true);
                              }}
                            />
                          </motion.div>
                        ))}
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400 text-center py-4">No pending overtime requests</p>
                  )}
                  
                  <motion.button
                    whileHover={{ x: 5 }}
                    onClick={() => {
                      setActiveTab('overtime');
                      setFilterStatus('pending');
                    }}
                    className="mt-4 w-full py-2 text-xs text-emerald-600 hover:text-emerald-700 font-medium flex items-center justify-center gap-1"
                  >
                    View All
                    <FiChevronRight className="w-3 h-3" />
                  </motion.button>
                </motion.div>

                {/* Today's Summary */}
                <motion.div variants={itemVariants} className="bg-linear-to-br from-emerald-600 to-emerald-700 rounded-xl p-4 text-white">
                  <h3 className="text-sm font-semibold mb-4">Today's Summary</h3>
                  
                  <div className="space-y-3">
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-indigo-100">Present</span>
                        <span className="font-semibold">{presentToday} / {totalEmployees}</span>
                      </div>
                      <ProgressBar 
                        value={presentToday}
                        max={totalEmployees || 1}
                        color="emerald"
                        showPercentage
                      />
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-indigo-100">Absent</span>
                        <span className="font-semibold">{absentToday} / {totalEmployees}</span>
                      </div>
                      <ProgressBar 
                        value={absentToday}
                        max={totalEmployees || 1}
                        color="red"
                        showPercentage
                      />
                    </div>
                    
                    <div>
                      <div className="flex justify-between text-xs mb-1">
                        <span className="text-indigo-100">On Leave</span>
                        <span className="font-semibold">{onLeaveToday} / {totalEmployees}</span>
                      </div>
                      <ProgressBar 
                        value={onLeaveToday}
                        max={totalEmployees || 1}
                        color="blue"
                        showPercentage
                      />
                    </div>
                  </div>
                </motion.div>
              </div>
            </motion.div>
          )}

          {/* Attendance Tab - Updated with Weekly View */}
          {activeTab === 'attendance' && (
            <motion.div variants={itemVariants} className="space-y-6">
                {/* Attendance Summary Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <p className="text-xs text-slate-500 mb-1">Present Today</p>
                    <p className="text-lg font-bold text-emerald-600">
                    {attendanceRecords?.data?.summary?.totalPresent || 0}
                    </p>
                    <p className="text-xs text-slate-400">
                    out of {(attendanceRecords?.data?.summary?.totalPresent || 0) + 
                            (attendanceRecords?.data?.summary?.totalAbsent || 0)} employees
                    </p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <p className="text-xs text-slate-500 mb-1">Absent Today</p>
                    <p className="text-lg font-bold text-amber-600">
                    {attendanceRecords?.data?.summary?.totalAbsent || 0}
                    </p>
                    <p className="text-xs text-slate-400">
                    {attendanceRecords?.data?.summary?.totalLate || 0} late arrivals
                    </p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <p className="text-xs text-slate-500 mb-1">Total Hours</p>
                    <p className="text-lg font-bold text-blue-600">
                    {attendanceRecords?.data?.summary?.totalRegularHours || 0}h
                    </p>
                    <p className="text-xs text-slate-400">
                    {attendanceRecords?.data?.summary?.totalOvertimeHours || 0}h overtime
                    </p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                    <p className="text-xs text-slate-500 mb-1">Records</p>
                    <p className="text-lg font-bold text-purple-600">
                    {attendanceRecords?.data?.attendance?.length || 0}
                    </p>
                    <p className="text-xs text-slate-400">this period</p>
                </div>
                </div>

                {/* View Toggle */}
                <div className="flex items-center justify-between bg-white rounded-xl border border-slate-200 p-2">
                <div className="flex items-center gap-2">
                    <button
                    onClick={() => setAttendanceView('weekly')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                        attendanceView === 'weekly' 
                        ? 'bg-emerald-100 text-emerald-700' 
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                    >
                    <FiGrid className="w-3.5 h-3.5 inline mr-1.5" />
                    Weekly View
                    </button>
                    <button
                    onClick={() => setAttendanceView('daily')}
                    className={`px-3 py-1.5 text-xs font-medium rounded-lg transition ${
                        attendanceView === 'daily' 
                        ? 'bg-emerald-100 text-emerald-700' 
                        : 'text-slate-600 hover:bg-slate-100'
                    }`}
                    >
                    <FiList className="w-3.5 h-3.5 inline mr-1.5" />
                    Daily View
                    </button>
                </div>
                <div className="flex items-center gap-2">
                    <button
                    onClick={() => {
                        // Calculate week start (Monday) from current date
                        const today = new Date();
                        const day = today.getDay();
                        const diff = today.getDate() - day + (day === 0 ? -6 : 1); // adjust when day is sunday
                        const monday = new Date(today.setDate(diff));
                        setDateRange({
                        startDate: format(monday, 'yyyy-MM-dd'),
                        endDate: format(addDays(monday, 4), 'yyyy-MM-dd')
                        });
                    }}
                    className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition"
                    >
                    This Week
                    </button>
                    <DateRangePicker
                    startDate={dateRange.startDate}
                    endDate={dateRange.endDate}
                    onStartChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                    onEndChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                    />
                </div>
                </div>

                {/* Weekly Attendance View */}
                {attendanceView === 'weekly' && (
                <DataTable
                    viewMode="weekly"
                    weekData={{
                    weekStart: dateRange.startDate,
                    days: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri']
                    }}
                    data={attendanceRecords} // Pass the full API response
                    loading={attendanceLoading}
                    title="Weekly Attendance"
                    subtitle={`${format(parseISO(dateRange.startDate), 'MMM dd')} - ${format(parseISO(dateRange.endDate), 'MMM dd, yyyy')}`}
                    selectable={true}
                    selectedRows={selectedItems}
                    onSelectAll={() => {
                    const records = attendanceRecords?.data?.attendance || [];
                    if (selectedItems.length === records.length) {
                        setSelectedItems([]);
                    } else {
                        setSelectedItems(records);
                    }
                    }}
                    onSelectRow={(row) => {
                    const isSelected = selectedItems.some(r => r.employee?._id === row.employee?._id);
                    if (isSelected) {
                        setSelectedItems(selectedItems.filter(r => r.employee?._id !== row.employee?._id));
                    } else {
                        setSelectedItems([...selectedItems, row]);
                    }
                    }}
                    onDayClick={(dayRecord, day, employee) => {
                    if (dayRecord) {
                        setSelectedAttendance(dayRecord);
                        setShowAttendanceDetailsModal(true);
                    } else {
                        showNotification(`No record for ${employee?.firstName} on ${day}`, 'info');
                    }
                    }}
                    footer={true}
                />
                )}

                {/* Daily Attendance View (Standard) */}
                {attendanceView === 'daily' && (
                <DataTable
                    viewMode="standard"
                    title="Daily Attendance Records"
                    subtitle="Detailed view of employee check-ins and check-outs"
                    columns={[
                    {
                        label: 'Employee',
                        render: (row) => (
                        <div className="flex items-center gap-2">
                            <div className="w-7 h-7 bg-slate-200 rounded-lg overflow-hidden">
                            {row.employee?.profileImage ? (
                                <img src={row.employee.profileImage} alt="" className="w-full h-full object-cover" />
                            ) : (
                                <FiUser className="w-3.5 h-3.5 text-slate-400 m-1.5" />
                            )}
                            </div>
                            <div>
                            <p className="text-xs font-medium text-slate-700 capitalize">
                                {row.employee?.firstName} {row.employee?.lastName}
                            </p>
                            <p className="text-[10px] text-slate-400">{row.employee?.employeeNumber}</p>
                            </div>
                        </div>
                        )
                    },
                    {
                        label: 'Date',
                        render: (row) => {
                        const date = row.workDate ? parseISO(row.workDate) : null;
                        return (
                            <div>
                            <p className="text-xs text-slate-600">
                                {date ? format(date, 'dd MMM yyyy') : '-'}
                            </p>
                            <p className="text-[10px] text-slate-400">{row.dayOfWeek}</p>
                            </div>
                        );
                        }
                    },
                    {
                        label: 'Status',
                        render: (row) => (
                        <Badge status={row.summary?.status || row.status || 'present'}>
                            {row.summary?.status || row.status || 'present'}
                        </Badge>
                        )
                    },
                    {
                        label: 'Shifts',
                        align: 'right',
                        render: (row) => (
                        <span className="text-xs text-slate-600">{row.shifts || 0}</span>
                        )
                    },
                    {
                        label: 'Hours',
                        align: 'right',
                        render: (row) => (
                        <span className="text-xs font-medium text-slate-700">
                            {row.summary?.totalHours?.toFixed(1) || 0}h
                        </span>
                        )
                    },
                    {
                        label: 'Overtime',
                        align: 'right',
                        render: (row) => (
                        <span className="text-xs text-purple-600">
                            {row.summary?.overtimeHours?.toFixed(1) || 0}h
                        </span>
                        )
                    }
                    ]}
                    data={attendanceRecords} // Pass the full API response
                    loading={attendanceLoading}
                    selectable={true}
                    selectedRows={selectedItems}
                    onSelectAll={() => {
                    const records = attendanceRecords?.data?.attendance || [];
                    if (selectedItems.length === records.length) {
                        setSelectedItems([]);
                    } else {
                        setSelectedItems(records);
                    }
                    }}
                    onSelectRow={(row) => {
                    const isSelected = selectedItems.some(r => r._id === row._id);
                    if (isSelected) {
                        setSelectedItems(selectedItems.filter(r => r._id !== row._id));
                    } else {
                        setSelectedItems([...selectedItems, row]);
                    }
                    }}
                    onRowClick={(row) => {
                    setSelectedAttendance(row);
                    setShowAttendanceDetailsModal(true);
                    }}
                />
                )}
            </motion.div>
          )}

          {/* Leave Management Tab */}
          {activeTab === 'leave' && (
            <motion.div variants={itemVariants} className="space-y-6">
              {/* Leave Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Total Requests</p>
                  <p className="text-lg font-bold text-slate-800">{dashboardStats?.leaves?.total || 0}</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Pending</p>
                  <p className="text-lg font-bold text-amber-600">{dashboardStats?.leaves?.pending || 0}</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Approved</p>
                  <p className="text-lg font-bold text-emerald-600">{dashboardStats?.leaves?.approved || 0}</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Rejected</p>
                  <p className="text-lg font-bold text-red-600">{dashboardStats?.leaves?.rejected || 0}</p>
                </div>
              </div>

              {/* Leave Requests Table */}
              <DataTable
                title="Leave Requests"
                subtitle="Manage employee leave requests"
                actions={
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
                    </select>
                    <DateRangePicker
                      startDate={dateRange.startDate}
                      endDate={dateRange.endDate}
                      onStartChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                      onEndChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                    />
                  </div>
                }
                columns={[
                  {
                    label: 'Employee',
                    render: (row) => (
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-slate-200 rounded-lg overflow-hidden">
                          {row.employee?.profileImage ? (
                            <img src={row.employee.profileImage} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <FiUser className="w-4 h-4 text-slate-400 m-2" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-700">
                            {row.employee?.firstName} {row.employee?.lastName}
                          </p>
                          <p className="text-xxs text-slate-400">{row.employee?.department}</p>
                        </div>
                      </div>
                    )
                  },
                  {
                    label: 'Leave Type',
                    render: (row) => (
                      <span className="text-xs capitalize text-slate-600">{row.leaveType}</span>
                    )
                  },
                  {
                    label: 'Duration',
                    render: (row) => (
                      <span className="text-xs text-slate-600">
                        {row.startDate ? format(parseISO(row.startDate), 'dd MMM') : ''} - {row.endDate ? format(parseISO(row.endDate), 'dd MMM') : ''}
                        <span className="text-xxs text-slate-400 ml-1">({row.duration || 0} days)</span>
                      </span>
                    )
                  },
                  {
                    label: 'Reason',
                    render: (row) => (
                      <span className="text-xs text-slate-600 truncate max-w-xs">{row.reason}</span>
                    )
                  },
                  {
                    label: 'Status',
                    render: (row) => (
                      <Badge status={row.status}>{row.status}</Badge>
                    )
                  },
                  {
                    label: 'Actions',
                    align: 'right',
                    render: (row) => (
                      <div className="flex items-center justify-end gap-2">
                        {row.status === 'pending' && (
                          <>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleApproveLeave(row._id);
                              }}
                              className="p-1.5 hover:bg-emerald-100 rounded-lg transition"
                              title="Approve"
                            >
                              <FiCheckCircle className="w-4 h-4 text-emerald-600" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRejectLeave(row._id);
                              }}
                              className="p-1.5 hover:bg-red-100 rounded-lg transition"
                              title="Reject"
                            >
                              <FiXCircle className="w-4 h-4 text-red-600" />
                            </motion.button>
                          </>
                        )}
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedLeave(row);
                            setShowLeaveDetailsModal(true);
                          }}
                          className="p-1.5 hover:bg-slate-200 rounded-lg transition"
                          title="View Details"
                        >
                          <FiEye className="w-4 h-4 text-slate-400" />
                        </motion.button>
                      </div>
                    )
                  }
                ]}
                data={leaveRequests}
                loading={leavesLoading}
              />
            </motion.div>
          )}

          {/* Overtime Tab */}
          {activeTab === 'overtime' && (
            <motion.div variants={itemVariants} className="space-y-6">
              {/* Overtime Summary Cards */}
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Total Requests</p>
                  <p className="text-lg font-bold text-slate-800">{dashboardStats?.overtime?.total || 0}</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Pending</p>
                  <p className="text-lg font-bold text-amber-600">{dashboardStats?.overtime?.pending || 0}</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Approved</p>
                  <p className="text-lg font-bold text-emerald-600">{dashboardStats?.overtime?.approved || 0}</p>
                </div>
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <p className="text-xxs text-slate-500 mb-1">Total Hours</p>
                  <p className="text-lg font-bold text-purple-600">
                    {overtimeRequests?.reduce((acc, curr) => acc + (curr.hours || 0), 0).toFixed(1)}h
                  </p>
                </div>
              </div>

              {/* Overtime Requests Table */}
              <DataTable
                title="Overtime Requests"
                subtitle="Manage employee overtime requests"
                actions={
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
                    </select>
                    <DateRangePicker
                      startDate={dateRange.startDate}
                      endDate={dateRange.endDate}
                      onStartChange={(e) => setDateRange({ ...dateRange, startDate: e.target.value })}
                      onEndChange={(e) => setDateRange({ ...dateRange, endDate: e.target.value })}
                    />
                  </div>
                }
                columns={[
                  {
                    label: 'Employee',
                    render: (row) => (
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-slate-200 rounded-lg overflow-hidden">
                          {row.employee?.profileImage ? (
                            <img src={row.employee.profileImage} alt="" className="w-full h-full object-cover" />
                          ) : (
                            <FiUser className="w-4 h-4 text-slate-400 m-2" />
                          )}
                        </div>
                        <div>
                          <p className="text-xs font-medium text-slate-700">
                            {row.employee?.firstName} {row.employee?.lastName}
                          </p>
                          <p className="text-xxs text-slate-400">{row.employee?.employeeNumber}</p>
                        </div>
                      </div>
                    )
                  },
                  {
                    label: 'Date',
                    render: (row) => (
                      <p className="text-xs text-slate-600">
                        {row.workDate ? format(parseISO(row.workDate), 'dd MMM yyyy') : '-'}
                      </p>
                    )
                  },
                  {
                    label: 'Time',
                    render: (row) => (
                      <p className="text-xs text-slate-600">
                        {row.startTime} - {row.endTime}
                      </p>
                    )
                  },
                  {
                    label: 'Hours',
                    align: 'right',
                    render: (row) => (
                      <span className="text-xs font-medium text-purple-600">
                        {row.hours?.toFixed(1) || 0}h
                      </span>
                    )
                  },
                  {
                    label: 'Reason',
                    render: (row) => (
                      <span className="text-xs text-slate-600 truncate max-w-xs">{row.reason}</span>
                    )
                  },
                  {
                    label: 'Status',
                    render: (row) => (
                      <Badge status={row.status}>{row.status}</Badge>
                    )
                  },
                  {
                    label: 'Actions',
                    align: 'right',
                    render: (row) => (
                      <div className="flex items-center justify-end gap-2">
                        {row.status === 'pending' && (
                          <>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                approveOvertimeMutation.mutate(row._id);
                              }}
                              className="p-1.5 hover:bg-emerald-100 rounded-lg transition"
                              title="Approve"
                            >
                              <FiCheckCircle className="w-4 h-4 text-emerald-600" />
                            </motion.button>
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={(e) => {
                                e.stopPropagation();
                                let reason = '';
                                confirmAlert({
                                  customUI: ({ onClose }) => (
                                    <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
                                      <div className="bg-gradient-to-r from-red-600 to-rose-500 px-6 py-4">
                                        <h3 className="text-sm font-semibold text-white">Reject Overtime</h3>
                                      </div>
                                      <div className="px-6 py-4">
                                        <textarea
                                          value={reason}
                                          onChange={(e) => reason = e.target.value}
                                          placeholder="Rejection reason..."
                                          className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl mb-4"
                                          rows={3}
                                        />
                                        <div className="flex gap-3">
                                          <button
                                            onClick={() => {
                                              if (!reason.trim()) {
                                                showNotification('Please provide a reason', 'error');
                                                return;
                                              }
                                              rejectOvertimeMutation.mutate({ id: row._id, reason });
                                              onClose();
                                            }}
                                            className="flex-1 px-4 py-2.5 bg-red-600 text-white font-medium rounded-xl"
                                          >
                                            Reject
                                          </button>
                                          <button
                                            onClick={onClose}
                                            className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 font-medium rounded-xl"
                                          >
                                            Cancel
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  ),
                                });
                              }}
                              className="p-1.5 hover:bg-red-100 rounded-lg transition"
                              title="Reject"
                            >
                              <FiXCircle className="w-4 h-4 text-red-600" />
                            </motion.button>
                          </>
                        )}
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.9 }}
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedOvertime(row);
                            setShowOvertimeDetailsModal(true);
                          }}
                          className="p-1.5 hover:bg-slate-200 rounded-lg transition"
                          title="View Details"
                        >
                          <FiEye className="w-4 h-4 text-slate-400" />
                        </motion.button>
                      </div>
                    )
                  }
                ]}
                data={overtimeRequests}
                loading={overtimeLoading}
              />
            </motion.div>
          )}

          {/* Reports Tab */}
          {activeTab === 'reports' && (
            <motion.div variants={itemVariants} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Attendance Report Card */}
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <h3 className="text-sm font-semibold text-slate-800 mb-4">Attendance Report</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Total Days</span>
                      <span className="text-xs font-semibold text-slate-800">
                        {eachDayOfInterval({
                          start: parseISO(dateRange.startDate),
                          end: parseISO(dateRange.endDate)
                        }).length} days
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Present</span>
                      <span className="text-xs font-semibold text-emerald-600">
                        {dashboardStats?.attendance?.totalPresent || 0}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Absent</span>
                      <span className="text-xs font-semibold text-red-600">
                        {dashboardStats?.attendance?.totalAbsent || 0}
                      </span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Late</span>
                      <span className="text-xs font-semibold text-amber-600">
                        {dashboardStats?.attendance?.totalLate || 0}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => handleExport('pdf', 'attendance')}
                      className="flex-1 px-3 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition"
                    >
                      Export PDF
                    </button>
                    <button
                      onClick={() => handleExport('excel', 'attendance')}
                      className="flex-1 px-3 py-2 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition"
                    >
                      Export Excel
                    </button>
                  </div>
                </div>

                {/* Leave Report Card */}
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <h3 className="text-sm font-semibold text-slate-800 mb-4">Leave Report</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Total Requests</span>
                      <span className="text-xs font-semibold text-slate-800">{dashboardStats?.leaves?.total || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Approved</span>
                      <span className="text-xs font-semibold text-emerald-600">{dashboardStats?.leaves?.approved || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Pending</span>
                      <span className="text-xs font-semibold text-amber-600">{dashboardStats?.leaves?.pending || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Days Taken</span>
                      <span className="text-xs font-semibold text-blue-600">
                        {leaveRequests?.reduce((acc, curr) => acc + (curr.duration || 0), 0) || 0} days
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => handleExport('pdf', 'leave')}
                      className="flex-1 px-3 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition"
                    >
                      Export PDF
                    </button>
                    <button
                      onClick={() => handleExport('excel', 'leave')}
                      className="flex-1 px-3 py-2 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition"
                    >
                      Export Excel
                    </button>
                  </div>
                </div>

                {/* Overtime Report Card */}
                <div className="bg-white rounded-xl border border-slate-200 p-4">
                  <h3 className="text-sm font-semibold text-slate-800 mb-4">Overtime Report</h3>
                  <div className="space-y-3">
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Total Requests</span>
                      <span className="text-xs font-semibold text-slate-800">{dashboardStats?.overtime?.total || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Approved</span>
                      <span className="text-xs font-semibold text-emerald-600">{dashboardStats?.overtime?.approved || 0}</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <span className="text-xs text-slate-600">Total Hours</span>
                      <span className="text-xs font-semibold text-purple-600">
                        {overtimeRequests?.reduce((acc, curr) => acc + (curr.hours || 0), 0).toFixed(1)}h
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 flex gap-2">
                    <button
                      onClick={() => handleExport('pdf', 'overtime')}
                      className="flex-1 px-3 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition"
                    >
                      Export PDF
                    </button>
                    <button
                      onClick={() => handleExport('excel', 'overtime')}
                      className="flex-1 px-3 py-2 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition"
                    >
                      Export Excel
                    </button>
                  </div>
                </div>

                {/* Custom Report Builder */}
                <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl p-4 text-white">
                  <h3 className="text-sm font-semibold mb-3">Custom Report Builder</h3>
                  <p className="text-xs text-indigo-100 mb-4">Create custom reports with specific criteria</p>
                  
                  <div className="space-y-3">
                    <select className="w-full px-3 py-2 text-xs bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white">
                      <option className="bg-indigo-600">Attendance Report</option>
                      <option className="bg-indigo-600">Leave Report</option>
                      <option className="bg-indigo-600">Overtime Report</option>
                    </select>
                    
                    <select className="w-full px-3 py-2 text-xs bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white">
                      <option className="bg-indigo-600">This Month</option>
                      <option className="bg-indigo-600">Last Month</option>
                      <option className="bg-indigo-600">This Quarter</option>
                    </select>
                    
                    <select className="w-full px-3 py-2 text-xs bg-white/10 backdrop-blur-sm border border-white/20 rounded-lg text-white">
                      <option className="bg-indigo-600">PDF Format</option>
                      <option className="bg-indigo-600">Excel Format</option>
                      <option className="bg-indigo-600">CSV Format</option>
                    </select>
                    
                    <button className="w-full mt-2 px-3 py-2 bg-white text-indigo-600 text-xs font-medium rounded-lg hover:bg-indigo-50 transition">
                      Generate Report
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {/* Settings Tab */}
          {activeTab === 'settings' && (
            <motion.div variants={itemVariants} className="space-y-6">
              {/* Leave Settings */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">Leave Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Annual Leave Entitlement</label>
                    <input
                      type="number"
                      value={leaveSettings.annual.entitlement}
                      onChange={(e) => setLeaveSettings({
                        ...leaveSettings,
                        annual: { ...leaveSettings.annual, entitlement: parseInt(e.target.value) }
                      })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Sick Leave Entitlement</label>
                    <input
                      type="number"
                      value={leaveSettings.sick.entitlement}
                      onChange={(e) => setLeaveSettings({
                        ...leaveSettings,
                        sick: { ...leaveSettings.sick, entitlement: parseInt(e.target.value) }
                      })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Max Carry Over</label>
                    <input
                      type="number"
                      value={leaveSettings.annual.maxCarryOver}
                      onChange={(e) => setLeaveSettings({
                        ...leaveSettings,
                        annual: { ...leaveSettings.annual, maxCarryOver: parseInt(e.target.value) }
                      })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Accrual Rate (per month)</label>
                    <input
                      type="number"
                      step="0.01"
                      value={leaveSettings.annual.accrualRate}
                      onChange={(e) => setLeaveSettings({
                        ...leaveSettings,
                        annual: { ...leaveSettings.annual, accrualRate: parseFloat(e.target.value) }
                      })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>
              </div>

              {/* Attendance Settings */}
              <div className="bg-white rounded-xl border border-slate-200 p-4">
                <h3 className="text-sm font-semibold text-slate-800 mb-4">Attendance Settings</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Work Hours Per Day</label>
                    <input
                      type="number"
                      value={attendanceSettings.workHoursPerDay}
                      onChange={(e) => setAttendanceSettings({
                        ...attendanceSettings,
                        workHoursPerDay: parseInt(e.target.value)
                      })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Overtime Rate</label>
                    <input
                      type="number"
                      step="0.1"
                      value={attendanceSettings.overtimeRate}
                      onChange={(e) => setAttendanceSettings({
                        ...attendanceSettings,
                        overtimeRate: parseFloat(e.target.value)
                      })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Late Grace Period (minutes)</label>
                    <input
                      type="number"
                      value={attendanceSettings.lateGracePeriod}
                      onChange={(e) => setAttendanceSettings({
                        ...attendanceSettings,
                        lateGracePeriod: parseInt(e.target.value)
                      })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-700 mb-1">Break Duration (minutes)</label>
                    <input
                      type="number"
                      value={attendanceSettings.breakDuration}
                      onChange={(e) => setAttendanceSettings({
                        ...attendanceSettings,
                        breakDuration: parseInt(e.target.value)
                      })}
                      className="w-full px-3 py-2 text-xs bg-slate-50 border border-slate-200 rounded-lg"
                    />
                  </div>
                </div>

                <div className="mt-4 space-y-2">
                  <label className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                    <input
                      type="checkbox"
                      checked={attendanceSettings.autoClockout}
                      onChange={(e) => setAttendanceSettings({
                        ...attendanceSettings,
                        autoClockout: e.target.checked
                      })}
                      className="rounded border-slate-300 text-emerald-600"
                    />
                    <span className="text-xs text-slate-700">Auto clock-out at end of day</span>
                  </label>
                  <label className="flex items-center gap-2 p-2 bg-slate-50 rounded-lg">
                    <input
                      type="checkbox"
                      checked={attendanceSettings.geoFencing}
                      onChange={(e) => setAttendanceSettings({
                        ...attendanceSettings,
                        geoFencing: e.target.checked
                      })}
                      className="rounded border-slate-300 text-emerald-600"
                    />
                    <span className="text-xs text-slate-700">Enable Geo-fencing for clock-in</span>
                  </label>
                </div>
              </div>

              {/* Save Settings */}
              <div className="flex justify-end gap-2">
                <button className="px-4 py-2 bg-slate-100 text-slate-600 text-xs font-medium rounded-lg hover:bg-slate-200 transition">
                  Reset
                </button>
                <button className="px-4 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition">
                  Save Settings
                </button>
              </div>
            </motion.div>
          )}
        </div>
      </main>

      {/* Leave Details Modal */}
      <Modal isOpen={showLeaveDetailsModal} onClose={() => setShowLeaveDetailsModal(false)} title="Leave Request Details" size="lg">
        {selectedLeave && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <Badge status={selectedLeave.status}>{selectedLeave.status}</Badge>
              <p className="text-xxs text-slate-400">
                Submitted: {selectedLeave.createdAt ? format(parseISO(selectedLeave.createdAt), 'dd MMM yyyy HH:mm') : ''}
              </p>
            </div>

            {/* Employee Info */}
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <div className="w-10 h-10 bg-slate-200 rounded-lg overflow-hidden">
                {selectedLeave.employee?.profileImage ? (
                  <img src={selectedLeave.employee.profileImage} alt="" className="w-full h-full object-cover" />
                ) : (
                  <FiUser className="w-5 h-5 text-slate-400 m-2.5" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-800">
                  {selectedLeave.employee?.firstName} {selectedLeave.employee?.lastName}
                </p>
                <p className="text-xxs text-slate-400">
                  {selectedLeave.employee?.employeeNumber} • {selectedLeave.employee?.department}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xxs text-slate-500 mb-1">Leave Type</p>
                <p className="text-sm font-medium text-slate-800 capitalize">{selectedLeave.leaveType}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xxs text-slate-500 mb-1">Duration</p>
                <p className="text-sm font-medium text-slate-800">{selectedLeave.duration} days</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xxs text-slate-500 mb-1">Start Date</p>
                <p className="text-sm font-medium text-slate-800">
                  {selectedLeave.startDate ? format(parseISO(selectedLeave.startDate), 'dd MMMM yyyy') : ''}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xxs text-slate-500 mb-1">End Date</p>
                <p className="text-sm font-medium text-slate-800">
                  {selectedLeave.endDate ? format(parseISO(selectedLeave.endDate), 'dd MMMM yyyy') : ''}
                </p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xxs text-slate-500 mb-1">Reason</p>
              <p className="text-xs text-slate-700">{selectedLeave.reason}</p>
            </div>

            {selectedLeave.approvedBy && (
              <div className="p-3 bg-emerald-50 rounded-lg">
                <p className="text-xxs text-emerald-600 mb-1">Approved By</p>
                <p className="text-xs font-medium text-emerald-700">
                  {selectedLeave.approvedBy.name}
                </p>
                {selectedLeave.approvedAt && (
                  <p className="text-xxs text-emerald-500 mt-1">
                    on {format(parseISO(selectedLeave.approvedAt), 'dd MMM yyyy HH:mm')}
                  </p>
                )}
              </div>
            )}

            {selectedLeave.rejectionReason && (
              <div className="p-3 bg-red-50 rounded-lg">
                <p className="text-xxs text-red-600 mb-1">Rejection Reason</p>
                <p className="text-xs text-red-700">{selectedLeave.rejectionReason}</p>
              </div>
            )}

            {selectedLeave.status === 'pending' && (
              <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
                <button
                  onClick={() => {
                    handleApproveLeave(selectedLeave._id);
                    setShowLeaveDetailsModal(false);
                  }}
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition"
                >
                  Approve
                </button>
                <button
                  onClick={() => {
                    handleRejectLeave(selectedLeave._id);
                    setShowLeaveDetailsModal(false);
                  }}
                  className="flex-1 px-4 py-2 bg-red-600 text-white text-xs font-medium rounded-lg hover:bg-red-700 transition"
                >
                  Reject
                </button>
              </div>
            )}
          </motion.div>
        )}
      </Modal>

      {/* Overtime Details Modal */}
      <Modal isOpen={showOvertimeDetailsModal} onClose={() => setShowOvertimeDetailsModal(false)} title="Overtime Request Details" size="lg">
        {selectedOvertime && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="space-y-4"
          >
            <div className="flex items-center justify-between">
              <Badge status={selectedOvertime.status}>{selectedOvertime.status}</Badge>
              <p className="text-xxs text-slate-400">
                Submitted: {selectedOvertime.createdAt ? format(parseISO(selectedOvertime.createdAt), 'dd MMM yyyy HH:mm') : ''}
              </p>
            </div>

            {/* Employee Info */}
            <div className="flex items-center gap-3 p-3 bg-slate-50 rounded-lg">
              <div className="w-10 h-10 bg-slate-200 rounded-lg overflow-hidden">
                {selectedOvertime.employee?.profileImage ? (
                  <img src={selectedOvertime.employee.profileImage} alt="" className="w-full h-full object-cover" />
                ) : (
                  <FiUser className="w-5 h-5 text-slate-400 m-2.5" />
                )}
              </div>
              <div>
                <p className="text-sm font-medium text-slate-800">
                  {selectedOvertime.employee?.firstName} {selectedOvertime.employee?.lastName}
                </p>
                <p className="text-xxs text-slate-400">
                  {selectedOvertime.employee?.employeeNumber} • {selectedOvertime.employee?.department}
                </p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xxs text-slate-500 mb-1">Work Date</p>
                <p className="text-sm font-medium text-slate-800">
                  {selectedOvertime.workDate ? format(parseISO(selectedOvertime.workDate), 'dd MMMM yyyy') : ''}
                </p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xxs text-slate-500 mb-1">Hours</p>
                <p className="text-sm font-medium text-purple-600">{selectedOvertime.hours?.toFixed(1)} hours</p>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xxs text-slate-500 mb-1">Start Time</p>
                <p className="text-sm font-medium text-slate-800">{selectedOvertime.startTime}</p>
              </div>
              <div className="p-3 bg-slate-50 rounded-lg">
                <p className="text-xxs text-slate-500 mb-1">End Time</p>
                <p className="text-sm font-medium text-slate-800">{selectedOvertime.endTime}</p>
              </div>
            </div>

            <div className="p-3 bg-slate-50 rounded-lg">
              <p className="text-xxs text-slate-500 mb-1">Reason</p>
              <p className="text-xs text-slate-700">{selectedOvertime.reason}</p>
            </div>

            {selectedOvertime.approvedBy && (
              <div className="p-3 bg-emerald-50 rounded-lg">
                <p className="text-xxs text-emerald-600 mb-1">Approved By</p>
                <p className="text-xs font-medium text-emerald-700">
                  {selectedOvertime.approvedBy.name}
                </p>
                {selectedOvertime.approvedAt && (
                  <p className="text-xxs text-emerald-500 mt-1">
                    on {format(parseISO(selectedOvertime.approvedAt), 'dd MMM yyyy HH:mm')}
                  </p>
                )}
              </div>
            )}

            {selectedOvertime.rejectionReason && (
              <div className="p-3 bg-red-50 rounded-lg">
                <p className="text-xxs text-red-600 mb-1">Rejection Reason</p>
                <p className="text-xs text-red-700">{selectedOvertime.rejectionReason}</p>
              </div>
            )}

            {selectedOvertime.status === 'pending' && (
              <div className="flex items-center gap-3 pt-4 border-t border-slate-200">
                <button
                  onClick={() => {
                    approveOvertimeMutation.mutate(selectedOvertime._id);
                    setShowOvertimeDetailsModal(false);
                  }}
                  className="flex-1 px-4 py-2 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition"
                >
                  Approve
                </button>
                <button
                  onClick={() => {
                    let reason = '';
                    confirmAlert({
                      customUI: ({ onClose }) => (
                        <div className="bg-white rounded-2xl shadow-2xl max-w-md w-full mx-4 overflow-hidden">
                          <div className="bg-gradient-to-r from-red-600 to-rose-500 px-6 py-4">
                            <h3 className="text-sm font-semibold text-white">Reject Overtime</h3>
                          </div>
                          <div className="px-6 py-4">
                            <textarea
                              value={reason}
                              onChange={(e) => reason = e.target.value}
                              placeholder="Rejection reason..."
                              className="w-full px-4 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-xl mb-4"
                              rows={3}
                            />
                            <div className="flex gap-3">
                              <button
                                onClick={() => {
                                  if (!reason.trim()) {
                                    showNotification('Please provide a reason', 'error');
                                    return;
                                  }
                                  rejectOvertimeMutation.mutate({ id: selectedOvertime._id, reason });
                                  setShowOvertimeDetailsModal(false);
                                  onClose();
                                }}
                                className="flex-1 px-4 py-2.5 bg-red-600 text-white font-medium rounded-xl"
                              >
                                Reject
                              </button>
                              <button
                                onClick={onClose}
                                className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 font-medium rounded-xl"
                              >
                                Cancel
                              </button>
                            </div>
                          </div>
                        </div>
                      ),
                    });
                  }}
                  className="flex-1 px-4 py-2 bg-red-600 text-white text-xs font-medium rounded-lg hover:bg-red-700 transition"
                >
                  Reject
                </button>
              </div>
            )}
          </motion.div>
        )}
      </Modal>

      {/* Bulk Action Modal */}
      <Modal isOpen={showBulkActionModal} onClose={() => setShowBulkActionModal(false)} title="Bulk Actions" size="md">
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            You have selected {selectedItems.length} items. What would you like to do?
          </p>

          <div className="space-y-2">
            <button
              onClick={() => {
                bulkApproveMutation.mutate({ 
                  type: activeTab === 'leave' ? 'leave' : 
                        activeTab === 'overtime' ? 'overtime' : 'manual',
                  ids: selectedItems.map(i => i._id)
                });
              }}
              className="w-full px-4 py-2.5 bg-emerald-600 text-white text-xs font-medium rounded-lg hover:bg-emerald-700 transition"
            >
              Approve Selected
            </button>
            
            <button
              onClick={() => {
                handleExport('excel', activeTab);
                setShowBulkActionModal(false);
              }}
              className="w-full px-4 py-2.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 transition"
            >
              Export Selected
            </button>
          </div>
        </div>
      </Modal>
    </motion.div>
  );
};

export default AdminPortal;