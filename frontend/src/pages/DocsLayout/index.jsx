import React, { useEffect } from 'react';
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  API,
  AUTH_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { setCurrentPage } from '../../redux/slices/currentPageSlice';
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { setUser } from "../../redux/slices/userSlice";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";
import menuItems from "../../routes"


// Icons
import { 
  FiLogOut, 
  FiChevronRight
} from "react-icons/fi";
import { FaUser } from "react-icons/fa";
import { RiDashboardLine } from "react-icons/ri";
// import Icon from "../../assets/mavco_new_dark.png";

import Icon from "../../assets/bizpilot_logo.png";

import DropdownMenu from '../../components/dropdown';


export default function Dashboard() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();

  useEffect(() => {
    // Set current page based on route
    const activeItem = menuItems.find(item => location.pathname.includes(item.path.split('/')[1]));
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
          navigate("/auth/signin");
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
      {/* ✨ Magic Sidebar ✨ */}
      <motion.aside 
        initial={{ x: -300 }}
        animate={{ x: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 30 }}
        className="fixed top-0 left-0 z-40 w-64 h-screen bg-gradient-to-b from-green-900 to-green-500 shadow-xl"
      >
        <div className="h-full flex flex-col p-4">
          {/* Logo */}
          <div className="flex items-center justify-center">
            <img src={Icon} className="h-30 w-50" alt="Company Logo" />
          </div>

          {/* Navigation */}
          <nav className="hide-scrollbar flex-1 space-y-2 overflow-y-auto">
            {menuItems.map((item, index) => (
              <motion.div
                key={index}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <div
                  onClick={() => navigate(item.path)}
                  className={`flex items-center p-3 rounded-lg transition-all ${
                    location.pathname.includes(item.path.split('/')[1])
                      ? 'bg-white/10 text-white shadow-lg'
                      : 'text-white/70 hover:bg-white/5 hover:text-white'
                  }`}
                >
                  <div className="text-lg mr-3">
                    {item.icon}
                  </div>
                  <span className="text-sm font-medium cursor-pointer">{item.label}</span>
                  {location.pathname.includes(item.path.split('/')[1]) && (
                    <FiChevronRight className="ml-auto text-white/50" />
                  )}
                </div>

                {/* Render submenus if they exist */}
                {item.children && location.pathname.startsWith(item.path) && (
                  <div className="ml-8 mt-2 space-y-1">
                    {item.children.map((child, i) => (
                      <div
                        key={i}
                        onClick={() => navigate(child.path)}
                        className={`flex items-center text-sm cursor-pointer p-2 rounded-md transition-all ${
                          location.pathname === child.path
                            ? 'bg-white/10 text-white'
                            : 'text-white/60 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <div className="text-xs text-white mr-1 ">
                          {child.icon}
                        </div>
                        <span className="text-sm text-white cursor-pointer capitalize font-bold">{child.label}</span>
                      </div>
                    ))}
                  </div>
                )}

              </motion.div>
            ))}
          </nav>

          {/* User & Logout */}
          <div className="mt-auto border border-gray-500 p-2 rounded-4xl bg-green-500">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white capitalize">
                  {`${currentUser?.firstName?.charAt(0)} ${currentUser?.lastName?.charAt(0)}` || <FaUser />}
                </div>
                <div className="ml-3">
                  <p className="text-sm font-medium text-gray-800 capitalize">
                    {currentUser?.firstName || 'User'}
                  </p>
                  <p className="text-xs text-gray-800">
                    {currentUser?.type?.toLowerCase() || 'Admin'}
                  </p>
                </div>
              </div>
              <button
                onClick={handleLogout}
                className="p-2 rounded-full bg-transparent text-gray-800  hover:text-white hover:bg-white/10 transition-colors"
                title="Logout"
              >
                <FiLogOut />
              </button>
            </div>
          </div>
        </div>
      </motion.aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col ml-64 overflow-hidden">
        {/* Header */}
        <header className="bg-white shadow-sm z-10">
          <div className="flex justify-between items-center px-6 py-4">
            <h1 className="text-xl font-semibold text-gray-800">
              {menuItems.find(item => 
                location.pathname.includes(item.path.split('/')[1])
              )?.label || ''}
            </h1>
            <div className="flex items-center space-x-4">
              <DropdownMenu />
            </div>
          </div>
        </header> 
  
        {/* Content */}
        <main className="flex-1 overflow-y-auto mt-4">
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