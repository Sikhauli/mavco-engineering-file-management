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
  FiChevronLeft,
  FiMenu,
  FiShield,
  FiUsers,
  FiDollarSign,
  FiBriefcase,
  FiTrendingUp
} from "react-icons/fi";
import { FaUser } from "react-icons/fa";

import Icon from "../../assets/mavco_new_dark.png";

export default function Dashboard() {
  
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(window.innerWidth < 1024);

  const rawRole = currentUser?.type?.toLowerCase();
  const normalizedRole = rawRole === "super-admin" ? "admin" : rawRole;
  const menuItems = menuItemsByRole[normalizedRole] || [];

  // Sidebar UI state
  const [isCollapsed, setIsCollapsed] = React.useState(() => {
    try {
      return localStorage.getItem('sidebarCollapsed') === '1';
    } catch (_) {
      return false;
    }
  });
  const [isMobileOpen, setIsMobileOpen] = React.useState(false);
  const toggleCollapse = () => {
    const next = !isCollapsed;
    setIsCollapsed(next);
    try { localStorage.setItem('sidebarCollapsed', next ? '1' : '0'); } catch (_) {}
  };

  // Find active menu item with sub-items support
  const findActiveItem = (path) => {
    for (const item of menuItems) {
      if (path.startsWith(item.path)) {
        return item;
      }
      // Check sub-items if they exist
      if (item.subItems) {
        const subItem = item.subItems.find(sub => path.startsWith(sub.path));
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
          const { password, ...userData } = response.data;
          dispatch(setUser(userData));
        })
        .catch((error) => {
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

  // Close sidebar on route change (mobile only)
  useEffect(() => {
    if (isMobile) {
      setIsSidebarOpen(false);
    }
  }, [location.pathname, isMobile]);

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
    <div className="flex h-screen w-full bg-gradient-to-br from-green-50 to-gray-100 overflow-hidden">
      {/* Mobile Overlay */}
      {isSidebarOpen && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={() => setIsSidebarOpen(false)}
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
        />
      )}

      {/* Sidebar - Responsive Design */}
      <motion.aside 
        initial={false}
        animate={{ 
          x: isMobile ? (isSidebarOpen ? 0 : -300) : 0
        }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className={`fixed top-0 left-0 z-40 h-screen bg-gradient-to-b from-green-900 to-green-500 shadow-xl ${isCollapsed ? 'w-20' : 'w-64'}`}
      >
        <div className="h-full flex flex-col p-4">
          {/* Logo */}
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center justify-center">
              <img src={Icon} className={`w-auto ${isCollapsed ? 'h-10' : 'h-20'}`} alt="Company Logo" />
            </div>
            <button
              onClick={toggleCollapse}
              className="p-2 rounded-md text-white/80 hover:bg-white/10"
              title={isCollapsed ? 'Expand sidebar' : 'Collapse sidebar'}
            >
              {isCollapsed ? <FiChevronRight /> : <FiChevronLeft />}
            </button>
          </div>

          {/* Navigation */}
          <nav className="hide-scrollbar flex-1 space-y-2 overflow-y-auto">
            {menuItems.map((item, index) => {
              const isActive = location.pathname.startsWith(item.path);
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
                    title={isCollapsed ? item.label : undefined}
                  >
                    <div className="text-lg mr-3 flex-shrink-0">
                      {item.icon}
                    </div>
                    <div className="flex-1 flex items-center">
                      {!isCollapsed && (
                        <span className="text-sm font-medium cursor-pointer">{item.label}</span>
                      )}
                      {/* Badge */}
                      {!isCollapsed && item.badge && (
                        <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
                          menuFeatures.badges[item.badge]?.color || 'bg-gray-500'
                        } ${
                          menuFeatures.badges[item.badge]?.text || 'text-white'
                        }`}>
                          {item.badge}
                        </span>
                      )}
                      {/* Notification count */}
                      {!isCollapsed && item.count && (
                        <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-red-500 text-white">
                          {item.count}
                        </span>
                      )}
                    </div>
                    {isActive && (
                      <FiChevronRight className="ml-2 text-white/50 flex-shrink-0" />
                    )}
                  </div>

                  {/* Render submenus if they exist and parent is active */}
                  {hasSubItems && isActive && !isCollapsed && (
                    <div className="ml-8 mt-2 space-y-1">
                      {item.subItems.map((subItem, i) => (
                        <div
                          key={i}
                          onClick={(e) => {
                            e.stopPropagation();
                            navigate(subItem.path);
                          }}
                          className={`flex items-center text-sm cursor-pointer p-2 rounded-md transition-all ${
                            location.pathname.startsWith(subItem.path)
                              ? 'bg-white/10 text-white'
                              : 'text-white/60 hover:bg-white/5 hover:text-white'
                          }`}
                        >
                          <span className="flex items-center gap-2 text-sm text-white cursor-pointer capitalize font-medium">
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
          <div className="mt-auto border border-gray-500 p-2 rounded-lg bg-green-500">
            <div className="flex items-center justify-between">
              <div className="flex items-center min-w-0 flex-1">
                <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white capitalize flex-shrink-0">
                  {isLearner(currentUser) ? ( 
                    `${currentUser?.learnerName?.charAt(0)}${currentUser?.surname?.charAt(0)}`
                  ) : (
                    `${currentUser?.firstName?.charAt(0)}${currentUser?.lastName?.charAt(0)}` || <FaUser />
                  )}
                </div>
                {!isCollapsed && (
                  <div className="ml-3">
                    <p className="text-sm font-medium text-gray-800 capitalize">
                      {isLearner(currentUser) ? currentUser?.learnerName : currentUser?.firstName}
                    </p>
                    <p className="text-xs text-gray-800 capitalize">
                      {currentUser?.type?.toLowerCase()}
                    </p>
                  </div>
                )}
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-full bg-transparent text-gray-800 hover:text-white hover:bg-white/10 transition-colors flex-shrink-0"
                title="Logout"
              >
                <FiLogOut size={20} className='text-red-500'/>
              </button>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className={`flex-1 flex flex-col ${isCollapsed ? 'ml-20' : 'ml-64'} overflow-hidden`}>
        {/* Header */}
        <header className="bg-white shadow-sm z-10 border-b border-gray-100">
          <div className="flex justify-between items-center px-6 py-3">
            {/* Breadcrumbs and Title */}
            <div className="flex items-center space-x-4">
              <button
                className="md:hidden p-2 rounded-md bg-gray-100 hover:bg-gray-200"
                onClick={() => setIsMobileOpen(v => !v)}
                aria-label="Toggle sidebar"
              >
                <FiMenu />
              </button>
              <div>
                <h1 className="flex items-center justify-between text-xl font-semibold text-gray-800">
                  <span className='mt-2'> {findActiveItem(location.pathname)?.label || ''} </span>
                </h1>
                <p className="text-xs sm:text-sm text-gray-500 mt-1 truncate hidden sm:block">
                  Welcome back, {` `} 
                  {isLearner(currentUser) ? ( 
                    `${currentUser?.learnerName} ${currentUser?.surname}`
                  ) : (
                    `${currentUser?.firstName} ${currentUser?.lastName}` || <FaUser />
                  )}
                </p>
              </div> 
            </div>

            {/* Header Actions */}
            <div className="flex items-center space-x-2 sm:space-x-3 flex-shrink-0">
              <div className="hidden md:block text-right">
                <p className="text-[10px] sm:text-[11px] text-gray-500">Today is</p>
                <p className="text-xs font-medium text-gray-800">
                  {new Date().toLocaleDateString('en-US', { 
                    weekday: 'short', 
                    month: 'short', 
                    day: 'numeric' 
                  })}
                </p>
              </div>
              <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors">
                <FiBell size={16} sm:size={18} className="text-gray-600" />
              </button>
              <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors hidden sm:block">
                <FiMail size={16} className="text-gray-600" />
              </button>
            </div>
          </div>
        </header>

        {/* Content */}
        <main className="flex-1 overflow-y-auto">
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
      </div>
    </div>
  );
}
