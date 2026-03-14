import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import { motion, AnimatePresence } from 'framer-motion';
import "react-confirm-alert/src/react-confirm-alert.css";

// Icons
import { 
  FiSearch, FiPlus, FiMoreVertical, FiFilter, FiRefreshCw,
  FiUsers, FiUserCheck, FiUserX, FiAward, FiUserMinus, 
  FiChevronRight, FiDownload, FiUpload, FiGrid, FiList,
  FiEye, FiTrash2, FiLock, FiUnlock, FiMail, FiPhone,
  FiMapPin, FiCalendar, FiStar, FiTrendingUp, FiTrendingDown,
  FiBarChart2, FiPieChart, FiClock, FiCheckCircle, FiXCircle,
  FiAlertCircle
} from 'react-icons/fi';
import { 
  FaFileImport, FaFileExport, FaUserGraduate, FaUserTie 
} from "react-icons/fa";
import { 
  TbFileAlert, TbFileCheck, TbCertificate, TbSchool 
} from "react-icons/tb";
import { 
  IoMdSchool, IoMdPeople 
} from "react-icons/io";

// Components
import DataTable from "../../components/UsersTable";
import AddLearnerModal from './modals/addLearner';
import AddBulkLearnerModal from './modals/bulkLearners';

// Helpers
import {
  API,
  USER_ENDPOINTS,
  LEARNER_ENDPOINTS,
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

// Status colors configuration
const statusConfig = {
  ACTIVE: {
    label: 'Active',
    color: 'bg-emerald-100 text-emerald-700 border-emerald-200',
    dotColor: 'bg-emerald-500',
    icon: FiUserCheck
  },
  PENDING: {
    label: 'Pending',
    color: 'bg-amber-100 text-amber-700 border-amber-200',
    dotColor: 'bg-amber-500',
    icon: FiClock
  },
  BLOCKED: {
    label: 'Blocked',
    color: 'bg-red-100 text-red-700 border-red-200',
    dotColor: 'bg-red-500',
    icon: FiXCircle
  },
  'DROPPED-OUT': {
    label: 'Dropped Out',
    color: 'bg-slate-100 text-slate-700 border-slate-200',
    dotColor: 'bg-slate-500',
    icon: FiUserMinus
  },
  COMPLETE: {
    label: 'Complete',
    color: 'bg-blue-100 text-blue-700 border-blue-200',
    dotColor: 'bg-blue-500',
    icon: FiCheckCircle
  }
};

// Stat Card Component
const StatCard = ({ description, total, icon, color = "teal", onClick, statusFilter, isActive }) => {
  const colors = {
    teal: {
      bg: "bg-gradient-to-br from-teal-50 to-emerald-50",
      text: "text-teal-700",
      hover: "hover:shadow-teal-200/50",
      border: "border-teal-200",
      hoverBorder: "hover:border-teal-300",
      iconBg: "bg-gradient-to-br from-teal-500 to-teal-600",
      ring: "ring-teal-500"
    },
    emerald: {
      bg: "bg-gradient-to-br from-emerald-50 to-green-50",
      text: "text-emerald-700",
      hover: "hover:shadow-emerald-200/50",
      border: "border-emerald-200",
      hoverBorder: "hover:border-emerald-300",
      iconBg: "bg-gradient-to-br from-emerald-500 to-emerald-600",
      ring: "ring-emerald-500"
    },
    blue: {
      bg: "bg-gradient-to-br from-blue-50 to-indigo-50",
      text: "text-blue-700",
      hover: "hover:shadow-blue-200/50",
      border: "border-blue-200",
      hoverBorder: "hover:border-blue-300",
      iconBg: "bg-gradient-to-br from-blue-500 to-blue-600",
      ring: "ring-blue-500"
    },
    amber: {
      bg: "bg-gradient-to-br from-amber-50 to-orange-50",
      text: "text-amber-700",
      hover: "hover:shadow-amber-200/50",
      border: "border-amber-200",
      hoverBorder: "hover:border-amber-300",
      iconBg: "bg-gradient-to-br from-amber-500 to-amber-600",
      ring: "ring-amber-500"
    },
    purple: {
      bg: "bg-gradient-to-br from-purple-50 to-violet-50",
      text: "text-purple-700",
      hover: "hover:shadow-purple-200/50",
      border: "border-purple-200",
      hoverBorder: "hover:border-purple-300",
      iconBg: "bg-gradient-to-br from-purple-500 to-purple-600",
      ring: "ring-purple-500"
    },
    red: {
      bg: "bg-gradient-to-br from-red-50 to-rose-50",
      text: "text-red-700",
      hover: "hover:shadow-red-200/50",
      border: "border-red-200",
      hoverBorder: "hover:border-red-300",
      iconBg: "bg-gradient-to-br from-red-500 to-red-600",
      ring: "ring-red-500"
    }
  };

  const colorScheme = colors[color] || colors.teal;

  return (
    <motion.div 
      variants={itemVariants}
      whileHover={{ y: -2 }}
      onClick={() => onClick?.(statusFilter)}
      className={`
        relative p-5 rounded-xl border ${colorScheme.border} ${colorScheme.bg} 
        transition-all duration-300 cursor-pointer overflow-hidden group
        hover:shadow-lg ${colorScheme.hover} ${colorScheme.hoverBorder}
        ${isActive ? `ring-2 ${colorScheme.ring} ring-offset-2` : ""}
      `}
    >
      {/* Background pattern */}
      <div className="absolute inset-0 opacity-[0.02]">
        <div className="absolute -right-4 -top-4 w-24 h-24 rounded-full bg-white"></div>
        <div className="absolute -right-2 -bottom-2 w-16 h-16 rounded-full bg-white"></div>
      </div>

      {/* Shine effect on hover */}
      <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent -translate-x-full group-hover:translate-x-full transition-transform duration-700"></div>

      <div className="relative z-10">
        <div className="flex justify-between items-start">
          <div>
            <p className={`text-2xl font-bold ${colorScheme.text}`}>{total || 0}</p>
            <p className="text-xs font-medium mt-2 text-slate-600">{description}</p>
          </div>
          <div className={`p-3 rounded-lg ${colorScheme.iconBg} text-white shadow-lg group-hover:scale-110 transition-transform duration-300`}>
            {React.cloneElement(icon, { size: 20 })}
          </div>
        </div>
        
        <div className="mt-4 pt-3 border-t border-slate-200/50">
          <div className="text-xxs text-slate-500 font-medium flex items-center group-hover:text-teal-600 transition-colors">
            <span>View details</span>
            <FiChevronRight className="ml-1 group-hover:translate-x-1 transition-transform" size={12} />
          </div>
        </div>
      </div>

      {/* Corner accent */}
      <div className={`absolute top-0 right-0 w-3 h-3 ${colorScheme.border} border-b-2 border-l-2 rounded-bl-2xl`}></div>
    </motion.div>
  );
};

// Quick Filter Chip Component
const FilterChip = ({ label, icon: Icon, active, onClick, color = "teal" }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xxs font-medium transition-all ${
      active 
        ? `bg-gradient-to-r from-teal-600 to-teal-700 text-white shadow-md shadow-teal-600/20` 
        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-teal-300'
    }`}
  >
    {Icon && <Icon size={12} />}
    {label}
  </motion.button>
);

// Main Component
function LearnerManagement() {
  // State Management
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [openModal, setOpenModal] = useState(false);
  const [usersData, setUsersData] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [search, setSearch] = useState("");
  const [showSearch, setShowSearch] = useState(false);
  const [filteredData, setFilteredData] = useState([]);
  const [selectedStatus, setSelectedStatus] = useState(null);
  const [viewMode, setViewMode] = useState('table'); // 'table' or 'grid'
  const [showFilters, setShowFilters] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const [totalUsers, setTotalUsers] = useState(0);
  const [isLoading, setIsLoading] = useState(false);

  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Handlers
  const toggleInviteUserModel = () => setIsModalOpen(!isModalOpen);
  const toggleBulkInviteUserModel = () => setOpenModal(!openModal);

  // Stats Configuration
  const [stats, setStats] = useState([
    {
      total: 0,
      description: "Total Learners",
      icon: <IoMdPeople />,
      color: "teal",
      statusFilter: null
    },
    {
      total: 0,
      description: "Active Learners",
      icon: <FiUserCheck />,
      color: "emerald",
      statusFilter: "ACTIVE"
    },
    {
      total: 0,
      description: "Completed",
      icon: <FiAward />,
      color: "blue",
      statusFilter: "COMPLETE"
    },
    {
      total: 0,
      description: "Dropped Out",
      icon: <FiUserMinus />,
      color: "red",
      statusFilter: "DROPPED-OUT"
    },
  ]);

  // Quick filters
  const quickFilters = [
    { label: 'All', value: null, icon: FiGrid },
    { label: 'Active', value: 'ACTIVE', icon: FiUserCheck },
    { label: 'Pending', value: 'PENDING', icon: FiClock },
    { label: 'Complete', value: 'COMPLETE', icon: FiCheckCircle },
  ];

  // Table Configuration
  const columns = [
    { 
      key: 'name', 
      label: 'Learner', 
      sortable: true,
      render: (item) => (
        <div className="flex items-center">
          <div className="relative">
            <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white font-medium text-sm shadow-lg shadow-teal-600/20">
              {item.learnerName?.charAt(0)}{item.surname?.charAt(0)}
            </div>
            {item.status === 'ACTIVE' && (
              <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></div>
            )}
          </div>
          <div className="ml-3">
            <div className="text-sm font-medium text-slate-800">
              {item.learnerName} {item.surname}
              {item.otherNames && <span className="text-xs text-slate-400 ml-1">({item.otherNames})</span>}
            </div>
            <div className="text-xs text-slate-500 flex items-center gap-1">
              <FiMail className="text-teal-500" size={10} />
              {item.email || 'No email'}
            </div>
          </div>
        </div>
      )
    },
    { 
      key: 'trade', 
      label: 'Trade', 
      sortable: true,
      render: (item) => (
        <div>
          <div className="text-sm font-medium text-slate-800">{item.tradeDescription || '-'}</div>
          <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-1">
            <FiMapPin className="text-slate-400" size={10} />
            {item.seta || 'No SETA'}
          </div>
        </div>
      )
    },
    { 
      key: 'demographics', 
      label: 'Demographics',
      render: (item) => (
        <div className="text-sm">
          <div className="flex items-center gap-2">
            <span className={`px-2 py-0.5 rounded-full text-xxs font-medium ${
              item.gender?.toLowerCase() === 'male' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'
            }`}>
              {item.gender || 'N/A'}
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-600 capitalize">{item.race?.toLowerCase() || 'N/A'}</span>
          </div>
          <div className="text-xs text-slate-500 mt-1 flex items-center gap-1">
            <FiMapPin className="text-slate-400" size={10} />
            {item.municipality || 'No location'}
          </div>
        </div>
      )
    },
    { 
      key: 'status', 
      label: 'Status', 
      sortable: true,
      render: (item) => {
        const config = statusConfig[item.status] || { 
          label: item.status, 
          color: 'bg-slate-100 text-slate-700 border-slate-200',
          dotColor: 'bg-slate-500',
          icon: FiAlertCircle
        };
        
        return (
          <div>
            <div className={`inline-flex items-center px-2.5 py-1.5 rounded-lg text-xxs font-medium border ${config.color}`}>
              <span className={`w-1.5 h-1.5 rounded-full mr-1.5 ${config.dotColor}`}></span>
              {config.label}
            </div>
            {item.agreementCompletionDate && (
              <div className="text-xs text-slate-500 mt-1.5 flex items-center gap-1">
                <FiCalendar className="text-slate-400" size={10} />
                Ends: {new Date(item.agreementCompletionDate).toLocaleDateString()}
              </div>
            )}
          </div>
        );
      }
    },
  ];

  const rowActions = [
    {
      icon: () => <FiEye size={14} />,
      title: 'View',
      onClick: (item) => navigate(`/learners/${item._id}`),
      colorClass: 'text-indigo-600 hover:text-indigo-800 hover:bg-indigo-50'
    },
    {
      icon: () => <FiTrash2 size={14} />,
      title: 'Delete',
      onClick: (item) => deleteLearner(item),
      colorClass: 'text-red-600 hover:text-red-800 hover:bg-red-50'
    },
    {
      icon: (item) => item.status === 'ACTIVE' ? <FiLock size={14} /> : <FiUnlock size={14} />,
      title: (item) => item.status === 'ACTIVE' ? 'Deactivate' : 'Activate',
      onClick: (item) => handleUpdateUserStatus(item, item.status === 'ACTIVE' ? 'BLOCKED' : 'ACTIVE'),
      colorClass: (item) => item.status === 'ACTIVE' 
        ? 'text-amber-600 hover:text-amber-800 hover:bg-amber-50'
        : 'text-emerald-600 hover:text-emerald-800 hover:bg-emerald-50'
    },
  ];

  const handlePageChange = (page) => {
    fetchUsers(page);
  };
  
  const handleReload = () => {
    fetchUsers(currentPage);
  };

  const fetchUsers = (page = 1) => {
    if (currentUser) {
      setIsLoading(true);
      dispatch(showLoading());
      API.get(LEARNER_ENDPOINTS.get, {
        params: {
          page: page,
          dataPerPage: 20
        }
      })
        .then((response) => {
          const users = response.learners ?? [];
          setUsersData(users);
          setTotalUsers(response.numLearners ?? 0);
          setCurrentPage(page);
          
          // Update stats
          setStats([
            {
              ...stats[0],
              total: response.numLearners
            },
            {
              ...stats[1],
              total: users.filter(u => u.status === 'ACTIVE').length
            },
            {
              ...stats[2],
              total: users.filter(u => u.status === 'COMPLETE').length
            },
            {
              ...stats[3],
              total: users.filter(u => u.status === 'DROPPED-OUT').length
            }
          ]);
          
          // Update filtered data if no active filter
          if (!selectedStatus) {
            setFilteredData(users);
          }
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
  
  const handleUpdateUserStatus = (user, newStatus) => {
    dispatch(showLoading());
    API.patch(`${LEARNER_ENDPOINTS.update}${user?._id}`, { status: newStatus })
      .then(() => {
        enqueueSnackbar(`Learner status updated to ${newStatus.replace('-', ' ').toLowerCase()}!`, { variant: "success" });
        fetchUsers(currentPage);
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  };

  const deleteLearner = (item) => {
    confirmAlert({
      customUI: ({ onClose }) => (
        <div className="bg-white rounded-2xl p-6 max-w-md mx-auto shadow-2xl border border-slate-200">
          <div className="w-14 h-14 mx-auto bg-red-100 rounded-xl flex items-center justify-center mb-4">
            <FiAlertCircle className="w-7 h-7 text-red-600" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 text-center mb-2">Confirm Deletion</h3>
          <p className="text-sm text-slate-500 text-center mb-6">
            Are you sure you want to delete this learner? This action cannot be undone.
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
                API.delete(`${LEARNER_ENDPOINTS.delete}${item._id}`)
                  .then(() => {
                    enqueueSnackbar("Learner deleted successfully!", { variant: "success" });
                    fetchUsers(currentPage);
                  })
                  .catch((error) => {
                    enqueueSnackbar(getAxiosError(error), { variant: "error" });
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

  const exportLearnersToExcel = () => {
    dispatch(showLoading());
    API.get(LEARNER_ENDPOINTS.export, {
      responseType: 'blob',
    })
    .then(response => {
      const url = window.URL.createObjectURL(new Blob([response], {
        type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
      }));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', 'learner_upload_exports.xlsx');
      document.body.appendChild(link);
      link.click();
      setTimeout(() => {
        document.body.removeChild(link);
        window.URL.revokeObjectURL(url);
      }, 100);
      enqueueSnackbar("Export completed successfully!", { variant: "success" });
    })
    .catch(error => {
      console.error('Export failed:', error);
      enqueueSnackbar("Export failed. Please try again.", { variant: "error" });
    })
    .finally(() => {
      dispatch(hideLoading());
    });
  };

  // Search handler
  const handleSearchChange = (e) => {
    const value = e.target.value.toLowerCase();
    setSearchTerm(value);

    if (value === "") {
      setFilteredData(usersData);
    } else {
      const filtered = usersData?.filter(learner => {
        return (
          learner.learnerName?.toLowerCase().includes(value) ||
          learner.surname?.toLowerCase().includes(value) ||
          learner.idNumber?.toLowerCase().includes(value) ||
          learner.ofoCode?.toLowerCase().includes(value) ||
          learner.tradeDescription?.toLowerCase().includes(value) ||
          learner.email?.toLowerCase().includes(value)
        );
      });
      setFilteredData(filtered);
    }
  };

  const handleCardClick = (statusFilter) => {
    setSelectedStatus(statusFilter);
    if (!statusFilter) {
      setFilteredData(usersData);
    } else {
      const filtered = usersData?.filter(user => user.status === statusFilter);
      setFilteredData(filtered);
    }
  };

  const handleQuickFilter = (status) => {
    setSelectedStatus(status);
    if (!status) {
      setFilteredData(usersData);
    } else {
      const filtered = usersData?.filter(user => user.status === status);
      setFilteredData(filtered);
    }
  };

  // Effects
  useEffect(() => {
    fetchUsers();
  }, [currentUser]);

  useEffect(() => {
    if (search && search.length > 2) {
      dispatch(showLoading());
      API.get(`${LEARNER_ENDPOINTS.get}?keyword=${search}`)
        .then((response) => {
          setUsersData(response.learners || []);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => dispatch(hideLoading()));
    } else if (search === "") {
      fetchUsers();
    }
  }, [search]);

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
        className="min-h-screen p-6 bg-gradient-to-br from-slate-50 to-teal-50/30 font-sans"
      >
        <div className="max-w-7xl mx-auto space-y-6">
          {/* Header */}
          <motion.div variants={itemVariants} className="flex items-center justify-between">
            <div>
              <h2 className="text-xl font-bold text-slate-800">Learner Management</h2>
              <p className="text-xs text-slate-500 mt-1">Track and manage all apprentice learners</p>
            </div>
            
            <div className="flex items-center gap-2">
              {/* View toggle */}
              <div className="bg-white rounded-lg border border-slate-200 p-1 flex gap-1">
                <button
                  onClick={() => setViewMode('table')}
                  className={`p-2 rounded-md transition-colors ${viewMode === 'table' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <FiList size={14} />
                </button>
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}
                >
                  <FiGrid size={14} />
                </button>
              </div>
            </div>
          </motion.div>

          {/* Stats Cards */}
          <motion.div variants={itemVariants} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {stats.map((data, i) => (
              <StatCard 
                key={i} 
                {...data}
                onClick={handleCardClick} 
                isActive={selectedStatus === data.statusFilter}
              />
            ))}
          </motion.div>

          {/* Quick Filters */}
          <motion.div variants={itemVariants} className="flex items-center gap-2 flex-wrap">
            {quickFilters.map((filter, index) => (
              <FilterChip
                key={index}
                label={filter.label}
                icon={filter.icon}
                active={selectedStatus === filter.value}
                onClick={() => handleQuickFilter(filter.value)}
              />
            ))}
            <button
              onClick={() => setShowFilters(!showFilters)}
              className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xxs font-medium bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 hover:border-teal-300 transition-colors ml-auto"
            >
              <FiFilter size={12} />
              Advanced Filters
            </button>
          </motion.div>

          {/* Action Bar */}
          <motion.div variants={itemVariants} className="bg-white/70 backdrop-blur-xl rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="p-4">
              <div className="flex flex-col md:flex-row justify-between items-center gap-4">
                {/* Search and Bulk Actions */}
                <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                  <div className="relative w-full md:w-80">
                    <FiSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                    <input
                      type="search"
                      placeholder="Search by name, ID, trade..."
                      value={searchTerm}
                      onChange={handleSearchChange}
                      className="w-full pl-9 pr-8 py-2.5 text-xs bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400"
                    />
                    {searchTerm && (
                      <button
                        onClick={() => {
                          setSearchTerm("");
                          setFilteredData(usersData);
                        }}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
                      >
                        ✕
                      </button>
                    )}
                  </div>

                  <div className="flex gap-2">
                    <button 
                      onClick={toggleBulkInviteUserModel}
                      className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-teal-300 transition-all text-xs font-medium"
                    >
                      <FaFileImport className="text-teal-600" size={14} />
                      <span className='text-slate-700'>Bulk Import</span>
                    </button>
                    
                    <button 
                      onClick={exportLearnersToExcel}
                      className="flex items-center gap-2 px-4 py-2.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-teal-300 transition-all text-xs font-medium"
                    >
                      <FiDownload className="text-teal-600" size={14} />
                      <span className='text-slate-700'>Export</span>
                    </button>

                    <button
                      onClick={handleReload}
                      disabled={isLoading}
                      className="p-2.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-teal-300 transition-all"
                    >
                      <FiRefreshCw className={`h-4 w-4 text-slate-600 ${isLoading ? 'animate-spin' : ''}`} />
                    </button>
                  </div>
                </div>

                {/* Add New Button */}
                <button 
                  onClick={() => navigate("/learners/add")}
                  className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-md shadow-teal-600/20 w-full md:w-auto justify-center"
                >
                  <FiPlus size={14} />
                  <span>Add New Learner</span>
                </button>
              </div>
            </div>

            {/* Advanced Filters Panel */}
            <AnimatePresence>
              {showFilters && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  className="border-t border-slate-200 bg-slate-50"
                >
                  <div className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <label className="block text-xxs font-medium text-slate-600 mb-2">Status</label>
                      <select className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500">
                        <option>All Status</option>
                        <option>Active</option>
                        <option>Pending</option>
                        <option>Complete</option>
                        <option>Dropped Out</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xxs font-medium text-slate-600 mb-2">Trade</label>
                      <select className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500">
                        <option>All Trades</option>
                        <option>Electrical</option>
                        <option>Plumbing</option>
                        <option>Carpentry</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xxs font-medium text-slate-600 mb-2">Gender</label>
                      <select className="w-full px-3 py-2 text-xs border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500">
                        <option>All</option>
                        <option>Male</option>
                        <option>Female</option>
                      </select>
                    </div>
                    <div className="flex items-end">
                      <button className="w-full px-4 py-2 bg-teal-600 text-white rounded-lg hover:bg-teal-700 text-xs font-medium">
                        Apply Filters
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>

          {/* Main Content - DataTable */}
          <motion.div variants={itemVariants}>
            <DataTable
              columns={columns}
              data={filteredData}
              totalItems={totalUsers}
              currentPage={currentPage}
              rowActions={rowActions}
              onPageChange={handlePageChange}
              onReload={handleReload}
              isLoading={isLoading}
              onRowClick={(item) => navigate(`/learners/${item._id}`)}
              enablePagination={true}
              itemsPerPage={10}
              viewMode={viewMode}
              statusConfig={statusConfig}
            />
          </motion.div>
        </div>

        {/* Modals */}
        <AddLearnerModal 
          isOpen={isModalOpen} 
          onClose={toggleInviteUserModel} 
          onSuccess={fetchUsers}
        />

        <AddBulkLearnerModal 
          isOpen={openModal} 
          onClose={toggleBulkInviteUserModel}
          onSuccess={fetchUsers}
        />
      </motion.div>
    </>
  );
}

export default LearnerManagement;