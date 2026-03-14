import React, { useEffect, useState } from 'react';
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';

import { 
  API,
  AUTH_ENDPOINTS,
  UPLOAD_ENDPOINTS,
  getAxiosError,
  isLearner,
  isExcluded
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
  FiSearch,
  FiX
} from "react-icons/fi";
import {
  PiGraduationCapLight
} from "react-icons/pi";
import { FaUser, FaMoneyCheck } from "react-icons/fa";

// Lucide Icons for modern look
import { 
  AlertCircle, FileText, Settings, Download,
  Bell, Menu, X, ChevronRight as ChevronRightIcon,
  Lock, LogOut, Home, Building2, Sparkles,
  MoreVertical, ArrowUpRight, ArrowDownRight,
  Target, Award, Wallet, Shield, Globe, Github, 
  Twitter, Linkedin, ChevronDown, User, HelpCircle, 
} from 'lucide-react';

import Icon from "../../assets/mavco_new_dark.png";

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

// Notification Item Component
const NotificationItem = ({ alert, index, onClose }) => (
  <motion.div
    // variants={itemVariants}
    custom={index}
    className="p-3 hover:bg-slate-50 border-b border-slate-100 last:border-0 group"
  >
    <div className="flex gap-3">
      <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
        alert.severity === 'high' ? 'bg-red-100' :
        alert.severity === 'medium' ? 'bg-amber-100' : 'bg-sky-100'
      }`}>
        <AlertCircle className={`w-4 h-4 ${
          alert.severity === 'high' ? 'text-red-600' :
          alert.severity === 'medium' ? 'text-amber-600' : 'text-sky-600'
        }`} />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-xs text-slate-700 line-clamp-1">{alert.message}</p>
        <div className="flex items-center gap-2 mt-1">
          <span className="text-xxs text-slate-400">{alert.time}</span>
          <span className={`text-xxs px-1.5 py-0.5 rounded-full ${
            alert.severity === 'high' ? 'bg-red-50 text-red-700' :
            alert.severity === 'medium' ? 'bg-amber-50 text-amber-700' : 'bg-sky-50 text-sky-700'
          }`}>
            {alert.severity}
          </span>
        </div>
      </div>
      <button onClick={onClose} className="opacity-0 group-hover:opacity-100 transition">
        <MoreVertical className="w-3.5 h-3.5 text-slate-400" />
      </button>
    </div>
  </motion.div>
);

export default function Dashboard() {

  const [documents, setDocuments] = useState([]);
  const [unapprovedCount, setUnapprovedCount] = useState(0);
  const [showNotifications, setShowNotifications] = useState(false);
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  
  const rawRole = currentUser?.type?.toLowerCase();
  const normalizedRole = rawRole === "super-admin" ? "admin" : rawRole;
  const menuItems = menuItemsByRole[normalizedRole] || [];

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
          const status = error?.response?.status;
          
          // Show error message
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
          
          // Navigate to signin for any auth error or if no current user
          if (status === 401 || status === 402 || status === 403 || !currentUser) {
            navigate("/auth/signin", { replace: true });
            window.location.href = "/auth/signin"; 
          }
        })
        .finally(() => dispatch(hideLoading()));
    }
  }, [currentUser, dispatch, enqueueSnackbar, navigate]);

  // Fetch documents
  useEffect(() => {
    if(isExcluded(currentUser)) return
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
  }, [currentUser]);

  // Fetch documents
  useEffect(() => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(`${UPLOAD_ENDPOINTS.getRejectionNotification}?id=${currentUser._id}`)
        .then((response) => {
          setDocuments(response);
          setUnapprovedCount(response.length);        
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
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

  const alerts = [
    // { id: 1, type: 'invoice', message: '5 invoices overdue', severity: 'high', time: '2h ago' },
    // { id: 2, type: 'payroll', message: 'Payroll pending approval', severity: 'medium', time: '5h ago' },
    // { id: 3, type: 'contract', message: '3 contracts expiring soon', severity: 'medium', time: '1d ago' },
    // { id: 4, type: 'document', message: '2 employees missing documents', severity: 'low', time: '2d ago' },
    ...(unapprovedCount > 0 ? [{
      id: 5, 
      type: 'Approve document', 
      message: `${unapprovedCount} employee document${unapprovedCount > 1 ? 's' : ''} pending approval`, 
      severity: unapprovedCount > 5 ? 'high' : unapprovedCount > 2 ? 'medium' : 'low', 
      time: 'Now'
    }] : [])
  ];

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="flex h-screen w-screen bg-linear-to-br from-slate-50 to-gray-100 overflow-hidden font-sans"
    >
      {/* Custom font sizes */}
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

      {/* Modern Sidebar */}
      <motion.aside 
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={`fixed top-0 left-0 z-40 h-screen bg-gradient-to-b from-slate-900 to-slate-800 shadow-2xl transition-all duration-300 ${
          sidebarCollapsed ? 'w-20' : 'w-64'
        }`}
      >
        <div className="h-full flex flex-col">
          {/* Logo with collapse button */}
          <div className="relative p-4 flex items-center justify-between border-b border-white/10">
            <div className={`flex items-center gap-2 ${sidebarCollapsed ? 'justify-center w-full' : ''}`}>
              <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
                <Building2 className="w-4 h-4 text-white" />
              </div>
              {!sidebarCollapsed && (
                <span className="text-sm font-semibold text-white">Mavco Engineering</span>
              )}
            </div>
            <button
              onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
              className="absolute -right-1 top-1/2 -translate-y-1/2 w-6 h-6 bg-white rounded-full border border-slate-200 flex items-center justify-center shadow-md hover:shadow-lg transition-shadow"
            >
              <FiChevronRight className={`w-4 h-4 text-slate-600 transition-transform duration-300 ${
                sidebarCollapsed ? 'rotate-180' : ''
              }`} />
            </button> 
          </div>

          {/* Navigation */}
          <nav className="flex-1 overflow-y-auto hide-scrollbar py-4 px-3 space-y-1">
            {menuItems.map((item, index) => {
              const isActive = location.pathname.includes(item.path.split('/')[1]);
              const hasSubItems = item.subItems && item.subItems.length > 0;
              
              return (
                <motion.div
                  key={index}
                  whileHover={{ x: 4 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div
                    onClick={() => navigate(item.path)}
                    className={`flex items-center p-2 rounded-lg transition-all cursor-pointer group ${
                      isActive
                        ? 'bg-white/10 text-white shadow-lg'
                        : 'text-white/60 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className={`text-lg transition-all ${
                      sidebarCollapsed ? 'mx-auto' : 'mr-3'
                    }`}>
                      {React.cloneElement(item.icon, { 
                        className: `w-5 h-5 ${isActive ? 'text-emerald-400' : ''}`
                      })}
                    </div>
                    
                    {!sidebarCollapsed && (
                      <>
                        <div className="flex-1 flex items-center">
                          <span className="text-xs font-medium">{item.label}</span>
                          {/* Badge */}
                          {item.badge && (
                            <span className={`ml-2 px-1.5 py-0.5 text-xxs rounded-full ${
                              menuFeatures.badges[item.badge]?.color || 'bg-gray-500'
                            } ${
                              menuFeatures.badges[item.badge]?.text || 'text-white'
                            }`}>
                              {item.badge}
                            </span>
                          )}
                          {/* Notification count */}
                          {item.count && (
                            <span className="ml-2 px-1.5 py-0.5 text-xxs rounded-full bg-red-500 text-white">
                              {item.count}
                            </span>
                          )}
                        </div>
                        {isActive && (
                          <ChevronRightIcon className="w-3 h-3 text-white/50" />
                        )}
                      </>
                    )}
                  </div>

                  {/* Render submenus if they exist and parent is active */}
                  {hasSubItems && isActive && !sidebarCollapsed && (
                    <div className="ml-8 mt-1 space-y-0.5">
                      {item.subItems.map((subItem, i) => (
                        <div
                          key={i}
                          onClick={() => navigate(subItem.path)}
                          className={`flex items-center text-sm cursor-pointer p-1.5 rounded-md transition-all ${
                            location.pathname === subItem.path
                              ? 'bg-white/10 text-white'
                              : 'text-white/40 hover:bg-white/5 hover:text-white/60'
                          }`}
                        >
                          <span className="flex items-center gap-2 text-xxs font-medium">
                            {subItem?.icon}
                            {subItem.label}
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
          <div className="p-3 border-t border-white/10">
            <div className={`flex items-center ${sidebarCollapsed ? 'justify-center' : 'gap-2'}`}>
              <div className="w-9 h-9 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center text-white text-xs font-medium shadow-lg shadow-emerald-500/20">
                {isLearner(currentUser) ? ( 
                  `${currentUser?.learnerName?.charAt(0)}${currentUser?.surname?.charAt(0)}`
                ) : (
                  currentUser?.firstName && currentUser?.lastName
                    ? `${currentUser.firstName.charAt(0)}${currentUser.lastName.charAt(0)}`
                    : 'U'
                )}
              </div>
              
              {!sidebarCollapsed && (
                <>
                  <div className="flex-1">
                    <p className="text-xs font-medium text-white capitalize">
                      {isLearner(currentUser) ? currentUser?.learnerName : currentUser?.firstName}
                    </p>
                    <p className="text-xxs text-white/50 capitalize">
                      {currentUser?.type?.toLowerCase()}
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="p-1.5 rounded-lg hover:bg-white/10 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4 text-white/60 hover:text-white" />
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col transition-all duration-300 ${
        sidebarCollapsed ? 'ml-20' : 'ml-64'
      } overflow-hidden`}>
        {/* Enhanced Header with Gradient */}
        <motion.header 
          variants={itemVariants}
          className="border-b border-slate-200/80 sticky top-0 z-40 backdrop-blur-xl bg-white/70"
        >
          <div className="px-4 sm:px-6 py-2.5">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <button 
                  onClick={() => setSidebarCollapsed(!sidebarCollapsed)}
                  className="lg:hidden p-1.5 hover:bg-slate-100 rounded-lg transition"
                >
                  <Menu className="w-4 h-4 text-slate-600" />
                </button>
                
                <div>
                  <h1 className="text-sm font-semibold text-slate-800">
                    {findActiveItem(location.pathname)?.label || 'Dashboard'}
                  </h1>
                  <p className="text-xxs text-slate-500 mt-0.5 capitalize">
                    Welcome back, {isLearner(currentUser) ? ( 
                      `${currentUser?.learnerName} ${currentUser?.surname}`
                    ) : (
                      currentUser?.firstName && currentUser?.lastName 
                        ? `${currentUser.firstName} ${currentUser.lastName}` 
                        : 'User'
                    )}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {/* Date Display */}
                <div className="hidden md:block text-right mr-2">
                  <p className="text-xxs text-slate-400">Today is</p>
                  <p className="text-xs font-medium text-slate-700">
                    {new Date().toLocaleDateString('en-US', { 
                      weekday: 'short', 
                      month: 'short', 
                      day: 'numeric' 
                    })}
                  </p>
                </div>

                {/* Notifications */}
                <div className="relative">
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => setShowNotifications(!showNotifications)}
                    className="relative p-1.5 hover:bg-slate-100 rounded-lg transition-all"
                  >
                    <Bell className="w-4 h-4 text-slate-600" />
                    {alerts.length > 0 && (
                      <>
                        <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
                        <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xxs font-medium px-1 rounded-full min-w-4 h-4 flex items-center justify-center animate-ping">
                          {alerts.length}
                        </span>
                      </>
                    )}
                  </motion.button>

                  {/* Notifications Dropdown */}
                  <AnimatePresence>
                    {showNotifications && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50"
                      >
                        <div className="p-3 border-b border-slate-100 bg-linear-to-r from-slate-50 to-white">
                          <div className="flex items-center justify-between">
                            <h3 className="text-xs font-semibold text-slate-800">Notifications</h3>
                          </div>
                        </div>
                        <div className="max-h-96 overflow-y-auto">
                          {alerts.map((alert, index) => (
                            <NotificationItem 
                              key={alert.id} 
                              alert={alert} 
                              index={index}
                              onClose={() => {}} 
                            />
                          ))}
                        </div>
                        <div className="p-2 border-t border-slate-100 bg-slate-50">
                          <button className="w-full text-xxs text-center text-slate-500 hover:text-slate-700">
                            View all notifications
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
                
                {/* User Profile with Dropdown */}
                <div className="relative">
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    onClick={() => setShowProfileMenu(!showProfileMenu)}
                    className="flex items-center gap-2 pl-2 pr-1 py-1 hover:bg-slate-100 rounded-xl transition"
                  >
                    <div className="w-7 h-7 bg-linear-to-br from-emerald-600 to-teal-600 rounded-lg flex items-center justify-center text-white text-xs font-medium shadow-lg shadow-blue-500/20">
                      {isLearner(currentUser) ? ( 
                        `${currentUser?.learnerName?.charAt(0)}${currentUser?.surname?.charAt(0)}`
                      ) : (
                        currentUser?.firstName && currentUser?.lastName
                          ? `${currentUser.firstName.charAt(0)}${currentUser.lastName.charAt(0)}`
                          : 'U'
                      )}
                    </div>
                    <div className="text-left hidden sm:block">
                      <p className="text-xs font-medium text-slate-700">
                        {isLearner(currentUser) ? currentUser?.learnerName : currentUser?.firstName}
                      </p>
                      <p className="text-xxs text-slate-400 capitalize">
                        {currentUser?.type?.toLowerCase()}
                      </p>
                    </div>
                    <ChevronDown className="w-3 h-3 text-slate-400" />
                  </motion.button>
  
                  <AnimatePresence>
                    {showProfileMenu && (
                      <motion.div
                        initial={{ opacity: 0, y: 10, scale: 0.95 }}
                        animate={{ opacity: 1, y: 0, scale: 1 }}
                        exit={{ opacity: 0, y: 10, scale: 0.95 }}
                        className="absolute right-0 mt-2 w-48 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50"
                      >
                        <div className="relative p-2">
                          <button className="w-full px-3 py-2 text-xs text-left text-slate-700 hover:bg-slate-100 rounded-lg flex items-center gap-2">
                            <User className="w-3.5 h-3.5" />
                            Profile
                          </button>
                          <button className="w-full px-3 py-2 text-xs text-left text-slate-700 hover:bg-slate-100 rounded-lg flex items-center gap-2">
                            <Settings className="w-3.5 h-3.5" />
                            Settings
                          </button>
                          <button className="w-full px-3 py-2 text-xs text-left text-slate-700 hover:bg-slate-100 rounded-lg flex items-center gap-2">
                            <HelpCircle className="w-3.5 h-3.5" />
                            Help
                          </button>
                          <div className="border-t border-slate-100 my-1" />
                          <button className="w-full px-3 py-2 text-xs text-left text-red-600 hover:bg-red-50 rounded-lg flex items-center gap-2">
                            <LogOut className="w-3.5 h-3.5" />
                            Sign out
                          </button>
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>
              </div>
            </div>
          </div>
        </motion.header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto bg-slate-50">
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
              className="h-full"
            >    
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>

        {/* Footer */}
        <motion.footer
          variants={itemVariants}
          className="bg-white border-t border-slate-200 px-6 py-3"
        >
          <div className="flex items-center justify-between text-xxs text-slate-400">
            <div className="flex items-center gap-4">
              <span>©{new Date().getFullYear()} Mavco Engineering</span>
              <span>·</span>
              <a href="#" className="hover:text-slate-600 transition">Privacy</a>
              <span>·</span>
              <a href="#" className="hover:text-slate-600 transition">Terms</a>
              <span>·</span>
              <a href="#" className="hover:text-slate-600 transition">Help</a>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Shield className="w-3 h-3 text-emerald-600" />
                <span>Secure System</span>
              </div>
              <div className="flex items-center gap-1">
                <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                <span>All systems operational</span>
              </div>
            </div>
          </div>
        </motion.footer>
      </div>
    </motion.div>
  );
}