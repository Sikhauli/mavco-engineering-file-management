import React, { useEffect } from 'react';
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
  FiTrendingUp
} from "react-icons/fi";
import {
  PiGraduationCapLight
} from "react-icons/pi"
import { FaUser } from "react-icons/fa";

import Icon from "../../assets/mavco_new_dark.png";
// import Icon from "../../assets/bizpilot_logo.png";

import DropdownMenu from '../../components/dropdown';

export default function Dashboard() {
  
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
                    className={`flex items-center p-3 rounded-lg transition-all ${
                      isActive
                        ? 'bg-white/10 text-white shadow-lg'
                        : 'text-white/70 hover:bg-white/5 hover:text-white'
                    }`}
                  >
                    <div className="text-lg mr-3">
                      {item.icon}
                    </div>
                    <div className="flex-1 flex items-center">
                      <span className="text-sm font-medium cursor-pointer">{item.label}</span>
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
                          <span className="text-sm text-white cursor-pointer capitalize font-medium">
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
                className="p-2 rounded-full bg-transparent text-gray-800  hover:text-white hover:bg-white/10 transition-colors"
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
              <h1 className="text-xl font-semibold text-gray-800 flex items-center">
                <span className="text-green-600 mr-2">
                  {rawRole === 'admin' && <FiShield className="inline" />}
                  {rawRole === 'learner' && <PiGraduationCapLight className="inline" />}
                  {rawRole === 'hr' && <FiUsers className="inline" />}
                  {rawRole === 'finance' && <FiDollarSign className="inline" />}
                  {rawRole === 'employee' && <FiBriefcase className="inline" />}
                </span>
                {findActiveItem(location.pathname)?.label || ''}
              </h1>
              
              {/* Quick Actions based on user type */}
              <div className="hidden md:flex items-center space-x-2">
                {rawRole === 'admin' && (
                  <>
                    <button 
                      onClick={() => navigate('/quick-add')}
                      className="px-3 py-1 text-xs bg-green-100 text-green-700 rounded-full hover:bg-green-200 transition-colors flex items-center"
                    >
                      <FiPlus className="mr-1" /> Add New
                    </button>
                    <button 
                      onClick={() => navigate('/reports')}
                      className="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded-full hover:bg-blue-200 transition-colors flex items-center"
                    >
                      <FiBarChart2 className="mr-1" /> Reports
                    </button>
                  </>
                )}
                
                {rawRole === 'learner' && (
                  <button 
                    onClick={() => navigate('/students/progress')}
                    className="px-3 py-1 text-xs bg-purple-100 text-purple-700 rounded-full hover:bg-purple-200 transition-colors flex items-center"
                  >
                    <FiTrendingUp className="mr-1" /> My Progress
                  </button>
                )}
              </div>
            </div>

            {/* User Controls */}
            <div className="flex items-center space-x-4">
              {/* Notifications */}
              <div className="relative">
                <button className="p-2 rounded-full hover:bg-gray-100 relative">
                  <FiBell className="text-gray-600" />
                  <span className="absolute top-0 right-0 w-2 h-2 bg-red-500 rounded-full"></span>
                </button>
              </div>

              {/* Messages */}
              <div className="relative hidden md:block">
                <button className="p-2 rounded-full hover:bg-gray-100 relative">
                  <FiMail className="text-gray-600" />
                  <span className="absolute top-0 right-0 w-2 h-2 bg-blue-500 rounded-full"></span>
                </button>
              </div>

              {/* User Profile Dropdown */}
              <DropdownMenu>
                <div className="flex items-center space-x-2 cursor-pointer group">
                  <div className="relative">
                    <div className="w-8 h-8 rounded-full bg-gradient-to-r from-green-500 to-green-600 flex items-center justify-center text-white">
                      {isLearner(currentUser) ? 
                        `${currentUser?.learnerName?.charAt(0)}${currentUser?.surname?.charAt(0)}` : 
                        `${currentUser?.firstName?.charAt(0)}${currentUser?.lastName?.charAt(0)}`}
                    </div>
                    <div className={`absolute bottom-0 right-0 w-2 h-2 rounded-full border border-white ${
                      currentUser?.status === 'active' ? 'bg-green-500' : 'bg-gray-400'
                    }`}></div>
                  </div>
                  <div className="hidden md:block">
                    <p className="text-sm font-medium text-gray-700 group-hover:text-green-600 transition-colors">
                      {isLearner(currentUser) ? currentUser?.learnerName : currentUser?.firstName}
                    </p>
                    <p className="text-xs text-gray-500 capitalize">
                      {currentUser?.type?.toLowerCase()}
                    </p>
                  </div>
                  <FiChevronDown className="hidden md:block text-gray-500 group-hover:text-green-600 transition-colors" />
                </div>
              </DropdownMenu>
            </div>
          </div>

          {/* Secondary Navigation - for admin only */}
          {rawRole === 'admin' && (
            <div className="bg-gray-50 px-6 py-2 border-t border-gray-100">
              <div className="flex items-center space-x-4 overflow-x-auto hide-scrollbar">
                <button 
                  onClick={() => navigate('/dashboard')}
                  className={`px-3 py-1 text-xs rounded-full whitespace-nowrap ${
                    location.pathname === '/dashboard' ? 
                    'bg-green-600 text-white' : 
                    'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Overview
                </button>
                <button 
                  onClick={() => navigate('/analytics')}
                  className={`px-3 py-1 text-xs rounded-full whitespace-nowrap ${
                    location.pathname === '/analytics' ? 
                    'bg-green-600 text-white' : 
                    'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Analytics
                </button>
                <button 
                  onClick={() => navigate('/settings')}
                  className={`px-3 py-1 text-xs rounded-full whitespace-nowrap ${
                    location.pathname === '/settings' ? 
                    'bg-green-600 text-white' : 
                    'bg-white text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  Settings
                </button>
              </div>
            </div>
          )}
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
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </main>
      </div>
    </div>
  );
}