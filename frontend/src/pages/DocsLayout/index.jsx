// import React, { useEffect } from 'react';
// import { useNavigate, useLocation, Outlet } from "react-router-dom";
// import { useDispatch, useSelector } from 'react-redux';
// import { motion, AnimatePresence } from 'framer-motion';

// import { 
//   API,
//   AUTH_ENDPOINTS,
//   getAxiosError,
//   isLearner
// } from "../../helpers/constants";

// import { setCurrentPage } from '../../redux/slices/currentPageSlice';
// import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
// import { setUser } from "../../redux/slices/userSlice";
// import { useSnackbar } from "notistack";
// import { confirmAlert } from "react-confirm-alert";
// import "react-confirm-alert/src/react-confirm-alert.css";
// import menuItemsByRole from "../../routes"
// import { menuFeatures } from "../../routes";

// // Icons
// import {
//   FiBell,
//   FiMail,
//   FiChevronDown, 
//   FiLogOut, 
//   FiChevronRight,
//   FiShield,
//   FiUsers,
//   FiDollarSign,
//   FiBriefcase,
//   FiTrendingUp
// } from "react-icons/fi";
// import {
//   PiGraduationCapLight
// } from "react-icons/pi"
// import { FaUser, FaMoneyCheck } from "react-icons/fa";

// import Icon from "../../assets/mavco_new_dark.png";
// // import Icon from "../../assets/bizpilot_logo.png";

// import DropdownMenu from '../../components/dropdown';

// export default function Dashboard() {
  
//   const dispatch = useDispatch();
//   const location = useLocation();
//   const navigate = useNavigate();
//   const currentUser = useSelector((state) => state.user.value);
//   const { enqueueSnackbar } = useSnackbar();

//   const rawRole = currentUser?.type?.toLowerCase();
//   const normalizedRole = rawRole === "super-admin" ? "admin" : rawRole;
//   const menuItems = menuItemsByRole[normalizedRole] || [];

//   // Find active menu item with sub-items support
//   const findActiveItem = (path) => {
//     for (const item of menuItems) {
//       if (path.includes(item.path.split('/')[1])) {
//         return item;
//       }
//       // Check sub-items if they exist
//       if (item.subItems) {
//         const subItem = item.subItems.find(sub => path.includes(sub.path.split('/')[1]));
//         if (subItem) return { ...item, label: `${item.label} › ${subItem.label}` };
//       }
//     }
//     return null;
//   };

//   useEffect(() => {
//     // Set current page based on route
//     const activeItem = findActiveItem(location.pathname);
//     if (activeItem) {
//       dispatch(setCurrentPage(activeItem.label));
//     }
//   }, [location, dispatch]);


//   useEffect(() => {
//     if (!currentUser) {
//       dispatch(showLoading());
//       API.get(AUTH_ENDPOINTS.authenticate)
//         .then((response) => {
//           const { password, ...userData } = response;
//           dispatch(setUser(userData));
//         })
//         .catch((error) => {
//           enqueueSnackbar(getAxiosError(error), { variant: "error" });
//           if (
//             error?.response?.status === 401 ||
//             error?.response?.status === 402 ||
//             error?.response?.status === 403
//           ) {
//             navigate("/auth/signin");
//           }
//         })
//         .finally(() => dispatch(hideLoading()));
//     }
//   }, [currentUser]);

//   const handleLogout = () => {
//     confirmAlert({
//       title: "Confirm Logout",
//       message: "Are you sure you want to log out?",
//       buttons: [
//         {
//           label: "Logout",
//           className: "bg-red-500 hover:bg-red-600",
//           onClick: () => performLogout()
//         },
//         {
//           label: "Cancel",
//           className: "bg-gray-500 hover:bg-gray-600"
//         }
//       ],
//       closeOnEscape: true,
//       closeOnClickOutside: true,
//     });
//   };

//   const performLogout = () => {
//     dispatch(showLoading());
//     API.get(AUTH_ENDPOINTS.logout)
//       .then(() => {
//         enqueueSnackbar("Successfully logged out!", { variant: "success" });
//         dispatch(setUser(null));
//         navigate("/auth/signin");
//       })
//       .catch((error) => {
//         enqueueSnackbar(getAxiosError(error), { variant: "error" });
//       })
//       .finally(() => {
//         dispatch(hideLoading());
//       });
//   };

//   return (
//     <div className="flex h-screen w-screen bg-gradient-to-br from-green-50 to-gray-100 overflow-hidden">
//       {/* Magic Sidebar */}
//       <motion.aside 
//         initial={{ x: -300 }}
//         animate={{ x: 0 }}
//         transition={{ type: "spring", stiffness: 300, damping: 30 }}
//         className="fixed top-0 left-0 z-40 w-64 h-screen bg-gradient-to-b from-green-900 to-green-500 shadow-xl"
//       >
//         <div className="h-full flex flex-col p-4">
//           {/* Logo */}
//           <div className="flex items-center justify-center mb-4">
//             <img src={Icon} className="h-20 w-auto" alt="Company Logo" />
//           </div>

//            {/* Navigation */}
//            <nav className="hide-scrollbar flex-1 space-y-2 overflow-y-auto">
//             {menuItems.map((item, index) => {
//               const isActive = location.pathname.includes(item.path.split('/')[1]);
//               const hasSubItems = item.subItems && item.subItems.length > 0;
              
//               return (
//                 <motion.div
//                   key={index}
//                   whileHover={{ scale: 1.02 }}
//                   whileTap={{ scale: 0.98 }}
//                 >
//                   <div
//                     onClick={() => navigate(item.path)}
//                     className={`flex items-center p-3 rounded-lg transition-all ${
//                       isActive
//                         ? 'bg-white/10 text-white shadow-lg'
//                         : 'text-white/70 hover:bg-white/5 hover:text-white'
//                     }`}
//                   >
//                     <div className="text-lg mr-3">
//                       {item.icon}
//                     </div>
//                     <div className="flex-1 flex items-center">
//                       <span className="text-sm font-medium cursor-pointer">{item.label}</span>
//                       {/* Badge */}
//                       {item.badge && (
//                         <span className={`ml-2 px-2 py-0.5 text-xs rounded-full ${
//                           menuFeatures.badges[item.badge]?.color || 'bg-gray-500'
//                         } ${
//                           menuFeatures.badges[item.badge]?.text || 'text-white'
//                         }`}>
//                           {item.badge}
//                         </span>
//                       )}
//                       {/* Notification count */}
//                       {item.count && (
//                         <span className="ml-2 px-2 py-0.5 text-xs rounded-full bg-red-500 text-white">
//                           {item.count}
//                         </span>
//                       )}
//                     </div>
//                     {isActive && (
//                       <FiChevronRight className="ml-2 text-white/50" />
//                     )}
//                   </div>

//                   {/* Render submenus if they exist and parent is active */}
//                   {hasSubItems && isActive && (
//                     <div className="ml-8 mt-2 space-y-1">
//                       {item.subItems.map((subItem, i) => (
//                         <div
//                           key={i}
//                           onClick={() => navigate(subItem.path)}
//                           className={`flex items-center text-sm cursor-pointer p-2 rounded-md transition-all ${
//                             location.pathname === subItem.path
//                               ? 'bg-white/10 text-white'
//                               : 'text-white/60 hover:bg-white/5 hover:text-white'
//                           }`}
//                         >
//                           <span className="flex items-center justify-between gap-2 text-sm text-white cursor-pointer capitalize font-medium">
//                           {subItem?.icon}{subItem.label}
//                           </span>
//                         </div>
//                       ))}
//                     </div>
//                   )}
//                 </motion.div>
//               );
//             })}
//           </nav>

//           {/* User & Logout */}
//           <div className="mt-auto border border-gray-500 p-2 rounded-4xl bg-green-500">
//             <div className="flex items-center justify-between">
//               <div className="flex items-center">
//                 <div className="w-10 h-10 rounded-full bg-indigo-500 flex items-center justify-center text-white capitalize">
//                  {isLearner(currentUser) ? ( 
//                   `${currentUser?.learnerName?.charAt(0)} ${currentUser?.surname?.charAt(0)}`
//                  ) : (
//                   `${currentUser?.firstName?.charAt(0)} ${currentUser?.lastName?.charAt(0)}` || <FaUser />
//                  )}
//                 </div>
//                 <div className="ml-3">
//                   <p className="text-sm font-medium text-gray-800 capitalize">
//                     {isLearner(currentUser) ? currentUser?.learnerName : currentUser?.firstName}
//                   </p>
//                   <p className="text-xs text-gray-800 capitalize">
//                     {currentUser?.type?.toLowerCase()}
//                   </p>
//                 </div>
//               </div>
//               <button
//                 onClick={handleLogout}
//                 className="p-2 rounded-full bg-transparent text-gray-800  hover:text-white hover:bg-white/10 transition-colors"
//                 title="Logout"
//               >
//                 <FiLogOut size={22} className='text-red-500'/>
//               </button>
//             </div>
//           </div>
//         </div>
//       </motion.aside>

//       {/* Main Content Area */}
//       <div className="flex-1 flex flex-col ml-64 overflow-hidden">
//         {/* Header */}
//         <header className="bg-white shadow-sm z-10 border-b border-gray-100">
//           <div className="flex justify-between items-center px-6 py-3">
//             {/* Breadcrumbs and Title */}
//             <div className="flex items-center space-x-4">
//               <div>
//                 <h1 className="flex items-center justify-between text-xl font-semibold text-gray-800">
//                   <span className='mt-2'> {findActiveItem(location.pathname)?.label || ''} </span>
//                 </h1>
//                 <p className="text-sm text-gray-500 mt-1 capitalize">Welcome back, {` `} 
//                   {isLearner(currentUser) ? ( 
//                     `${currentUser?.learnerName} ${currentUser?.surname}`
//                   ) : (
//                     `${currentUser?.firstName} ${currentUser?.lastName}` || <FaUser />
//                   )}
//                 </p>
//               </div> 
//             </div>
//             <div className="flex items-center space-x-3 mt-3 sm:mt-0">
//               <div className="hidden md:block text-right">
//                 <p className="text-[11px] text-gray-500">Today is</p>
//                 <p className="text-xs font-medium text-gray-800">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}</p>
//               </div>
//               <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors">
//                 <FiBell size={14} className="text-gray-600" />
//               </button>
//               <button className="p-2 rounded-lg bg-gray-100 hover:bg-gray-200 transition-colors">
//                 <FiMail size={14} className="text-gray-600" />
//               </button>
//             </div>
//           </div>

    
//         </header>
//         {/* Content */}
//         <main className="flex-1 overflow-y-auto">
//           <AnimatePresence mode="wait">
//             <motion.div
//               key={location.pathname}
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: -20 }}
//               transition={{ duration: 0.3 }}
//             >
//               <Outlet />
//             </motion.div>
//           </AnimatePresence>
//         </main>
//       </div>
//     </div>
//   );
// }











// import React, { useEffect, useState, useCallback } from 'react';
// import { useNavigate, useLocation, Outlet } from "react-router-dom";
// import { useDispatch, useSelector } from 'react-redux';
// import { motion, AnimatePresence } from 'framer-motion';

// // MUI Components
// import {
//   Box,
//   Drawer,
//   AppBar,
//   Toolbar,
//   IconButton,
//   Typography,
//   useTheme,
//   useMediaQuery,
//   MenuItem,
//   ListItemIcon,
//   ListItemText,
//   Badge,
//   Avatar,
//   Chip,
//   alpha,
//   styled,
// } from '@mui/material';
// import {
//   Menu as MenuIcon,
//   Notifications as NotificationsIcon,
//   Email as EmailIcon,
//   ChevronLeft as ChevronLeftIcon,
//   Logout as LogoutIcon,
//   ChevronRight as ChevronRightIcon,
// } from '@mui/icons-material';

// import { 
//   API,
//   AUTH_ENDPOINTS,
//   getAxiosError,
//   isLearner
// } from "../../helpers/constants";

// import { setCurrentPage } from '../../redux/slices/currentPageSlice';
// import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
// import { setUser } from "../../redux/slices/userSlice";
// import { useSnackbar } from "notistack";
// import { confirmAlert } from "react-confirm-alert";
// import "react-confirm-alert/src/react-confirm-alert.css";
// import menuItemsByRole from "../../routes"
// import { menuFeatures } from "../../routes";

// // Icons
// import { FaUser } from "react-icons/fa";

// import Icon from "../../assets/mavco_new_dark.png";

// // Styled Components
// const StyledMenuItem = styled(MenuItem)(({ theme }) => ({
//   borderRadius: theme.spacing(1),
//   marginBottom: theme.spacing(0.5),
//   transition: 'all 0.2s ease-in-out',
//   position: 'relative',
//   overflow: 'hidden',
//   '&::before': {
//     content: '""',
//     position: 'absolute',
//     left: 0,
//     top: 0,
//     height: '100%',
//     width: '3px',
//     backgroundColor: theme.palette.primary.main,
//     transform: 'scaleY(0)',
//     transition: 'transform 0.2s ease-in-out',
//   },
//   '&:hover::before': {
//     transform: 'scaleY(1)',
//   },
//   '&.active::before': {
//     transform: 'scaleY(1)',
//     backgroundColor: theme.palette.common.white,
//   },
// }));

// const StyledBadge = styled(Badge)(({ theme }) => ({
//   '& .MuiBadge-badge': {
//     right: -3,
//     top: 13,
//     border: `2px solid ${theme.palette.background.paper}`,
//     padding: '0 4px',
//     fontSize: '0.65rem',
//     minWidth: '18px',
//     height: '18px',
//   },
// }));

// export default function Dashboard() {
//   const dispatch = useDispatch();
//   const location = useLocation();
//   const navigate = useNavigate();
//   const currentUser = useSelector((state) => state.user.value);
//   const { enqueueSnackbar } = useSnackbar();
//   const theme = useTheme();
//   const isMobile = useMediaQuery(theme.breakpoints.down('md'));
//   const isXS = useMediaQuery(theme.breakpoints.down('sm'));
  
//   const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
//   const [collapsed, setCollapsed] = useState(false);
//   const [isHovering, setIsHovering] = useState(false);

//   const rawRole = currentUser?.type?.toLowerCase();
//   const normalizedRole = rawRole === "super-admin" ? "admin" : rawRole;
//   const menuItems = menuItemsByRole[normalizedRole] || [];

//   // Find active menu item with sub-items support
//   const findActiveItem = useCallback((path) => {
//     for (const item of menuItems) {
//       if (item.path && path.includes(item.path.split('/')[1])) {
//         return item;
//       }
//       if (item.subItems) {
//         const subItem = item.subItems.find(sub => 
//           sub.path && path.includes(sub.path.split('/')[1])
//         );
//         if (subItem) return { ...item, label: `${item.label} › ${subItem.label}` };
//       }
//     }
//     return null;
//   }, [menuItems]);

//   useEffect(() => {
//     const activeItem = findActiveItem(location.pathname);
//     if (activeItem) {
//       dispatch(setCurrentPage(activeItem.label));
//     }
//   }, [location, dispatch, findActiveItem]);

//   useEffect(() => {
//     if (!currentUser) {
//       dispatch(showLoading());
//       API.get(AUTH_ENDPOINTS.authenticate)
//         .then((response) => {
//           const { password, ...userData } = response;
//           dispatch(setUser(userData));
//         })
//         .catch((error) => {
//           enqueueSnackbar(getAxiosError(error), { variant: "error" });
//           navigate("/auth/signin");
//         })
//         .finally(() => dispatch(hideLoading()));
//     }
//   }, [currentUser, dispatch, enqueueSnackbar, navigate]);

//   useEffect(() => {
//     if (isMobile) {
//       setSidebarOpen(false);
//     }
//   }, [location.pathname, isMobile]);

//   const handleLogout = () => {
//     confirmAlert({
//       title: "Confirm Logout",
//       message: "Are you sure you want to log out?",
//       buttons: [
//         {
//           label: "Logout",
//           className: "bg-red-500 hover:bg-red-600",
//           onClick: () => performLogout()
//         },
//         {
//           label: "Cancel",
//           className: "bg-gray-500 hover:bg-gray-600"
//         }
//       ],
//       closeOnEscape: true,
//       closeOnClickOutside: true,
//     });
//   };

//   const performLogout = () => {
//     dispatch(showLoading());
//     API.get(AUTH_ENDPOINTS.logout)
//       .then(() => {
//         enqueueSnackbar("Successfully logged out!", { variant: "success" });
//         dispatch(setUser(null));
//         navigate("/auth/signin");
//       })
//       .catch((error) => {
//         enqueueSnackbar(getAxiosError(error), { variant: "error" });
//       })
//       .finally(() => {
//         dispatch(hideLoading());
//       });
//   };

//   const toggleSidebar = () => {
//     setSidebarOpen(prev => !prev);
//   };

//   const toggleCollapse = () => {
//     setCollapsed(prev => !prev);
//   };

//   const sidebarWidth = collapsed && !isHovering ? 80 : 280;

//   const handleMouseEnter = () => {
//     if (collapsed && !isMobile) {
//       setIsHovering(true);
//     }
//   };

//   const handleMouseLeave = () => {
//     if (collapsed && !isMobile) {
//       setIsHovering(false);
//     }
//   };

//   const SidebarContent = () => (
//     <Box
//       sx={{
//         height: '100vh',
//         display: 'flex',
//         flexDirection: 'column',
//         background: 'linear-gradient(195deg, rgba(26,35,126,1) 0%, rgba(13,71,161,1) 100%)',
//         color: 'white',
//         boxShadow: '2px 0 20px rgba(0,0,0,0.1)',
//       }}
//       onMouseEnter={handleMouseEnter}
//       onMouseLeave={handleMouseLeave}
//     >
//       {/* Logo Section */}
//       <Box 
//         sx={{ 
//           p: collapsed && !isHovering ? 2 : 2, 
//           display: 'flex', 
//           alignItems: 'center',
//           justifyContent: collapsed && !isHovering ? 'center' : 'space-between',
//           height: 70,
//           borderBottom: '1px solid rgba(255,255,255,0.1)',
//           backgroundColor: alpha(theme.palette.primary.dark, 0.2),
//         }}
//       >
//         <motion.div
//           initial={{ opacity: 0, scale: 0.9 }}
//           animate={{ opacity: 1, scale: 1 }}
//           transition={{ duration: 0.3 }}
//           style={{ display: 'flex', alignItems: 'center' }}
//         >
//           <img 
//             src={Icon} 
//             alt="Company Logo"
//             style={{ 
//               height: collapsed && !isHovering ? 35 : 45,
//               filter: 'brightness(0) invert(1)',
//               transition: 'height 0.2s ease-in-out'
//             }} 
//           />
//         </motion.div>
        
//         {!isMobile && !collapsed && (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ delay: 0.1 }}
//           >
//             <IconButton
//               onClick={toggleCollapse}
//               sx={{ 
//                 color: 'white',
//                 backgroundColor: alpha(theme.palette.common.white, 0.1),
//                 '&:hover': { 
//                   backgroundColor: alpha(theme.palette.common.white, 0.2),
//                   transform: 'rotate(180deg)'
//                 },
//                 transition: 'all 0.2s ease-in-out',
//               }}
//               size="small"
//             >
//               <ChevronLeftIcon />
//             </IconButton>
//           </motion.div>
//         )}
//         {!isMobile && collapsed && !isHovering && (
//           <IconButton
//             onClick={toggleCollapse}
//             sx={{ 
//               color: 'white',
//               backgroundColor: alpha(theme.palette.common.white, 0.1),
//               '&:hover': { 
//                 backgroundColor: alpha(theme.palette.common.white, 0.2),
//                 transform: 'rotate(180deg)'
//               },
//               transition: 'all 0.2s ease-in-out',
//             }}
//             size="small"
//           >
//             <ChevronRightIcon />
//           </IconButton>
//         )}
//       </Box>

//       {/* Navigation */}
//       <Box sx={{ flex: 1, overflow: 'auto', p: 1 }}>
//         <AnimatePresence>
//           {menuItems.map((item, index) => {
//             const isActive = item.path && location.pathname.includes(item.path.split('/')[1]);
//             const hasSubItems = item.subItems && item.subItems.length > 0;
//             const shouldShowFull = !collapsed || isHovering;
            
//             return (
//               <motion.div
//                 key={index}
//                 initial={{ opacity: 0, x: -20 }}
//                 animate={{ opacity: 1, x: 0 }}
//                 transition={{ delay: index * 0.05 }}
//                 whileHover={{ scale: 1.02 }}
//                 whileTap={{ scale: 0.98 }}
//               >
//                 <StyledMenuItem
//                   onClick={() => item.path && navigate(item.path)}
//                   className={isActive ? 'active' : ''}
//                   sx={{
//                     backgroundColor: isActive ? alpha(theme.palette.common.white, 0.2) : 'transparent',
//                     color: isActive ? 'white' : alpha(theme.palette.common.white, 0.9),
//                     '&:hover': {
//                       backgroundColor: alpha(theme.palette.common.white, 0.15),
//                       transform: 'translateX(4px)',
//                     },
//                     justifyContent: shouldShowFull ? 'flex-start' : 'center',
//                     minHeight: 45,
//                     px: shouldShowFull ? 2 : 1,
//                   }}
//                 >
//                   <ListItemIcon 
//                     sx={{ 
//                       color: 'inherit', 
//                       minWidth: shouldShowFull ? 40 : 'auto',
//                       marginRight: shouldShowFull ? 1 : 0,
//                       fontSize: shouldShowFull ? '1.25rem' : '1.1rem',
//                     }}
//                   >
//                     {item.icon}
//                   </ListItemIcon>
                  
//                   {shouldShowFull && (
//                     <motion.div
//                       initial={{ opacity: 0, width: 0 }}
//                       animate={{ opacity: 1, width: 'auto' }}
//                       exit={{ opacity: 0, width: 0 }}
//                       style={{ flex: 1, overflow: 'hidden' }}
//                     >
//                       <Box sx={{ 
//                         display: 'flex', 
//                         alignItems: 'center', 
//                         justifyContent: 'space-between',
//                         width: '100%'
//                       }}>
//                         <Typography 
//                           variant="body2" 
//                           fontWeight="500" 
//                           fontSize={isXS ? '0.75rem' : '0.85rem'}
//                           sx={{ whiteSpace: 'nowrap' }}
//                         >
//                           {item.label}
//                         </Typography>
                        
//                         <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
//                           {item.badge && (
//                             <Chip
//                               label={item.badge}
//                               size="small"
//                               sx={{
//                                 backgroundColor: menuFeatures.badges[item.badge]?.color || 'grey.500',
//                                 color: menuFeatures.badges[item.badge]?.text || 'white',
//                                 fontSize: isXS ? '0.5rem' : '0.55rem',
//                                 height: 18,
//                                 minWidth: 20,
//                                 fontWeight: 'bold',
//                               }}
//                             />
//                           )}
                          
//                           {item.count && (
//                             <Box
//                               sx={{
//                                 backgroundColor: theme.palette.error.main,
//                                 color: 'white',
//                                 borderRadius: '50%',
//                                 width: 18,
//                                 height: 18,
//                                 display: 'flex',
//                                 alignItems: 'center',
//                                 justifyContent: 'center',
//                                 fontSize: '0.6rem',
//                                 fontWeight: 'bold',
//                                 boxShadow: `0 2px 4px ${alpha(theme.palette.error.main, 0.3)}`,
//                               }}
//                             >
//                               {item.count}
//                             </Box>
//                           )}
                          
//                           {isActive && (
//                             <ChevronRightIcon sx={{ 
//                               fontSize: 14, 
//                               opacity: 0.7,
//                               animation: 'pulse 2s infinite'
//                             }} />
//                           )}
//                         </Box>
//                       </Box>
//                     </motion.div>
//                   )}
//                 </StyledMenuItem>

//                 {/* Sub-items */}
//                 {hasSubItems && isActive && shouldShowFull && (
//                   <motion.div
//                     initial={{ opacity: 0, height: 0 }}
//                     animate={{ opacity: 1, height: 'auto' }}
//                     transition={{ duration: 0.3 }}
//                   >
//                     <Box sx={{ ml: 1, mt: 0.5, mb: 1 }}>
//                       {item.subItems.map((subItem, i) => (
//                         <MenuItem
//                           key={i}
//                           onClick={() => subItem.path && navigate(subItem.path)}
//                           sx={{
//                             borderRadius: 1,
//                             mb: 0.5,
//                             backgroundColor: location.pathname === subItem.path 
//                               ? alpha(theme.palette.common.white, 0.15) 
//                               : 'transparent',
//                             color: alpha(theme.palette.common.white, 0.9),
//                             '&:hover': {
//                               backgroundColor: alpha(theme.palette.common.white, 0.1),
//                               transform: 'translateX(4px)',
//                             },
//                             minHeight: 36,
//                             pl: 3,
//                             transition: 'all 0.2s ease-in-out',
//                           }}
//                         >
//                           <ListItemIcon sx={{ color: 'inherit', minWidth: 30 }}>
//                             {subItem.icon}
//                           </ListItemIcon>
//                           <ListItemText 
//                             primary={
//                               <Typography variant="body2" fontSize={isXS ? '0.7rem' : '0.8rem'}>
//                                 {subItem.label}
//                               </Typography>
//                             } 
//                           />
//                         </MenuItem>
//                       ))}
//                     </Box>
//                   </motion.div>
//                 )}
//               </motion.div>
//             );
//           })}
//         </AnimatePresence>
//       </Box>

//       {/* User Section */}
//       <Box sx={{ 
//         p: 1.5, 
//         borderTop: '1px solid rgba(255,255,255,0.1)',
//         backgroundColor: alpha(theme.palette.primary.dark, 0.3),
//       }}>
//         {!collapsed || isHovering ? (
//           <motion.div
//             initial={{ opacity: 0 }}
//             animate={{ opacity: 1 }}
//             transition={{ duration: 0.3 }}
//           >
//             <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
//               <Box sx={{ display: 'flex', alignItems: 'center' }}>
//                 <motion.div
//                   whileHover={{ scale: 1.1 }}
//                   whileTap={{ scale: 0.95 }}
//                 >
//                   <Avatar
//                     sx={{
//                       width: 36,
//                       height: 36,
//                       bgcolor: alpha(theme.palette.common.white, 0.2),
//                       fontSize: '0.8rem',
//                       fontWeight: 'bold',
//                       border: `2px solid ${alpha(theme.palette.common.white, 0.3)}`,
//                       cursor: 'pointer',
//                     }}
//                   >
//                     {isLearner(currentUser) 
//                       ? `${currentUser?.learnerName?.charAt(0)}${currentUser?.surname?.charAt(0)}`
//                       : `${currentUser?.firstName?.charAt(0)}${currentUser?.lastName?.charAt(0)}` || <FaUser />
//                     }
//                   </Avatar>
//                 </motion.div>
//                 <Box sx={{ ml: 1.5, overflow: 'hidden' }}>
//                   <Typography 
//                     variant="body2" 
//                     fontWeight="500" 
//                     fontSize={isXS ? '0.7rem' : '0.8rem'} 
//                     color="white"
//                     sx={{ whiteSpace: 'nowrap' }}
//                   >
//                     {isLearner(currentUser) ? currentUser?.learnerName : currentUser?.firstName}
//                   </Typography>
//                   <Typography 
//                     variant="caption" 
//                     color={alpha(theme.palette.common.white, 0.7)} 
//                     textTransform="capitalize"
//                     fontSize={isXS ? '0.6rem' : '0.7rem'}
//                   >
//                     {currentUser?.type?.toLowerCase()}
//                   </Typography>
//                 </Box>
//               </Box>
//               <motion.div
//                 whileHover={{ scale: 1.1 }}
//                 whileTap={{ scale: 0.95 }}
//               >
//                 <IconButton
//                   onClick={handleLogout}
//                   sx={{ 
//                     color: alpha(theme.palette.common.white, 0.7),
//                     backgroundColor: alpha(theme.palette.common.white, 0.1),
//                     '&:hover': { 
//                       color: 'white',
//                       backgroundColor: alpha(theme.palette.common.white, 0.2),
//                     },
//                     transition: 'all 0.2s ease-in-out',
//                   }}
//                   size="small"
//                 >
//                   <LogoutIcon fontSize="small" />
//                 </IconButton>
//               </motion.div>
//             </Box>
//           </motion.div>
//         ) : (
//           <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
//             <motion.div
//               whileHover={{ scale: 1.1 }}
//               whileTap={{ scale: 0.95 }}
//             >
//               <Avatar
//                 sx={{
//                   width: 32,
//                   height: 32,
//                   bgcolor: alpha(theme.palette.common.white, 0.2),
//                   fontSize: '0.7rem',
//                   fontWeight: 'bold',
//                   border: `2px solid ${alpha(theme.palette.common.white, 0.3)}`,
//                   cursor: 'pointer',
//                 }}
//               >
//                 {isLearner(currentUser) 
//                   ? `${currentUser?.learnerName?.charAt(0)}${currentUser?.surname?.charAt(0)}`
//                   : `${currentUser?.firstName?.charAt(0)}${currentUser?.lastName?.charAt(0)}` || <FaUser />
//                 }
//               </Avatar>
//             </motion.div>
//             <motion.div
//               whileHover={{ scale: 1.1 }}
//               whileTap={{ scale: 0.95 }}
//             >
//               <IconButton
//                 onClick={handleLogout}
//                 sx={{ 
//                   color: alpha(theme.palette.common.white, 0.7),
//                   backgroundColor: alpha(theme.palette.common.white, 0.1),
//                   '&:hover': { 
//                     color: 'white',
//                     backgroundColor: alpha(theme.palette.common.white, 0.2),
//                   },
//                   transition: 'all 0.2s ease-in-out',
//                 }}
//                 size="small"
//               >
//                 <LogoutIcon fontSize="small" />
//               </IconButton>
//             </motion.div>
//           </Box>
//         )}
//       </Box>
//     </Box>
//   );

//   return (
//     <Box sx={{ display: 'flex', height: '100vh', overflow: 'hidden' }}>
//       {/* Mobile Drawer */}
//       <Drawer
//         variant="temporary"
//         open={sidebarOpen && isMobile}
//         onClose={toggleSidebar}
//         ModalProps={{ 
//           keepMounted: true,
//           sx: {
//             '& .MuiBackdrop-root': {
//               backgroundColor: alpha(theme.palette.common.black, 0.5),
//               backdropFilter: 'blur(4px)',
//             }
//           }
//         }}
//         sx={{
//           display: { xs: 'block', md: 'none' },
//           '& .MuiDrawer-paper': {
//             boxSizing: 'border-box',
//             width: 280,
//             border: 'none',
//             boxShadow: '4px 0 20px rgba(0,0,0,0.15)',
//           },
//         }}
//       >
//         <SidebarContent />
//       </Drawer>

//       {/* Desktop Sidebar */}
//       <Drawer
//         variant="permanent"
//         sx={{
//           display: { xs: 'none', md: 'block' },
//           width: sidebarWidth,
//           flexShrink: 0,
//           '& .MuiDrawer-paper': {
//             width: sidebarWidth,
//             boxSizing: 'border-box',
//             border: 'none',
//             transition: theme.transitions.create('width', {
//               easing: theme.transitions.easing.easeInOut,
//               duration: theme.transitions.duration.standard,
//             }),
//             overflowX: 'hidden',
//           },
//         }}
//         open
//       >
//         <SidebarContent />
//       </Drawer>

//       {/* Main Content */}
//       <Box
//         component="main"
//         sx={{
//           flexGrow: 1,
//           display: 'flex',
//           flexDirection: 'column',
//           minWidth: 0,
//           backgroundColor: theme.palette.grey[50],
//           position: 'relative',
//           overflow: 'hidden',
//         }}
//       >
//         {/* Header */}
//         <AppBar 
//           position="static" 
//           elevation={0}
//           sx={{ 
//             backgroundColor: 'white', 
//             color: theme.palette.text.primary,
//             borderBottom: '1px solid',
//             borderColor: theme.palette.grey[200],
//             minHeight: 70,
//             backdropFilter: 'blur(10px)',
//             background: alpha(theme.palette.common.white, 0.9),
//           }}
//         >
//           <Toolbar sx={{ 
//             minHeight: '70px !important', 
//             px: { xs: 2, sm: 3 },
//             gap: 2 
//           }}>
//             <IconButton
//               color="inherit"
//               onClick={toggleSidebar}
//               edge="start"
//               sx={{ 
//                 color: theme.palette.grey[700],
//                 backgroundColor: theme.palette.grey[100],
//                 '&:hover': { 
//                   backgroundColor: theme.palette.grey[200],
//                   transform: 'rotate(90deg)',
//                 },
//                 transition: 'all 0.3s ease-in-out',
//               }}
//             >
//               <MenuIcon />
//             </IconButton>

//             <Box sx={{ flexGrow: 1, minWidth: 0 }}>
//               <Typography 
//                 variant="h6" 
//                 fontWeight="600" 
//                 color={theme.palette.grey[800]}
//                 fontSize={isXS ? '1rem' : '1.25rem'}
//                 noWrap
//               >
//                 {findActiveItem(location.pathname)?.label || ''}
//               </Typography>
//               <Typography 
//                 variant="body2" 
//                 color={theme.palette.grey[600]}
//                 fontSize={isXS ? '0.75rem' : '0.875rem'}
//                 noWrap
//               >
//                 Welcome back, {` `} 
//                 {isLearner(currentUser) 
//                   ? `${currentUser?.learnerName} ${currentUser?.surname}`
//                   : `${currentUser?.firstName} ${currentUser?.lastName}`}
//               </Typography>
//             </Box>

//             <Box sx={{ 
//               display: { xs: 'none', sm: 'block' }, 
//               mr: 3, 
//               textAlign: 'right',
//               minWidth: { xs: 'auto', sm: 120 }
//             }}>
//               <Typography 
//                 variant="caption" 
//                 color={theme.palette.grey[500]}
//                 fontSize={isXS ? '0.6rem' : '0.75rem'}
//               >
//                 Today is
//               </Typography>
//               <Typography 
//                 variant="body2" 
//                 fontWeight="500" 
//                 color={theme.palette.grey[700]}
//                 fontSize={isXS ? '0.75rem' : '0.875rem'}
//               >
//                 {new Date().toLocaleDateString('en-US', { 
//                   weekday: 'long', 
//                   month: 'short', 
//                   day: 'numeric' 
//                 })}
//               </Typography>
//             </Box>

//             <Box sx={{ 
//               display: 'flex', 
//               gap: { xs: 0.5, sm: 1 },
//               flexShrink: 0 
//             }}>
//               <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
//                 <IconButton 
//                   sx={{ 
//                     color: theme.palette.grey[600],
//                     backgroundColor: theme.palette.grey[100],
//                     '&:hover': { backgroundColor: theme.palette.grey[200] }
//                   }}
//                 >
//                   <StyledBadge badgeContent={4} color="error">
//                     <NotificationsIcon fontSize={isXS ? 'small' : 'medium'} />
//                   </StyledBadge>
//                 </IconButton>
//               </motion.div>
              
//               <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
//                 <IconButton 
//                   sx={{ 
//                     color: theme.palette.grey[600],
//                     backgroundColor: theme.palette.grey[100],
//                     '&:hover': { backgroundColor: theme.palette.grey[200] }
//                   }}
//                 >
//                   <StyledBadge badgeContent={2} color="error">
//                     <EmailIcon fontSize={isXS ? 'small' : 'medium'} />
//                   </StyledBadge>
//                 </IconButton>
//               </motion.div>
//             </Box>
//           </Toolbar>
//         </AppBar>

//         {/* Page Content */}
//         <Box sx={{ 
//           flexGrow: 1, 
//           overflow: 'auto',
//           position: 'relative',
//           p: { xs: 2, sm: 3 },
//           '&::-webkit-scrollbar': {
//             width: '8px',
//           },
//           '&::-webkit-scrollbar-track': {
//             background: theme.palette.grey[100],
//           },
//           '&::-webkit-scrollbar-thumb': {
//             background: theme.palette.grey[300],
//             borderRadius: '4px',
//             '&:hover': {
//               background: theme.palette.grey[400],
//             },
//           },
//         }}>
//           <AnimatePresence mode="wait">
//             <motion.div
//               key={location.pathname}
//               initial={{ opacity: 0, y: 20 }}
//               animate={{ opacity: 1, y: 0 }}
//               exit={{ opacity: 0, y: -20 }}
//               transition={{ 
//                 duration: 0.3,
//                 ease: "easeInOut"
//               }}
//               style={{ 
//                 height: '100%',
//                 width: '100%',
//               }}
//             >
//               <Outlet />
//             </motion.div>
//           </AnimatePresence>
//         </Box>
//       </Box>
//     </Box>
//   );
// }









import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate, useLocation, Outlet } from "react-router-dom";
import { useDispatch, useSelector } from 'react-redux';
import { motion, AnimatePresence } from 'framer-motion';

// MUI Components
import {
  Box,
  Drawer,
  AppBar,
  Toolbar,
  IconButton,
  Typography,
  useTheme,
  useMediaQuery,
  MenuItem,
  ListItemIcon,
  ListItemText,
  Badge,
  Avatar,
  Chip,
  alpha,
  styled,
} from '@mui/material';
import {
  Menu as MenuIcon,
  Notifications as NotificationsIcon,
  Email as EmailIcon,
  Logout as LogoutIcon,
} from '@mui/icons-material';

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
import { FaUser } from "react-icons/fa";

import Icon from "../../assets/mavco_new_dark.png";

// Styled Components
const StyledMenuItem = styled(MenuItem)(({ theme }) => ({
  borderRadius: theme.spacing(1),
  marginBottom: theme.spacing(0.5),
  transition: 'all 0.2s ease-in-out',
  position: 'relative',
  overflow: 'hidden',
  '&::before': {
    content: '""',
    position: 'absolute',
    left: 0,
    top: 0,
    height: '100%',
    width: '3px',
    backgroundColor: '#4caf50',
    transform: 'scaleY(0)',
    transition: 'transform 0.2s ease-in-out',
  },
  '&:hover::before': {
    transform: 'scaleY(1)',
  },
  '&.active::before': {
    transform: 'scaleY(1)',
    backgroundColor: 'white',
  },
}));

const StyledBadge = styled(Badge)(({ theme }) => ({
  '& .MuiBadge-badge': {
    right: -3,
    top: 13,
    border: `2px solid ${theme.palette.background.paper}`,
    padding: '0 4px',
    fontSize: '0.65rem',
    minWidth: '18px',
    height: '18px',
  },
}));

// Green theme colors
const greenTheme = {
  primary: '#2e7d32',
  light: '#4caf50',
  dark: '#1b5e20',
  lightBg: '#f1f8e9',
  extraLight: '#f8fdf5',
};

export default function Dashboard() {
  const dispatch = useDispatch();
  const location = useLocation();
  const navigate = useNavigate();
  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down('md'));
  const isXS = useMediaQuery(theme.breakpoints.down('sm'));
  
  const [sidebarOpen, setSidebarOpen] = useState(!isMobile);
  const [collapsed, setCollapsed] = useState(false);
  const [isHovering, setIsHovering] = useState(false);

  const rawRole = currentUser?.type?.toLowerCase();
  const normalizedRole = rawRole === "super-admin" ? "admin" : rawRole;
  const menuItems = menuItemsByRole[normalizedRole] || [];

  // Find active menu item with sub-items support
  const findActiveItem = useCallback((path) => {
    for (const item of menuItems) {
      if (item.path && path.includes(item.path.split('/')[1])) {
        return item;
      }
      if (item.subItems) {
        const subItem = item.subItems.find(sub => 
          sub.path && path.includes(sub.path.split('/')[1])
        );
        if (subItem) return { ...item, label: `${item.label} › ${subItem.label}` };
      }
    }
    return null;
  }, [menuItems]);

  useEffect(() => {
    const activeItem = findActiveItem(location.pathname);
    if (activeItem) {
      dispatch(setCurrentPage(activeItem.label));
    }
  }, [location, dispatch, findActiveItem]);

  useEffect(() => {
    if (!currentUser) {
      dispatch(showLoading());
      API.get(AUTH_ENDPOINTS.authenticate)
        .then((response) => {
          const { password, ...userData } = response;
          dispatch(setUser(userData));
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
          navigate("/auth/signin");
        })
        .finally(() => dispatch(hideLoading()));
    }
  }, [currentUser, dispatch, enqueueSnackbar, navigate]);

  useEffect(() => {
    if (isMobile) {
      setSidebarOpen(false);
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

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  // Toggle collapsed state on desktop
  const handleMouseEnter = () => {
    if (!isMobile && collapsed) {
      setIsHovering(true);
    }
  };

  const handleMouseLeave = () => {
    if (!isMobile && collapsed) {
      setIsHovering(false);
    }
  };

  const sidebarWidth = collapsed && !isHovering ? 80 : 280;

  const SidebarContent = () => (
    <Box
      sx={{
        height: '100vh',
        display: 'flex',
        flexDirection: 'column',
        background: `linear-gradient(195deg, ${greenTheme.dark} 0%, ${greenTheme.primary} 100%)`,
        color: 'white',
        boxShadow: '2px 0 20px rgba(0,0,0,0.1)',
      }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      {/* Logo Section - Hidden when sidebar is collapsed */}
      <Box 
        sx={{ 
          p: 2,
          display: 'flex', 
          alignItems: 'center',
          justifyContent: (collapsed && !isHovering) ? 'center' : 'flex-start',
          height: 70,
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          backgroundColor: alpha(greenTheme.dark, 0.2),
        }}
      >
        {/* Show logo only when sidebar is expanded or hovered */}
        {(!collapsed || isHovering) ? (
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.3 }}
            style={{ display: 'flex', alignItems: 'center' }}
          >
            <img 
              src={Icon} 
              alt="Company Logo"
              style={{ 
                height: 45,
                filter: 'brightness(0) invert(1)',
                transition: 'all 0.2s ease-in-out'
              }} 
            />
          </motion.div>
        ) : (
          // Empty space when collapsed (no logo)
          <Box sx={{ width: 40, height: 40 }} />
        )}
      </Box>

      {/* Navigation */}
      <Box sx={{ flex: 1, overflow: 'auto', p: 1 }}>
        <AnimatePresence>
          {menuItems.map((item, index) => {
            const isActive = item.path && location.pathname.includes(item.path.split('/')[1]);
            const hasSubItems = item.subItems && item.subItems.length > 0;
            const shouldShowFull = !collapsed || isHovering;
            
            return (
              <motion.div
                key={index}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
              >
                <StyledMenuItem
                  onClick={() => item.path && navigate(item.path)}
                  className={isActive ? 'active' : ''}
                  sx={{
                    backgroundColor: isActive ? alpha(greenTheme.light, 0.3) : 'transparent',
                    color: isActive ? 'white' : alpha('#ffffff', 0.9),
                    '&:hover': {
                      backgroundColor: alpha(greenTheme.light, 0.2),
                      transform: 'translateX(4px)',
                    },
                    justifyContent: shouldShowFull ? 'flex-start' : 'center',
                    minHeight: 45,
                    px: shouldShowFull ? 2 : 1,
                  }}
                >
                  <ListItemIcon 
                    sx={{ 
                      color: 'inherit', 
                      minWidth: shouldShowFull ? 40 : 'auto',
                      marginRight: shouldShowFull ? 1 : 0,
                      fontSize: shouldShowFull ? '1.25rem' : '1.1rem',
                    }}
                  >
                    {item.icon}
                  </ListItemIcon>
                  
                  {shouldShowFull && (
                    <motion.div
                      initial={{ opacity: 0, width: 0 }}
                      animate={{ opacity: 1, width: 'auto' }}
                      exit={{ opacity: 0, width: 0 }}
                      style={{ flex: 1, overflow: 'hidden' }}
                    >
                      <Box sx={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between',
                        width: '100%'
                      }}>
                        <Typography 
                          variant="body2" 
                          fontWeight="500" 
                          fontSize={isXS ? '0.75rem' : '0.85rem'}
                          sx={{ whiteSpace: 'nowrap' }}
                        >
                          {item.label}
                        </Typography>
                        
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 0.5 }}>
                          {item.badge && (
                            <Chip
                              label={item.badge}
                              size="small"
                              sx={{
                                backgroundColor: menuFeatures.badges[item.badge]?.color || greenTheme.light,
                                color: menuFeatures.badges[item.badge]?.text || 'white',
                                fontSize: isXS ? '0.5rem' : '0.55rem',
                                height: 18,
                                minWidth: 20,
                                fontWeight: 'bold',
                              }}
                            />
                          )}
                          
                          {item.count && (
                            <Box
                              sx={{
                                backgroundColor: '#ff5722',
                                color: 'white',
                                borderRadius: '50%',
                                width: 18,
                                height: 18,
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.6rem',
                                fontWeight: 'bold',
                                boxShadow: `0 2px 4px ${alpha('#ff5722', 0.3)}`,
                              }}
                            >
                              {item.count}
                            </Box>
                          )}
                          
                          {isActive && (
                            <Box sx={{ 
                              width: 8,
                              height: 8,
                              borderRadius: '50%',
                              backgroundColor: 'white',
                              opacity: 0.8,
                              animation: 'pulse 2s infinite'
                            }} />
                          )}
                        </Box>
                      </Box>
                    </motion.div>
                  )}
                </StyledMenuItem>

                {/* Sub-items */}
                {hasSubItems && isActive && shouldShowFull && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: 'auto' }}
                    transition={{ duration: 0.3 }}
                  >
                    <Box sx={{ ml: 1, mt: 0.5, mb: 1 }}>
                      {item.subItems.map((subItem, i) => (
                        <MenuItem
                          key={i}
                          onClick={() => subItem.path && navigate(subItem.path)}
                          sx={{
                            borderRadius: 1,
                            mb: 0.5,
                            backgroundColor: location.pathname === subItem.path 
                              ? alpha(greenTheme.light, 0.2) 
                              : 'transparent',
                            color: alpha('#ffffff', 0.9),
                            '&:hover': {
                              backgroundColor: alpha(greenTheme.light, 0.15),
                              transform: 'translateX(4px)',
                            },
                            minHeight: 36,
                            pl: 3,
                            transition: 'all 0.2s ease-in-out',
                          }}
                        >
                          <ListItemIcon sx={{ color: 'inherit', minWidth: 30 }}>
                            {subItem.icon}
                          </ListItemIcon>
                          <ListItemText 
                            primary={
                              <Typography variant="body2" fontSize={isXS ? '0.7rem' : '0.8rem'}>
                                {subItem.label}
                              </Typography>
                            } 
                          />
                        </MenuItem>
                      ))}
                    </Box>
                  </motion.div>
                )}
              </motion.div>
            );
          })}
        </AnimatePresence>
      </Box>

      {/* User Section */}
      <Box sx={{ 
        p: 1.5, 
        borderTop: '1px solid rgba(255,255,255,0.1)',
        backgroundColor: alpha(greenTheme.dark, 0.3),
      }}>
        {!collapsed || isHovering ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.3 }}
          >
            <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <Box sx={{ display: 'flex', alignItems: 'center' }}>
                <motion.div
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Avatar
                    sx={{
                      width: 36,
                      height: 36,
                      bgcolor: alpha(greenTheme.light, 0.8),
                      fontSize: '0.8rem',
                      fontWeight: 'bold',
                      border: `2px solid ${alpha('#ffffff', 0.3)}`,
                      cursor: 'pointer',
                    }}
                  >
                    {isLearner(currentUser) 
                      ? `${currentUser?.learnerName?.charAt(0)}${currentUser?.surname?.charAt(0)}`
                      : `${currentUser?.firstName?.charAt(0)}${currentUser?.lastName?.charAt(0)}` || <FaUser />
                    }
                  </Avatar>
                </motion.div>
                <Box sx={{ ml: 1.5, overflow: 'hidden' }}>
                  <Typography 
                    variant="body2" 
                    fontWeight="500" 
                    fontSize={isXS ? '0.7rem' : '0.8rem'} 
                    color="white"
                    sx={{ whiteSpace: 'nowrap' }}
                  >
                    {isLearner(currentUser) ? currentUser?.learnerName : currentUser?.firstName}
                  </Typography>
                  <Typography 
                    variant="caption" 
                    color={alpha('#ffffff', 0.7)} 
                    textTransform="capitalize"
                    fontSize={isXS ? '0.6rem' : '0.7rem'}
                  >
                    {currentUser?.type?.toLowerCase()}
                  </Typography>
                </Box>
              </Box>
              <motion.div
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
              >
                <IconButton
                  onClick={handleLogout}
                  sx={{ 
                    color: alpha('#ffffff', 0.7),
                    backgroundColor: alpha('#ffffff', 0.1),
                    '&:hover': { 
                      color: 'white',
                      backgroundColor: alpha('#ffffff', 0.2),
                    },
                    transition: 'all 0.2s ease-in-out',
                  }}
                  size="small"
                >
                  <LogoutIcon fontSize="small" />
                </IconButton>
              </motion.div>
            </Box>
          </motion.div>
        ) : (
          <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 1 }}>
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Avatar
                sx={{
                  width: 32,
                  height: 32,
                  bgcolor: alpha(greenTheme.light, 0.8),
                  fontSize: '0.7rem',
                  fontWeight: 'bold',
                  border: `2px solid ${alpha('#ffffff', 0.3)}`,
                  cursor: 'pointer',
                }}
              >
                {isLearner(currentUser) 
                  ? `${currentUser?.learnerName?.charAt(0)}${currentUser?.surname?.charAt(0)}`
                  : `${currentUser?.firstName?.charAt(0)}${currentUser?.lastName?.charAt(0)}` || <FaUser />
                }
              </Avatar>
            </motion.div>
            <motion.div
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <IconButton
                onClick={handleLogout}
                sx={{ 
                  color: alpha('#ffffff', 0.7),
                  backgroundColor: alpha('#ffffff', 0.1),
                  '&:hover': { 
                    color: 'white',
                    backgroundColor: alpha('#ffffff', 0.2),
                  },
                  transition: 'all 0.2s ease-in-out',
                }}
                size="small"
              >
                <LogoutIcon fontSize="small" />
              </IconButton>
            </motion.div>
          </Box>
        )}
      </Box>
    </Box>
  );

  return (
    <Box sx={{ 
      display: 'flex', 
      height: '100vh', 
      overflow: 'hidden',
      background: 'linear-gradient(135deg, #f8fdf5 0%, #f1f8e9 100%)',
    }}>
      {/* Mobile Drawer */}
      <Drawer
        variant="temporary"
        open={sidebarOpen && isMobile}
        onClose={toggleSidebar}
        ModalProps={{ 
          keepMounted: true,
          sx: {
            '& .MuiBackdrop-root': {
              backgroundColor: alpha(greenTheme.dark, 0.7),
              backdropFilter: 'blur(4px)',
            }
          }
        }}
        sx={{
          display: { xs: 'block', md: 'none' },
          '& .MuiDrawer-paper': {
            boxSizing: 'border-box',
            width: 280,
            border: 'none',
            boxShadow: '4px 0 20px rgba(0,0,0,0.15)',
          },
        }}
      >
        <SidebarContent />
      </Drawer>

      {/* Desktop Sidebar */}
      <Drawer
        variant="permanent"
        sx={{
          display: { xs: 'none', md: 'block' },
          width: sidebarWidth,
          flexShrink: 0,
          '& .MuiDrawer-paper': {
            width: sidebarWidth,
            boxSizing: 'border-box',
            border: 'none',
            transition: theme.transitions.create('width', {
              easing: theme.transitions.easing.easeInOut,
              duration: theme.transitions.duration.standard,
            }),
            overflowX: 'hidden',
          },
        }}
        open
      >
        <SidebarContent />
      </Drawer>

      {/* Main Content */}
      <Box
        component="main"
        sx={{
          flexGrow: 1,
          display: 'flex',
          flexDirection: 'column',
          minWidth: 0,
          backgroundColor: 'transparent',
          position: 'relative',
          overflow: 'hidden',
          width: '100%',
          transition: 'margin-left 0.3s ease-in-out',
        }}
      >
        {/* Header */}
        <AppBar 
          position="static" 
          elevation={0}
          sx={{ 
            backgroundColor: 'white', 
            color: theme.palette.text.primary,
            borderBottom: '1px solid',
            borderColor: '#e8f5e9',
            minHeight: 70,
            backdropFilter: 'blur(10px)',
            background: alpha('#ffffff', 0.97),
            width: '100%',
            transition: 'all 0.3s ease-in-out',
          }}
        >
          <Toolbar sx={{ 
            minHeight: '70px !important', 
            px: { xs: 2, sm: 3 },
            gap: 2 
          }}>
            {/* Hamburger button - only visible on mobile */}
            {isMobile && (
              <IconButton
                color="inherit"
                onClick={toggleSidebar}
                edge="start"
                sx={{ 
                  color: greenTheme.primary,
                  backgroundColor: alpha(greenTheme.light, 0.1),
                  '&:hover': { 
                    backgroundColor: alpha(greenTheme.light, 0.2),
                  },
                  transition: 'all 0.3s ease-in-out',
                }}
              >
                <MenuIcon />
              </IconButton>
            )}

            <Box sx={{ flexGrow: 1, minWidth: 0 }}>
              <Typography 
                variant="h6" 
                fontWeight="600" 
                color={greenTheme.dark}
                fontSize={isXS ? '1rem' : '1.25rem'}
                noWrap
              >
                {findActiveItem(location.pathname)?.label || ''}
              </Typography>
              <Typography 
                variant="body2" 
                color={theme.palette.grey[600]}
                fontSize={isXS ? '0.75rem' : '0.875rem'}
                noWrap
              >
                Welcome back, {` `} 
                {isLearner(currentUser) 
                  ? `${currentUser?.learnerName} ${currentUser?.surname}`
                  : `${currentUser?.firstName} ${currentUser?.lastName}`}
              </Typography>
            </Box>

            <Box sx={{ 
              display: { xs: 'none', sm: 'block' }, 
              mr: 3, 
              textAlign: 'right',
              minWidth: { xs: 'auto', sm: 120 }
            }}>
              <Typography 
                variant="caption" 
                color={theme.palette.grey[500]}
                fontSize={isXS ? '0.6rem' : '0.75rem'}
              >
                Today is
              </Typography>
              <Typography 
                variant="body2" 
                fontWeight="500" 
                color={greenTheme.dark}
                fontSize={isXS ? '0.75rem' : '0.875rem'}
              >
                {new Date().toLocaleDateString('en-US', { 
                  weekday: 'long', 
                  month: 'short', 
                  day: 'numeric' 
                })}
              </Typography>
            </Box>

            <Box sx={{ 
              display: 'flex', 
              gap: { xs: 0.5, sm: 1 },
              flexShrink: 0 
            }}>
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                <IconButton 
                  sx={{ 
                    color: greenTheme.primary,
                    backgroundColor: alpha(greenTheme.light, 0.1),
                    '&:hover': { 
                      backgroundColor: alpha(greenTheme.light, 0.2),
                    }
                  }}
                >
                  <StyledBadge 
                    badgeContent={4} 
                    sx={{
                      '& .MuiBadge-badge': {
                        backgroundColor: greenTheme.light,
                      }
                    }}
                  >
                    <NotificationsIcon fontSize={isXS ? 'small' : 'medium'} />
                  </StyledBadge>
                </IconButton>
              </motion.div>
              
              <motion.div whileHover={{ scale: 1.1 }} whileTap={{ scale: 0.95 }}>
                <IconButton 
                  sx={{ 
                    color: greenTheme.primary,
                    backgroundColor: alpha(greenTheme.light, 0.1),
                    '&:hover': { 
                      backgroundColor: alpha(greenTheme.light, 0.2),
                    }
                  }}
                >
                  <StyledBadge 
                    badgeContent={2} 
                    sx={{
                      '& .MuiBadge-badge': {
                        backgroundColor: greenTheme.light,
                      }
                    }}
                  >
                    <EmailIcon fontSize={isXS ? 'small' : 'medium'} />
                  </StyledBadge>
                </IconButton>
              </motion.div>
            </Box>
          </Toolbar>
        </AppBar>

        {/* Page Content with improved animation */}
        <Box sx={{ 
          flexGrow: 1, 
          overflow: 'auto',
          // position: 'relative',
          p: { xs: 2, sm: 3 },
          width: '100%',
          '&::-webkit-scrollbar': {
            width: '8px',
          },
          '&::-webkit-scrollbar-track': {
            background: greenTheme.lightBg,
          },
          '&::-webkit-scrollbar-thumb': {
            background: alpha(greenTheme.light, 0.5),
            borderRadius: '4px',
            '&:hover': {
              background: greenTheme.primary,
            },
          },
        }}>
          {/* Improved animation - FIX for blank space issue */}
          <AnimatePresence mode="wait">
            <motion.div
              key={location.pathname}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              transition={{ 
                duration: 0.2,
                ease: "easeInOut"
              }}
              style={{ 
                height: '100%',
                width: '100%',
                position: 'absolute',
                top: 0,
                left: 0,
                right: 0,
                bottom: 0,
              }}
            >
              <Outlet />
            </motion.div>
          </AnimatePresence>
        </Box>
      </Box>
    </Box>
  );
}