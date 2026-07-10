
// import React, { useState, useEffect, useCallback, Fragment } from 'react';
// import { Menu, Transition } from '@headlessui/react';
// import { CSVLink } from 'react-csv';
// import { useNavigate } from "react-router-dom";
// import { useDispatch, useSelector } from "react-redux";
// import { useSnackbar } from "notistack";
// import { confirmAlert } from "react-confirm-alert";
// import { motion, AnimatePresence } from 'framer-motion';

// // Icons
// import { 
//   FiSearch, FiFilter, FiEye, FiMoreVertical, FiDownload,
//   FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight,
//   FiInfo, FiFileText, FiBell, FiX, FiAlertTriangle,
//   FiRefreshCw, FiCheckCircle, FiClock, FiUsers, FiUserCheck,
//   FiUserX, FiUserPlus, FiBriefcase, FiMail, FiPhone, FiMapPin,
//   FiCalendar, FiTrendingUp, FiTrendingDown, FiGrid, FiList,
//   FiCheck, FiXCircle, FiStar, FiArrowUp, FiArrowDown
// } from 'react-icons/fi';
// import { 
//   AiOutlineDelete, AiOutlineFileDone, AiOutlineFileText,
//   AiOutlineTeam, AiOutlineUserSwitch
// } from "react-icons/ai";
// import { 
//   TbLockAccessOff, TbLockAccess, TbFileCheck, TbFileAlert,
//   TbDeviceAnalytics, TbCertificate, TbBuildingCommunity
// } from "react-icons/tb";
// import { 
//   FaUserTie, FaUserCheck, FaUserSlash, FaUserClock,
//   FaArrowUp, FaArrowDown, FaFileExport, FaRegFilePdf,
//   FaRegBuilding, FaRegCalendarCheck
// } from "react-icons/fa";

// // API Helpers
// import { 
//   RECRUITMENT_API, 
//   getAxiosError
// } from "../../helpers/constants";
// import { showLoading, hideLoading } from "../../redux/slices/loadingSlice";

// // Styles
// import "react-confirm-alert/src/react-confirm-alert.css";

// // Types
// interface Application {
//   _id: string;
//   fullNames: string;
//   idNumber: string;
//   age: number;
//   gender: string;
//   physicalAddress: string;
//   contactTelephone: string;
//   alternativeContact: string;
//   highestEducation: string;
//   nextOfKin: string;
//   nextOfKinRelationship: string;
//   nextOfKinContact: string;
//   currentInvolvement: string;
//   currentInvolvementOther: string;
//   qualificationCompanyDetails: string;
//   programmeChoices: Array<{
//     choice: string;
//     learnership: boolean;
//     apprenticeship: boolean;
//   }>;
//   selectionReasons: string;
//   uploadedDocuments: Array<{
//     originalName: string;
//     s3Key: string;
//     isGoogleDoc: boolean;
//     uploadedAt: string;
//   }>;
//   signature: string;
//   date: string;
//   applicationStatus: 'pending' | 'reviewing' | 'accepted' | 'rejected';
//   submittedAt: string;
//   owner: string;
//   editor: string;
// }

// interface Statistics {
//   total: number;
//   pending: number;
//   reviewing: number;
//   accepted: number;
//   rejected: number;
// }

// // Animation variants
// const containerVariants = {
//   hidden: { opacity: 0 },
//   visible: {
//     opacity: 1,
//     transition: {
//       staggerChildren: 0.05,
//       delayChildren: 0.1
//     }
//   }
// };

// const itemVariants = {
//   hidden: { opacity: 0, y: 10 },
//   visible: {
//     opacity: 1,
//     y: 0,
//     transition: {
//       duration: 0.3,
//       ease: [0.25, 0.46, 0.45, 0.94]
//     }
//   }
// };

// // Status colors with teal theme
// const statusColors = {
//   pending: 'bg-amber-100 text-amber-700 border border-amber-200',
//   reviewing: 'bg-blue-100 text-blue-700 border border-blue-200',
//   accepted: 'bg-teal-100 text-teal-700 border border-teal-200',
//   rejected: 'bg-red-100 text-red-700 border border-red-200'
// };

// const statusIcons = {
//   pending: <FiClock size={12} />,
//   reviewing: <FiEye size={12} />,
//   accepted: <FiCheckCircle size={12} />,
//   rejected: <FiXCircle size={12} />
// };

// // Sub-components
// const StatCard = ({ title, value, icon, trend, badge, subtitle }: any) => {
//   return (
//     <motion.div 
//       variants={itemVariants}
//       whileHover={{ y: -2 }}
//       className="relative bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-lg transition-all duration-300 group overflow-hidden"
//     >
//       <div className="absolute inset-0 bg-gradient-to-br from-teal-50/20 to-slate-50/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
//       <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 to-slate-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>

//       {badge && badge.count > 0 && (
//         <div className="absolute -top-2 -right-2 z-20">
//           <div className="relative">
//             <div className="absolute inset-0 bg-red-500 rounded-full animate-ping opacity-75"></div>
//             <div className="relative flex items-center justify-center min-w-[22px] h-5 px-1.5 bg-gradient-to-r from-red-500 to-rose-500 text-white text-xxs font-bold rounded-full shadow-lg">
//               {badge.count}
//             </div>
//           </div>
//         </div>
//       )}

//       <div className="relative z-10">
//         <div className="flex items-center justify-between mb-3">
//           <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-slate-600 text-white flex items-center justify-center shadow-md shadow-teal-500/20 group-hover:scale-110 transition-transform duration-300">
//             {React.cloneElement(icon, { size: 18 })}
//           </div>
          
//           {trend && (
//             <div className={`flex items-center text-xxs font-medium px-2 py-1 rounded-full ${
//               trend.value > 0 ? 'bg-teal-50 text-teal-700' : 'bg-red-50 text-red-700'
//             }`}>
//               {trend.value > 0 ? <FiTrendingUp size={12} className="mr-1" /> : <FiTrendingDown size={12} className="mr-1" />}
//               <span>{Math.abs(trend.value)}%</span>
//             </div>
//           )}
//         </div>

//         <div>
//           <p className="text-xxs text-slate-500 font-medium uppercase tracking-wider mb-1">
//             {title}
//           </p>
//           <div className="flex items-baseline gap-2">
//             <p className="text-xl font-bold text-slate-800">
//               {value?.toLocaleString() || 0}
//             </p>
//             {subtitle && (
//               <span className="text-xxs text-slate-400">{subtitle}</span>
//             )}
//           </div>
//         </div>
//       </div>
//     </motion.div>
//   );
// };

// const FilterChip = ({ label, active, onClick, icon: Icon }: any) => (
//   <motion.button
//     whileHover={{ scale: 1.02 }}
//     whileTap={{ scale: 0.98 }}
//     onClick={onClick}
//     className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xxs font-medium transition-all ${
//       active 
//         ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20' 
//         : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
//     }`}
//   >
//     {Icon && <Icon size={12} />}
//     {label}
//   </motion.button>
// );

// const FilterPanel = ({ filters, onFilterChange, onReset, onApply }: any) => (
//   <motion.div
//     initial={{ opacity: 0, y: -10 }}
//     animate={{ opacity: 1, y: 0 }}
//     exit={{ opacity: 0, y: -10 }}
//     className="bg-white rounded-xl border border-slate-200 shadow-lg overflow-hidden mb-4"
//   >
//     <div className="p-4 bg-gradient-to-r from-teal-50 to-slate-50 border-b border-slate-200">
//       <div className="flex items-center gap-2">
//         <FiFilter className="text-teal-600" size={14} />
//         <h3 className="text-xs font-semibold text-slate-800">Advanced Filters</h3>
//         <span className="text-xxs text-slate-500 ml-auto">Refine application list</span>
//       </div>
//     </div>
    
//     <div className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4">
//       <div>
//         <label className="block text-xxs font-medium text-slate-600 mb-2">Status</label>
//         <select
//           className="w-full text-slate-700 text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
//           value={filters.status}
//           onChange={(e) => onFilterChange('status', e.target.value)}
//         >
//           <option value="">All Status</option>
//           <option value="pending">Pending</option>
//           <option value="reviewing">Reviewing</option>
//           <option value="accepted">Accepted</option>
//           <option value="rejected">Rejected</option>
//         </select>
//       </div>
      
//       <div>
//         <label className="block text-xxs font-medium text-slate-600 mb-2">Gender</label>
//         <select
//           className="w-full text-slate-700 text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
//           value={filters.gender}
//           onChange={(e) => onFilterChange('gender', e.target.value)}
//         >
//           <option value="">All Genders</option>
//           <option value="Male">Male</option>
//           <option value="Female">Female</option>
//           <option value="Non-binary">Non-binary</option>
//         </select>
//       </div>

//       <div>
//         <label className="block text-xxs font-medium text-slate-600 mb-2">Current Involvement</label>
//         <select
//           className="w-full text-slate-700 text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
//           value={filters.involvement}
//           onChange={(e) => onFilterChange('involvement', e.target.value)}
//         >
//           <option value="">All</option>
//           <option value="Student">Student</option>
//           <option value="Employed">Employed</option>
//           <option value="Unemployed">Unemployed</option>
//           <option value="Other training">Other Training</option>
//         </select>
//       </div>
      
//       <div className="flex items-end space-x-2">
//         <button
//           onClick={onReset}
//           className="flex-1 px-3 py-2.5 bg-slate-100 text-slate-700 rounded-lg hover:bg-slate-200 transition-colors text-xs font-medium"
//         >
//           Reset
//         </button>
//         <button
//           onClick={onApply}
//           className="flex-1 px-3 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-colors text-xs font-medium shadow-md shadow-teal-600/20"
//         >
//           Apply
//         </button>
//       </div>
//     </div>
//   </motion.div>
// );

// const ViewApplicationModal = ({ application, onClose, onStatusUpdate, actionLoading }: any) => {
//   const [rejectReason, setRejectReason] = useState('');
//   const [showRejectConfirm, setShowRejectConfirm] = useState(false);

//   const handleStatusUpdate = (status: string) => {
//     if (status === 'rejected' && !rejectReason) {
//       setShowRejectConfirm(true);
//       return;
//     }
//     onStatusUpdate(application._id, status, rejectReason);
//   };

//   return (
//     <motion.div
//       initial={{ opacity: 0 }}
//       animate={{ opacity: 1 }}
//       exit={{ opacity: 0 }}
//       className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
//       onClick={onClose}
//     >
//       <motion.div
//         initial={{ scale: 0.9, opacity: 0 }}
//         animate={{ scale: 1, opacity: 1 }}
//         exit={{ scale: 0.9, opacity: 0 }}
//         className="relative max-w-4xl w-full max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-2xl"
//         onClick={(e) => e.stopPropagation()}
//       >
//         {/* Header */}
//         <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-slate-200 p-4 flex justify-between items-center z-10">
//           <div className="flex items-center gap-3">
//             <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center">
//               <FaUserTie className="text-white" size={16} />
//             </div>
//             <div>
//               <h2 className="text-base font-bold text-slate-800">Application Details</h2>
//               <p className="text-xxs text-slate-500">ID: {application._id?.slice(-8)}</p>
//             </div>
//           </div>
//           <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
//             <FiX size={18} className="text-slate-500" />
//           </button> 
//         </div>

//         <div className="p-6 space-y-6">
//           {/* Status Section */}
//           <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
//             <div>
//               <span className="text-xxs text-slate-500">Current Status</span>
//               <div className={`inline-flex items-center gap-1.5 mt-1 px-2.5 py-1 rounded-full text-xs font-medium border ${statusColors[application.applicationStatus]}`}>
//                 {statusIcons[application.applicationStatus]}
//                 {application.applicationStatus.toUpperCase()}
//               </div>
//             </div>
//             <div className="flex gap-2">
//               {application.applicationStatus === 'pending' && (
//                 <>
//                   <button
//                     onClick={() => handleStatusUpdate('reviewing')}
//                     disabled={actionLoading === application._id}
//                     className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-all shadow-sm"
//                   >
//                     Start Review
//                   </button>
//                   <button
//                     onClick={() => handleStatusUpdate('rejected')}
//                     className="px-3 py-1.5 bg-red-600/10 hover:bg-red-600/20 text-red-600 rounded-lg text-xs font-medium transition-all"
//                   >
//                     Reject
//                   </button>
//                 </>
//               )}
//               {application.applicationStatus === 'reviewing' && (
//                 <>
//                   <button
//                     onClick={() => handleStatusUpdate('accepted')}
//                     className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-medium transition-all shadow-sm"
//                   >
//                     Accept & Send Invitation
//                   </button>
//                   <button
//                     onClick={() => handleStatusUpdate('rejected')}
//                     className="px-3 py-1.5 bg-red-600/10 hover:bg-red-600/20 text-red-600 rounded-lg text-xs font-medium transition-all"
//                   >
//                     Reject
//                   </button>
//                 </>
//               )}
//             </div>
//           </div>

//           {/* Reject Reason Modal */}
//           {showRejectConfirm && (
//             <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
//               <div className="bg-white rounded-xl p-6 max-w-md w-full">
//                 <h3 className="text-sm font-bold text-slate-800 mb-2">Rejection Reason</h3>
//                 <textarea
//                   value={rejectReason}
//                   onChange={(e) => setRejectReason(e.target.value)}
//                   rows={3}
//                   className="w-full text-slate-700 px-3 py-2 border border-slate-200 rounded-lg text-xs"
//                   placeholder="Please provide a reason for rejection..."
//                 />
//                 <div className="flex gap-3 mt-4">
//                   <button
//                     onClick={() => setShowRejectConfirm(false)}
//                     className="flex-1 px-3 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs"
//                   >
//                     Cancel
//                   </button>
//                   <button
//                     onClick={() => {
//                       if (rejectReason) {
//                         onStatusUpdate(application._id, 'rejected', rejectReason);
//                         setShowRejectConfirm(false);
//                       }
//                     }}
//                     className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg text-xs"
//                   >
//                     Confirm Rejection
//                   </button>
//                 </div>
//               </div>
//             </div>
//           )}

//           {/* Personal Information */}
//           <div>
//             <h3 className="text-xs font-semibold text-teal-600 mb-3 flex items-center gap-2 uppercase tracking-wider">
//               <FiUserCheck size={12} /> Personal Information
//             </h3>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <InfoRow label="Full Names" value={application.fullNames} />
//               <InfoRow label="ID Number" value={application.idNumber} />
//               <InfoRow label="Age" value={application.age} />
//               <InfoRow label="Gender" value={application.gender} />
//               <InfoRow label="Physical Address" value={application.physicalAddress} icon={<FiMapPin size={10} />} />
//             </div>
//           </div>

//           {/* Contact Information */}
//           <div>
//             <h3 className="text-xs font-semibold text-teal-600 mb-3 flex items-center gap-2 uppercase tracking-wider">
//               <FiMail size={12} /> Contact Information
//             </h3>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <InfoRow label="Contact Telephone" value={application.contactPhone} icon={<FiPhone size={10} />} />
//               <InfoRow label="Alternative Contact" value={application.email || 'N/A'} />
//               <InfoRow label="Highest Education" value={application.highestEducation || 'N/A'} />
//             </div>
//           </div>

//           {/* Next of Kin */}
//           {(application.nextOfKin || application.nextOfKinRelationship || application.nextOfKinContact) && (
//             <div>
//               <h3 className="text-xs font-semibold text-teal-600 mb-3 flex items-center gap-2 uppercase tracking-wider">
//                 <AiOutlineTeam size={12} /> Next of Kin
//               </h3>
//               <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//                 <InfoRow label="Name" value={application.nextOfKin || 'N/A'} />
//                 <InfoRow label="Relationship" value={application.nextOfKinRelationship || 'N/A'} />
//                 <InfoRow label="Contact" value={application.nextOfKinContact || 'N/A'} />
//               </div>
//             </div>
//           )}

//           {/* Programme Choices */}
//           <div>
//             <h3 className="text-xs font-semibold text-teal-600 mb-3 flex items-center gap-2 uppercase tracking-wider">
//               <TbCertificate size={12} /> Programme Preferences
//             </h3>
//             <div className="space-y-2">
//               {application.programmeChoices.map((choice: any, idx: number) => (
//                 <div key={idx} className="flex items-center gap-4 text-xs">
//                   <span className="text-slate-500 w-24">Priority {choice.choice}:</span>
//                   <div className="flex gap-4">
//                     {choice.learnership && <span className="text-teal-600">✓ Learnership</span>}
//                     {choice.apprenticeship && <span className="text-blue-600">✓ Apprenticeship</span>}
//                     {!choice.learnership && !choice.apprenticeship && <span className="text-slate-400">None selected</span>}
//                   </div>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Motivation */}
//           {application.selectionReasons && (
//             <div>
//               <h3 className="text-xs font-semibold text-teal-600 mb-3 flex items-center gap-2 uppercase tracking-wider">
//                 <FiFileText size={12} /> Motivation
//               </h3>
//               <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
//                 <p className="text-xs text-slate-600 leading-relaxed">{application.selectionReasons}</p>
//               </div>
//             </div>
//           )}

//           {/* Documents */}
//           <div>
//             <h3 className="text-xs font-semibold text-teal-600 mb-3 flex items-center gap-2 uppercase tracking-wider">
//               <TbFileCheck size={12} /> Attached Documents
//             </h3>
//             <div className="space-y-2">
//               {application.uploadedDocuments.map((doc: any, idx: number) => (
//                 <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
//                   <div className="flex items-center gap-2">
//                     <FiFileText className="text-slate-500" size={14} />
//                     <span className="text-xs text-slate-700">{doc.originalName}</span>
//                   </div>
//                   <button
//                     onClick={async () => {
//                       const response = await RECRUITMENT_API.getDownloadUrl(doc.s3Key, doc.isGoogleDoc);
//                       window.open(response.url, '_blank');
//                     }}
//                     className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors"
//                   >
//                     <FiEye size={14} className="text-teal-600" />
//                   </button>
//                 </div>
//               ))}
//             </div>
//           </div>

//           {/* Signature & Date */}
//           <div className="border-t border-slate-200 pt-4">
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <InfoRow label="Signature" value={application.signature} />
//               <InfoRow label="Application Date" value={new Date(application.date).toLocaleDateString()} />
//               <InfoRow label="Submitted At" value={new Date(application.submittedAt).toLocaleString()} />
//             </div>
//           </div>
//         </div>
//       </motion.div>
//     </motion.div>
//   );
// };

// const InfoRow = ({ label, value, icon }: any) => (
//   <div className="flex items-start gap-2">
//     <span className="text-xxs text-slate-500 min-w-[110px]">{label}:</span>
//     <div className="flex items-center gap-1 text-xs text-slate-700">
//       {icon}
//       {value || 'N/A'}
//     </div>
//   </div>
// );

// const Pagination = ({ currentPage, totalPages, itemsPerPage, totalItems, onPageChange }: any) => {
//   const renderPageNumbers = () => {
//     const pages = [];
//     const maxVisiblePages = 5;
    
//     let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
//     let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
//     if (endPage - startPage + 1 < maxVisiblePages) {
//       startPage = Math.max(1, endPage - maxVisiblePages + 1);
//     }
    
//     for (let i = startPage; i <= endPage; i++) {
//       pages.push(
//         <motion.button
//           key={i}
//           whileHover={{ scale: 1.05 }}
//           whileTap={{ scale: 0.95 }}
//           onClick={() => onPageChange(i)}
//           className={`w-7 h-7 rounded-lg text-xxs font-medium transition-all ${
//             i === currentPage
//               ? 'bg-teal-600 text-white shadow-md shadow-teal-600/20'
//               : 'border border-slate-200 text-slate-600 bg-white hover:bg-slate-50 hover:border-teal-300'
//           }`}
//         >
//           {i}
//         </motion.button>
//       );
//     }
//     return pages;
//   };

//   return (
//     <motion.div 
//       variants={itemVariants}
//       className="flex flex-col sm:flex-row items-center justify-between bg-white p-3 rounded-lg shadow-sm border border-slate-200"
//     >
//       <div className="mb-2 sm:mb-0 flex items-center gap-2">
//         <FiInfo className="text-slate-400" size={12} />
//         <p className="text-xxs text-slate-600">
//           Showing <span className="font-medium text-teal-600">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
//           <span className="font-medium text-teal-600">
//             {Math.min(currentPage * itemsPerPage, totalItems)}
//           </span>{' '}
//           of <span className="font-medium text-teal-600">{totalItems}</span> applications
//         </p>
//       </div>
      
//       <div className="flex items-center space-x-1">
//         <motion.button
//           whileHover={{ scale: 1.05 }}
//           whileTap={{ scale: 0.95 }}
//           onClick={() => onPageChange(1)}
//           disabled={currentPage === 1}
//           className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded-lg text-xxs font-medium text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
//         >
//           <FiChevronsLeft size={12} />
//         </motion.button>
        
//         <motion.button
//           whileHover={{ scale: 1.05 }}
//           whileTap={{ scale: 0.95 }}
//           onClick={() => onPageChange(currentPage - 1)}
//           disabled={currentPage === 1}
//           className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded-lg text-xxs font-medium text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
//         >
//           <FiChevronLeft size={12} />
//         </motion.button>
        
//         <div className="flex items-center space-x-1 mx-1">
//           {renderPageNumbers()}
//         </div>
        
//         <motion.button
//           whileHover={{ scale: 1.05 }}
//           whileTap={{ scale: 0.95 }}
//           onClick={() => onPageChange(currentPage + 1)}
//           disabled={currentPage === totalPages}
//           className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded-lg text-xxs font-medium text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
//         >
//           <FiChevronRight size={12} />
//         </motion.button>
        
//         <motion.button
//           whileHover={{ scale: 1.05 }}
//           whileTap={{ scale: 0.95 }}
//           onClick={() => onPageChange(totalPages)}
//           disabled={currentPage === totalPages}
//           className="w-7 h-7 flex items-center justify-center border border-slate-200 rounded-lg text-xxs font-medium text-slate-600 bg-white hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed"
//         >
//           <FiChevronsRight size={12} />
//         </motion.button>
//       </div>
//     </motion.div>
//   );
// };

// // Main Component
// const HRRecruitmentDashboard = () => {
//   const [applications, setApplications] = useState<Application[]>([]);
//   const [statistics, setStatistics] = useState<Statistics | null>(null);
//   const [searchKeyword, setSearchKeyword] = useState("");
//   const [showFilters, setShowFilters] = useState(false);
//   const [viewMode, setViewMode] = useState('table');
//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage] = useState(10);
//   const [totalItems, setTotalItems] = useState(0);
//   const [totalPages, setTotalPages] = useState(1);
//   const [actionLoading, setActionLoading] = useState<string | null>(null);
//   const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
//   const [showModal, setShowModal] = useState(false);
  
//   const [filters, setFilters] = useState({
//     status: '',
//     gender: '',
//     involvement: ''
//   });

//   const dispatch = useDispatch();
//   const { enqueueSnackbar } = useSnackbar();

//   const fetchApplications = useCallback(async () => {
//     dispatch(showLoading());
//     try {
//       const response = await RECRUITMENT_API.getAllApplications({
//         page: currentPage,
//         limit: itemsPerPage,
//         status: filters.status || undefined,
//         search: searchKeyword || undefined
//       });
//       setApplications(response.applications || []);
//       setTotalItems(response.pagination?.total || 0);
//       setTotalPages(response.pagination?.pages || 1);
//     } catch (error) {
//       enqueueSnackbar(getAxiosError(error), { variant: "error" });
//     } finally {
//       dispatch(hideLoading());
//     }
//   }, [currentPage, itemsPerPage, filters.status, searchKeyword, dispatch, enqueueSnackbar]);

//   const fetchStatistics = useCallback(async () => {
//     try {
//       const response = await RECRUITMENT_API.getStatistics();
//       setStatistics(response.data);
//     } catch (error) {
//       console.error('Error fetching statistics:', error);
//     }
//   }, []);

//   useEffect(() => {
//     fetchApplications();
//     fetchStatistics();
//   }, [fetchApplications, fetchStatistics]);
    
//   const updateApplicationStatus = useCallback(async (id: string, status: string, rejectReason?: string) => {
//     setActionLoading(id);
//     try {
//       const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
//       await RECRUITMENT_API.updateApplicationStatus(id, status, currentUser._id);
      
//       // If accepting, send invitation
//       if (status === 'accepted') {
//         const application = applications.find(app => app._id === id);
//         if (application) {
//           // Send invitation directly here
//           let programme = 'Programme';
//           if (application.programmeChoices && application.programmeChoices.length > 0) {
//             const firstChoice = application.programmeChoices[0];
//             if (firstChoice.learnership) {
//               programme = 'Learnership';
//             } else if (firstChoice.apprenticeship) {
//               programme = 'Apprenticeship';
//             }
//           }
          
//           await RECRUITMENT_API.sendInvitation({
//             applicationId: application._id,
//             email: application.alternativeContact || application.contactTelephone,
//             name: application.fullNames,
//             programme: programme
//           });
          
//           enqueueSnackbar('Application accepted and invitation email sent!', { variant: 'success' });
//         } else {
//           enqueueSnackbar('Application accepted but invitation email could not be sent.', { variant: 'warning' });
//         }
//       } else {
//         enqueueSnackbar(`Application ${status === 'rejected' ? 'rejected' : 'status updated'}!`, { variant: "success" });
//       }
      
//       fetchApplications();
//       fetchStatistics();
//       setShowModal(false);
//     } catch (error) {
//       enqueueSnackbar(getAxiosError(error), { variant: "error" });
//     } finally {
//       setActionLoading(null);
//     }
//   }, [applications, fetchApplications, fetchStatistics, enqueueSnackbar]);

//   const handleFilterChange = (field: string, value: string) => {
//     setFilters(prev => ({ ...prev, [field]: value }));
//   };

//   const applyFilters = () => {
//     setCurrentPage(1);
//     fetchApplications();
//   };

//   const resetFilters = () => {
//     setFilters({ status: '', gender: '', involvement: '' });
//     setSearchKeyword("");
//     setCurrentPage(1);
//   };

//   const quickFilters = [
//     { label: 'All', value: '', icon: FiGrid },
//     { label: 'Pending', value: 'pending', icon: FiClock },
//     { label: 'Reviewing', value: 'reviewing', icon: FiEye },
//     { label: 'Accepted', value: 'accepted', icon: FiCheckCircle },
//     { label: 'Rejected', value: 'rejected', icon: FiXCircle },
//   ];

//   const cards = [
//     { title: 'Total Applications', value: statistics?.total, icon: <FiUsers />, subtitle: 'All submissions' },
//     { title: 'Pending', value: statistics?.pending, icon: <FiClock />, subtitle: 'Awaiting review' },
//     { title: 'Reviewing', value: statistics?.reviewing, icon: <FiEye />, subtitle: 'In progress' },
//     { title: 'Accepted', value: statistics?.accepted, icon: <FiCheckCircle />, subtitle: 'Approved' },
//     { title: 'Rejected', value: statistics?.rejected, icon: <FiXCircle />, subtitle: 'Declined' },
//   ];

//   const exportData = applications.map(app => ({
//     'Full Names': app.fullNames,
//     'ID Number': app.idNumber,
//     'Contact': app.contactTelephone,
//     'Education': app.highestEducation,
//     'Status': app.applicationStatus,
//     'Submitted': new Date(app.submittedAt).toLocaleDateString()
//   }));

//   return (
//     <motion.div 
//       initial="hidden"
//       animate="visible"
//       variants={containerVariants}
//       className="space-y-5 p-6 bg-slate-50 min-h-screen font-sans"
//     >
//       <style>{`
//         .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
//       `}</style>

//       {/* Stats Cards */}
//       <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-5 gap-4">
//         {cards.map((card, index) => (
//           <StatCard key={index} {...card} />
//         ))}
//       </motion.div>

//       {/* Quick Filters */}
//       <motion.div variants={itemVariants} className="flex items-center gap-2 flex-wrap">
//         {quickFilters.map((filter) => (
//           <FilterChip
//             key={filter.label}
//             label={filter.label}
//             icon={filter.icon}
//             active={filters.status === filter.value}
//             onClick={() => {
//               handleFilterChange('status', filter.value);
//               applyFilters();
//             }}
//           />
//         ))}
//         <button
//           onClick={() => setShowFilters(!showFilters)}
//           className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xxs font-medium bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 ml-auto"
//         >
//           <FiFilter size={12} />
//           Advanced
//         </button>
//       </motion.div>

//       {/* Filter Panel */}
//       <AnimatePresence>
//         {showFilters && (
//           <FilterPanel
//             filters={filters}
//             onFilterChange={handleFilterChange}
//             onReset={resetFilters}
//             onApply={applyFilters}
//           />
//         )}
//       </AnimatePresence>

//       {/* Search Bar & Actions */}
//       <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
//         <div className="flex flex-col md:flex-row justify-between items-center gap-3">
//           <div className="relative w-full md:w-80">
//             <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={14} />
//             <input
//               type="text"
//               placeholder="Search by name, ID number, or phone..."
//               value={searchKeyword}
//               onChange={(e) => setSearchKeyword(e.target.value)}
//               onKeyPress={(e) => e.key === 'Enter' && fetchApplications()}
//               className="pl-9 pr-3 text-slate-700 text-xs py-2.5 w-full bg-slate-50 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
//             />
//           </div>
          
//           <div className="flex gap-2 w-full md:w-auto">
//             <div className="bg-white rounded-lg border border-slate-200 p-1 flex gap-1">
//               <button
//                 onClick={() => setViewMode('table')}
//                 className={`p-1.5 rounded-md transition-colors ${viewMode === 'table' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}
//               >
//                 <FiList size={14} />
//               </button>
//               <button
//                 onClick={() => setViewMode('grid')}
//                 className={`p-1.5 rounded-md transition-colors ${viewMode === 'grid' ? 'bg-teal-600 text-white' : 'text-slate-400 hover:text-slate-600'}`}
//               >
//                 <FiGrid size={14} />
//               </button>
//             </div>

//             <motion.button
//               whileHover={{ scale: 1.02 }}
//               whileTap={{ scale: 0.98 }}
//               onClick={() => fetchApplications()}
//               className="flex items-center gap-2 border border-slate-200 rounded-lg px-4 py-2.5 text-slate-700 hover:bg-slate-50 text-xs transition-colors"
//             >
//               <FiRefreshCw size={14} />
//               <span>Refresh</span>
//             </motion.button>

//             <Menu as="div" className="relative">
//               <Menu.Button className="flex items-center gap-2 bg-white border border-slate-200 rounded-lg px-4 py-2.5 text-slate-700 hover:bg-slate-50 text-xs">
//                 <FiMoreVertical size={14} />
//                 <span>Export</span>
//               </Menu.Button>
//               <Transition
//                 as={Fragment}
//                 enter="transition ease-out duration-100"
//                 enterFrom="transform opacity-0 scale-95"
//                 enterTo="transform opacity-100 scale-100"
//                 leave="transition ease-in duration-75"
//                 leaveFrom="transform opacity-100 scale-100"
//                 leaveTo="transform opacity-0 scale-95"
//               >
//                 <Menu.Items className="absolute right-0 z-10 mt-2 w-40 origin-top-right rounded-lg bg-white shadow-xl border border-slate-200 focus:outline-none overflow-hidden">
//                   <div className="py-1">
//                     <Menu.Item>
//                       {({ active }) => (
//                         <CSVLink
//                           data={exportData}
//                           filename="applications_export.csv"
//                           className={`${
//                             active ? 'bg-slate-50' : ''
//                           } flex w-full items-center px-4 py-2.5 text-xs text-slate-700 transition-colors`}
//                         >
//                           <FaFileExport className="mr-3 text-teal-500" size={12} />
//                           <span>Export All</span>
//                         </CSVLink>
//                       )}
//                     </Menu.Item>
//                   </div>
//                 </Menu.Items>
//               </Transition>
//             </Menu>
//           </div>
//         </div>
//       </motion.div>

//       {/* Table/Grid View */}
//       {viewMode === 'table' ? (
//         <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
//           <div className="overflow-x-auto">
//             <table className="min-w-full divide-y divide-slate-200">
//               <thead className="bg-slate-50">
//                 <tr>
//                   <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">Applicant</th>
//                   <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">ID Number</th>
//                   <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">Contact</th>
//                   <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">Education</th>
//                   <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">Submitted</th>
//                   <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">Status</th>
//                   <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
//                 </tr>
//               </thead>
//               <tbody className="bg-white divide-y divide-slate-200">
//                 <AnimatePresence>
//                   {applications.map((app, idx) => (
//                     <motion.tr
//                       key={app._id}
//                       initial={{ opacity: 0, y: 10 }}
//                       animate={{ opacity: 1, y: 0 }}
//                       exit={{ opacity: 0, y: -10 }}
//                       transition={{ delay: idx * 0.02 }}
//                       className="hover:bg-slate-50/80 transition-colors group"
//                     >
//                       <td className="px-4 py-3 whitespace-nowrap">
//                         <div className="flex items-center gap-2">
//                           <div className="relative">
//                             <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white font-medium text-xs shadow-sm uppercase">
//                               {app.fullNames.charAt(0)}
//                             </div>
//                           </div>
//                           <div>
//                             <div className="text-xs font-medium text-slate-800 capitalize">
//                               {app.fullNames}
//                             </div>
//                             <div className="text-xxs text-slate-400">
//                               {app.age} yrs, {app.gender}
//                             </div>
//                           </div>
//                         </div>
//                       </td>
                      
//                       <td className="px-4 py-3 whitespace-nowrap">
//                         <span className="text-xs text-slate-600">{app.idNumber}</span>
//                       </td>
                      
//                       <td className="px-4 py-3 whitespace-nowrap">
//                         <div className="flex flex-col gap-0.5">
//                           <div className="flex items-center gap-1">
//                             <FiPhone className="text-slate-400" size={10} />
//                             <span className="text-xs text-slate-600">{app.contactTelephone}</span>
//                           </div>
//                           {app.alternativeContact && (
//                             <div className="flex items-center gap-1">
//                               <FiMail className="text-slate-400" size={10} />
//                               <span className="text-xxs text-slate-500">{app.alternativeContact}</span>
//                             </div>
//                           )}
//                         </div>
//                       </td>
                      
//                       <td className="px-4 py-3 whitespace-nowrap">
//                         <span className="text-xs text-slate-600">{app.highestEducation || '-'}</span>
//                       </td>
                      
//                       <td className="px-4 py-3 whitespace-nowrap">
//                         <span className="text-xs text-slate-600">{new Date(app.submittedAt).toLocaleDateString()}</span>
//                       </td>
                      
//                       <td className="px-4 py-3 whitespace-nowrap">
//                         <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xxs font-medium ${statusColors[app.applicationStatus]}`}>
//                           {statusIcons[app.applicationStatus]}
//                           {app.applicationStatus}
//                         </span>
//                       </td>
                      
//                       <td className="px-4 py-3 whitespace-nowrap">
//                         <div className="flex items-center gap-1">
//                           <motion.button
//                             whileHover={{ scale: 1.1 }}
//                             whileTap={{ scale: 0.9 }}
//                             onClick={() => { setSelectedApplication(app); setShowModal(true); }}
//                             className="p-1.5 text-slate-400 hover:text-teal-600 rounded-md hover:bg-teal-50 transition-colors relative group"
//                           >
//                             <FiEye size={14} />
//                             <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xxs px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
//                               View
//                             </span>
//                           </motion.button>
//                         </div>
//                       </td>
//                     </motion.tr>
//                   ))}
//                 </AnimatePresence>
                
//                 {applications.length === 0 && (
//                   <tr>
//                     <td colSpan={7} className="px-4 py-8 text-center">
//                       <div className="flex flex-col items-center justify-center">
//                         <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mb-3">
//                           <FiUsers className="w-8 h-8 text-slate-400" />
//                         </div>
//                         <p className="text-xs text-slate-500 mb-3">No applications found matching your criteria.</p>
//                         <button
//                           onClick={resetFilters}
//                           className="px-4 py-2 text-xxs bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-sm"
//                         >
//                           Clear Filters
//                         </button>
//                       </div>
//                     </td>
//                   </tr>
//                 )}
//               </tbody>
//             </table>
//           </div>
//         </motion.div>
//       ) : (
//         <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
//           <AnimatePresence>
//             {applications.map((app, idx) => (
//               <motion.div
//                 key={app._id}
//                 initial={{ opacity: 0, scale: 0.95 }}
//                 animate={{ opacity: 1, scale: 1 }}
//                 exit={{ opacity: 0, scale: 0.95 }}
//                 transition={{ delay: idx * 0.03 }}
//                 className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-lg transition-all group"
//               >
//                 <div className="flex items-start justify-between mb-3">
//                   <div className="flex items-center gap-3">
//                     <div className="relative">
//                       <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white font-semibold text-base shadow-md">
//                         {app.fullNames.charAt(0)}
//                       </div>
//                     </div>
//                     <div>
//                       <h4 className="text-sm font-semibold text-slate-800 capitalize">
//                         {app.fullNames}
//                       </h4>
//                       <p className="text-xxs text-slate-400 mt-0.5">ID: {app.idNumber.slice(-6)}</p>
//                     </div>
//                   </div>
                  
//                   <span className={`px-2 py-1 text-xxs font-medium rounded-md capitalize ${statusColors[app.applicationStatus]}`}>
//                     {app.applicationStatus}
//                   </span>
//                 </div>
                
//                 <div className="space-y-2 mb-3">
//                   <div className="flex items-center gap-2 text-xs">
//                     <FiPhone className="text-slate-400" size={12} />
//                     <span className="text-slate-600">{app.contactTelephone}</span>
//                   </div>
//                   <div className="flex items-center gap-2 text-xs">
//                     <FiCalendar className="text-slate-400" size={12} />
//                     <span className="text-slate-600">{new Date(app.submittedAt).toLocaleDateString()}</span>
//                   </div>
//                   <div className="flex items-center gap-2 text-xs">
//                     <TbCertificate className="text-slate-400" size={12} />
//                     <span className="text-slate-600 truncate">{app.highestEducation || 'No education info'}</span>
//                   </div>
//                 </div>
                
//                 <button
//                   onClick={() => { setSelectedApplication(app); setShowModal(true); }}
//                   className="w-full py-2 text-center text-xxs bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-sm"
//                 >
//                   View Details
//                 </button>
//               </motion.div>
//             ))}
//           </AnimatePresence>
//         </motion.div>
//       )}

//       {/* Pagination */}
//       <Pagination
//         currentPage={currentPage}
//         totalPages={totalPages}
//         itemsPerPage={itemsPerPage}
//         totalItems={totalItems}
//         onPageChange={setCurrentPage}
//       />

//       {/* Modal */}
//       <AnimatePresence>
//         {showModal && selectedApplication && (
//           <ViewApplicationModal
//             application={selectedApplication}
//             onClose={() => setShowModal(false)}
//             onStatusUpdate={updateApplicationStatus}
//             actionLoading={actionLoading}
//           />
//         )}
//       </AnimatePresence>
//     </motion.div>
//   );
// };

// export default HRRecruitmentDashboard;


import React, { useState, useEffect, useCallback, Fragment } from 'react';
import { Menu, Transition } from '@headlessui/react';
import { CSVLink } from 'react-csv';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import { motion, AnimatePresence } from 'framer-motion';

// Icons
import { 
  FiSearch, FiFilter, FiEye, FiMoreVertical, FiDownload,
  FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight,
  FiInfo, FiFileText, FiBell, FiX, FiAlertTriangle,
  FiRefreshCw, FiCheckCircle, FiClock, FiUsers, FiUserCheck,
  FiUserX, FiUserPlus, FiBriefcase, FiMail, FiPhone, FiMapPin,
  FiCalendar, FiTrendingUp, FiTrendingDown, FiGrid, FiList,
  FiCheck, FiXCircle, FiStar, FiArrowUp, FiArrowDown, FiAtSign
} from 'react-icons/fi';
import { 
  AiOutlineDelete, AiOutlineFileDone, AiOutlineFileText,
  AiOutlineTeam, AiOutlineUserSwitch
} from "react-icons/ai";
import { 
  TbLockAccessOff, TbLockAccess, TbFileCheck, TbFileAlert,
  TbDeviceAnalytics, TbCertificate, TbBuildingCommunity,
  TbRuler, TbPlug, TbTools
} from "react-icons/tb";
import { 
  FaUserTie, FaUserCheck, FaUserSlash, FaUserClock,
  FaArrowUp, FaArrowDown, FaFileExport, FaRegFilePdf,
  FaRegBuilding, FaRegCalendarCheck, FaEnvelope, FaPhoneAlt
} from "react-icons/fa";

// API Helpers
import { 
  RECRUITMENT_API, 
  getAxiosError
} from "../../helpers/constants";
import { showLoading, hideLoading } from "../../redux/slices/loadingSlice";

// Styles
import "react-confirm-alert/src/react-confirm-alert.css";

// Types
interface Application {
  _id: string;
  fullNames: string;
  idNumber: string;
  age: number;
  gender: string;
  physicalAddress: string;
  contactPhone: string;        // Changed from contactTelephone
  email: string;               // New field
  alternativePhone: string;    // Changed from alternativeContact
  highestEducation: string;
  nextOfKin: string;
  nextOfKinRelationship: string;
  nextOfKinContact: string;
  currentInvolvement: string;
  currentInvolvementOther: string;
  qualificationCompanyDetails: string;
  programmeChoices: Array<{
    choice: string;
    trade: string;             // New field
    learnership: boolean;
    apprenticeship: boolean;
  }>;
  selectionReasons: string;
  uploadedDocuments: Array<{
    originalName: string;
    s3Key: string;
    isGoogleDoc: boolean;
    uploadedAt: string;
  }>;
  signature: string;
  date: string;
  applicationStatus: 'pending' | 'reviewing' | 'accepted' | 'rejected';
  submittedAt: string;
  owner: string;
  editor: string;
}

interface Statistics {
  total: number;
  pending: number;
  reviewing: number;
  accepted: number;
  rejected: number;
}

// Constants
const tradeOptions = ['Plumbing', 'Plastering', 'Carpentry', 'Bricklaying', 'Electrical'];

const tradeIcons: Record<string, any> = {
  'Plumbing': TbPlug,
  'Plastering': TbTools,
  'Carpentry': TbRuler,
  'Bricklaying': TbBuildingCommunity,
  'Electrical': TbDeviceAnalytics
};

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

// Status colors with teal theme
const statusColors = {
  pending: 'bg-amber-100 text-amber-700 border border-amber-200',
  reviewing: 'bg-blue-100 text-blue-700 border border-blue-200',
  accepted: 'bg-teal-100 text-teal-700 border border-teal-200',
  rejected: 'bg-red-100 text-red-700 border border-red-200'
};

const statusIcons = {
  pending: <FiClock size={12} />,
  reviewing: <FiEye size={12} />,
  accepted: <FiCheckCircle size={12} />,
  rejected: <FiXCircle size={12} />
};

// Google Fonts
const GoogleFonts = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
    * { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
  `}</style>
);

// Sub-components
const StatCard = ({ title, value, icon, trend, badge, subtitle }: any) => {
  return (
    <motion.div 
      variants={itemVariants}
      whileHover={{ y: -2 }}
      className="relative bg-white rounded-xl border border-slate-200 p-4 shadow-sm hover:shadow-lg transition-all duration-300 group overflow-hidden"
    >
      <div className="absolute inset-0 bg-gradient-to-br from-teal-50/20 to-slate-50/20 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
      <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-teal-500 to-slate-500 transform scale-x-0 group-hover:scale-x-100 transition-transform duration-300 origin-left"></div>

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

const FilterChip = ({ label, active, onClick, icon: Icon }: any) => (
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

const FilterPanel = ({ filters, onFilterChange, onReset, onApply }: any) => (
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
        <span className="text-xxs text-slate-500 ml-auto">Refine application list</span>
      </div>
    </div>
    
    <div className="p-4 grid grid-cols-1 md:grid-cols-4 gap-4">
      <div>
        <label className="block text-xxs font-medium text-slate-600 mb-2">Status</label>
        <select
          className="w-full text-slate-700 text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
          value={filters.status}
          onChange={(e) => onFilterChange('status', e.target.value)}
        >
          <option value="">All Status</option>
          <option value="pending">Pending</option>
          <option value="reviewing">Reviewing</option>
          <option value="accepted">Accepted</option>
          <option value="rejected">Rejected</option>
        </select>
      </div>
      
      <div>
        <label className="block text-xxs font-medium text-slate-600 mb-2">Gender</label>
        <select
          className="w-full text-slate-700 text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
          value={filters.gender}
          onChange={(e) => onFilterChange('gender', e.target.value)}
        >
          <option value="">All Genders</option>
          <option value="Male">Male</option>
          <option value="Female">Female</option>
          <option value="Non-binary">Non-binary</option>
        </select>
      </div>

      <div>
        <label className="block text-xxs font-medium text-slate-600 mb-2">Trade</label>
        <select
          className="w-full text-slate-700 text-xs p-2.5 border border-slate-200 rounded-lg focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 bg-white"
          value={filters.trade}
          onChange={(e) => onFilterChange('trade', e.target.value)}
        >
          <option value="">All Trades</option>
          {tradeOptions.map(trade => (
            <option key={trade} value={trade}>{trade}</option>
          ))}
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

const ViewApplicationModal = ({ application, onClose, onStatusUpdate, actionLoading }: any) => {
  const [rejectReason, setRejectReason] = useState('');
  const [showRejectConfirm, setShowRejectConfirm] = useState(false);

  const handleStatusUpdate = (status: string) => {
    if (status === 'rejected' && !rejectReason) {
      setShowRejectConfirm(true);
      return;
    }
    onStatusUpdate(application._id, status, rejectReason);
  };

  // Get trade icon
  const getTradeIcon = (trade: string) => {
    const Icon = tradeIcons[trade] || TbTools;
    return <Icon size={12} className="text-teal-500" />;
  };

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
      onClick={onClose}
    >
      <motion.div
        initial={{ scale: 0.9, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        exit={{ scale: 0.9, opacity: 0 }}
        className="relative max-w-4xl w-full max-h-[90vh] overflow-y-auto bg-white rounded-2xl border border-slate-200 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-sm border-b border-slate-200 p-4 flex justify-between items-center z-10">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center">
              <FaUserTie className="text-white" size={16} />
            </div>
            <div>
              <h2 className="text-base font-bold text-slate-800">Application Details</h2>
              <p className="text-xxs text-slate-500">ID: {application._id?.slice(-8)}</p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 hover:bg-slate-100 rounded-lg transition-colors">
            <FiX size={18} className="text-slate-500" />
          </button> 
        </div>

        <div className="p-6 space-y-6">
          {/* Status Section */}
          <div className="flex items-center justify-between p-4 bg-slate-50 rounded-xl border border-slate-200">
            <div>
              <span className="text-xxs text-slate-500">Current Status</span>
              <div className={`inline-flex items-center gap-1.5 mt-1 px-2.5 py-1 rounded-full text-xs font-medium border ${statusColors[application.applicationStatus]}`}>
                {statusIcons[application.applicationStatus]}
                {application.applicationStatus.toUpperCase()}
              </div>
            </div>
            <div className="flex gap-2">
              {application.applicationStatus === 'pending' && (
                <>
                  <button
                    onClick={() => handleStatusUpdate('reviewing')}
                    disabled={actionLoading === application._id}
                    className="px-3 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-medium transition-all shadow-sm"
                  >
                    Start Review
                  </button>
                  <button
                    onClick={() => handleStatusUpdate('rejected')}
                    className="px-3 py-1.5 bg-red-600/10 hover:bg-red-600/20 text-red-600 rounded-lg text-xs font-medium transition-all"
                  >
                    Reject
                  </button>
                </>
              )}
              {application.applicationStatus === 'reviewing' && (
                <>
                  <button
                    onClick={() => handleStatusUpdate('accepted')}
                    disabled={actionLoading === application._id}
                    className="px-3 py-1.5 bg-teal-600 hover:bg-teal-700 text-white rounded-lg text-xs font-medium transition-all shadow-sm"
                  >
                    {actionLoading === application._id ? 'Sending...' : 'Accept & Send Invitation'}
                  </button>
                  <button
                    onClick={() => handleStatusUpdate('rejected')}
                    className="px-3 py-1.5 bg-red-600/10 hover:bg-red-600/20 text-red-600 rounded-lg text-xs font-medium transition-all"
                  >
                    Reject
                  </button>
                </>
              )}
            </div>
          </div>

          {/* Reject Reason Modal */}
          {showRejectConfirm && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50">
              <div className="bg-white rounded-xl p-6 max-w-md w-full">
                <h3 className="text-sm font-bold text-slate-800 mb-2">Rejection Reason</h3>
                <textarea
                  value={rejectReason}
                  onChange={(e) => setRejectReason(e.target.value)}
                  rows={3}
                  className="w-full text-slate-700 px-3 py-2 border border-slate-200 rounded-lg text-xs"
                  placeholder="Please provide a reason for rejection..."
                />
                <div className="flex gap-3 mt-4">
                  <button
                    onClick={() => setShowRejectConfirm(false)}
                    className="flex-1 px-3 py-2 bg-slate-100 text-slate-700 rounded-lg text-xs"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={() => {
                      if (rejectReason) {
                        onStatusUpdate(application._id, 'rejected', rejectReason);
                        setShowRejectConfirm(false);
                      }
                    }}
                    className="flex-1 px-3 py-2 bg-red-600 text-white rounded-lg text-xs"
                  >
                    Confirm Rejection
                  </button>
                </div>
              </div>
            </div>
          )}

          {/* Personal Information */}
          <div>
            <h3 className="text-xs font-semibold text-teal-600 mb-3 flex items-center gap-2 uppercase tracking-wider">
              <FiUserCheck size={12} /> Personal Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoRow label="Full Names" value={application.fullNames} />
              <InfoRow label="ID Number" value={application.idNumber} />
              <InfoRow label="Age" value={application.age} />
              <InfoRow label="Gender" value={application.gender} />
              <InfoRow label="Physical Address" value={application.physicalAddress} icon={<FiMapPin size={10} />} />
            </div>
          </div>

          {/* Contact Information - UPDATED */}
          <div>
            <h3 className="text-xs font-semibold text-teal-600 mb-3 flex items-center gap-2 uppercase tracking-wider">
              <FiMail size={12} /> Contact Information
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoRow label="Phone Number" value={application.contactPhone} icon={<FiPhone size={10} />} />
              <InfoRow label="Email" value={application.email || 'N/A'} icon={<FiAtSign size={10} />} />
              <InfoRow label="Alternative Phone" value={application.alternativePhone || 'N/A'} icon={<FiPhone size={10} />} />
              <InfoRow label="Highest Education" value={application.highestEducation || 'N/A'} icon={<FiFileText size={10} />} />
            </div>
          </div>

          {/* Next of Kin */}
          {(application.nextOfKin || application.nextOfKinRelationship || application.nextOfKinContact) && (
            <div>
              <h3 className="text-xs font-semibold text-teal-600 mb-3 flex items-center gap-2 uppercase tracking-wider">
                <AiOutlineTeam size={12} /> Next of Kin
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <InfoRow label="Name" value={application.nextOfKin || 'N/A'} />
                <InfoRow label="Relationship" value={application.nextOfKinRelationship || 'N/A'} />
                <InfoRow label="Contact" value={application.nextOfKinContact || 'N/A'} />
              </div>
            </div>
          )}

          {/* Programme Choices - UPDATED with Trade */}
          <div>
            <h3 className="text-xs font-semibold text-teal-600 mb-3 flex items-center gap-2 uppercase tracking-wider">
              <TbCertificate size={12} /> Programme Preferences
            </h3>
            <div className="space-y-2">
              {application.programmeChoices.map((choice: any, idx: number) => (
                <div key={idx} className="flex items-center gap-4 text-xs p-2 bg-slate-50 rounded-lg border border-slate-200">
                  <span className="text-slate-500 w-24">Priority {choice.choice}:</span>
                  <div className="flex items-center gap-3">
                    {choice.trade && (
                      <span className="flex items-center gap-1 text-slate-700">
                        {getTradeIcon(choice.trade)}
                        {choice.trade}
                      </span>
                    )}
                    {choice.learnership && <span className="text-teal-600">✓ Learnership</span>}
                    {choice.apprenticeship && <span className="text-blue-600">✓ Apprenticeship</span>}
                    {!choice.learnership && !choice.apprenticeship && <span className="text-slate-400">None selected</span>}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Motivation */}
          {application.selectionReasons && (
            <div>
              <h3 className="text-xs font-semibold text-teal-600 mb-3 flex items-center gap-2 uppercase tracking-wider">
                <FiFileText size={12} /> Motivation
              </h3>
              <div className="bg-slate-50 rounded-lg p-4 border border-slate-200">
                <p className="text-xs text-slate-600 leading-relaxed">{application.selectionReasons}</p>
              </div>
            </div>
          )}

          {/* Documents */}
          <div>
            <h3 className="text-xs font-semibold text-teal-600 mb-3 flex items-center gap-2 uppercase tracking-wider">
              <TbFileCheck size={12} /> Attached Documents
            </h3>
            <div className="space-y-2">
              {application.uploadedDocuments.map((doc: any, idx: number) => (
                <div key={idx} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg border border-slate-200">
                  <div className="flex items-center gap-2">
                    <FiFileText className="text-slate-500" size={14} />
                    <span className="text-xs text-slate-700">{doc.originalName}</span>
                  </div>
                  <button
                    onClick={async () => {
                      const response = await RECRUITMENT_API.getDownloadUrl(doc.s3Key, doc.isGoogleDoc);
                      window.open(response.url, '_blank');
                    }}
                    className="p-1.5 hover:bg-slate-200 rounded-lg transition-colors"
                  >
                    <FiEye size={14} className="text-teal-600" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* Signature & Date */}
          <div className="border-t border-slate-200 pt-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <InfoRow label="Signature" value={application.signature} />
              <InfoRow label="Application Date" value={new Date(application.date).toLocaleDateString()} />
              <InfoRow label="Submitted At" value={new Date(application.submittedAt).toLocaleString()} />
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const InfoRow = ({ label, value, icon }: any) => (
  <div className="flex items-start gap-2">
    <span className="text-xxs text-slate-500 min-w-[110px]">{label}:</span>
    <div className="flex items-center gap-1 text-xs text-slate-700">
      {icon}
      {value || 'N/A'}
    </div>
  </div>
);

const Pagination = ({ currentPage, totalPages, itemsPerPage, totalItems, onPageChange }: any) => {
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
          of <span className="font-medium text-teal-600">{totalItems}</span> applications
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

// Main Component
const HRRecruitmentDashboard = () => {

  const [applications, setApplications] = useState<Application[]>([]);
  const [statistics, setStatistics] = useState<Statistics | null>(null);
  const [searchKeyword, setSearchKeyword] = useState("");
  const [showFilters, setShowFilters] = useState(false);
  const [viewMode, setViewMode] = useState('table');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);
  const [totalItems, setTotalItems] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [selectedApplication, setSelectedApplication] = useState<Application | null>(null);
  const [showModal, setShowModal] = useState(false);
  
  const [filters, setFilters] = useState({
    status: '',
    gender: '',
    involvement: '',
    trade: ''
  });

  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();

  const fetchApplications = useCallback(async () => {
    dispatch(showLoading());
    try {
      const response = await RECRUITMENT_API.getAllApplications({
        page: currentPage,
        limit: itemsPerPage,
        status: filters.status || undefined,
        search: searchKeyword || undefined
      });
      setApplications(response.applications || []);
      setTotalItems(response.pagination?.total || 0);
      setTotalPages(response.pagination?.pages || 1);

    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      dispatch(hideLoading());
    }
  }, [currentPage, itemsPerPage, filters.status, searchKeyword, dispatch, enqueueSnackbar]);

  const fetchStatistics = useCallback(async () => {
    try {
      const response = await RECRUITMENT_API.getStatistics();
      setStatistics(response.data);
    } catch (error) {
      console.error('Error fetching statistics:', error);
    }
  }, []);

  useEffect(() => {
    fetchApplications();
    fetchStatistics();
  }, [fetchApplications, fetchStatistics]);
    
  const updateApplicationStatus = useCallback(async (id: string, status: string, rejectReason?: string) => {
    setActionLoading(id);
    try {
      const currentUser = JSON.parse(localStorage.getItem('user') || '{}');
      await RECRUITMENT_API.updateApplicationStatus(id, status, currentUser._id);
      
      if (status === 'accepted') {
        const application = applications.find(app => app._id === id);
        if (application) {
          let programme = 'Programme';
          if (application.programmeChoices && application.programmeChoices.length > 0) {
            const firstChoice = application.programmeChoices[0];
            if (firstChoice.learnership) {
              programme = 'Learnership';
            } else if (firstChoice.apprenticeship) {
              programme = 'Apprenticeship';
            }
          }
          
          await RECRUITMENT_API.sendInvitation({
            applicationId: application._id,
            email: application.email || application.contactPhone, // Use email first, fallback to phone
            name: application.fullNames,
            programme: programme,
            trade: application.programmeChoices?.[0]?.trade || ''
          });
          
          enqueueSnackbar('Application accepted and invitation email sent!', { variant: 'success' });
        } else {
          enqueueSnackbar('Application accepted but invitation email could not be sent.', { variant: 'warning' });
        }
      } else {
        enqueueSnackbar(`Application ${status === 'rejected' ? 'rejected' : 'status updated'}!`, { variant: "success" });
      }
      
      fetchApplications();
      fetchStatistics();
      setShowModal(false);
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      setActionLoading(null);
    }
  }, [applications, fetchApplications, fetchStatistics, enqueueSnackbar]);

  const handleFilterChange = (field: string, value: string) => {
    setFilters(prev => ({ ...prev, [field]: value }));
  };

  const applyFilters = () => {
    setCurrentPage(1);
    fetchApplications();
  };

  const resetFilters = () => {
    setFilters({ status: '', gender: '', involvement: '', trade: '' });
    setSearchKeyword("");
    setCurrentPage(1);
  };

  const quickFilters = [
    { label: 'All', value: '', icon: FiGrid },
    { label: 'Pending', value: 'pending', icon: FiClock },
    { label: 'Reviewing', value: 'reviewing', icon: FiEye },
    { label: 'Accepted', value: 'accepted', icon: FiCheckCircle },
    { label: 'Rejected', value: 'rejected', icon: FiXCircle },
  ];

  const cards = [
    { title: 'Total Applications', value: statistics?.total, icon: <FiUsers />, subtitle: 'All submissions' },
    { title: 'Pending', value: statistics?.pending, icon: <FiClock />, subtitle: 'Awaiting review' },
    { title: 'Reviewing', value: statistics?.reviewing, icon: <FiEye />, subtitle: 'In progress' },
    { title: 'Accepted', value: statistics?.accepted, icon: <FiCheckCircle />, subtitle: 'Approved' },
    { title: 'Rejected', value: statistics?.rejected, icon: <FiXCircle />, subtitle: 'Declined' },
  ];

  const exportData = applications.map(app => ({
    'Full Names': app.fullNames,
    'ID Number': app.idNumber,
    'Phone': app.contactPhone,
    'Email': app.email,
    'Education': app.highestEducation,
    'Trade': app.programmeChoices?.[0]?.trade || 'N/A',
    'Status': app.applicationStatus,
    'Submitted': new Date(app.submittedAt).toLocaleDateString()
  }));

  return (
    <>
      <GoogleFonts />
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="space-y-5 p-6 bg-slate-50 min-h-screen"
      >
        {/* Stats Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {cards.map((card, index) => (
            <StatCard key={index} {...card} />
          ))}
        </motion.div>

        {/* Quick Filters */}
        <motion.div variants={itemVariants} className="flex items-center gap-2 flex-wrap">
          {quickFilters.map((filter) => (
            <FilterChip
              key={filter.label}
              label={filter.label}
              icon={filter.icon}
              active={filters.status === filter.value}
              onClick={() => {
                handleFilterChange('status', filter.value);
                applyFilters();
              }}
            />
          ))}
          <button
            onClick={() => setShowFilters(!showFilters)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xxs font-medium bg-white text-slate-600 border border-slate-200 hover:bg-slate-50 ml-auto"
          >
            <FiFilter size={12} />
            Advanced
          </button>
        </motion.div>

        {/* Filter Panel */}
        <AnimatePresence>
          {showFilters && (
            <FilterPanel
              filters={filters}
              onFilterChange={handleFilterChange}
              onReset={resetFilters}
              onApply={applyFilters}
            />
          )}
        </AnimatePresence>

        {/* Search Bar & Actions */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 shadow-sm p-4">
          <div className="flex flex-col md:flex-row justify-between items-center gap-3">
            <div className="relative w-full md:w-80">
              <FiSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 text-slate-400" size={14} />
              <input
                type="text"
                placeholder="Search by name, ID, phone, or email..."
                value={searchKeyword}
                onChange={(e) => setSearchKeyword(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && fetchApplications()}
                className="pl-9 pr-3 text-slate-700 text-xs py-2.5 w-full bg-slate-50 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
              />
            </div>
            
            <div className="flex gap-2 w-full md:w-auto">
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

              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => fetchApplications()}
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
                  <Menu.Items className="absolute right-0 z-10 mt-2 w-44 origin-top-right rounded-lg bg-white shadow-xl border border-slate-200 focus:outline-none overflow-hidden">
                    <div className="py-1">
                      <Menu.Item>
                        {({ active }) => (
                          <CSVLink
                            data={exportData}
                            filename={`applications_export_${new Date().toISOString().split('T')[0]}.csv`}
                            className={`${
                              active ? 'bg-slate-50' : ''
                            } flex w-full items-center px-4 py-2.5 text-xs text-slate-700 transition-colors`}
                          >
                            <FaFileExport className="mr-3 text-teal-500" size={12} />
                            <span>Export All</span>
                          </CSVLink>
                        )}
                      </Menu.Item>
                    </div>
                  </Menu.Items>
                </Transition>
              </Menu>
            </div>
          </div>
        </motion.div>

        {/* Table/Grid View */}
        {viewMode === 'table' ? (
          <motion.div variants={itemVariants} className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-slate-200">
                <thead className="bg-slate-50">
                  <tr>
                    <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">Applicant</th>
                    <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">ID Number</th>
                    <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">Contact</th>
                    <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">Trade</th>
                    <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">Education</th>
                    <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">Submitted</th>
                    <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-slate-200">
                  <AnimatePresence>
                    {applications.map((app, idx) => (
                      <motion.tr
                        key={app._id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        transition={{ delay: idx * 0.02 }}
                        className="hover:bg-slate-50/80 transition-colors group"
                      >
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-2">
                            <div className="relative">
                              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white font-medium text-xs shadow-sm uppercase">
                                {app.fullNames.charAt(0)}
                              </div>
                            </div>
                            <div>
                              <div className="text-xs font-medium text-slate-800 capitalize">
                                {app.fullNames}
                              </div>
                              <div className="text-xxs text-slate-400">
                                {app.age} yrs, {app.gender}
                              </div>
                            </div>
                          </div>
                        </td>
                        
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-xs text-slate-600">{app.idNumber}</span>
                        </td>
                        
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex flex-col gap-0.5">
                            <div className="flex items-center gap-1">
                              <FiPhone className="text-slate-400" size={10} />
                              <span className="text-xs text-slate-600">{app.contactPhone}</span>
                            </div>
                            {app.email && (
                              <div className="flex items-center gap-1">
                                <FiMail className="text-slate-400" size={10} />
                                <span className="text-xxs text-slate-500 truncate max-w-[100px]">{app.email}</span>
                              </div>
                            )}
                          </div>
                        </td>
                        
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-md text-xxs font-medium">
                            {app.programmeChoices?.[0]?.trade || '-'}
                          </span>
                        </td>
                        
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-xs text-slate-600">{app.highestEducation || '-'}</span>
                        </td>
                        
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className="text-xs text-slate-600">{new Date(app.submittedAt).toLocaleDateString()}</span>
                        </td>
                        
                        <td className="px-4 py-3 whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-2 py-1 rounded-full text-xxs font-medium ${statusColors[app.applicationStatus]}`}>
                            {statusIcons[app.applicationStatus]}
                            {app.applicationStatus}
                          </span>
                        </td>
                        
                        <td className="px-4 py-3 whitespace-nowrap">
                          <div className="flex items-center gap-1">
                            <motion.button
                              whileHover={{ scale: 1.1 }}
                              whileTap={{ scale: 0.9 }}
                              onClick={() => { setSelectedApplication(app); setShowModal(true); }}
                              className="p-1.5 text-slate-400 hover:text-teal-600 rounded-md hover:bg-teal-50 transition-colors relative group"
                            >
                              <FiEye size={14} />
                              <span className="absolute -bottom-7 left-1/2 -translate-x-1/2 bg-slate-800 text-white text-xxs px-2 py-0.5 rounded opacity-0 group-hover:opacity-100 transition whitespace-nowrap">
                                View
                              </span>
                            </motion.button>
                          </div>
                        </td>
                      </motion.tr>
                    ))}
                  </AnimatePresence>
                  
                  {applications.length === 0 && (
                    <tr>
                      <td colSpan={8} className="px-4 py-8 text-center">
                        <div className="flex flex-col items-center justify-center">
                          <div className="w-16 h-16 bg-slate-100 rounded-xl flex items-center justify-center mb-3">
                            <FiUsers className="w-8 h-8 text-slate-400" />
                          </div>
                          <p className="text-xs text-slate-500 mb-3">No applications found matching your criteria.</p>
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
          <motion.div variants={itemVariants} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence>
              {applications.map((app, idx) => (
                <motion.div
                  key={app._id}
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  exit={{ opacity: 0, scale: 0.95 }}
                  transition={{ delay: idx * 0.03 }}
                  className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-lg transition-all group"
                >
                  <div className="flex items-start justify-between mb-3">
                    <div className="flex items-center gap-3">
                      <div className="relative">
                        <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white font-semibold text-base shadow-md">
                          {app.fullNames.charAt(0)}
                        </div>
                      </div>
                      <div>
                        <h4 className="text-sm font-semibold text-slate-800 capitalize">
                          {app.fullNames}
                        </h4>
                        <p className="text-xxs text-slate-400 mt-0.5">ID: {app.idNumber.slice(-6)}</p>
                      </div>
                    </div>
                    
                    <span className={`px-2 py-1 text-xxs font-medium rounded-md capitalize ${statusColors[app.applicationStatus]}`}>
                      {app.applicationStatus}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-3">
                    <div className="flex items-center gap-2 text-xs">
                      <FiPhone className="text-slate-400" size={12} />
                      <span className="text-slate-600">{app.contactPhone}</span>
                    </div>
                    {app.email && (
                      <div className="flex items-center gap-2 text-xs">
                        <FiMail className="text-slate-400" size={12} />
                        <span className="text-slate-600 truncate">{app.email}</span>
                      </div>
                    )}
                    <div className="flex items-center gap-2 text-xs">
                      <FiCalendar className="text-slate-400" size={12} />
                      <span className="text-slate-600">{new Date(app.submittedAt).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs">
                      <TbCertificate className="text-slate-400" size={12} />
                      <span className="text-slate-600 truncate">{app.programmeChoices?.[0]?.trade || 'No trade selected'}</span>
                    </div>
                  </div>
                  
                  <button
                    onClick={() => { setSelectedApplication(app); setShowModal(true); }}
                    className="w-full py-2 text-center text-xxs bg-teal-600 text-white rounded-lg hover:bg-teal-700 transition-colors shadow-sm"
                  >
                    View Details
                  </button>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
        )}

        {/* Pagination */}
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          itemsPerPage={itemsPerPage}
          totalItems={totalItems}
          onPageChange={setCurrentPage}
        />

        {/* Modal */}
        <AnimatePresence>
          {showModal && selectedApplication && (
            <ViewApplicationModal
              application={selectedApplication}
              onClose={() => setShowModal(false)}
              onStatusUpdate={updateApplicationStatus}
              actionLoading={actionLoading}
            />
          )}
        </AnimatePresence>
      </motion.div>
    </>
  );
};

export default HRRecruitmentDashboard;