import React, { useState, useEffect, useRef, useCallback, Fragment } from 'react';
import { Menu, Transition } from '@headlessui/react';
import { CSVLink } from 'react-csv';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import { motion, AnimatePresence } from 'framer-motion';

// Icons
import { 
  FiSearch, FiFilter, FiPlus, FiEye, FiMoreVertical,
  FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight,
  FiInfo, FiFileText, FiBell, FiX, FiAlertTriangle,
  FiDownload, FiRefreshCw, FiCheckCircle, FiClock,
  FiUsers, FiUserCheck, FiUserX, FiUserPlus, FiBriefcase, FiMail,
  FiPhone, FiMapPin, FiCalendar, FiStar, FiTrendingUp,
  FiTrendingDown, FiPieChart, FiBarChart2, FiGrid,
  FiList, FiFolder, FiTag, FiCreditCard
} from 'react-icons/fi';
import { 
  AiOutlineDelete, AiOutlineFileDone, AiOutlineFileText,
  AiOutlineTeam, AiOutlineUserSwitch, AiOutlineSafety
} from "react-icons/ai";
import { 
  TbLockAccessOff, TbLockAccess, TbFileCheck, TbFileAlert,
  TbDeviceAnalytics, TbCertificate, TbBuildingCommunity
} from "react-icons/tb";
import { 
  FaUserTie, FaUserCheck, FaUserSlash, FaUserClock,
  FaArrowUp, FaArrowDown, FaFileExport, FaRegFilePdf,
  FaRegBuilding, FaRegCalendarCheck, FaRegChartBar
} from "react-icons/fa";

// Components
import AddEmployee from './addEmployee';

// Helpers
import {
  API,
  USER_ENDPOINTS,
  UPLOAD_ENDPOINTS,
  USER_TYPES,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

// Styles
import "react-confirm-alert/src/react-confirm-alert.css";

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

// Status colors with teal/slate theme
const statusColors = {
  ACTIVE: 'bg-teal-100 text-teal-700 border border-teal-200',
  BLOCKED: 'bg-red-100 text-red-700 border border-red-200',
  PENDING: 'bg-amber-100 text-amber-700 border border-amber-200',
  INACTIVE: 'bg-slate-100 text-slate-600 border border-slate-200'
};

// Department colors
const departmentColors = {
  'Engineering': 'bg-indigo-100 text-indigo-700',
  'Product': 'bg-purple-100 text-purple-700',
  'Design': 'bg-pink-100 text-pink-700',
  'Sales': 'bg-emerald-100 text-emerald-700',
  'Marketing': 'bg-amber-100 text-amber-700',
  'HR': 'bg-rose-100 text-rose-700',
  'Finance': 'bg-cyan-100 text-cyan-700',
  'Operations': 'bg-slate-100 text-slate-700',
};

// Sub-components
const StatCard = ({ title, value, icon, trend, badge, subtitle }) => {
  return (
    <motion.div 
      variants={itemVariants}
      whileHover={{ y: -2 }}
      className="relative bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-lg transition-all duration-300 group overflow-hidden"
    >
      {/* Background pattern */}
      <div className="absolute inset-0 bg-gradient-to-br from-teal-50/20 to-slate-50/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      
      {/* Top accent line */}
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 to-slate-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>

      {/* Badge for notifications */}
      {badge && badge.count > 0 && (
        <div className="absolute -top-2 -right-2 z-20">
          <div className="relative">
            <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75"></div>
            <div className="relative flex items-center justify-center min-w-[22px] h-5 px-1.5 bg-gradient-to-r from-red-500 to-rose-500 text-white text-xxs font-bold rounded-full shadow-lg">
              {badge.count}
            </div>
          </div>
        </div>
      )}

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-3">
          <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-slate-600 text-white flex items-center justify-center shadow-md shadow-teal-500/20 group-hover:scale-110 transition-transform duration-300">
            {React.cloneElement(icon, { size: 18 })}
          </div>
          
          {trend && (
            <div className={`flex items-center text-xxs font-medium px-2 py-1 rounded-full ${
              trend.value > 0 ? 'bg-teal-50 text-teal-700' : 'bg-red-50 text-red-700'
            }`}>
              {trend.value > 0 ? <FiTrendingUp size={12} className="mr-1" /> : <FiTrendingDown size={12} className="mr-1" />}
              <span>{Math.abs(trend.value)}%</span>
            </div>
          )}
        </div>

        <div>
          <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">
            {title}
          </p>
          <div className="flex items-baseline gap-2">
            <p className="text-xl font-bold text-slate-800">
              {value?.toLocaleString() || 0}
            </p>
            {subtitle && (
              <span className="text-xxs text-slate-400">{subtitle}</span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

const FilterChip = ({ label, active, onClick, icon: Icon }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xxs font-medium transition-all ${
      active 
        ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20' 
        : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
    }`}
  >
    {Icon && <Icon size={12} />}
    {label}
  </motion.button>
);

const FilterPanel = ({ filters, departments, onFilterChange, onReset, onApply }) => (
  <motion.div
    initial={{ opacity: 0, y: -10 }}
    animate={{ opacity: 1, y: 0 }}
    exit={{ opacity: 0, y: -10 }}
    className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden mb-4"
  >
    <div className="p-4 bg-gradient-to-r from-teal-50 to-slate-50 border-b border-slate-200">
      <div className="flex items-center gap-2">
        <FiFilter className="text-teal-600" size={14} />
        <h3 className="text-xs font-semibold text-slate-800">Advanced Filters</h3>
        <span className="text-xxs text-slate-500 ml-auto">Refine your employee list</span>
      </div>
    </div>
    
    <div className="p-4 grid grid-cols-1 md:grid-cols-5 gap-4">
      <div>
        <label className="block text-xxs font-medium text-slate-600 mb-2">Employee Type</label>
        <select
          className="w-full text-slate-700 text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
          value={filters.type}
          onChange={(e) => onFilterChange('type', e.target.value)}
        >
          <option value="">All Types</option>
          <option value="PERMANENT">Permanent</option>
          <option value="CONTRACT">Contract</option>
          <option value="PART_TIME">Part-time</option>
          <option value="INTERN">Intern</option>
        </select>
      </div>
      
      <div>
        <label className="block text-xxs font-medium text-slate-600 mb-2">Status</label>
        <select
          className="w-full text-slate-700 text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
          value={filters.status}
          onChange={(e) => onFilterChange('status', e.target.value)}
        >
          <option value="">All Status</option>
          <option value="ACTIVE">Active</option>
          <option value="INACTIVE">Inactive</option>
          <option value="PENDING">Pending</option>
          <option value="BLOCKED">Blocked</option>
        </select>
      </div>
      
      <div>
        <label className="block text-xxs font-medium text-slate-600 mb-2">Department</label>
        <select
          className="w-full text-slate-700 text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
          value={filters.department}
          onChange={(e) => onFilterChange('department', e.target.value)}
        >
          <option value="">All Departments</option>
          {departments.map((dept) => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-xxs font-medium text-slate-600 mb-2">Document Status</label>
        <select
          className="w-full text-slate-700 text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
          value={filters.documentStatus}
          onChange={(e) => onFilterChange('documentStatus', e.target.value)}
        >
          <option value="">All Documents</option>
          <option value="pending">Pending Approval</option>
          <option value="approved">Approved</option>
          <option value="none">No Documents</option>
        </select>
      </div>
      
      <div className="flex items-end space-x-2">
        <button
          onClick={onReset}
          className="flex-1 px-3 py-2.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-xs font-medium"
        >
          Reset
        </button>
        <button
          onClick={onApply}
          className="flex-1 px-3 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-colors text-xs font-medium shadow-md shadow-teal-600/20"
        >
          Apply
        </button>
      </div>
    </div>
  </motion.div>
);

const NotificationPanel = ({ unapprovedCount, documents, onViewAll, onClose }) => {
  if (unapprovedCount === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10, scale: 0.95 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 10, scale: 0.95 }}
      className="absolute right-0 mt-2 w-96 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50"
    >
      <div className="p-4 bg-gradient-to-r from-teal-600 to-teal-700 text-white">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <TbFileAlert size={16} />
            <h3 className="text-xs font-semibold">Document Approvals</h3>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white p-1 hover:bg-white/10 rounded-lg transition">
            <FiX size={14} />
          </button>
        </div>
        <p className="text-xxs text-teal-100 mt-1">
          {unapprovedCount} document{unapprovedCount !== 1 ? 's' : ''} pending approval
        </p>
      </div>
      
      <div className="max-h-96 overflow-y-auto">
        {documents.filter(doc => !doc.approved).slice(0, 5).map((doc, index) => (
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: index * 0.05 }}
            key={index}
            className="p-4 hover:bg-slate-50 border-b border-slate-100 last:border-0 group"
          >
            <div className="flex items-start gap-3">
              <div className="shrink-0 w-9 h-9 bg-amber-100 rounded-lg flex items-center justify-center">
                <FiFileText className="text-amber-600" size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-slate-900 line-clamp-1">
                  {doc.name || doc.originalFileName || 'Unnamed Document'}
                </p>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xxs text-slate-500">
                    {doc.owner?.firstName} {doc.owner?.lastName || 'Unknown'}
                  </span>
                  <span className="text-xxs text-slate-400">•</span>
                  <span className="text-xxs text-slate-400">
                    {new Date(doc.createdAt).toLocaleDateString()}
                  </span>
                </div>
              </div>
              <button
                onClick={() => window.open(doc.viewUrl, '_blank')}
                className="px-2.5 py-1.5 text-xxs bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-sm"
              >
                View
              </button>
            </div>
          </motion.div>
        ))}
        
        {documents.filter(doc => !doc.approved).length > 5 && (
          <div className="p-3 bg-slate-50 text-center">
            <p className="text-xxs text-slate-500">
              +{documents.filter(doc => !doc.approved).length - 5} more documents
            </p>
          </div>
        )}
      </div>
      
      <div className="p-3 border-t border-slate-100 bg-slate-50">
        <button
          onClick={onViewAll}
          className="w-full text-center text-xxs text-teal-600 hover:text-teal-800 font-medium py-1.5 hover:bg-teal-50 rounded-lg transition"
        >
          View All Pending Documents
        </button>
      </div>
    </motion.div>
  );
};

const Pagination = ({ currentPage, totalPages, itemsPerPage, totalItems, onPageChange }) => {
  const renderPageNumbers = () => {
    const pages = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }
    
    for (let i = startPage; i <= endPage; i++) {
      pages.push(
        <motion.button
          key={i}
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onPageChange(i)}
          className={`w-7 h-7 rounded-lg text-xxs font-medium transition-all ${
            i === currentPage
              ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
              : 'border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 hover:border-teal-300'
          }`}
        >
          {i}
        </motion.button>
      );
    }
    
    return pages;
  };

  return (
    <motion.div 
      variants={itemVariants}
      className="flex flex-col sm:flex-row items-center justify-between bg-white p-3 rounded-lg shadow-sm border border-slate-200"
    >
      <div className="mb-2 sm:mb-0 flex items-center gap-2">
        <FiInfo className="text-slate-400" size={12} />
        <p className="text-xxs text-slate-600">
          Showing <span className="font-medium text-teal-600">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
          <span className="font-medium text-teal-600">
            {Math.min(currentPage * itemsPerPage, totalItems)}
          </span>{' '}
          of <span className="font-medium text-teal-600">{totalItems}</span> employees
        </p>
      </div>
      
      <div className="flex items-center space-x-1">
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded-lg text-xxs font-medium text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiChevronsLeft size={12} />
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded-lg text-xxs font-medium text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiChevronLeft size={12} />
        </motion.button>
        
        <div className="flex items-center space-x-1 mx-1">
          {renderPageNumbers()}
        </div>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded-lg text-xxs font-medium text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiChevronRight size={12} />
        </motion.button>
        
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded-lg text-xxs font-medium text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <FiChevronsRight size={12} />
        </motion.button>
      </div>
    </motion.div>
  );
};

// Document Tooltip Component
const DocumentTooltip = ({ documents, type }) => {
  if (!documents || documents.length === 0) return null;
  
  const Icon = type === 'pending' ? TbFileAlert : TbFileCheck;
  const color = type === 'pending' ? 'amber' : 'teal';
  
  return (
    <div className="relative group">
      <div className={`flex items-center gap-1 px-2 py-1.5 bg-${color}-100 text-${color}-700 rounded-lg cursor-help`}>
        <Icon size={14} />
        <span className="text-xxs font-medium">{documents.length}</span>
      </div>
      
      {/* Tooltip */}
      <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-50 min-w-[240px]">
        <div className="bg-slate-800 text-white text-xxs rounded-lg py-2 px-3 shadow-xl border border-slate-700">
          <p className="font-medium mb-2 flex items-center gap-1.5 pb-1 border-b border-slate-700">
            <Icon className={`text-${color}-400`} size={12} />
            <span>{type === 'pending' ? 'Pending Documents' : 'Approved Documents'}</span>
          </p>
          <div className="max-h-32 overflow-y-auto">
            {documents.map((doc, idx) => (
              <div key={idx} className="flex items-center gap-2 py-1.5 text-slate-300 border-b border-slate-700/50 last:border-0">
                <FiFileText size={10} className="flex-shrink-0" />
                <span className="truncate text-xxs">{doc.name || doc.originalFileName}</span>
              </div>
            ))}
          </div>
        </div>
        <div className={`w-2 h-2 bg-slate-800 transform rotate-45 absolute left-4 -bottom-1`}></div>
      </div>
    </div>
  );
};

// Main Component
const EmployeesTab = () => {
  // State Management
  const [usersData, setUsersData] = useState({ users: [], numUsers: 0 });
  const [searchKeyword, setSearchKeyword] = useState("");
  const [statuses, setStatuses] = useState({ blocked: 0, active: 0, pending: 0 });
  const [showFilters, setShowFilters] = useState(false);
  const [showNotifications, setShowNotifications] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [unapprovedCount, setUnapprovedCount] = useState(0);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  const [filters, setFilters] = useState({ 
    type: '', 
    status: '',
    department: '',
    documentStatus: '',
  });

  // Modal states
  const [showNewEmployeeModal, setShowNewEmployeeModal] = useState(false);

  // Export refs
  const exportAllRef = useRef(null);

  // Pagination
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);

  // Hooks
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);
  const navigate = useNavigate();

  // Stats Cards
  const cards = [
    { 
      title: 'Total Employees', 
      value: usersData?.numUsers, 
      icon: <FaUserTie />, 
      trend: { value: 12 },
      subtitle: 'Active workforce'
    },
    { 
      title: 'Active', 
      value: statuses?.active, 
      icon: <FaUserCheck />, 
      trend: { value: 8 },
      subtitle: 'Currently working'
    },
    { 
      title: 'Pending', 
      value: statuses?.pending, 
      icon: <FaUserClock />, 
      trend: { value: 5 },
      subtitle: 'Awaiting action'
    },
    { 
      title: 'Documents', 
      value: unapprovedCount, 
      icon: <TbFileAlert />, 
      badge: { count: unapprovedCount },
      subtitle: 'Need approval'
    },
  ];
  
  // Fetch documents
  useEffect(() => {
    dispatch(showLoading());
    API.get(UPLOAD_ENDPOINTS.approve)
      .then((response) => {
        setDocuments(response || []);
        setUnapprovedCount(response.length);
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  }, [currentUser, dispatch, enqueueSnackbar, navigate]);

  const fetchUsers = useCallback(async () => {
    if (currentUser) {
      dispatch(showLoading());
      try {
        const response = await API.get(USER_ENDPOINTS.get, {
          params: {
            page: currentPage,
            dataPerPage: itemsPerPage,
            keyword: searchKeyword,
            type: filters.type,
            status: filters.status,
            documentStatus: filters.documentStatus,
          }
        });
        setUsersData(response);
        processUsers(response.users);
      } catch (error) {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      } finally {
        dispatch(hideLoading());
      }
    }
  }, [currentUser, currentPage, itemsPerPage, searchKeyword, filters.type, filters.status, filters.documentStatus, dispatch, enqueueSnackbar]);

  // Process users for stats
  const processUsers = (users = []) => {
    const counts = users.reduce((acc, user) => {
      const status = user.status?.toUpperCase();
      if (status === 'ACTIVE') acc.active += 1;
      else if (status === 'BLOCKED') acc.blocked += 1;
      else if (status === 'PENDING') acc.pending += 1;
      return acc;
    }, { blocked: 0, active: 0, pending: 0 });
    
    setStatuses(counts);
  };

  // Get unique departments for filter dropdown
  const departments = [...new Set(usersData.users.map(user => user.department).filter(Boolean))];

  // Handlers
  const handleFilterChange = (field, value) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchUsers();
  };

  const resetFilters = () => {
    setFilters({ type: '', status: '', department: '', documentStatus: '' });
    setSearchKeyword("");
    setCurrentPage(1);
  };

  const handleUpdateUserStatus = async (user) => {
    const newStatus = user.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE';
    dispatch(showLoading());
    try {
      await API.patch(`${USER_ENDPOINTS.update}${user?._id}`, { status: newStatus });
      fetchUsers();
      enqueueSnackbar(`User status updated to ${newStatus}!`, { variant: "success" });
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      dispatch(hideLoading());
    }
  };

  const deleteEmployee = (id) => {
    confirmAlert({
      customUI: ({ onClose }) => (
        <div className="bg-white rounded-xl p-6 max-w-md mx-auto shadow-2xl border border-slate-200">
          <div className="w-14 h-14 mx-auto bg-red-100 rounded-xl flex items-center justify-center mb-4">
            <FiAlertTriangle className="w-7 h-7 text-red-600" />
          </div>
          <h3 className="text-base font-bold text-slate-800 text-center mb-2">Confirm Employee Deletion</h3>
          <p className="text-xs text-slate-500 text-center mb-6">
            Are you sure you want to delete this employee? This action cannot be undone.
          </p>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className="flex-1 px-4 py-2.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-xs font-medium"
            >
              Cancel
            </button>
            <button
              onClick={async () => {
                dispatch(showLoading());
                try {
                  await API.delete(`${USER_ENDPOINTS.delete}${id}`);
                  enqueueSnackbar("Employee deleted successfully!", { variant: "success" });
                  fetchUsers();
                } catch (error) {
                  enqueueSnackbar(getAxiosError(error), { variant: "error" });
                } finally {
                  dispatch(hideLoading());
                }
                onClose();
              }}
              className="flex-1 px-4 py-2.5 bg-gradient-to-r from-red-600 to-rose-600 text-white rounded-lg hover:from-red-700 hover:to-rose-700 transition-colors text-xs font-medium shadow-md shadow-red-600/20"
            >
              Delete
            </button>
          </div>
        </div>
      )
    });
  };

  // Prepare export data
  const prepareExportData = () => {
    const headers = [
      { label: "Employee ID", key: "employeeNumber" },
      { label: "First Name", key: "firstName" },
      { label: "Last Name", key: "lastName" },
      { label: "Email", key: "email" },
      { label: "Phone", key: "phoneNumber" },
      { label: "Department", key: "department" },
      { label: "Position", key: "jobTitle" },
      { label: "Employee Type", key: "employeeType" },
      { label: "Status", key: "status" },
      { label: "Pending Documents", key: "pendingDocs" }
    ];
    
    // Add document count to each employee
    const dataWithDocs = usersData.users.map(employee => {
      const employeeDocs = documents?.filter(doc => 
        doc.owner?._id === employee._id || doc.editor?._id === employee._id
      ) || [];
      const unapprovedDocs = employeeDocs.filter(doc => !doc.approved);
      
      return {
        ...employee,
        pendingDocs: unapprovedDocs.length
      };
    });
    
    return { 
      headers, 
      data: dataWithDocs, 
      filename: "employees_export.csv" 
    };
  };

  const exportAllData = prepareExportData();

  // Effects
  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  // Quick filter chips
  const quickFilters = [
    { label: 'All', value: '', icon: FiGrid },
    { label: 'Active', value: 'ACTIVE', icon: FiUserCheck },
    { label: 'Pending', value: 'PENDING', icon: FiClock },
    { label: 'Documents', value: 'documents', icon: TbFileAlert },
  ];

  return (
    <>
      {/* Custom font styles */}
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

      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="space-y-5 p-6 bg-slate-50 min-h-screen font-sans"
      >
        {/* Header Section */}
        <motion.div variants={itemVariants} className="flex items-center justify-between">
          <div>
            <h2 className="text-xl font-bold text-slate-800">Employee Management</h2>
            <p className="text-xs text-slate-500 mt-1">Manage and monitor your workforce</p>
          </div>
          
          <div className="flex items-center gap-2">
            {/* View toggle */}
            <div className="bg-white rounded-lg border border-slate-200 p-1 flex gap-1">
              <button
                onClick={() => setViewMode('table')}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'table' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <FiList size={14} />
              </button>
              <button
                onClick={() => setViewMode('grid')}
                className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}
              >
                <FiGrid size={14} />
              </button>
            </div>
            
            {/* Notifications Bell */}
            <div className="relative">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setShowNotifications(!showNotifications)}
                className="relative p-2 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors"
              >
                <FiBell size={16} className="text-slate-600" />
                {unapprovedCount > 0 && (
                  <>
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white"></span>
                    <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-medium px-1 rounded-full min-w-4 text-center">
                      {unapprovedCount}
                    </span>
                  </>
                )}
              </motion.button>

              <AnimatePresence>
                {showNotifications && (
                  <NotificationPanel
                    unapprovedCount={unapprovedCount}
                    documents={documents}
                    onViewAll={() => {
                      setShowNotifications(false);
                      setFilters(prev => ({ ...prev, documentStatus: 'pending' }));
                    }}
                    onClose={() => setShowNotifications(false)}
                  />
                )}
              </AnimatePresence>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {cards.map((card, index) => (
            <StatCard
              key={index}
              title={card.title}
              value={card.value}
              icon={card.icon}
              trend={card.trend}
              badge={card.badge}
              subtitle={card.subtitle}
            />
          ))}
        </motion.div>

        {/* Quick Filters */}
        <motion.div variants={itemVariants} className="flex items-center gap-2">
          {quickFilters.map((filter, index) => (
            <FilterChip
              key={index}
              label={filter.label}
              icon={filter.icon}
              active={filters.status === filter.value}
              onClick={() => {
                if (filter.value === 'documents') {
                  setFilters(prev => ({ ...prev, documentStatus: 'pending' }));
                } else {
                  handleFilterChange('status', filter.value);
                  applyFilters();
                }
              }}
            />
          ))}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xxs font-medium bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 transition-colors ml-auto"
          >
            <FiFilter size={12} />
            Advanced
          </button>
        </motion.div>

        {/* Controls Section */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="p-4">
            <div className="flex flex-col md:flex-row justify-between items-center gap-3">
              <div className="relative w-full md:w-80">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={14} />
                <input
                  type="text"
                  placeholder="Search by name, email, department..."
                  value={searchKeyword}
                  onChange={(e) => setSearchKeyword(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && fetchUsers()}
                  className="pl-9 pr-3 text-slate-700 text-xs py-2.5 w-full bg-slate-50 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400"
                />
              </div>
              
              <div className="flex gap-2 w-full md:w-auto">
                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => fetchUsers()}
                  className="flex items-center gap-2 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-700 hover:bg-slate-50 text-xs transition-colors"
                >
                  <FiRefreshCw size={14} />
                  <span>Refresh</span>
                </motion.button>

                <Menu as="div" className="relative">
                  <Menu.Button className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-700 hover:bg-slate-50 text-xs">
                    <FiMoreVertical size={14} />
                    <span>Export</span>
                  </Menu.Button>
                  <Transition
                    as={Fragment}
                    enter="transition ease-out duration-100"
                    enterFrom="transform opacity-0 scale-95"
                    enterTo="transform opacity-100 scale-100"
                    leave="transition ease-in duration-75"
                    leaveFrom="transform opacity-100 scale-100"
                    leaveTo="transform opacity-0 scale-95"
                  >
                    <Menu.Items className="absolute right-0 z-10 mt-2 w-40 origin-top-right rounded-lg bg-white shadow-xl border border-slate-200 focus:outline-none overflow-hidden">
                      <div className="py-1">
                        <Menu.Item>
                          {({ active }) => (
                            <button
                              onClick={() => exportAllRef.current?.link.click()}
                              className={`${
                                active ? 'bg-slate-50' : ''
                              } flex w-full items-center px-4 py-2.5 text-xs text-slate-700 transition-colors`}
                            >
                              <FaFileExport className="mr-3 text-teal-500" size={12} />
                              <span>Export All</span>
                            </button>
                          )}
                        </Menu.Item>
                        <Menu.Item>
                          {({ active }) => (
                            <button
                              onClick={() => {
                                setFilters(prev => ({ ...prev, documentStatus: 'pending' }));
                                applyFilters();
                              }}
                              className={`${
                                active ? 'bg-slate-50' : ''
                              } flex w-full items-center px-4 py-2.5 text-xs text-slate-700 transition-colors`}
                            >
                              <FiFileText className="mr-3 text-amber-500" size={12} />
                              <span>Pending Docs</span>
                              {unapprovedCount > 0 && (
                                <span className="ml-auto bg-red-500 text-white px-1.5 py-0.5 rounded-full text-xxs">
                                  {unapprovedCount}
                                </span>
                              )}
                            </button>
                          )}
                        </Menu.Item>
                      </div>
                    </Menu.Items>
                  </Transition>
                </Menu>

                <motion.button
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  onClick={() => setShowNewEmployeeModal(true)}
                  className="flex items-center gap-2 bg-gradient-to-r from-teal-600 to-teal-700 rounded-lg px-4 py-2.5 text-white hover:from-teal-700 hover:to-teal-800 text-xs transition-all shadow-md shadow-teal-600/20"
                >
                  <FiPlus size={14} />
                  <span>Add Employee</span>
                </motion.button>
              </div>
            </div>
          </div>

          {/* Filter Panel */}
          <AnimatePresence>
            {showFilters && (
              <FilterPanel
                filters={filters}
                departments={departments}
                onFilterChange={handleFilterChange}
                onReset={resetFilters}
                onApply={applyFilters}
              />
            )}
          </AnimatePresence>
        </motion.div>

        {/* Employee Table/Grid View */}
        {viewMode === 'table' ? (
          <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    {[
                      { label: 'Employee', key: 'name' },
                      { label: 'Department', key: 'department' },
                      { label: 'Position', key: 'position' },
                      { label: 'Contact', key: 'contact' },
                      { label: 'Status', key: 'status' },
                      { label: 'Documents', key: 'documents' },
                      { label: 'Actions', key: 'actions' }
                    ].map((column) => (
                      <th
                        key={column.key}
                        scope="col"
                        className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider"
                      >
                        {column.label}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  <AnimatePresence>
                    {usersData.users.map((employee, index) => {
                      const employeeDocs = documents?.filter(doc => 
                        doc.owner?._id === employee._id || doc.editor?._id === employee._id
                      ) || [];
                      const unapprovedDocs = employeeDocs.filter(doc => !doc.approved);
                      const approvedDocs = employeeDocs.filter(doc => doc.approved);
                      
                      return (
                        <motion.tr
                          key={employee._id}
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          transition={{ delay: index * 0.02 }}
                          className="hover:bg-slate-50/80 transition-colors group"
                        >
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center">
                              <div className="relative">
                                <div className="h-9 w-9 rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white font-medium text-xs shadow-sm uppercase">
                                  {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                                </div>
                                {employee.status === 'ACTIVE' && (
                                  <div className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-teal-500 rounded-full border-2 border-white"></div>
                                )}
                              </div>
                              <div className="ml-3">
                                <div className="text-xs font-medium text-slate-800 capitalize">
                                  {employee.firstName} {employee.lastName}
                                </div>
                                <div className="text-xxs text-slate-400">
                                  ID: {employee.employeeNumber || 'N/A'}
                                </div>
                              </div>
                            </div>
                          </td>
                          
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <FiBriefcase className="text-slate-400" size={12} />
                              <span className={`text-xs px-2 py-0.5 rounded-md ${
                                departmentColors[employee.department] || 'bg-slate-100 text-slate-600'
                              }`}>
                                {employee.department || '-'}
                              </span>
                            </div>
                          </td>
                          
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className="text-xs text-slate-600 capitalize">
                              {employee.jobTitle || '-'}
                            </span>
                          </td>
                          
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex flex-col gap-0.5">
                              <div className="flex items-center gap-1">
                                <FiMail className="text-slate-400" size={10} />
                                <span className="text-xs text-slate-600 truncate max-w-[140px]">
                                  {employee.email || '-'}
                                </span>
                              </div>
                              {employee.phoneNumber && (
                                <div className="flex items-center gap-1">
                                  <FiPhone className="text-slate-400" size={10} />
                                  <span className="text-xxs text-slate-500">{employee.phoneNumber}</span>
                                </div>
                              )}
                            </div>
                          </td>
                          
                          <td className="px-4 py-3 whitespace-nowrap">
                            <span className={`px-2 py-1 inline-flex text-xxs leading-4 font-medium rounded-md capitalize ${statusColors[employee.status] || 'bg-slate-100 text-slate-600'}`}>
                              {employee.status?.toLowerCase() || '-'}
                            </span>
                          </td>
                          
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              {unapprovedDocs.length > 0 && (
                                <DocumentTooltip documents={unapprovedDocs} type="pending" />
                              )}
                              {approvedDocs.length > 0 && (
                                <DocumentTooltip documents={approvedDocs} type="approved" />
                              )}
                              {employeeDocs.length === 0 && (
                                <span className="text-xxs text-slate-400 italic">No docs</span>
                              )}
                            </div>
                          </td>
                          
                          <td className="px-4 py-3 whitespace-nowrap">
                            <div className="flex items-center gap-1">
                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => navigate(`/employees/${employee._id}`)}
                                className="p-1.5 text-slate-400 hover:text-teal-600 rounded-md hover:bg-teal-50 transition-colors relative group"
                              >
                                <FiEye size={14} />
                                <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xxs px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                                  View
                                </span>
                              </motion.button>

                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => deleteEmployee(employee._id)}
                                className="p-1.5 text-slate-400 hover:text-red-600 rounded-md hover:bg-red-50 transition-colors relative group"
                              >
                                <AiOutlineDelete size={14} />
                                <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xxs px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                                  Delete
                                </span>
                              </motion.button>

                              <motion.button
                                whileHover={{ scale: 1.1 }}
                                whileTap={{ scale: 0.9 }}
                                onClick={() => handleUpdateUserStatus(employee)}
                                className={`p-1.5 rounded-md transition-colors relative group ${
                                  employee.status === 'ACTIVE' 
                                    ? 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'
                                    : 'text-slate-400 hover:text-teal-600 hover:bg-teal-50' 
                                }`}
                              >
                                {employee.status === 'ACTIVE' ? (
                                  <TbLockAccessOff size={14} />
                                ) : (
                                  <TbLockAccess size={14} />
                                )}
                                <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xxs px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                                  {employee.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                                </span>
                              </motion.button>
                            </div>
                          </td>
                        </motion.tr>
                      );
                    })}
                  </AnimatePresence>
                  
                  {usersData.users.length === 0 && (
                    <tr>
                      <td colSpan="7" className="px-4 py-8 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mb-3">
                            <FiUsers className="w-8 h-8 text-slate-400" />
                          </div>
                          <p className="text-xs text-slate-500 mb-3">No employees found matching your criteria.</p>
                          <button
                            onClick={resetFilters}
                            className="px-4 py-2 text-xxs bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-sm"
                          >
                            Clear Filters
                          </button>
                        </div>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </motion.div>
        ) : (
          // Grid View
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {usersData.users.map((employee, index) => {
                const employeeDocs = documents?.filter(doc => 
                  doc.owner?._id === employee._id || doc.editor?._id === employee._id
                ) || [];
                const unapprovedDocs = employeeDocs.filter(doc => !doc.approved);
                
                return (
                  <motion.div
                    key={employee._id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 0.95 }}
                    transition={{ delay: index * 0.03 }}
                    className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-lg transition-all group"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="relative">
                          <div className="h-12 w-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white font-semibold text-base shadow-md">
                            {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                          </div>
                          {employee.status === 'ACTIVE' && (
                            <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-teal-500 rounded-full border-2 border-white"></div>
                          )}
                        </div>
                        <div>
                          <h4 className="text-sm font-semibold text-slate-800 capitalize">
                            {employee.firstName} {employee.lastName}
                          </h4>
                          <p className="text-xxs text-slate-400 mt-0.5">ID: {employee.employeeNumber || 'N/A'}</p>
                        </div>
                      </div>
                      
                      <span className={`px-2 py-1 text-xxs font-medium rounded-md capitalize ${statusColors[employee.status]}`}>
                        {employee.status?.toLowerCase()}
                      </span>
                    </div>
                    
                    <div className="space-y-2 mb-3">
                      <div className="flex items-center gap-2 text-xs">
                        <FiBriefcase className="text-slate-400" size={12} />
                        <span className="text-slate-600">{employee.department || '-'}</span>
                      </div>
                      <div className="flex items-center gap-2 text-xs">
                        <FiMail className="text-slate-400" size={12} />
                        <span className="text-slate-600 truncate">{employee.email || '-'}</span>
                      </div>
                      {employee.phoneNumber && (
                        <div className="flex items-center gap-2 text-xs">
                          <FiPhone className="text-slate-400" size={12} />
                          <span className="text-slate-600">{employee.phoneNumber}</span>
                        </div>
                      )}
                    </div>
                    
                    <div className="flex items-center justify-between pt-3 border-t border-slate-100">
                      <div className="flex items-center gap-2">
                        {unapprovedDocs.length > 0 && (
                          <div className="flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 rounded-md">
                            <TbFileAlert size={12} />
                            <span className="text-xxs font-medium">{unapprovedDocs.length}</span>
                          </div>
                        )}
                      </div>
                      
                      <div className="flex items-center gap-1">
                        <button
                          onClick={() => navigate(`/employees/${employee._id}`)}
                          className="p-1.5 text-slate-400 hover:text-teal-600 rounded-md hover:bg-teal-50 transition-colors"
                        >
                          <FiEye size={14} />
                        </button>
                        <button
                          onClick={() => handleUpdateUserStatus(employee)}
                          className={`p-1.5 rounded-md transition-colors ${
                            employee.status === 'ACTIVE' 
                              ? 'text-slate-400 hover:text-amber-600 hover:bg-amber-50'
                              : 'text-slate-400 hover:text-teal-600 hover:bg-teal-50'
                          }`}
                        >
                          {employee.status === 'ACTIVE' ? <TbLockAccessOff size={14} /> : <TbLockAccess size={14} />}
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Pagination */}
        <Pagination
          currentPage={currentPage}
          totalPages={Math.ceil(usersData.numUsers / itemsPerPage)}
          itemsPerPage={itemsPerPage}
          totalItems={usersData.numUsers}
          onPageChange={setCurrentPage}
        />

        {/* Modals */}
        <AddEmployee 
          isOpen={showNewEmployeeModal} 
          onClose={() => setShowNewEmployeeModal(false)}
          onSuccess={() => {
            fetchUsers();
            setShowNewEmployeeModal(false);
          }}
        />
        
        {/* Hidden CSV export link */}
        {exportAllData && (
          <CSVLink
            data={exportAllData.data}
            headers={exportAllData.headers}
            filename={exportAllData.filename}
            className="hidden"
            ref={exportAllRef}
          />
        )}
      </motion.div>
    </>
  );
};

export default EmployeesTab;
