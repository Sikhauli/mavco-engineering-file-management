import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';

import { 
  API,
  AUTH_ENDPOINTS,
  getAxiosError,
  isLearner
} from "../../helpers/constants";

import { setCurrentPage } from '../../redux/slices/currentPageSlice';
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { setUser } from "../../redux/slices/userSlice";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import menuItemsByRole from "../../routes"
import { menuFeatures } from "../../routes";

// Icons
import {
  FiBell,
  FiMail,
  FiChevronDown, 
  FiLogOut, 
  FiChevronRight,
  FiShield,
  FiUsers,
  FiDollarSign,
  FiBriefcase,
  FiTrendingUp,
  FiHome,
  FiSearch
} from "react-icons/fi";
import {
  PiGraduationCapLight
} from "react-icons/pi"
import { FaUser, FaMoneyCheck } from "react-icons/fa";

// Dashboard Icons
import { 
  Users, GraduationCap, DollarSign, TrendingUp, 
  AlertCircle, FileText, Settings, Download,
  PlusCircle, CreditCard, Clock, CheckCircle,
  TrendingDown, UserPlus, BookOpen, Calendar,
  Bell, Menu, X, ChevronRight as ChevronRightIcon,
  BarChart3, PieChart, Activity, Upload,
  Lock, LogOut, Home
} from 'lucide-react';

import Icon from "../../assets/mavco_new_dark.png";
// import Icon from "../../assets/bizpilot_logo.png";

import DropdownMenu from '../../components/dropdown';

export default function Dashboard() {
  
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();

  const [dashboardAlerts, setDashboardAlerts] = useState([
    { id: 1, type: 'invoice', message: '5 invoices overdue', severity: 'high' },
    { id: 2, type: 'payroll', message: 'Payroll pending approval', severity: 'medium' },
    { id: 3, type: 'contract', message: '3 contracts expiring soon', severity: 'medium' },
    { id: 4, type: 'document', message: '2 employees missing documents', severity: 'low' }
  ]);

  // Mock data for admin dashboard
  const metrics = {
    employees: { total: 156, active: 142, newHires: 8 },
    learners: { total: 89, active: 67, completions: 23 },
    payroll: { cycle: 'Mar 1-15', amount: 245000, pending: 3 },
    finances: { revenue: 520000, expenses: 380000, profit: 140000 },
    invoices: { paid: 45, pending: 12, overdue: 5 }
  };

  const rawRole = currentUser?.type?.toLowerCase();
  const normalizedRole = rawRole === "super-admin" ? "admin" : rawRole;
  const menuItems = menuItemsByRole[normalizedRole] || [];

  // Check if current path is admin dashboard
  const isAdminDashboard = location.pathname === '/dashboard' || location.pathname === '/dashboard/';

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const itemVariants = {
    hidden: { y: 20, opacity: 0 },
    visible: {
      y: 0,
      opacity: 1,
      transition: {
        type: "spring",
        stiffness: 100
      }
    }
  };

  // Find active menu item with sub-items support
  const findActiveItem = (path) => {
    for (const item of menuItems) {
      if (path.includes(item.path.split('/')[1])) {
        return item;
      }
      // Check sub-items if they exist
      if (item.subItems) {
        const subItem = item.subItems.find(sub => path.includes(sub.path.split('/')[1]));
        if (subItem) return { ...item, label: `${item.label} › ${subItem.label}` };
      }
    }
    return null;
  };

  useEffect(() => {
    // Set current page based on route
    const activeItem = findActiveItem(location.pathname);
    if (activeItem) {
      dispatch(setCurrentPage(activeItem.label));
    }
  }, [location, dispatch]);

  useEffect(() => {
    if (!currentUser) {
      dispatch(showLoading());
      API.get(AUTH_ENDPOINTS.authenticate)
        .then((response) => {
          const { password, ...userData } = response;
          dispatch(setUser(userData));
        })
        .catch((error) => {
          navigate("/auth/signin");
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
          if (
            error?.response?.status === 401 ||
            error?.response?.status === 402 ||
            error?.response?.status === 403
          ) {
            navigate("/auth/signin");
          }
        })
        .finally(() => dispatch(hideLoading()));
    }
  }, [currentUser]);

  const handleLogout = () => {
    confirmAlert({
      title: "Confirm Logout",
      message: "Are you sure you want to log out?",
      buttons: [
        {
          label: "Logout",
          className: "bg-red-500 hover:bg-red-600",
          onClick: () => performLogout()
        },
        {
          label: "Cancel",
          className: "bg-gray-500 hover:bg-gray-600"
        }
      ],
      closeOnEscape: true,
      closeOnClickOutside: true,
    });
  };

  const performLogout = () => {
    dispatch(showLoading());
    API.get(AUTH_ENDPOINTS.logout)
      .then(() => {
        enqueueSnackbar("Successfully logged out!", { variant: "success" });
        dispatch(setUser(null));
        navigate("/auth/signin");
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
  };

  return (
    <div className="flex h-screen w-screen bg-gradient-to-br from-green-50 to-gray-100 overflow-hidden">
      {/* Magic Sidebar */}
      <motion.aside 
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed top-0 left-0 z-40 w-64 h-screen bg-gradient-to-b from-green-900 to-green-500 shadow-xl"
      >
        <div className="h-full flex flex-col p-4">
          {/* Logo */}
          <div className="flex items-center justify-center mb-4">
            <img src={Icon} className="h-20 w-auto" alt="Company Logo" />
          </div>

          {/* Navigation */}
          <nav className="hide-scrollbar flex-1 space-y-2 overflow-y-auto">
            {menuItems.map((item, index) => {
              const isActive = location.pathname.includes(item.path.split('/')[1]);
              const hasSubItems = item.subItems && item.subItems.length > 0;
              
              return (
                <motion.div
                  key={index}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div
                    onClick={() => navigate(item.path)}
                    className={`flex items-center p-3 rounded-lg transition-all cursor-pointer ${
                      isActive
                        ? 'bg-white/10 text-white shadow-lg'
                        : 'text-white/70 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className="text-lg mr-3">
                      {item.icon}
                    </div>
                    <div className="flex-1 flex items-center">
                      <span className="text-sm font-medium">{item.label}</span>
                      {/* Badge */}
                      {item.badge && (
                        <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                          menuFeatures.badges[item.badge]?.color || 'bg-gray-500'
                        } ${
                          menuFeatures.badges[item.badge]?.text || 'text-white'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                      {/* Notification count */}
                      {item.count && (
                        <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-red-500 text-white">
                          {item.count}
                        </span>
                      )}
                    </div>
                    {isActive && (
                      <FiChevronRight className="ml-2 text-white/50" />
                    )}
                  </div>

                  {/* Render submenus if they exist and parent is active */}
                  {hasSubItems && isActive && (
                    <div className="ml-8 mt-2 space-y-1">
                      {item.subItems.map((subItem, i) => (
                        <div
                          key={i}
                          onClick={() => navigate(subItem.path)}
                          className={`flex items-center text-sm cursor-pointer p-2 rounded-md transition-all ${
                            location.pathname === subItem.path
                              ? 'bg-white/10 text-white'
                              : 'text-white/60 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center justify-between gap-2 text-sm text-white capitalize font-medium">
                          {subItem?.icon}{subItem.label}
                          </span>
                        </div>
                      ))}
                    </div>
                  )}
                </motion.div>
              );
            })}
          </nav>

          {/* User & Logout */}
          <div className="mt-auto border border-gray-500 p-2 rounded-4xl bg-green-500">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white capitalize">
                 {isLearner(currentUser) ? ( 
                  `${currentUser?.learnerName?.charAt(0)} ${currentUser?.surname?.charAt(0)}`
                 ) : (
                  `${currentUser?.firstName?.charAt(0)} ${currentUser?.lastName?.charAt(0)}` || <FaUser />
                 )}
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-800 capitalize">
                    {isLearner(currentUser) ? currentUser?.learnerName : currentUser?.firstName}
                  </p>
                  <p className="text-xs text-gray-800 capitalize">
                    {currentUser?.type?.toLowerCase()}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-full bg-transparent text-gray-800 hover:text-white hover:bg-white/10 transition-colors"
                title="Logout"
              >
                <FiLogOut size={22} className='text-red-500'/>
              </button>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col ml-64 overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm z-10 border-b border-gray-100">
          <div className="flex justify-between items-center px-6 py-3">
            {/* Breadcrumbs and Title */}
            <div className="flex items-center space-x-4">
              <div>
                <h1 className="flex items-center justify-between text-xl font-semibold text-gray-800">
                  <span className='mt-2'> {findActiveItem(location.pathname)?.label || 'Dashboard'} </span>
                </h1>
                <p className="text-sm text-gray-500 mt-1 capitalize">Welcome back, {` `} 
                  {isLearner(currentUser) ? ( 
                    `${currentUser?.learnerName} ${currentUser?.surname}`
                  ) : (
                    `${currentUser?.firstName} ${currentUser?.lastName}` || <FaUser />
                  )}
                </p>
              </div> 
            </div>
            <div className="flex items-center space-x-3 mt-3 sm:mt-0">
              {/* Search Bar */}
              <div className="relative hidden md:block">
                <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={14} />
                <input 
                  type="text"
                  placeholder="Search..."
                  className="pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent"
                />
              </div>
              <div className="hidden md:block text-right">
                <p className="text-[11px] text-gray-500">Today is</p>
                <p className="text-xs font-medium text-gray-800">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
              </div>
              <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors relative">
                <FiBell size={14} className="text-gray-600" />
                {dashboardAlerts.length > 0 && (
                  <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
                )}
              </button>
              <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors">
                <FiMail size={14} className="text-gray-600" />
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto bg-gray-50">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >
              {isAdminDashboard && normalizedRole === 'admin' ? (
                /* Admin Dashboard Content */
                <div className="p-6">
                  {/* Alerts Section */}
                  {dashboardAlerts.length > 0 && (
                    <motion.div 
                      initial={{ opacity: 0, y: -20 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="mb-6"
                    >
                      <div className="bg-red-50 border-l-4 border-red-500 rounded-lg p-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <AlertCircle className="w-5 h-5 text-red-500" />
                            <span className="text-red-700 font-medium">Real-time Alerts:</span>
                          </div>
                          <button className="text-sm text-red-600 hover:text-red-800">View All</button>
                        </div>
                        <div className="mt-2 flex flex-wrap gap-2">
                          {dashboardAlerts.map(alert => (
                            <motion.span
                              key={alert.id}
                              whileHover={{ scale: 1.02 }}
                              className={`px-3 py-1 rounded-full text-sm cursor-pointer ${
                                alert.severity === 'high' ? 'bg-red-100 text-red-700' :
                                alert.severity === 'medium' ? 'bg-yellow-100 text-yellow-700' :
                                'bg-blue-100 text-blue-700'
                              }`}
                            >
                              {alert.message}
                            </motion.span>
                          ))}
                        </div>
                      </div>
                    </motion.div>
                  )}

                  {/* Quick Action Buttons */}
                  <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="mb-6 flex flex-wrap gap-3"
                  >
                    {[
                      { icon: UserPlus, label: 'Add Employee', color: 'green' },
                      { icon: BookOpen, label: 'Add Learner', color: 'green' },
                      { icon: DollarSign, label: 'Run Payroll', color: 'green' },
                      { icon: Upload, label: 'Upload File', color: 'green' },
                      { icon: FileText, label: 'Create Invoice', color: 'green' },
                    ].map((action, index) => (
                      <motion.button
                        key={index}
                        variants={itemVariants}
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors shadow-sm"
                      >
                        <action.icon className="w-4 h-4" />
                        <span className="text-sm font-medium">{action.label}</span>
                      </motion.button>
                    ))}
                  </motion.div>

                  {/* Metrics Grid */}
                  <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6"
                  >
                    {/* Employee Card */}
                    <motion.div 
                      variants={itemVariants}
                      whileHover={{ y: -5 }}
                      className="bg-white rounded-xl shadow-sm p-6 cursor-pointer hover:shadow-md transition-all"
                      onClick={() => navigate('/dashboard/employees')}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                          <Users className="w-6 h-6 text-green-600" />
                        </div>
                        <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                      </div>
                      <h3 className="text-3xl font-bold text-gray-800">{metrics.employees.total}</h3>
                      <p className="text-gray-500 text-sm">Total Employees</p>
                      <div className="mt-4 flex items-center justify-between text-sm">
                        <span className="text-green-600">{metrics.employees.active} Active</span>
                        <span className="text-blue-600">+{metrics.employees.newHires} New</span>
                      </div>
                    </motion.div>

                    {/* Learners Card */}
                    <motion.div 
                      variants={itemVariants}
                      whileHover={{ y: -5 }}
                      className="bg-white rounded-xl shadow-sm p-6 cursor-pointer hover:shadow-md transition-all"
                      onClick={() => navigate('/dashboard/learners')}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                          <GraduationCap className="w-6 h-6 text-green-600" />
                        </div>
                        <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                      </div>
                      <h3 className="text-3xl font-bold text-gray-800">{metrics.learners.total}</h3>
                      <p className="text-gray-500 text-sm">Total Learners</p>
                      <div className="mt-4 flex items-center justify-between text-sm">
                        <span className="text-green-600">{metrics.learners.active} Enrolled</span>
                        <span className="text-blue-600">{metrics.learners.completions} Completed</span>
                      </div>
                    </motion.div>

                    {/* Payroll Card */}
                    <motion.div 
                      variants={itemVariants}
                      whileHover={{ y: -5 }}
                      className="bg-white rounded-xl shadow-sm p-6 cursor-pointer hover:shadow-md transition-all"
                      onClick={() => navigate('/dashboard/payroll')}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                          <DollarSign className="w-6 h-6 text-green-600" />
                        </div>
                        <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                      </div>
                      <h3 className="text-3xl font-bold text-gray-800">${(metrics.payroll.amount/1000).toFixed(1)}K</h3>
                      <p className="text-gray-500 text-sm">Current Payroll Cycle</p>
                      <div className="mt-4 flex items-center justify-between text-sm">
                        <span className="text-gray-600">{metrics.payroll.cycle}</span>
                        <span className="text-yellow-600">{metrics.payroll.pending} Pending</span>
                      </div>
                    </motion.div>

                    {/* Financial Card */}
                    <motion.div 
                      variants={itemVariants}
                      whileHover={{ y: -5 }}
                      className="bg-white rounded-xl shadow-sm p-6 cursor-pointer hover:shadow-md transition-all"
                      onClick={() => navigate('/dashboard/accounting')}
                    >
                      <div className="flex items-center justify-between mb-4">
                        <div className="p-3 bg-green-100 rounded-lg">
                          <TrendingUp className="w-6 h-6 text-green-600" />
                        </div>
                        <ChevronRightIcon className="w-5 h-5 text-gray-400" />
                      </div>
                      <h3 className="text-3xl font-bold text-gray-800">${(metrics.finances.profit/1000).toFixed(1)}K</h3>
                      <p className="text-gray-500 text-sm">Net Profit/Loss</p>
                      <div className="mt-4 flex items-center justify-between text-sm">
                        <span className="text-green-600">${(metrics.finances.revenue/1000).toFixed(1)}K Rev</span>
                        <span className="text-red-600">${(metrics.finances.expenses/1000).toFixed(1)}K Exp</span>
                      </div>
                    </motion.div>
                  </motion.div>

                  {/* Charts Section */}
                  <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6"
                  >
                    {/* Revenue vs Expenses Chart */}
                    <motion.div 
                      variants={itemVariants}
                      className="bg-white rounded-xl shadow-sm p-6"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="font-semibold text-gray-800">Revenue vs Expenses</h3>
                        <BarChart3 className="w-5 h-5 text-gray-400" />
                      </div>
                      <div className="h-64 flex items-end justify-between space-x-2">
                        {[65, 45, 75, 55, 85, 70, 60].map((height, index) => (
                          <div key={index} className="flex-1 flex flex-col items-center space-y-2">
                            <div className="w-full space-y-1">
                              <motion.div 
                                initial={{ height: 0 }}
                                animate={{ height: height * 0.8 }}
                                className="w-full bg-green-500 rounded-t"
                                style={{ height: `${height * 0.8}%` }}
                              />
                              <motion.div 
                                initial={{ height: 0 }}
                                animate={{ height: height * 0.6 }}
                                className="w-full bg-red-400 rounded-t"
                                style={{ height: `${height * 0.6}%` }}
                              />
                            </div>
                            <span className="text-xs text-gray-500">Day {index + 1}</span>
                          </div>
                        ))}
                      </div>
                      <div className="mt-4 flex justify-center space-x-6">
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-green-500 rounded"></div>
                          <span className="text-sm text-gray-600">Revenue</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <div className="w-3 h-3 bg-red-400 rounded"></div>
                          <span className="text-sm text-gray-600">Expenses</span>
                        </div>
                      </div>
                    </motion.div>

                    {/* Invoice Status Chart */}
                    <motion.div 
                      variants={itemVariants}
                      className="bg-white rounded-xl shadow-sm p-6"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="font-semibold text-gray-800">Invoice Status</h3>
                        <PieChart className="w-5 h-5 text-gray-400" />
                      </div>
                      <div className="flex items-center justify-center h-48">
                        <div className="relative w-40 h-40">
                          <svg className="w-full h-full" viewBox="0 0 100 100">
                            <circle cx="50" cy="50" r="40" fill="none" stroke="#E5E7EB" strokeWidth="15" />
                            <motion.circle 
                              initial={{ strokeDashoffset: 251.2 }}
                              animate={{ strokeDashoffset: 251.2 * (1 - metrics.invoices.paid/62) }}
                              cx="50" cy="50" r="40" fill="none" stroke="#10B981" strokeWidth="15"
                              strokeDasharray="251.2"
                              transform="rotate(-90 50 50)"
                            />
                            <motion.circle 
                              initial={{ strokeDashoffset: 251.2 }}
                              animate={{ strokeDashoffset: 251.2 * (1 - (metrics.invoices.paid + metrics.invoices.pending)/62) }}
                              cx="50" cy="50" r="40" fill="none" stroke="#F59E0B" strokeWidth="15"
                              strokeDasharray="251.2"
                              transform="rotate(-90 50 50)"
                            />
                          </svg>
                          <div className="absolute inset-0 flex items-center justify-center">
                            <span className="text-2xl font-bold text-gray-800">{metrics.invoices.paid + metrics.invoices.pending + metrics.invoices.overdue}</span>
                          </div>
                        </div>
                      </div>
                      <div className="mt-4 grid grid-cols-3 gap-2 text-center">
                        <div>
                          <div className="text-sm font-medium text-green-600">${metrics.invoices.paid}K</div>
                          <div className="text-xs text-gray-500">Paid</div>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-yellow-600">${metrics.invoices.pending}K</div>
                          <div className="text-xs text-gray-500">Pending</div>
                        </div>
                        <div>
                          <div className="text-sm font-medium text-red-600">${metrics.invoices.overdue}K</div>
                          <div className="text-xs text-gray-500">Overdue</div>
                        </div>
                      </div>
                    </motion.div>

                    {/* Payroll Trends */}
                    <motion.div 
                      variants={itemVariants}
                      className="bg-white rounded-xl shadow-sm p-6"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="font-semibold text-gray-800">Payroll Trends</h3>
                        <Activity className="w-5 h-5 text-gray-400" />
                      </div>
                      <div className="h-48 flex items-end justify-between">
                        {[45, 52, 48, 58, 62, 55, 65].map((value, index) => (
                          <div key={index} className="flex-1 flex flex-col items-center">
                            <motion.div 
                              initial={{ height: 0 }}
                              animate={{ height: value }}
                              className="w-8 bg-green-500 rounded-t"
                              style={{ height: `${value}%` }}
                            />
                            <span className="text-xs text-gray-500 mt-2">W{index + 1}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>

                    {/* Learner Growth */}
                    <motion.div 
                      variants={itemVariants}
                      className="bg-white rounded-xl shadow-sm p-6"
                    >
                      <div className="flex items-center justify-between mb-6">
                        <h3 className="font-semibold text-gray-800">Learner Growth</h3>
                        <TrendingUp className="w-5 h-5 text-gray-400" />
                      </div>
                      <div className="h-48 flex items-end justify-between">
                        {[30, 42, 38, 45, 52, 58, 67].map((value, index) => (
                          <div key={index} className="flex-1 flex flex-col items-center">
                            <motion.div 
                              initial={{ height: 0 }}
                              animate={{ height: value }}
                              className="w-8 bg-green-500 rounded-t"
                              style={{ height: `${value}%` }}
                            />
                            <span className="text-xs text-gray-500 mt-2">Month {index + 1}</span>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  </motion.div>

                  {/* Recent Activity & Reports */}
                  <motion.div 
                    variants={containerVariants}
                    initial="hidden"
                    animate="visible"
                    className="grid grid-cols-1 lg:grid-cols-3 gap-6"
                  >
                    {/* Recent Invoices */}
                    <motion.div 
                      variants={itemVariants}
                      className="bg-white rounded-xl shadow-sm p-6 lg:col-span-2"
                    >
                      <div className="flex items-center justify-between mb-4">
                        <h3 className="font-semibold text-gray-800">Recent Invoices</h3>
                        <button className="text-sm text-green-600 hover:text-green-700">View All</button>
                      </div>
                      <div className="space-y-3">
                        {[1, 2, 3, 4].map((item) => (
                          <div key={item} className="flex items-center justify-between p-3 hover:bg-gray-50 rounded-lg cursor-pointer">
                            <div className="flex items-center space-x-3">
                              <FileText className="w-5 h-5 text-gray-400" />
                              <div>
                                <p className="text-sm font-medium text-gray-800">Invoice #{2024}{item}</p>
                                <p className="text-xs text-gray-500">Due in {item} days</p>
                              </div>
                            </div>
                            <div className="flex items-center space-x-4">
                              <span className="text-sm font-medium">$2,{item}50</span>
                              <span className={`text-xs px-2 py-1 rounded-full ${
                                item % 3 === 0 ? 'bg-green-100 text-green-700' :
                                item % 3 === 1 ? 'bg-yellow-100 text-yellow-700' :
                                'bg-red-100 text-red-700'
                              }`}>
                                {item % 3 === 0 ? 'Paid' : item % 3 === 1 ? 'Pending' : 'Overdue'}
                              </span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>

                    {/* Quick Reports */}
                    <motion.div 
                      variants={itemVariants}
                      className="bg-white rounded-xl shadow-sm p-6"
                    >
                      <h3 className="font-semibold text-gray-800 mb-4">Quick Reports</h3>
                      <div className="space-y-3">
                        {[
                          { icon: Download, label: 'Export Financial Report' },
                          { icon: Download, label: 'Download Payroll Summary' },
                          { icon: Download, label: 'Export Employee List' },
                          { icon: Download, label: 'Training Completion Report' },
                        ].map((item, index) => (
                          <motion.button
                            key={index}
                            whileHover={{ x: 5 }}
                            className="w-full flex items-center space-x-3 p-3 hover:bg-gray-50 rounded-lg"
                          >
                            <item.icon className="w-4 h-4 text-gray-400" />
                            <span className="text-sm text-gray-600">{item.label}</span>
                          </motion.button>
                        ))}
                      </div>
                    </motion.div>
                  </motion.div>

                  {/* Footer with Security Badge */}
                  <footer className="mt-6 bg-white border-t border-gray-200 px-6 py-4 rounded-lg">
                    <div className="flex items-center justify-between">
                      <p className="text-sm text-gray-500">© 2024 AdminHub. All rights reserved.</p>
                      <div className="flex items-center space-x-2">
                        <Lock className="w-4 h-4 text-green-600" />
                        <span className="text-sm text-gray-600">High Security Mode</span>
                      </div>
                    </div>
                  </footer>
                </div>
              ) : (
                /* Regular module content */
                <Outlet />
              )}
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}