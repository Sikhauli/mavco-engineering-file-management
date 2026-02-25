// import React, { useState, useEffect, useCallback } from 'react';
// import { motion, AnimatePresence } from 'framer-motion';
// import { 
//   Users, GraduationCap, DollarSign, TrendingUp, 
//   AlertCircle, FileText, Download, Filter,
//   UserPlus, BookOpen, Upload, Clock,
//   Bell, Search, ChevronRight, Menu,
//   BarChart3, PieChart, Activity, Settings,
//   CreditCard, Calendar, ArrowUpRight,
//   ArrowDownRight, MoreVertical, CheckCircle,
//   XCircle, Clock3, DownloadCloud, Eye,
//   ChevronDown, Briefcase, Wallet,
//   Target, Award, Shield, Sparkles
// } from 'lucide-react';

// import { 
//   UPLOAD_ENDPOINTS,
//   API,
//   getAxiosError
//  } from '../../helpers/constants'
//  import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
//  import { useSnackbar } from "notistack";
//  import { useDispatch, useSelector } from "react-redux";

// const AdminDashboard = () => {
//   const [selectedPeriod, setSelectedPeriod] = useState('week');
//   const [showNotifications, setShowNotifications] = useState(false);
//   const [searchFocused, setSearchFocused] = useState(false);
//   const [documents, setDocuments] = useState([]);
//   const [unapprovedCount, setUnapprovedCount] = useState(0);

//   const dispatch = useDispatch();
//   const { enqueueSnackbar } = useSnackbar();
//   const currentUser = useSelector((state) => state.user.value);

//   useEffect(() => {
//     dispatch(showLoading());
//     API.get(UPLOAD_ENDPOINTS.approve)
//       .then((response) => {
//         setDocuments(response.data || []);
//         // Count unapproved documents
//         const unapproved = response.data?.filter(doc => !doc.approved) || [];
//         setUnapprovedCount(unapproved.length);
//       })
//       .catch((error) => {
//         enqueueSnackbar(getAxiosError(error), { variant: "error" });
//       })
//       .finally(() => {
//         dispatch(hideLoading());
//       });
//   }, [currentUser, dispatch, enqueueSnackbar]);
 
//   const alerts = [
//     { id: 1, type: 'invoice', message: '5 invoices overdue', severity: 'high', time: '2h ago' },
//     { id: 2, type: 'payroll', message: 'Payroll pending approval', severity: 'medium', time: '5h ago' },
//     { id: 3, type: 'contract', message: '3 contracts expiring soon', severity: 'medium', time: '1d ago' },
//     { id: 4, type: 'document', message: '2 employees missing documents', severity: 'low', time: '2d ago' },
//     // Dynamic document approval alert based on actual data
//     ...(unapprovedCount > 0 ? [{
//       id: 5, 
//       type: 'Approve document', 
//       message: `${unapprovedCount} employee document${unapprovedCount > 1 ? 's' : ''} pending approval`, 
//       severity: unapprovedCount > 5 ? 'high' : unapprovedCount > 2 ? 'medium' : 'low', 
//       time: 'Now'
//     }] : [])
//   ];

//   const metrics = {
//     employees: { 
//       total: 156, 
//       active: 142, 
//       newHires: 8,
//       change: '+5.2%',
//       trend: 'up'
//     },
//     learners: { 
//       total: 89, 
//       active: 67, 
//       completions: 23,
//       change: '+12.3%',
//       trend: 'up'
//     },
//     payroll: { 
//       cycle: 'Mar 1-15', 
//       amount: 245000, 
//       pending: 3,
//       change: '+2.1%',
//       trend: 'up'
//     },
//     finances: { 
//       revenue: 520000, 
//       expenses: 380000, 
//       profit: 140000,
//       margin: '26.9%',
//       change: '+8.4%',
//       trend: 'up'
//     },
//     invoices: { 
//       paid: 45, 
//       pending: 12, 
//       overdue: 5,
//       total: 62
//     }
//   };

//   const recentActivities = [
//     { id: 1, user: 'John Smith', action: 'added new employee', target: 'Sarah Johnson', time: '10 min ago', icon: UserPlus },
//     { id: 2, user: 'Emma Watson', action: 'completed payroll', target: 'March cycle', time: '25 min ago', icon: DollarSign },
//     { id: 3, user: 'Mike Chen', action: 'uploaded documents', target: '5 contracts', time: '1 hour ago', icon: Upload },
//     { id: 4, user: 'Lisa Ray', action: 'approved invoice', target: '#INV-2024-089', time: '2 hours ago', icon: CheckCircle }
//   ];

//   const quickStats = [
//     { label: 'Active Projects', value: '23', icon: Target, color: 'emerald' },
//     { label: 'Completion Rate', value: '94%', icon: Award, color: 'blue' },
//     { label: 'Budget Utilization', value: '78%', icon: Wallet, color: 'purple' },
//     { label: 'Team Efficiency', value: '92%', icon: Activity, color: 'amber' }
//   ];

//   return (
//     <div className="min-h-screen bg-slate-50 font-sans">
//       {/* Enhanced Header with Gradient */}
//       <header className="border-b border-slate-200/80 sticky top-0 z-50 backdrop-blur-xl bg-white/70">
//         <div className="px-6 py-3">
//           <div className="flex items-center justify-between">
//             <div className="flex items-center gap-4">
//               <button className="lg:hidden p-2 hover:bg-slate-100 rounded-lg transition">
//                 <Menu className="w-4 h-4 text-slate-600" />
//               </button>
              
//               <div className="flex items-center gap-2.5">
//                 <div className="w-8 h-8 bg-linear-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-emerald-500/20">
//                   <Sparkles className="w-4 h-4 text-white" />
//                 </div>
//                 <div>
//                   <h1 className="text-sm font-semibold text-slate-800">Admin Dashboard</h1>
//                   <p className="text-[9px] text-slate-500">Enterprise Overview</p>
//                 </div>
//               </div>
//             </div>

//             <div className="flex items-center gap-3">
//               {/* Enhanced Search */}
//               <div className={`relative transition-all duration-300 ${searchFocused ? 'w-72' : 'w-64'}`}>
//                 <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
//                 <input 
//                   placeholder="Search employees, documents..."
//                   onFocus={() => setSearchFocused(true)}
//                   onBlur={() => setSearchFocused(false)}
//                   className="w-full pl-9 pr-4 py-2 text-xs bg-slate-100 border-0 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 placeholder:text-slate-400"
//                 />
//                 <kbd className="absolute right-3 top-1/2 -translate-y-1/2 text-[8px] bg-white px-1.5 py-0.5 rounded border border-slate-200 text-slate-400">
//                   ⌘K
//                 </kbd>
//               </div>

//               {/* Enhanced Notifications */}
//               <div className="relative">
//                 <motion.button
//                   whileHover={{ scale: 1.05 }}
//                   whileTap={{ scale: 0.95 }}
//                   onClick={() => setShowNotifications(!showNotifications)}
//                   className="relative p-2 hover:bg-slate-100 rounded-xl transition-all"
//                 >
//                   <Bell className="w-4 h-4 text-slate-600" />
//                   {alerts.length > 0 && (
//                     <>
//                       <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full ring-2 ring-white" />
//                       <span className="absolute -top-1 -right-1 bg-red-500 text-white text-[8px] font-medium px-1 rounded-full min-w-4 text-center">
//                         {alerts.length}
//                       </span>
//                     </>
//                   )}
//                 </motion.button>

//                 {/* Notifications Dropdown */}
//                 <AnimatePresence>
//                   {showNotifications && (
//                     <motion.div
//                       initial={{ opacity: 0, y: 10, scale: 0.95 }}
//                       animate={{ opacity: 1, y: 0, scale: 1 }}
//                       exit={{ opacity: 0, y: 10, scale: 0.95 }}
//                       className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-slate-200 overflow-hidden z-50"
//                     >
//                       <div className="p-3 border-b border-slate-100 bg-linear-to-r from-slate-50 to-white">
//                         <div className="flex items-center justify-between">
//                           <h3 className="text-xs font-semibold text-slate-800">Notifications</h3>
//                           <button className="text-[9px] text-emerald-600 hover:text-emerald-700 font-medium">
//                             Mark all as read
//                           </button>
//                         </div>
//                       </div>
//                       <div className="max-h-96 overflow-y-auto">
//                         {alerts.map(alert => (
//                           <div key={alert.id} className="p-3 hover:bg-slate-50 border-b border-slate-100 last:border-0 group">
//                             <div className="flex gap-3">
//                               <div className={`w-8 h-8 rounded-lg flex items-center justify-center ${
//                                 alert.severity === 'high' ? 'bg-red-100' :
//                                 alert.severity === 'medium' ? 'bg-amber-100' : 'bg-sky-100'
//                               }`}>
//                                 <AlertCircle className={`w-4 h-4 ${
//                                   alert.severity === 'high' ? 'text-red-600' :
//                                   alert.severity === 'medium' ? 'text-amber-600' : 'text-sky-600'
//                                 }`} />
//                               </div>
//                               <div className="flex-1">
//                                 <p className="text-xs text-slate-700">{alert.message}</p>
//                                 <p className="text-[9px] text-slate-400 mt-1">{alert.time}</p>
//                               </div>
//                               <button className="opacity-0 group-hover:opacity-100 transition">
//                                 <MoreVertical className="w-3.5 h-3.5 text-slate-400" />
//                               </button>
//                             </div>
//                           </div>
//                         ))}
//                       </div>
//                       <div className="p-2 border-t border-slate-100 bg-slate-50">
//                         <button className="w-full text-[9px] text-center text-slate-500 hover:text-slate-700">
//                           View all notifications
//                         </button>
//                       </div>
//                     </motion.div>
//                   )}
//                 </AnimatePresence>
//               </div>

//               {/* User Profile */}
//               <motion.button
//                 whileHover={{ scale: 1.02 }}
//                 className="flex items-center gap-2 pl-2 pr-1 py-1 hover:bg-slate-100 rounded-xl transition"
//               >
//                 <div className="w-7 h-7 bg-linear-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center text-white text-xs font-medium shadow-lg shadow-emerald-500/20">
//                   JD
//                 </div>
//                 <div className="text-left hidden sm:block">
//                   <p className="text-xs font-medium text-slate-700">John Doe</p>
//                   <p className="text-[8px] text-slate-400">Administrator</p>
//                 </div>
//                 <ChevronDown className="w-3 h-3 text-slate-400" />
//               </motion.button>
//             </div>
//           </div>
//         </div>
//       </header>

//       <main className="p-6 max-w-7xl mx-auto space-y-6">
//         {/* Welcome Banner */}
//         <motion.div
//           initial={{ opacity: 0, y: -20 }}
//           animate={{ opacity: 1, y: 0 }}
//           className="bg-linear-to-r from-emerald-600 to-teal-600 rounded-2xl p-4 text-white shadow-xl shadow-emerald-600/20"
//         >
//           <div className="flex items-center justify-between">
//             <div>
//               <h2 className="text-lg font-semibold mb-1">Welcome back, John! 👋</h2>
//               <p className="text-xs text-emerald-50/90">Here's what's happening with your business today</p>
//             </div>
//             <div className="flex gap-2">
//               <button className="px-3 py-1.5 bg-white/20 rounded-lg text-xs font-medium hover:bg-white/30 transition backdrop-blur-sm">
//                 View Reports
//               </button>
//               <button className="px-3 py-1.5 bg-white rounded-lg text-emerald-600 text-xs font-medium hover:bg-white/90 transition">
//                 Take Action
//               </button>
//             </div>
//           </div>
//         </motion.div>

//         {/* Quick Stats */}
//         <motion.div
//           initial={{ opacity: 0, y: 20 }}
//           animate={{ opacity: 1, y: 0 }}
//           transition={{ delay: 0.1 }}
//           className="grid grid-cols-2 lg:grid-cols-4 gap-4"
//         >
//           {quickStats.map((stat, index) => (
//             <motion.div
//               key={index}
//               whileHover={{ y: -2 }}
//               className="bg-white rounded-xl p-4 border border-slate-200 shadow-sm hover:shadow-lg transition-all"
//             >
//               <div className="flex items-center justify-between mb-3">
//                 <div className={`w-10 h-10 rounded-xl bg-${stat.color}-100 flex items-center justify-center`}>
//                   <stat.icon className={`w-5 h-5 text-${stat.color}-600`} />
//                 </div>
//                 <span className="text-xs font-semibold text-slate-700">{stat.value}</span>
//               </div>
//               <h3 className="text-sm font-semibold text-slate-800 mb-1">{stat.label}</h3>
//               <div className="flex items-center gap-1 text-emerald-600">
//                 <ArrowUpRight className="w-3 h-3" />
//                 <span className="text-[9px] font-medium">+2.5% from last month</span>
//               </div>
//             </motion.div>
//           ))}
//         </motion.div>

//         {/* Main Metrics Grid */}
//         <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
//           {/* Employees Card */}
//           <motion.div
//             initial={{ opacity: 0, scale: 0.95 }}
//             animate={{ opacity: 1, scale: 1 }}
//             transition={{ delay: 0.2 }}
//             className="lg:col-span-1 bg-white rounded-xl border border-slate-200 p-4 hover:shadow-lg transition-all"
//           >
//             <div className="flex items-start justify-between mb-4">
//               <div className="w-10 h-10 bg-emerald-100 rounded-xl flex items-center justify-center">
//                 <Users className="w-5 h-5 text-emerald-600" />
//               </div>
//               <button className="text-slate-400 hover:text-slate-600">
//                 <MoreVertical className="w-4 h-4" />
//               </button>
//             </div>
            
//             <h3 className="text-sm text-slate-500 mb-1">Total Employees</h3>
//             <div className="flex items-end gap-2 mb-4">
//               <span className="text-2xl font-bold text-slate-800">{metrics.employees.total}</span>
//               <span className="text-xs text-emerald-600 mb-1 flex items-center">
//                 <ArrowUpRight className="w-3 h-3" />
//                 {metrics.employees.change}
//               </span>
//             </div>

//             <div className="space-y-3">
//               <div>
//                 <div className="flex justify-between text-[9px] mb-1">
//                   <span className="text-slate-500">Active</span>
//                   <span className="font-medium">{metrics.employees.active}</span>
//                 </div>
//                 <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
//                   <div 
//                     className="h-full bg-emerald-500 rounded-full"
//                     style={{ width: `${(metrics.employees.active / metrics.employees.total) * 100}%` }}
//                   />
//                 </div>
//               </div>
              
//               <div className="flex justify-between text-[9px]">
//                 <span className="text-slate-500">New hires</span>
//                 <span className="font-medium text-emerald-600">+{metrics.employees.newHires}</span>
//               </div>
//             </div>

//             <button className="w-full mt-4 text-[9px] text-emerald-600 font-medium flex items-center justify-center gap-1 py-2 hover:bg-emerald-50 rounded-lg transition">
//               View all employees
//               <ChevronRight className="w-2.5 h-2.5" />
//             </button>
//           </motion.div>

//           {/* Learners Card */}
//           <motion.div
//             initial={{ opacity: 0, scale: 0.95 }}
//             animate={{ opacity: 1, scale: 1 }}
//             transition={{ delay: 0.25 }}
//             className="lg:col-span-1 bg-white rounded-xl border border-slate-200 p-4 hover:shadow-lg transition-all"
//           >
//             <div className="flex items-start justify-between mb-4">
//               <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
//                 <GraduationCap className="w-5 h-5 text-blue-600" />
//               </div>
//               <button className="text-slate-400 hover:text-slate-600">
//                 <MoreVertical className="w-4 h-4" />
//               </button>
//             </div>
            
//             <h3 className="text-sm text-slate-500 mb-1">Active Learners</h3>
//             <div className="flex items-end gap-2 mb-4">
//               <span className="text-2xl font-bold text-slate-800">{metrics.learners.active}</span>
//               <span className="text-xs text-emerald-600 mb-1 flex items-center">
//                 <ArrowUpRight className="w-3 h-3" />
//                 {metrics.learners.change}
//               </span>
//             </div>

//             <div className="space-y-2">
//               <div className="flex justify-between text-[9px]">
//                 <span className="text-slate-500">Total enrolled</span>
//                 <span className="font-medium">{metrics.learners.total}</span>
//               </div>
//               <div className="flex justify-between text-[9px]">
//                 <span className="text-slate-500">Completions</span>
//                 <span className="font-medium text-emerald-600">{metrics.learners.completions}</span>
//               </div>
//             </div>

//             <div className="mt-4 grid grid-cols-3 gap-1">
//               {[85, 70, 92].map((value, i) => (
//                 <div key={i} className="text-center">
//                   <div className="text-xs font-semibold text-slate-800">{value}%</div>
//                   <div className="text-[7px] text-slate-400">Course {i+1}</div>
//                 </div>
//               ))}
//             </div>
//           </motion.div>

//           {/* Financial Overview Card */}
//           <motion.div
//             initial={{ opacity: 0, scale: 0.95 }}
//             animate={{ opacity: 1, scale: 1 }}
//             transition={{ delay: 0.3 }}
//             className="lg:col-span-2 bg-linear-to-br from-slate-800 to-slate-900 rounded-xl p-4 text-white"
//           >
//             <div className="flex items-start justify-between mb-4">
//               <div>
//                 <p className="text-xs text-slate-400 mb-1">Total Revenue</p>
//                 <h2 className="text-2xl font-bold">${(metrics.finances.revenue / 1000).toFixed(1)}K</h2>
//                 <div className="flex items-center gap-2 mt-1">
//                   <span className="text-[9px] bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">
//                     +8.2% from last month
//                   </span>
//                   <span className="text-[9px] text-slate-400">vs ${(metrics.finances.expenses / 1000).toFixed(1)}K expenses</span>
//                 </div>
//               </div>
//               <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
//                 <TrendingUp className="w-6 h-6 text-emerald-400" />
//               </div>
//             </div>

//             <div className="grid grid-cols-2 gap-3 mt-4">
//               <div className="bg-white/5 rounded-lg p-3">
//                 <p className="text-[9px] text-slate-400 mb-1">Net Profit</p>
//                 <p className="text-sm font-semibold">${(metrics.finances.profit / 1000).toFixed(1)}K</p>
//                 <p className="text-[8px] text-slate-400 mt-1">Margin {metrics.finances.margin}</p>
//               </div>
//               <div className="bg-white/5 rounded-lg p-3">
//                 <p className="text-[9px] text-slate-400 mb-1">Payroll</p>
//                 <p className="text-sm font-semibold">${(metrics.payroll.amount / 1000).toFixed(1)}K</p>
//                 <p className="text-[8px] text-slate-400 mt-1">{metrics.payroll.cycle}</p>
//               </div>
//             </div>
//           </motion.div>
//         </div>

//         {/* Charts and Activities */}
//         <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
//           {/* Revenue Chart */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.4 }}
//             className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-4"
//           >
//             <div className="flex items-center justify-between mb-4">
//               <div>
//                 <h3 className="text-sm font-semibold text-slate-800">Revenue Overview</h3>
//                 <p className="text-[9px] text-slate-400">Monthly performance</p>
//               </div>
//               <div className="flex items-center gap-2">
//                 {['week', 'month', 'year'].map(period => (
//                   <button
//                     key={period}
//                     onClick={() => setSelectedPeriod(period)}
//                     className={`px-2 py-1 text-[9px] rounded-lg capitalize ${
//                       selectedPeriod === period
//                         ? 'bg-emerald-600 text-white'
//                         : 'text-slate-500 hover:bg-slate-100'
//                     }`}
//                   >
//                     {period}
//                   </button>
//                 ))}
//                 <button className="p-1.5 hover:bg-slate-100 rounded-lg">
//                   <Filter className="w-3.5 h-3.5 text-slate-400" />
//                 </button>
//               </div>
//             </div>

//             <div className="h-40 flex items-end gap-2">
//               {[42, 38, 45, 48, 52, 58, 55, 62, 68, 72, 78, 85].map((value, i) => (
//                 <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
//                   <motion.div
//                     initial={{ height: 0 }}
//                     animate={{ height: `${value}%` }}
//                     transition={{ duration: 0.5, delay: i * 0.02 }}
//                     className="w-full bg-linear-to-t from-emerald-500 to-emerald-400 rounded-t-lg relative group-hover:from-emerald-600 transition-all"
//                   >
//                     <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-[7px] px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
//                       ${value}K
//                     </div>
//                   </motion.div>
//                   <span className="text-[7px] text-slate-400">W{i+1}</span>
//                 </div>
//               ))}
//             </div>

//             <div className="flex justify-between mt-4 pt-3 border-t border-slate-100">
//               <div className="flex items-center gap-2">
//                 <div className="w-2 h-2 bg-emerald-500 rounded-full" />
//                 <span className="text-[9px] text-slate-500">Revenue</span>
//               </div>
//               <div className="flex items-center gap-2">
//                 <div className="w-2 h-2 bg-slate-300 rounded-full" />
//                 <span className="text-[9px] text-slate-500">Expenses</span>
//               </div>
//               <span className="text-[9px] text-slate-400">vs last period +12.3%</span>
//             </div>
//           </motion.div>

//           {/* Recent Activity */}
//           <motion.div
//             initial={{ opacity: 0, y: 20 }}
//             animate={{ opacity: 1, y: 0 }}
//             transition={{ delay: 0.45 }}
//             className="bg-white rounded-xl border border-slate-200 p-4"
//           >
//             <div className="flex items-center justify-between mb-4">
//               <h3 className="text-sm font-semibold text-slate-800">Recent Activity</h3>
//               <button className="text-[9px] text-emerald-600 hover:text-emerald-700 font-medium">
//                 View all
//               </button>
//             </div>

//             <div className="space-y-3">
//               {recentActivities.map((activity, index) => (
//                 <motion.div
//                   key={activity.id}
//                   initial={{ opacity: 0, x: -20 }}
//                   animate={{ opacity: 1, x: 0 }}
//                   transition={{ delay: 0.5 + index * 0.05 }}
//                   className="flex items-start gap-3 group hover:bg-slate-50 p-2 rounded-lg transition"
//                 >
//                   <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
//                     <activity.icon className="w-4 h-4 text-slate-600" />
//                   </div>
//                   <div className="flex-1 min-w-0">
//                     <p className="text-xs text-slate-700">
//                       <span className="font-medium">{activity.user}</span> {activity.action}{' '}
//                       <span className="font-medium text-emerald-600">{activity.target}</span>
//                     </p>
//                     <p className="text-[8px] text-slate-400 mt-1">{activity.time}</p>
//                   </div>
//                   <button className="opacity-0 group-hover:opacity-100 transition">
//                     <MoreVertical className="w-3 h-3 text-slate-400" />
//                   </button>
//                 </motion.div>
//               ))}
//             </div>

//             <button className="w-full mt-3 text-[9px] text-slate-500 font-medium flex items-center justify-center gap-1 py-2 hover:bg-slate-50 rounded-lg transition">
//               <Clock className="w-3 h-3" />
//               Load more activities
//             </button>
//           </motion.div>
//         </div>

//         {/* Invoice Status & Quick Actions */}
//         <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
//           {/* Invoice Status */}
//           <motion.div
//             initial={{ opacity: 0, scale: 0.95 }}
//             animate={{ opacity: 1, scale: 1 }}
//             transition={{ delay: 0.5 }}
//             className="lg:col-span-1 bg-white rounded-xl border border-slate-200 p-4"
//           >
//             <div className="flex items-center justify-between mb-4">
//               <h3 className="text-sm font-semibold text-slate-800">Invoice Status</h3>
//               <CreditCard className="w-4 h-4 text-slate-400" />
//             </div>

//             <div className="relative w-24 h-24 mx-auto mb-4">
//               <svg className="w-full h-full" viewBox="0 0 100 100">
//                 <circle
//                   cx="50"
//                   cy="50"
//                   r="40"
//                   fill="none"
//                   stroke="#e2e8f0"
//                   strokeWidth="12"
//                 />
//                 <circle
//                   cx="50"
//                   cy="50"
//                   r="40"
//                   fill="none"
//                   stroke="#10b981"
//                   strokeWidth="12"
//                   strokeLinecap="round"
//                   strokeDasharray={`${2 * Math.PI * 40 * (metrics.invoices.paid / metrics.invoices.total)} ${2 * Math.PI * 40}`}
//                   strokeDashoffset={2 * Math.PI * 40 * 0.25}
//                   transform="rotate(-90 50 50)"
//                 />
//                 <text
//                   x="50"
//                   y="50"
//                   textAnchor="middle"
//                   dy="0.3em"
//                   className="text-xs font-bold fill-slate-800"
//                 >
//                   {Math.round((metrics.invoices.paid / metrics.invoices.total) * 100)}%
//                 </text>
//               </svg>
//             </div>

//             <div className="space-y-2">
//               <div className="flex justify-between text-[9px]">
//                 <span className="flex items-center gap-1">
//                   <div className="w-2 h-2 bg-emerald-500 rounded-full" />
//                   Paid ({metrics.invoices.paid})
//                 </span>
//                 <span className="font-medium">{Math.round((metrics.invoices.paid / metrics.invoices.total) * 100)}%</span>
//               </div>
//               <div className="flex justify-between text-[9px]">
//                 <span className="flex items-center gap-1">
//                   <div className="w-2 h-2 bg-amber-500 rounded-full" />
//                   Pending ({metrics.invoices.pending})
//                 </span>
//                 <span className="font-medium">{Math.round((metrics.invoices.pending / metrics.invoices.total) * 100)}%</span>
//               </div>
//               <div className="flex justify-between text-[9px]">
//                 <span className="flex items-center gap-1">
//                   <div className="w-2 h-2 bg-red-500 rounded-full" />
//                   Overdue ({metrics.invoices.overdue})
//                 </span>
//                 <span className="font-medium">{Math.round((metrics.invoices.overdue / metrics.invoices.total) * 100)}%</span>
//               </div>
//             </div>
//           </motion.div>

//           {/* Quick Actions Grid */}
//           <motion.div
//             initial={{ opacity: 0, scale: 0.95 }}
//             animate={{ opacity: 1, scale: 1 }}
//             transition={{ delay: 0.55 }}
//             className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-3"
//           >
//             {[
//               { icon: UserPlus, label: 'Add Employee', color: 'emerald', count: '+3 today' },
//               { icon: BookOpen, label: 'Add Learner', color: 'blue', count: '8 pending' },
//               { icon: DollarSign, label: 'Process Payroll', color: 'purple', count: 'Due today' },
//               { icon: Upload, label: 'Upload Docs', color: 'amber', count: '12 files' },
//               { icon: FileText, label: 'Create Invoice', color: 'pink', count: '5 drafts' },
//               { icon: DownloadCloud, label: 'Export Data', color: 'indigo', count: 'CSV/PDF' },
//               { icon: Eye, label: 'Preview Reports', color: 'cyan', count: 'Analytics' },
//               { icon: Settings, label: 'Settings', color: 'slate', count: 'Configure' }
//             ].map((action, index) => (
//               <motion.button
//                 key={index}
//                 whileHover={{ y: -2, scale: 1.02 }}
//                 whileTap={{ scale: 0.98 }}
//                 className="bg-white border border-slate-200 rounded-xl p-4 text-left hover:shadow-lg transition-all group"
//               >
//                 <div className={`w-10 h-10 bg-${action.color}-100 rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
//                   <action.icon className={`w-5 h-5 text-${action.color}-600`} />
//                 </div>
//                 <h4 className="text-sm font-semibold text-slate-800 mb-1">{action.label}</h4>
//                 <p className="text-[9px] text-slate-400">{action.count}</p>
//               </motion.button>
//             ))}
//           </motion.div>
//         </div>

//         {/* Footer */}
//         <motion.footer
//           initial={{ opacity: 0 }}
//           animate={{ opacity: 1 }}
//           transition={{ delay: 0.6 }}
//           className="flex items-center justify-between py-4 text-[9px] text-slate-400 border-t border-slate-200"
//         >
//           <div className="flex items-center gap-4">
//             <span>© 2026 AdminHub Enterprise</span>
//             <span>·</span>
//             <a href="#" className="hover:text-slate-600 transition">Privacy</a>
//             <span>·</span>
//             <a href="#" className="hover:text-slate-600 transition">Terms</a>
//             <span>·</span>
//             <a href="#" className="hover:text-slate-600 transition">Help</a>
//           </div>
//           <div className="flex items-center gap-3">
//             <div className="flex items-center gap-1">
//               <Shield className="w-3 h-3 text-emerald-600" />
//               <span>Secure System</span>
//             </div>
//             <div className="flex items-center gap-1">
//               <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
//               <span>All systems operational</span>
//             </div>
//           </div>
//         </motion.footer>
//       </main>
//     </div>
//   );
// };

// export default AdminDashboard;




import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Users, GraduationCap, DollarSign, TrendingUp, 
  AlertCircle, FileText, Download, Filter,
  UserPlus, BookOpen, Upload, Clock,
  Bell, Search, ChevronRight, Menu,
  BarChart3, PieChart, Activity, Settings,
  CreditCard, Calendar, ArrowUpRight,
  ArrowDownRight, MoreVertical, CheckCircle,
  XCircle, Clock3, DownloadCloud, Eye,
  ChevronDown, Briefcase, Wallet,
  Target, Award, Shield, Sparkles,
  Building2, Globe, LineChart, Zap,
  Mail, Phone, MapPin, Link,
  Github, Twitter, Linkedin
} from 'lucide-react';

import { 
  UPLOAD_ENDPOINTS,
  API,
  getAxiosError
 } from '../../helpers/constants'
 import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
 import { useSnackbar } from "notistack";
 import { useDispatch, useSelector } from "react-redux";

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

// Stat Card Component
const StatCard = ({ icon: Icon, label, value, change, trend = 'up', color = 'emerald', subtitle }) => {
  const colors = {
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: 'text-emerald-600', light: 'bg-emerald-100' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', icon: 'text-blue-600', light: 'bg-blue-100' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', icon: 'text-purple-600', light: 'bg-purple-100' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600', icon: 'text-amber-600', light: 'bg-amber-100' },
    pink: { bg: 'bg-pink-50', text: 'text-pink-600', icon: 'text-pink-600', light: 'bg-pink-100' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', icon: 'text-indigo-600', light: 'bg-indigo-100' },
    cyan: { bg: 'bg-cyan-50', text: 'text-cyan-600', icon: 'text-cyan-600', light: 'bg-cyan-100' },
    slate: { bg: 'bg-slate-50', text: 'text-slate-600', icon: 'text-slate-600', light: 'bg-slate-100' }
  };

  const theme = colors[color] || colors.emerald;

  return (
    <motion.div 
      variants={itemVariants}
      whileHover={{ y: -2 }}
      className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-lg transition-all"
    >
      <div className="flex items-center justify-between mb-3">
        <div className={`w-10 h-10 ${theme.bg} rounded-xl flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${theme.icon}`} />
        </div>
        {change && (
          <span className={`flex items-center gap-0.5 text-xxs font-medium px-1.5 py-0.5 rounded-full ${
            trend === 'up' ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-700'
          }`}>
            {trend === 'up' ? <ArrowUpRight className="w-2.5 h-2.5" /> : <ArrowDownRight className="w-2.5 h-2.5" />}
            {change}
          </span>
        )}
      </div>
      
      <div>
        <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">{label}</p>
        <div className="flex items-baseline gap-1">
          <p className="text-lg font-bold text-slate-800">{value}</p>
          {subtitle && <span className="text-xxs text-slate-400">{subtitle}</span>}
        </div>
      </div>
    </motion.div>
  );
};

// Metric Card Component
const MetricCard = ({ title, value, icon: Icon, color = 'emerald', children }) => {
  const colors = {
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', icon: 'text-emerald-600' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', icon: 'text-blue-600' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', icon: 'text-purple-600' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600', icon: 'text-amber-600' }
  };

  const theme = colors[color] || colors.emerald;

  return (
    <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-lg transition-all">
      <div className="flex items-start justify-between mb-4">
        <div className={`w-10 h-10 ${theme.bg} rounded-xl flex items-center justify-center`}>
          <Icon className={`w-5 h-5 ${theme.icon}`} />
        </div>
        <button className="text-slate-400 hover:text-slate-600 transition-colors">
          <MoreVertical className="w-4 h-4" />
        </button>
      </div>
      
      <h3 className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">{title}</h3>
      <div className="flex items-end gap-2 mb-4">
        <span className="text-2xl font-bold text-slate-800">{value}</span>
      </div>

      {children}
    </motion.div>
  );
};

// Quick Action Button Component
const QuickActionButton = ({ icon: Icon, label, count, color = 'emerald', onClick }) => {
  const colors = {
    emerald: { bg: 'bg-emerald-50', text: 'text-emerald-600', hover: 'hover:bg-emerald-100' },
    blue: { bg: 'bg-blue-50', text: 'text-blue-600', hover: 'hover:bg-blue-100' },
    purple: { bg: 'bg-purple-50', text: 'text-purple-600', hover: 'hover:bg-purple-100' },
    amber: { bg: 'bg-amber-50', text: 'text-amber-600', hover: 'hover:bg-amber-100' },
    pink: { bg: 'bg-pink-50', text: 'text-pink-600', hover: 'hover:bg-pink-100' },
    indigo: { bg: 'bg-indigo-50', text: 'text-indigo-600', hover: 'hover:bg-indigo-100' },
    cyan: { bg: 'bg-cyan-50', text: 'text-cyan-600', hover: 'hover:bg-cyan-100' },
    slate: { bg: 'bg-slate-50', text: 'text-slate-600', hover: 'hover:bg-slate-100' }
  };

  const theme = colors[color] || colors.emerald;

  return (
    <motion.button
      whileHover={{ y: -2, scale: 1.02 }}
      whileTap={{ scale: 0.98 }}
      onClick={onClick}
      className="bg-white border border-slate-200 rounded-xl p-4 text-left hover:shadow-lg transition-all group"
    >
      <div className={`w-10 h-10 ${theme.bg} rounded-xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
        <Icon className={`w-5 h-5 ${theme.text}`} />
      </div>
      <h4 className="text-xs font-semibold text-slate-800 mb-1">{label}</h4>
      <p className="text-xxs text-slate-400">{count}</p>
    </motion.button>
  );
};

// Notification Item Component
const NotificationItem = ({ alert, index }) => (
  <motion.div
    variants={itemVariants}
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
      <button className="opacity-0 group-hover:opacity-100 transition">
        <MoreVertical className="w-3.5 h-3.5 text-slate-400" />
      </button>
    </div>
  </motion.div>
);

// Activity Item Component
const ActivityItem = ({ activity, index }) => (
  <motion.div
    variants={itemVariants}
    custom={index}
    className="flex items-start gap-3 group hover:bg-slate-50 p-2 rounded-lg transition"
  >
    <div className="w-8 h-8 bg-slate-100 rounded-lg flex items-center justify-center">
      <activity.icon className="w-4 h-4 text-slate-600" />
    </div>
    <div className="flex-1 min-w-0">
      <p className="text-xs text-slate-700 line-clamp-1">
        <span className="font-semibold">{activity.user}</span> {activity.action}{' '}
        <span className="font-medium text-emerald-600">{activity.target}</span>
      </p>
      <p className="text-xxs text-slate-400 mt-1">{activity.time}</p>
    </div>
    <button className="opacity-0 group-hover:opacity-100 transition">
      <MoreVertical className="w-3 h-3 text-slate-400" />
    </button>
  </motion.div>
);

const AdminDashboard = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('week');
  const [showNotifications, setShowNotifications] = useState(false);
  const [searchFocused, setSearchFocused] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [unapprovedCount, setUnapprovedCount] = useState(0);

  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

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
  }, [currentUser, dispatch, enqueueSnackbar]);
 
  const alerts = [
    { id: 1, type: 'invoice', message: '5 invoices overdue', severity: 'high', time: '2h ago' },
    { id: 2, type: 'payroll', message: 'Payroll pending approval', severity: 'medium', time: '5h ago' },
    { id: 3, type: 'contract', message: '3 contracts expiring soon', severity: 'medium', time: '1d ago' },
    { id: 4, type: 'document', message: '2 employees missing documents', severity: 'low', time: '2d ago' },
    ...(unapprovedCount > 0 ? [{
      id: 5, 
      type: 'Approve document', 
      message: `${unapprovedCount} employee document${unapprovedCount > 1 ? 's' : ''} pending approval`, 
      severity: unapprovedCount > 5 ? 'high' : unapprovedCount > 2 ? 'medium' : 'low', 
      time: 'Now'
    }] : [])
  ];

  const metrics = {
    employees: { 
      total: 156, 
      active: 142, 
      newHires: 8,
      change: '+5.2%',
      trend: 'up'
    },
    learners: { 
      total: 89, 
      active: 67, 
      completions: 23,
      change: '+12.3%',
      trend: 'up'
    },
    payroll: { 
      cycle: 'Mar 1-15', 
      amount: 245000, 
      pending: 3,
      change: '+2.1%',
      trend: 'up'
    },
    finances: { 
      revenue: 520000, 
      expenses: 380000, 
      profit: 140000,
      margin: '26.9%',
      change: '+8.4%',
      trend: 'up'
    },
    invoices: { 
      paid: 45, 
      pending: 12, 
      overdue: 5,
      total: 62
    }
  };

  const recentActivities = [
    { id: 1, user: 'John Smith', action: 'added new employee', target: 'Sarah Johnson', time: '10 min ago', icon: UserPlus },
    { id: 2, user: 'Emma Watson', action: 'completed payroll', target: 'March cycle', time: '25 min ago', icon: DollarSign },
    { id: 3, user: 'Mike Chen', action: 'uploaded documents', target: '5 contracts', time: '1 hour ago', icon: Upload },
    { id: 4, user: 'Lisa Ray', action: 'approved invoice', target: '#INV-2024-089', time: '2 hours ago', icon: CheckCircle }
  ];

  const quickStats = [
    { label: 'Active Projects', value: '23', icon: Target, color: 'emerald', change: '+12%' },
    { label: 'Completion Rate', value: '94%', icon: Award, color: 'blue', change: '+5%' },
    { label: 'Budget Utilization', value: '78%', icon: Wallet, color: 'purple', change: '-2%', trend: 'down' },
    { label: 'Team Efficiency', value: '92%', icon: Activity, color: 'amber', change: '+8%' }
  ];

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-slate-50 font-sans"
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

      <main className="p-4 sm:p-6 max-w-7xl mx-auto space-y-5">
        {/* Welcome Banner */}
        <motion.div
          variants={itemVariants}
          className="bg-linear-to-r from-emerald-600 to-teal-600 rounded-xl p-4 text-white shadow-lg shadow-emerald-600/20"
        >
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-sm font-semibold mb-1">Welcome back, John! 👋</h2>
              <p className="text-xxs text-emerald-50/90">Here's what's happening with your business today</p>
            </div>
            <div className="flex gap-2">
              <button className="px-3 py-1.5 bg-white/20 rounded-lg text-xxs font-medium hover:bg-white/30 transition backdrop-blur-sm">
                View Reports
              </button>
              <button className="px-3 py-1.5 bg-white rounded-lg text-emerald-600 text-xxs font-medium hover:bg-white/90 transition">
                Take Action
              </button>
            </div>
          </div>
        </motion.div>

        {/* Quick Stats */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
          {quickStats.map((stat, index) => (
            <StatCard
              key={index}
              icon={stat.icon}
              label={stat.label}
              value={stat.value}
              change={stat.change}
              trend={stat.trend || 'up'}
              color={stat.color}
            />
          ))}
        </div>

        {/* Main Metrics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
          {/* Employees Card */}
          <MetricCard
            title="Total Employees"
            value={metrics.employees.total}
            icon={Users}
            color="emerald"
          >
            <div className="space-y-3">
              <div>
                <div className="flex justify-between text-xxs mb-1">
                  <span className="text-slate-500">Active</span>
                  <span className="font-medium text-slate-700">{metrics.employees.active}</span>
                </div>
                <div className="h-1.5 bg-slate-100 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-emerald-500 rounded-full"
                    style={{ width: `${(metrics.employees.active / metrics.employees.total) * 100}%` }}
                  />
                </div>
              </div>
              
              <div className="flex items-center justify-between text-xxs">
                <span className="text-slate-500">New hires</span>
                <span className="font-medium text-emerald-600 flex items-center gap-0.5">
                  <ArrowUpRight className="w-2.5 h-2.5" />
                  +{metrics.employees.newHires}
                </span>
              </div>

              <div className="flex items-center justify-between text-xxs">
                <span className="text-slate-500">Change</span>
                <span className="font-medium text-emerald-600">{metrics.employees.change}</span>
              </div>
            </div>

            <button className="w-full mt-4 text-xxs text-emerald-600 font-medium flex items-center justify-center gap-1 py-2 hover:bg-emerald-50 rounded-lg transition">
              View all employees
              <ChevronRight className="w-2.5 h-2.5" />
            </button>
          </MetricCard>

          {/* Learners Card */}
          <MetricCard
            title="Active Learners"
            value={metrics.learners.active}
            icon={GraduationCap}
            color="blue"
          >
            <div className="space-y-3">
              <div className="flex justify-between text-xxs">
                <span className="text-slate-500">Total enrolled</span>
                <span className="font-medium text-slate-700">{metrics.learners.total}</span>
              </div>
              <div className="flex justify-between text-xxs">
                <span className="text-slate-500">Completions</span>
                <span className="font-medium text-emerald-600">{metrics.learners.completions}</span>
              </div>
              <div className="flex justify-between text-xxs">
                <span className="text-slate-500">Completion rate</span>
                <span className="font-medium text-slate-700">
                  {Math.round((metrics.learners.completions / metrics.learners.active) * 100)}%
                </span>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-1">
              {[85, 70, 92].map((value, i) => (
                <div key={i} className="text-center">
                  <div className="text-xs font-semibold text-slate-800">{value}%</div>
                  <div className="text-xxs text-slate-400">Course {i+1}</div>
                </div>
              ))}
            </div>
          </MetricCard>

          {/* Financial Overview Card - Spans 2 columns */}
          <motion.div
            variants={itemVariants}
            className="lg:col-span-2 bg-gradient-to-br from-slate-800 to-slate-900 rounded-xl p-4 text-white"
          >
            <div className="flex items-start justify-between mb-4">
              <div>
                <p className="text-xxs text-slate-400 mb-1">Total Revenue</p>
                <h2 className="text-xl font-bold">${(metrics.finances.revenue / 1000).toFixed(1)}K</h2>
                <div className="flex items-center gap-2 mt-1">
                  <span className="text-xxs bg-emerald-500/20 text-emerald-400 px-2 py-0.5 rounded-full">
                    +8.2% from last month
                  </span>
                  <span className="text-xxs text-slate-400">vs ${(metrics.finances.expenses / 1000).toFixed(1)}K expenses</span>
                </div>
              </div>
              <div className="w-12 h-12 bg-white/10 rounded-xl flex items-center justify-center">
                <TrendingUp className="w-6 h-6 text-emerald-400" />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mt-4">
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-xxs text-slate-400 mb-1">Net Profit</p>
                <p className="text-sm font-semibold">${(metrics.finances.profit / 1000).toFixed(1)}K</p>
                <p className="text-xxs text-slate-400 mt-1">Margin {metrics.finances.margin}</p>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <p className="text-xxs text-slate-400 mb-1">Payroll</p>
                <p className="text-sm font-semibold">${(metrics.payroll.amount / 1000).toFixed(1)}K</p>
                <p className="text-xxs text-slate-400 mt-1">{metrics.payroll.cycle}</p>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                <span className="text-xxs text-slate-400">Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-slate-500 rounded-full" />
                <span className="text-xxs text-slate-400">Expenses</span>
              </div>
              <span className="text-xxs text-emerald-400">+12.3% vs last period</span>
            </div>
          </motion.div>
        </div>

        {/* Charts and Activities */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-3">
          {/* Revenue Chart */}
          <motion.div
            variants={itemVariants}
            className="lg:col-span-2 bg-white rounded-xl border border-slate-200 p-4"
          >
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="text-xs font-semibold text-slate-800">Revenue Overview</h3>
                <p className="text-xxs text-slate-400">Monthly performance</p>
              </div>
              <div className="flex items-center gap-2">
                {['week', 'month', 'year'].map(period => (
                  <button
                    key={period}
                    onClick={() => setSelectedPeriod(period)}
                    className={`px-2 py-1 text-xxs rounded-lg capitalize transition-colors ${
                      selectedPeriod === period
                        ? 'bg-emerald-600 text-white'
                        : 'text-slate-500 hover:bg-slate-100'
                    }`}
                  >
                    {period}
                  </button>
                ))}
                <button className="p-1.5 hover:bg-slate-100 rounded-lg">
                  <Filter className="w-3.5 h-3.5 text-slate-400" />
                </button>
              </div>
            </div>

            <div className="h-36 flex items-end gap-2">
              {[42, 38, 45, 48, 52, 58, 55, 62, 68, 72, 78, 85].map((value, i) => (
                <div key={i} className="flex-1 flex flex-col items-center gap-1 group">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${value}%` }}
                    transition={{ duration: 0.5, delay: i * 0.02 }}
                    className="w-full bg-gradient-to-t from-emerald-500 to-emerald-400 rounded-t-lg relative group-hover:from-emerald-600 transition-all"
                  >
                    <div className="absolute -top-6 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xxs px-1.5 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                      ${value}K
                    </div>
                  </motion.div>
                  <span className="text-xxs text-slate-400">W{i+1}</span>
                </div>
              ))}
            </div>

            <div className="flex justify-between mt-4 pt-3 border-t border-slate-100">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                <span className="text-xxs text-slate-500">Revenue</span>
              </div>
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-slate-300 rounded-full" />
                <span className="text-xxs text-slate-500">Expenses</span>
              </div>
              <span className="text-xxs text-slate-400">vs last period +12.3%</span>
            </div>
          </motion.div>

          {/* Recent Activity */}
          <motion.div
            variants={itemVariants}
            className="bg-white rounded-xl border border-slate-200 p-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold text-slate-800">Recent Activity</h3>
              <button className="text-xxs text-emerald-600 hover:text-emerald-700 font-medium">
                View all
              </button>
            </div>

            <div className="space-y-2">
              {recentActivities.map((activity, index) => (
                <ActivityItem key={activity.id} activity={activity} index={index} />
              ))}
            </div>

            <button className="w-full mt-3 text-xxs text-slate-500 font-medium flex items-center justify-center gap-1 py-2 hover:bg-slate-50 rounded-lg transition">
              <Clock className="w-3 h-3" />
              Load more activities
            </button>
          </motion.div>
        </div>

        {/* Invoice Status & Quick Actions */}
        <div className="grid grid-cols-1 lg:grid-cols-4 gap-3">
          {/* Invoice Status */}
          <motion.div
            variants={itemVariants}
            className="lg:col-span-1 bg-white rounded-xl border border-slate-200 p-4"
          >
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-xs font-semibold text-slate-800">Invoice Status</h3>
              <CreditCard className="w-4 h-4 text-slate-400" />
            </div>

            <div className="relative w-24 h-24 mx-auto mb-4">
              <svg className="w-full h-full" viewBox="0 0 100 100">
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#e2e8f0"
                  strokeWidth="12"
                />
                <circle
                  cx="50"
                  cy="50"
                  r="40"
                  fill="none"
                  stroke="#10b981"
                  strokeWidth="12"
                  strokeLinecap="round"
                  strokeDasharray={`${2 * Math.PI * 40 * (metrics.invoices.paid / metrics.invoices.total)} ${2 * Math.PI * 40}`}
                  strokeDashoffset={2 * Math.PI * 40 * 0.25}
                  transform="rotate(-90 50 50)"
                />
                <text
                  x="50"
                  y="50"
                  textAnchor="middle"
                  dy="0.3em"
                  className="text-xs font-bold fill-slate-800"
                >
                  {Math.round((metrics.invoices.paid / metrics.invoices.total) * 100)}%
                </text>
              </svg>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-xxs">
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-emerald-500 rounded-full" />
                  Paid ({metrics.invoices.paid})
                </span>
                <span className="font-medium text-slate-700">{Math.round((metrics.invoices.paid / metrics.invoices.total) * 100)}%</span>
              </div>
              <div className="flex justify-between text-xxs">
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-amber-500 rounded-full" />
                  Pending ({metrics.invoices.pending})
                </span>
                <span className="font-medium text-slate-700">{Math.round((metrics.invoices.pending / metrics.invoices.total) * 100)}%</span>
              </div>
              <div className="flex justify-between text-xxs">
                <span className="flex items-center gap-1">
                  <div className="w-2 h-2 bg-red-500 rounded-full" />
                  Overdue ({metrics.invoices.overdue})
                </span>
                <span className="font-medium text-slate-700">{Math.round((metrics.invoices.overdue / metrics.invoices.total) * 100)}%</span>
              </div>
            </div>
          </motion.div>

          {/* Quick Actions Grid */}
          <motion.div
            variants={itemVariants}
            className="lg:col-span-3 grid grid-cols-2 sm:grid-cols-4 gap-3"
          >
            <QuickActionButton
              icon={UserPlus}
              label="Add Employee"
              count="+3 today"
              color="emerald"
            />
            <QuickActionButton
              icon={BookOpen}
              label="Add Learner"
              count="8 pending"
              color="blue"
            />
            <QuickActionButton
              icon={DollarSign}
              label="Process Payroll"
              count="Due today"
              color="purple"
            />
            <QuickActionButton
              icon={Upload}
              label="Upload Docs"
              count="12 files"
              color="amber"
            />
            <QuickActionButton
              icon={FileText}
              label="Create Invoice"
              count="5 drafts"
              color="pink"
            />
            <QuickActionButton
              icon={DownloadCloud}
              label="Export Data"
              count="CSV/PDF"
              color="indigo"
            />
            <QuickActionButton
              icon={Eye}
              label="Preview Reports"
              count="Analytics"
              color="cyan"
            />
            <QuickActionButton
              icon={Settings}
              label="Settings"
              count="Configure"
              color="slate"
            />
          </motion.div>
        </div>
      </main>
    </motion.div>
  );
};

export default AdminDashboard;