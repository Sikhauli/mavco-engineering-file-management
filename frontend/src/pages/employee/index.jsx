import React, { useState, useEffect, useRef, useCallback, Fragment } from 'react';
import { Menu, Transition } from '@headlessui/react';
import { CSVLink } from 'react-csv';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";

// Icons
import { 
  FiSearch, FiFilter, FiPlus, FiEye, FiMoreVertical,
  FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight,
  FiMoreHorizontal, FiInfo, FiFileText, FiBell, FiX, FiAlertTriangle
} from 'react-icons/fi';
import { 
  AiOutlineDelete 
} from "react-icons/ai";
import { 
  TbLockAccessOff, TbLockAccess 
} from "react-icons/tb";

import { 
  FaUserTie, 
  FaUserCheck, 
  FaUserSlash, 
  FaUserClock,
  FaArrowUp,
  FaArrowDown,
  FaFileExport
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

// Status colors constant
const statusColors = {
  ACTIVE: 'bg-green-100 text-green-800',
  BLOCKED: 'bg-red-100 text-red-800',
  PENDING: 'bg-amber-100 text-amber-800',
  INACTIVE: 'bg-gray-100 text-gray-800'
};

// Sub-components
const StatCard = ({ title, value, icon, color = "indigo", onClick, trend, badge }) => {
  const colorConfig = {
    indigo: {
      bg: "bg-gradient-to-br from-indigo-500/10 to-indigo-600/10",
      border: "border-indigo-200/50",
      text: "text-indigo-700",
      iconBg: "bg-indigo-500",
      hover: "hover:shadow-lg hover:-translate-y-0.5 hover:border-indigo-300"
    },
    green: {
      bg: "bg-gradient-to-br from-green-500/10 to-green-600/10",
      border: "border-green-200/50",
      text: "text-green-700",
      iconBg: "bg-green-500",
      hover: "hover:shadow-lg hover:-translate-y-0.5 hover:border-green-300"
    },
    red: {
      bg: "bg-gradient-to-br from-red-500/10 to-red-600/10",
      border: "border-red-200/50",
      text: "text-red-700",
      iconBg: "bg-red-500",
      hover: "hover:shadow-lg hover:-translate-y-0.5 hover:border-red-300"
    },
    amber: {
      bg: "bg-gradient-to-br from-amber-500/10 to-amber-600/10",
      border: "border-amber-200/50",
      text: "text-amber-700",
      iconBg: "bg-amber-500",
      hover: "hover:shadow-lg hover:-translate-y-0.5 hover:border-amber-300"
    }
  };

  const config = colorConfig[color] || colorConfig.indigo;

  return (
    <div 
      onClick={onClick}
      className={`relative p-5 rounded-2xl border ${config.bg} ${config.border} ${config.hover} transition-all duration-300 cursor-pointer group overflow-hidden backdrop-blur-sm`}
    >
      {/* Badge for notifications */}
      {badge && badge.count > 0 && (
        <div className="absolute -top-2 -right-2 z-20">
          <div className="relative">
            <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75"></div>
            <div className="relative flex items-center justify-center min-w-[24px] h-6 px-1.5 bg-red-500 text-white text-xs font-bold rounded-full shadow-lg">
              {badge.count}
            </div>
          </div>
        </div>
      )}

      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.03]">
        <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white"></div>
        <div className="absolute -right-2 -bottom-2 w-16 h-16 rounded-full bg-white"></div>
      </div>

      {/* Shine effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>

      <div className="relative z-10">
        <div className="flex items-center justify-between mb-4">
          <div className={`p-3 rounded-xl ${config.iconBg} text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
            {React.cloneElement(icon, { size: 20 })}
          </div>
          
          {trend && (
            <div className={`flex items-center text-xs font-semibold px-2 py-1 rounded-full ${
              trend.value > 0 ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'
            }`}>
              {trend.value > 0 ? <FaArrowUp size={10} /> : <FaArrowDown size={10} />}
              <span className="ml-1">{Math.abs(trend.value)}%</span>
            </div>
          )}
        </div>

        <div>
          <p className={`text-sm font-medium uppercase tracking-wide ${config.text} opacity-80 mb-1`}>
            {title}
          </p>
          <p className={`text-2xl font-bold ${config.text}`}>
            {value?.toLocaleString() || 0}
          </p>
        </div>
      </div>

      {/* Progress bar indicator */}
      <div className="relative mt-4 w-full bg-white/30 rounded-full h-1.5">
        <div 
          className={`absolute top-0 left-0 h-full rounded-full ${config.iconBg} transition-all duration-1000`}
          style={{ width: `${Math.min((value / 150) * 100, 100)}%` }}
        ></div>
      </div>

      {/* Corner accent */}
      <div className={`absolute top-0 right-0 w-3 h-3 ${config.border} border-b-2 border-l-2 rounded-bl-2xl`}></div>
    </div>
  );
};

const FilterPanel = ({ filters, departments, onFilterChange, onReset, onApply }) => (
  <div className="bg-gray-50 p-4 rounded-lg grid grid-cols-1 md:grid-cols-5 gap-4 mb-4">
    <div>
      <label className="block text-xs font-medium text-gray-700 mb-2">Employee Type</label>
      <select
        className="w-full text-gray-700 text-xs p-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-green-500 focus:border-green-500"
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
      <label className="block text-xs font-medium text-gray-700 mb-2">Status</label>
      <select
        className="w-full text-gray-700 text-xs p-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-green-500 focus:border-green-500"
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
      <label className="block text-xs font-medium text-gray-700 mb-2">Department</label>
      <select
        className="w-full text-gray-700 text-xs p-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-green-500 focus:border-green-500"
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
      <label className="block text-xs font-medium text-gray-700 mb-2">Document Status</label>
      <select
        className="w-full text-gray-700 text-xs p-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-green-500 focus:border-green-500"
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
        className="flex-1 px-3 py-2 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors text-xs font-medium"
      >
        Reset
      </button>
      <button
        onClick={onApply}
        className="flex-1 px-3 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors text-xs font-medium"
      >
        Apply
      </button>
    </div>
  </div>
);

const NotificationPanel = ({ unapprovedCount, documents, onViewAll, onClose }) => {
  if (unapprovedCount === 0) return null;

  return (
    <div className="absolute right-0 mt-2 w-96 bg-white rounded-lg shadow-xl border border-gray-200 z-50">
      <div className="p-4 border-b border-gray-100 flex justify-between items-center">
        <div>
          <h3 className="text-sm font-semibold text-gray-700">Document Approvals</h3>
          <p className="text-xs text-gray-500 mt-1">
            {unapprovedCount} document{unapprovedCount !== 1 ? 's' : ''} pending approval
          </p>
        </div>
        <button onClick={onClose} className="text-gray-400 hover:text-gray-600">
          <FiX size={16} />
        </button>
      </div>
      
      <div className="max-h-96 overflow-y-auto">
        {documents.filter(doc => !doc.approved).map((doc, index) => (
          <div key={index} className="p-4 hover:bg-gray-50 border-b border-gray-100 last:border-0">
            <div className="flex items-start gap-3">
              <div className="shrink-0 w-8 h-8 bg-amber-100 rounded-full flex items-center justify-center">
                <FiFileText className="text-amber-600" size={14} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-xs font-medium text-gray-900 truncate">
                  {doc.name || doc.originalFileName || 'Unnamed Document'}
                </p>
                <p className="text-xs text-gray-500 mt-0.5">
                  Uploaded by: {doc.owner?.firstName} {doc.owner?.lastName || 'Unknown'}
                </p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {new Date(doc.createdAt).toLocaleDateString()}
                </p>
              </div>
              <button
                onClick={() => window.open(doc.viewUrl, '_blank')}
                className="px-2 py-1 text-xs bg-indigo-600 text-white rounded hover:bg-indigo-700"
              >
                View
              </button>
            </div>
          </div>
        ))}
      </div>
      
      <div className="p-3 border-t border-gray-100 bg-gray-50 rounded-b-lg">
        <button
          onClick={onViewAll}
          className="w-full text-center text-xs text-indigo-600 hover:text-indigo-800 font-medium py-1"
        >
          View All Pending Documents
        </button>
      </div>
    </div>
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
        <button
          key={i}
          onClick={() => onPageChange(i)}
          className={`px-2 py-1 rounded text-xs font-medium ${
            i === currentPage
              ? 'bg-green-500 text-white border-green-500 shadow-sm'
              : 'border border-gray-300 text-gray-700 bg-white hover:bg-gray-50'
          }`}
        >
          {i}
        </button>
      );
    }
    
    return pages;
  };

  return (
    <div className="flex flex-col sm:flex-row items-center justify-between bg-white p-3 rounded-lg shadow-sm border border-gray-200">
      <div className="mb-2 sm:mb-0 flex items-center">
        <FiInfo className="text-gray-400 mr-2 text-xs" />
        <p className="text-xs text-gray-600">
          Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
          <span className="font-medium">
            {Math.min(currentPage * itemsPerPage, totalItems)}
          </span>{' '}
          of <span className="font-medium">{totalItems}</span> employees
        </p>
      </div>
      
      <div className="flex items-center space-x-1">
        <button
          onClick={() => onPageChange(1)}
          disabled={currentPage === 1}
          className="px-2 py-1 border border-gray-300 rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          title="First page"
        >
          <FiChevronsLeft className="mr-1 text-xs" />
          First
        </button>
        
        <button
          onClick={() => onPageChange(currentPage - 1)}
          disabled={currentPage === 1}
          className="px-2 py-1 border border-gray-300 rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          title="Previous page"
        >
          <FiChevronLeft className="mr-1 text-xs" />
          Prev
        </button>
        
        {renderPageNumbers()}
        
        <button
          onClick={() => onPageChange(currentPage + 1)}
          disabled={currentPage === totalPages}
          className="px-2 py-1 border border-gray-300 rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          title="Next page"
        >
          Next
          <FiChevronRight className="ml-1 text-xs" />
        </button>
        
        <button
          onClick={() => onPageChange(totalPages)}
          disabled={currentPage === totalPages}
          className="px-2 py-1 border border-gray-300 rounded text-xs font-medium text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed flex items-center"
          title="Last page"
        >
          Last
          <FiChevronsRight className="ml-1 text-xs" />
        </button>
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
      color: "indigo",
      onClick: () => resetFilters(),
      trend: { value: +12 }
    },
    { 
      title: 'Active', 
      value: statuses?.active, 
      icon: <FaUserCheck />, 
      color: "green",
      onClick: () => handleFilterChange('status', 'ACTIVE'),
      trend: { value: +8 }
    },
    { 
      title: 'Blocked', 
      value: statuses?.blocked, 
      icon: <FaUserSlash />, 
      color: "red",
      onClick: () => handleFilterChange('status', 'BLOCKED'),
      trend: { value: -2 }
    },
    { 
      title: 'Pending', 
      value: statuses?.pending, 
      icon: <FaUserClock />, 
      color: "amber",
      onClick: () => handleFilterChange('status', 'PENDING'),
      trend: { value: +5 }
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
      title: "Confirm Employee Deletion",
      message: "Are you sure you want to delete this employee? This action cannot be undone.",
      buttons: [
        {
          label: "Cancel",
          className: "px-3 py-1.5 text-xs font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50",
          onClick: () => {}
        },
        {
          label: "Delete",
          className: "px-3 py-1.5 text-xs font-medium text-white bg-red-600 border border-transparent rounded-md hover:bg-red-700",
          onClick: async () => {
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
          }
        }
      ]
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

  return (
    <div className="space-y-4 p-4 bg-gray-50 min-h-screen">
      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        {cards.map((card, index) => (
          <StatCard
            key={index}
            title={card.title}
            value={card.value}
            icon={card.icon}
            color={card.color}
            onClick={card.onClick}
            trend={card.trend}
            badge={card.badge}
          />
        ))}
      </div>

      {/* Controls Section */}
      <div className="bg-white p-3 rounded-lg shadow-sm">
        <div className="flex flex-col md:flex-row justify-between items-center gap-3 mb-3">
          <div className="relative w-full md:w-80">
            <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xs" />
            <input
              type="text"
              placeholder="Search employees..."
              value={searchKeyword}
              onChange={(e) => setSearchKeyword(e.target.value)}
              onKeyPress={(e) => e.key === 'Enter' && fetchUsers()}
              className="pl-8 pr-3 text-gray-700 text-xs py-2 w-full bg-white rounded border border-gray-300 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
            />
          </div>
          
          <div className="flex gap-2 w-full md:w-auto">
            <button
              onClick={() => setShowFilters(!showFilters)}
              className={`flex items-center gap-1 border rounded px-3 py-1.5 text-xs transition-colors ${
                showFilters 
                  ? 'bg-green-600 text-white border-green-600' 
                  : 'bg-white text-gray-700 border-gray-300 hover:bg-gray-50'
              }`}
            >
              <FiFilter size={12} />
              <span className='text-xs'>Filters</span>
            </button>

            <Menu as="div" className="relative">
              <Menu.Button className="flex items-center gap-1 bg-white border border-gray-300 rounded px-3 py-1.5 text-gray-700 hover:bg-gray-50 text-xs">
                <FiMoreVertical size={12} />
                <span className='text-xs'>More</span>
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
                <Menu.Items className="absolute right-0 z-10 mt-1 w-40 origin-top-right rounded bg-white shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none">
                  <div className="py-1">
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={() => exportAllRef.current?.link.click()}
                          className={`${
                            active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'
                          } flex w-full items-center px-3 py-1.5 text-xs`}
                        >
                          <FaFileExport className="mr-2 text-xs text-indigo-500" />
                          <span className='text-xs'>Export All</span>
                        </button>
                      )}
                    </Menu.Item>
                    <Menu.Item>
                      {({ active }) => (
                        <button
                          onClick={() => {}}
                          className={`${
                            active ? 'bg-gray-100 text-gray-900' : 'text-gray-700'
                          } flex w-full items-center px-3 py-1.5 text-xs`}
                        >
                          <FiFileText className="mr-2 text-xs text-amber-500" />
                          <span className='text-xs'>Pending Docs</span>
                          {unapprovedCount > 0 && (
                            <span className="ml-auto bg-red-500 text-white px-1.5 py-0.5 rounded-full text-[10px]">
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

            <button
              onClick={() => setShowNewEmployeeModal(true)}
              className="flex items-center gap-1 bg-green-600 rounded px-3 py-1.5 text-white hover:bg-green-700 text-xs transition-colors"
            >
              <FiPlus size={12} />
              <span className='text-xs'>Add</span>
            </button>
          </div>
        </div>

        {/* Filter Panel */}
        {showFilters && (
          <FilterPanel
            filters={filters}
            departments={departments}
            onFilterChange={handleFilterChange}
            onReset={resetFilters}
            onApply={applyFilters}
          />
        )}
      </div>

      {/* Employee Table */}
      <div className="bg-white rounded-lg shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                {[
                  { key: 'employeeNumber', label: 'ID' },
                  { key: 'name', label: 'Name' },
                  { key: 'department', label: 'Department' },
                  { key: 'jobTitle', label: 'Position' },
                  { key: 'employeeType', label: 'Type' },
                  { key: 'email', label: 'Email' },
                  { key: 'status', label: 'Status' },
                  { key: 'documents', label: 'Documents' },
                  { label: 'Actions' }
                ].map((column) => (
                  <th
                    key={column.key || column.label}
                    scope="col"
                    className="px-3 py-2 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {usersData.users.map((employee) => {
                const employeeDocs = documents?.filter(doc => 
                  doc.owner?._id === employee._id || doc.editor?._id === employee._id
                ) || [];
                const unapprovedDocs = employeeDocs.filter(doc => !doc.approved);
                const approvedDocs = employeeDocs.filter(doc => doc.approved);
                
                return (
                  <tr key={employee._id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-3 py-2 whitespace-nowrap text-xs font-medium text-gray-900">
                      <div className="flex items-center gap-2">
                        {employee.employeeNumber || '-'}
                      
                      </div>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <div className="flex items-center">
                        <div className="relative">
                          <div className="h-8 w-8 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-medium uppercase text-xs">
                            {employee.firstName?.charAt(0)}{employee.lastName?.charAt(0)}
                          </div>
                        </div>
                        <div className="ml-2">
                          <div className="text-xs font-medium text-gray-900 capitalize">
                            {employee.firstName} {employee.lastName}
                          </div>
                          <div className="text-xs text-gray-500">{employee.phoneNumber || '-'}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500 capitalize">
                      {employee.department || '-'}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500 capitalize">
                      {employee.jobTitle || '-'}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500 capitalize">
                      {employee.employeeType || '-'}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap text-xs text-gray-500">
                      {employee.email || '-'}
                    </td>
                    <td className="px-3 py-2 whitespace-nowrap">
                      <span className={`px-2 py-1 inline-flex text-xs leading-4 font-semibold rounded-full capitalize ${statusColors[employee.status] || 'bg-gray-100 text-gray-800'}`}>
                        {employee.status?.toLowerCase() || '-'}
                      </span>
                    </td>
                    
                    {/* Documents Column */}
                    <td className="px-3 py-2 whitespace-nowrap">
                      <div className="flex items-center gap-2">
                        {unapprovedDocs.length > 0 && (
                          <div className="relative group">
                            <button
                              onClick={() => {}}
                              className="flex items-center gap-1 px-2 py-1 bg-amber-100 text-amber-700 rounded-lg hover:bg-amber-200 transition-colors"
                            >
                              <FiFileText size={12} />
                              <span className="text-xs font-medium">{unapprovedDocs.length}</span>
                            </button>
                            
                            {/* Tooltip with document names */}
                            <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-50 min-w-[200px]">
                              <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3">
                                <p className="font-semibold mb-1">Pending Documents:</p>
                                {unapprovedDocs.map((doc, idx) => (
                                  <div key={idx} className="flex items-center gap-1 mt-1 text-gray-300">
                                    <FiFileText size={10} />
                                    <span className="truncate">{doc.name || doc.originalFileName}</span>
                                  </div>
                                ))}
                              </div>
                              <div className="w-2 h-2 bg-gray-900 transform rotate-45 absolute left-4 -bottom-1"></div>
                            </div>
                          </div>
                        )}
                        
                        {approvedDocs.length > 0 && (
                          <div className="relative group">
                            <div className="flex items-center gap-1 px-2 py-1 bg-green-100 text-green-700 rounded-lg">
                              <FiFileText size={12} />
                              <span className="text-xs font-medium">{approvedDocs.length}</span>
                            </div>
                            
                            {/* Tooltip for approved docs */}
                            <div className="absolute left-0 bottom-full mb-2 hidden group-hover:block z-50 min-w-[200px]">
                              <div className="bg-gray-900 text-white text-xs rounded-lg py-2 px-3">
                                <p className="font-semibold mb-1">Approved Documents:</p>
                                {approvedDocs.map((doc, idx) => (
                                  <div key={idx} className="flex items-center gap-1 mt-1 text-gray-300">
                                    <FiFileText size={10} />
                                    <span className="truncate">{doc.name || doc.originalFileName}</span>
                                  </div>
                                ))}
                              </div>
                              <div className="w-2 h-2 bg-gray-900 transform rotate-45 absolute left-4 -bottom-1"></div>
                            </div>
                          </div>
                        )}
                        
                        {employeeDocs.length === 0 && (
                          <span className="text-xs text-gray-400">No documents</span>
                        )}
                      </div>
                    </td>
                    
                    <td className="px-3 py-2 whitespace-nowrap text-right text-xs font-medium">
                      <div className="flex items-center justify-end space-x-1">
                        <button
                          onClick={() => navigate(`/employees/${employee._id}`)}
                          className="text-indigo-600 hover:text-indigo-900 p-1.5 rounded hover:bg-indigo-50 transition-colors relative group"
                          title="View Details"
                        >
                          <FiEye className="h-3.5 w-3.5" />
                          
                        </button>

                        <button
                          onClick={() => deleteEmployee(employee._id)}
                          className="text-red-600 hover:text-red-900 p-1.5 rounded hover:bg-red-50 transition-colors"
                          title="Delete Employee"
                        >
                          <AiOutlineDelete className="h-3.5 w-3.5" />
                        </button>

                        <button
                          onClick={() => handleUpdateUserStatus(employee)}
                          className={`p-1.5 rounded transition-colors ${
                            employee.status === 'ACTIVE' 
                              ? 'text-green-600 hover:text-green-900 hover:bg-green-50'
                              : 'text-red-600 hover:text-red-700 hover:bg-red-50' 
                          }`}
                          title={employee.status === 'ACTIVE' ? 'Deactivate' : 'Activate'}
                        >
                          {employee.status === 'ACTIVE' ? (
                            <TbLockAccessOff className="h-3.5 w-3.5" />
                          ) : (
                            <TbLockAccess className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {usersData.users.length === 0 && (
                <tr>
                  <td colSpan="9" className="px-3 py-4 text-center text-xs text-gray-500">
                    No employees found matching your criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>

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
    </div>
  );
};

export default EmployeesTab;