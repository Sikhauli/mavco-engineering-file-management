import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FiTrash2,
  FiEye,
  FiDownload,
  FiFile,
  FiChevronLeft,
  FiChevronRight,
  FiMoreHorizontal,
  FiChevronsLeft,
  FiChevronsRight,
  FiRefreshCw,
  FiExternalLink,
  FiSearch,
  FiFilter
} from 'react-icons/fi';
import {
  FaFilePdf,
  FaFileWord,
  FaFileExcel,
  FaFilePowerpoint,
  FaFileImage,
  FaFileAlt,
  FaFileArchive,
  FaGoogleDrive,
  FaRegFilePdf,
  FaRegFileWord,
  FaRegFileExcel
} from 'react-icons/fa';
import { BsFileEarmarkPdf, BsFileEarmarkWord, BsFileEarmarkExcel, BsFileEarmarkImage } from 'react-icons/bs';

import {
  API,
  UPLOAD_ENDPOINTS,
  getAxiosError,
  getFileType
} from "../../helpers/constants";

import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03
    }
  }
};

const rowVariants = {
  hidden: { opacity: 0, y: 5 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2
    }
  }
};

const getFileIcon = (fileName, isGoogleDoc = false) => {
  if (isGoogleDoc) {
    return <FaGoogleDrive className="text-blue-500 w-5 h-5" />;
  }
  
  const extension = fileName?.split('.').pop().toLowerCase();
  switch(extension) {
    case 'pdf': return <FaFilePdf className="text-red-500 w-5 h-5" />;
    case 'doc':
    case 'docx': return <FaFileWord className="text-blue-600 w-5 h-5" />;
    case 'xls':
    case 'xlsx': return <FaFileExcel className="text-green-600 w-5 h-5" />;
    case 'ppt':
    case 'pptx': return <FaFilePowerpoint className="text-orange-500 w-5 h-5" />;
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif': 
    case 'svg': return <FaFileImage className="text-purple-500 w-5 h-5" />;
    case 'zip':
    case 'rar':
    case '7z': 
    case 'tar':
    case 'gz': return <FaFileArchive className="text-yellow-500 w-5 h-5" />;
    case 'txt':
    case 'csv':
    case 'json':
    case 'xml': return <FaFileAlt className="text-gray-500 w-5 h-5" />;
    default: return <FiFile className="text-gray-400 w-5 h-5" />;
  }
};

const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

// Status Badge Component
const StatusBadge = ({ status }) => {
  const config = {
    OPEN: { bg: 'bg-green-50', text: 'text-green-700', border: 'border-green-200', dot: 'bg-green-500' },
    CLOSED: { bg: 'bg-gray-50', text: 'text-gray-700', border: 'border-gray-200', dot: 'bg-gray-500' },
    PENDING: { bg: 'bg-yellow-50', text: 'text-yellow-700', border: 'border-yellow-200', dot: 'bg-yellow-500' },
    APPROVED: { bg: 'bg-blue-50', text: 'text-blue-700', border: 'border-blue-200', dot: 'bg-blue-500' },
    REJECTED: { bg: 'bg-red-50', text: 'text-red-700', border: 'border-red-200', dot: 'bg-red-500' }
  };

  const { bg, text, border, dot } = config[status] || config.OPEN;

  return (
    <span className={`inline-flex items-center gap-1.5 px-2 py-1 rounded-full border text-xxs font-medium ${bg} ${text} ${border}`}>
      <span className={`w-1.5 h-1.5 rounded-full ${dot}`} />
      {status}
    </span>
  );
};

// Type Badge Component
const TypeBadge = ({ type, isGoogleDoc }) => {
  if (isGoogleDoc) {
    return (
      <span className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded-full text-xxs font-medium border border-blue-200">
        <FaGoogleDrive className="w-2.5 h-2.5" />
        Google Doc
      </span>
    );
  }

  const colors = {
    PDF: 'bg-red-50 text-red-700 border-red-200',
    DOC: 'bg-blue-50 text-blue-700 border-blue-200',
    XLS: 'bg-green-50 text-green-700 border-green-200',
    PPT: 'bg-orange-50 text-orange-700 border-orange-200',
    IMAGE: 'bg-purple-50 text-purple-700 border-purple-200',
    ZIP: 'bg-yellow-50 text-yellow-700 border-yellow-200',
    TXT: 'bg-gray-50 text-gray-700 border-gray-200'
  };

  const colorKey = type === 'PDF' ? 'PDF' :
                   type.startsWith('DOC') ? 'DOC' :
                   type.startsWith('XLS') ? 'XLS' :
                   type.startsWith('PPT') ? 'PPT' :
                   ['JPG', 'JPEG', 'PNG', 'GIF'].includes(type) ? 'IMAGE' :
                   ['ZIP', 'RAR', '7Z'].includes(type) ? 'ZIP' : 'TXT';

  return (
    <span className={`inline-flex items-center px-2 py-1 rounded-full text-xxs font-medium border ${colors[colorKey]}`}>
      {type}
    </span>
  );
};

const DocumentTable = ({ documents, fetchFiles }) => {

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'originalFileName', direction: 'asc' });
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [showFilters, setShowFilters] = useState(false);

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const handleSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const sortedDocuments = [...documents].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  const filteredDocuments = sortedDocuments.filter((doc) => {
    const editorName = doc.editor ? `${doc.editor.firstName} ${doc.editor.lastName}`.toLowerCase() : '';
    const matchesSearch = searchText === '' ||
                         doc.originalFileName.toLowerCase().includes(searchText.toLowerCase()) ||
                         editorName.includes(searchText.toLowerCase());
    
    const matchesStatus = statusFilter === 'ALL' || doc.status === statusFilter;
    
    const matchesType = typeFilter === 'ALL' || 
                       (typeFilter === 'GOOGLE_DOC' && doc.isGoogleDoc) || 
                       (typeFilter === 'REGULAR' && !doc.isGoogleDoc);
    
    return matchesSearch && matchesStatus && matchesType;
  });

  // Pagination logic
  const totalItems = filteredDocuments.length;
  const totalPages = Math.ceil(totalItems / itemsPerPage);
  const currentItems = filteredDocuments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  const getPreviewUrl = (originalFileName, viewUrl) => {
    if (!originalFileName) return viewUrl;
    
    const fileExt = originalFileName.split('.').pop().toLowerCase();
    const officeExts = ['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx'];
  
    if (officeExts.includes(fileExt)) {
      return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(viewUrl)}`;
    }
  
    return viewUrl;
  };

  const handleDownload = (url, filename) => {
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      console.warn('Download not available in current environment');
      window.open(url, '_blank');
    }
  };

  const deleteFile = (id) => {
    confirmAlert({
      title: "Delete Document",
      message: "Are you sure you want to delete this document?",
      buttons: [
        {
          label: "Confirm",
          onClick: () => {
            dispatch(showLoading());
            API.delete(`${UPLOAD_ENDPOINTS.delete}${id}`)
              .then(() => {
                enqueueSnackbar("Document deleted successfully!", {
                  variant: "success",
                });
                fetchFiles();
              })
              .catch((error) => {
                enqueueSnackbar(getAxiosError(error), { variant: "error" });
              })
              .finally(() => {
                dispatch(hideLoading());
              });
          },
        },
        {
          label: "Cancel",
          onClick: () => {},
        },
      ],
    });
  };

  const renderPagination = () => {
    if (totalItems <= 0) return null;

    const maxVisiblePages = 5;
    let startPage, endPage;

    if (totalPages <= maxVisiblePages) {
      startPage = 1;
      endPage = totalPages;
    } else {
      const maxPagesBeforeCurrent = Math.floor(maxVisiblePages / 2);
      const maxPagesAfterCurrent = Math.ceil(maxVisiblePages / 2) - 1;
      
      if (currentPage <= maxPagesBeforeCurrent) {
        startPage = 1;
        endPage = maxVisiblePages;
      } else if (currentPage + maxPagesAfterCurrent >= totalPages) {
        startPage = totalPages - maxVisiblePages + 1;
        endPage = totalPages;
      } else {
        startPage = currentPage - maxPagesBeforeCurrent;
        endPage = currentPage + maxPagesAfterCurrent;
      }
    }

    const pages = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);

    return (
      <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200">
        <div className="flex-1 flex justify-between sm:hidden">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className={`relative inline-flex items-center px-3 py-1.5 border border-gray-300 text-xxs font-medium rounded-lg ${
              currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Previous
          </button>
          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className={`ml-3 relative inline-flex items-center px-3 py-1.5 border border-gray-300 text-xxs font-medium rounded-lg ${
              currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Next
          </button>
        </div>
        
        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p className="text-xxs text-gray-600">
              Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
              <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of{' '}
              <span className="font-medium">{totalItems}</span> documents
            </p>
          </div>
          
          <div className="flex items-center gap-3">
            <div className="flex items-center gap-1">
              <label htmlFor="rows-per-page" className="text-xxs text-gray-500">Rows:</label>
              <select
                id="rows-per-page"
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-gray-200 text-gray-700 py-1 pl-2 pr-6 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 text-xxs bg-gray-50"
              >
                {[5, 10, 25, 50].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
            
            <nav className="flex items-center gap-0.5" aria-label="Pagination">
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition-colors"
                title="First Page"
              >
                <FiChevronsLeft className="h-3.5 w-3.5" />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition-colors"
                title="Previous"
              >
                <FiChevronLeft className="h-3.5 w-3.5" />
              </motion.button>

              {startPage > 1 && (
                <span className="px-2 py-1 text-gray-400">
                  <FiMoreHorizontal className="h-3.5 w-3.5" />
                </span>
              )}
              
              {pages.map((page) => (
                <motion.button
                  key={page}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentPage(page)}
                  className={`min-w-[28px] h-7 flex items-center justify-center rounded-lg text-xxs font-medium transition-colors ${
                    currentPage === page
                      ? 'bg-green-500 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {page}
                </motion.button>
              ))}
              
              {endPage < totalPages && (
                <span className="px-2 py-1 text-gray-400">
                  <FiMoreHorizontal className="h-3.5 w-3.5" />
                </span>
              )}
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition-colors"
                title="Next"
              >
                <FiChevronRight className="h-3.5 w-3.5" />
              </motion.button>
              
              <motion.button
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 hover:bg-gray-100 disabled:opacity-40 transition-colors"
                title="Last Page"
              >
                <FiChevronsRight className="h-3.5 w-3.5" />
              </motion.button>
            </nav>
          </div>
        </div>
      </div>
    );
  };

  const renderSearchFilter = () => (
    <div className="px-4 py-3 bg-gray-50/80 border-b border-gray-200">
      <div className="flex flex-col gap-3">
        {/* Search Row */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <div className="absolute inset-y-0 left-0 pl-2.5 flex items-center pointer-events-none">
              <FiSearch className="h-3.5 w-3.5 text-gray-400" />
            </div>
            <input
              type="text"
              placeholder="Search files or editors..."
              className="pl-8 pr-3 py-2 text-xs w-full bg-white border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
            />
            {searchText && (
              <button
                onClick={() => setSearchText('')}
                className="absolute inset-y-0 right-0 pr-2.5 flex items-center text-gray-400 hover:text-gray-600"
              >
                <span className="text-xxs">✕</span>
              </button>
            )}
          </div>
          
          <motion.button
            whileHover={{ rotate: 180 }}
            whileTap={{ scale: 0.95 }}
            onClick={fetchFiles}
            className="p-2 text-gray-400 hover:text-yellow-500 hover:bg-yellow-50 rounded-lg transition-colors"
            title="Refresh"
          >
            <FiRefreshCw className="h-3.5 w-3.5" />
          </motion.button>

          <motion.button
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowFilters(!showFilters)}
            className={`p-2 rounded-lg transition-colors ${
              showFilters ? 'bg-green-50 text-green-600' : 'text-gray-400 hover:text-gray-600 hover:bg-gray-100'
            }`}
            title="Toggle Filters"
          >
            <FiFilter className="h-3.5 w-3.5" />
          </motion.button>
        </div>

        {/* Filter Row - Animated */}
        <AnimatePresence>
          {showFilters && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="overflow-hidden"
            >
              <div className="flex flex-wrap items-center gap-3 pt-2">
                <div className="flex items-center gap-2">
                  <label className="text-xxs text-gray-500 font-medium">Status:</label>
                  <select
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    className="border border-gray-200 text-gray-700 py-1.5 pl-2 pr-7 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 text-xxs bg-white"
                  >
                    <option value="ALL">All Statuses</option>
                    <option value="OPEN">Open</option>
                    <option value="CLOSED">Closed</option>
                  </select>
                </div>
                
                <div className="flex items-center gap-2">
                  <label className="text-xxs text-gray-500 font-medium">Type:</label>
                  <select
                    value={typeFilter}
                    onChange={(e) => setTypeFilter(e.target.value)}
                    className="border border-gray-200 text-gray-700 py-1.5 pl-2 pr-7 rounded-lg focus:ring-2 focus:ring-green-500/20 focus:border-green-500 text-xxs bg-white"
                  >
                    <option value="ALL">All Types</option>
                    <option value="REGULAR">Regular Files</option>
                    <option value="GOOGLE_DOC">Google Docs</option>
                  </select>
                </div>

                {/* Active Filters */}
                {(statusFilter !== 'ALL' || typeFilter !== 'ALL') && (
                  <div className="flex items-center gap-1 ml-auto">
                    <span className="text-xxs text-gray-400">Active filters:</span>
                    {statusFilter !== 'ALL' && (
                      <span className="px-2 py-0.5 bg-green-50 text-green-700 rounded-full text-xxs border border-green-200">
                        {statusFilter}
                      </span>
                    )}
                    {typeFilter !== 'ALL' && (
                      <span className="px-2 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xxs border border-blue-200">
                        {typeFilter === 'GOOGLE_DOC' ? 'Google Docs' : 'Regular'}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );

  // return (
  //   <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
  //     {renderSearchFilter()}
      
  //     <div className="w-full overflow-x-auto">
  //       <table className="min-w-full divide-y divide-gray-200">
  //         <thead className="bg-gray-50">
  //           <tr>
  //             {['originalFileName', 'status', 'editor', 'updatedAt'].map((key) => {
  //               const labelMap = {
  //                 originalFileName: 'File Name',
  //                 status: 'Status',
  //                 editor: 'Edited By',
  //                 updatedAt: 'Last Update',
  //               };
  //               return (
  //                 <th
  //                   key={key}
  //                   scope="col"
  //                   className="px-4 py-3 text-left text-xxs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100/80 transition-colors"
  //                   onClick={() => handleSort(key)}
  //                 >
  //                   <div className="flex items-center gap-1">
  //                     {labelMap[key]}
  //                     {sortConfig.key === key && (
  //                       <span className="text-gray-400">
  //                         {sortConfig.direction === 'asc' ? '↑' : '↓'}
  //                       </span>
  //                     )}
  //                   </div>
  //                 </th>
  //               );
  //             })}
  //             <th scope="col" className="px-4 py-3 text-right text-xxs font-medium text-gray-500 uppercase tracking-wider">
  //               Actions
  //             </th>
  //           </tr>
  //         </thead>
          
  //         <tbody className="bg-white divide-y divide-gray-200">
  //           {currentItems.length > 0 ? (
  //             <motion.tbody
  //               variants={containerVariants}
  //               initial="hidden"
  //               animate="visible"
  //             >
  //               {currentItems.map((doc) => (
  //                 <motion.tr
  //                   key={doc._id}
  //                   variants={rowVariants}
  //                   className="hover:bg-gray-50/80 transition-colors group"
  //                 >
  //                   <td className="px-4 py-3 whitespace-nowrap">
  //                     <div className="flex items-center gap-3">
  //                       <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-gray-50 rounded-lg group-hover:bg-white transition-colors">
  //                         {getFileIcon(doc.originalFileName, doc.isGoogleDoc)}
  //                       </div>
  //                       <div className="min-w-0">
  //                         <div className="flex items-center gap-2">
  //                           <span className="text-xs font-medium text-gray-900 truncate max-w-[200px]">
  //                             {doc.originalFileName}
  //                           </span>
  //                           {doc.isGoogleDoc && (
  //                             <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xxs font-medium border border-blue-200">
  //                               GD
  //                             </span>
  //                           )}
  //                         </div>
  //                         <div className="text-xxs text-gray-400">
  //                           {doc.isGoogleDoc ? 'Google Doc' : (doc.originalFileName?.split('.').pop().toUpperCase() || 'FILE')}
  //                         </div>
  //                       </div>
  //                     </div>
  //                   </td>
                    
  //                   <td className="px-4 py-3 whitespace-nowrap">
  //                     <StatusBadge status={doc.status} />
  //                   </td>
                    
  //                   <td className="px-4 py-3 whitespace-nowrap">
  //                     <div className="text-xs text-gray-700">
  //                       {doc.editor ? `${doc.editor.firstName} ${doc.editor.lastName}` : 'Unknown'}
  //                     </div>
  //                   </td>
                    
  //                   <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">
  //                     {formatDate(doc.updatedAt)}
  //                   </td>
                    
  //                   <td className="px-4 py-3 whitespace-nowrap text-right">
  //                     <div className="flex justify-end items-center gap-1">
  //                       <motion.button
  //                         whileHover={{ scale: 1.1 }}
  //                         whileTap={{ scale: 0.95 }}
  //                         onClick={() => deleteFile(doc._id)} 
  //                         className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors" 
  //                         title="Delete"
  //                       >
  //                         <FiTrash2 className="h-3.5 w-3.5" />
  //                       </motion.button>
                        
  //                       {doc.isGoogleDoc ? (
  //                         <motion.button
  //                           whileHover={{ scale: 1.1 }}
  //                           whileTap={{ scale: 0.95 }}
  //                           onClick={() => window.open(doc.googleDocUrl, '_blank')} 
  //                           className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" 
  //                           title="Open Google Doc"
  //                         >
  //                           <FiExternalLink className="h-3.5 w-3.5" />
  //                         </motion.button>
  //                       ) : (
  //                         <>
  //                           <motion.button
  //                             whileHover={{ scale: 1.1 }}
  //                             whileTap={{ scale: 0.95 }}
  //                             onClick={() => window.open(getPreviewUrl(doc.originalFileName, doc.viewUrl), '_blank')} 
  //                             className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors" 
  //                             title="Preview"
  //                           >
  //                             <FiEye className="h-3.5 w-3.5" />
  //                           </motion.button>
                            
  //                           <motion.button
  //                             whileHover={{ scale: 1.1 }}
  //                             whileTap={{ scale: 0.95 }}
  //                             onClick={() => handleDownload(doc.downloadUrl, doc.originalFileName)} 
  //                             className="p-1.5 text-gray-400 hover:text-green-500 hover:bg-green-50 rounded-lg transition-colors" 
  //                             title="Download"
  //                           >
  //                             <FiDownload className="h-3.5 w-3.5" />
  //                           </motion.button>
  //                         </>
  //                       )}
  //                     </div>
  //                   </td>
  //                 </motion.tr>
  //               ))}
  //             </motion.tbody>
  //           ) : (
  //             <tr>
  //               <td colSpan="5" className="px-4 py-8 text-center">
  //                 <motion.div 
  //                   initial={{ opacity: 0, scale: 0.95 }}
  //                   animate={{ opacity: 1, scale: 1 }}
  //                   className="flex flex-col items-center justify-center text-gray-400"
  //                 >
  //                   <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center mb-3">
  //                     <FiFile className="h-6 w-6 text-gray-400" />
  //                   </div>
  //                   <p className="text-xs font-medium text-gray-600">No documents found</p>
  //                   <p className="text-xxs text-gray-400 mt-1">
  //                     {searchText || statusFilter !== 'ALL' || typeFilter !== 'ALL' 
  //                       ? 'Try adjusting your filters' 
  //                       : 'Upload a document to get started'}
  //                   </p>
  //                 </motion.div>
  //               </td>
  //             </tr>
  //           )}
  //         </tbody>
  //       </table>
  //     </div>
      
  //     {renderPagination()}
  //   </div>
  // );


  return (
    <div className="w-full bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
      {renderSearchFilter()}
  
      <div className="w-full overflow-x-auto">
        <table className="w-full table-auto divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {['originalFileName', 'status', 'editor', 'updatedAt'].map((key) => {
                const labelMap = {
                  originalFileName: 'File Name',
                  status: 'Status',
                  editor: 'Edited By',
                  updatedAt: 'Last Update',
                };
                return (
                  <th
                    key={key}
                    scope="col"
                    className="px-4 py-3 text-left text-xxs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100/80 transition-colors"
                    onClick={() => handleSort(key)}
                  >
                    <div className="flex items-center gap-1">
                      {labelMap[key]}
                      {sortConfig.key === key && (
                        <span className="text-gray-400">
                          {sortConfig.direction === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
              <th className="px-4 py-3 text-right text-xxs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
  
          {/* ✅ FIXED: Proper motion.tbody (no nested tbody) */}
          <motion.tbody
            className="bg-white divide-y divide-gray-200"
            variants={containerVariants}
            initial="hidden"
            animate="visible"
          >
            {currentItems.length > 0 ? (
              currentItems.map((doc) => (
                <motion.tr
                  key={doc._id}
                  variants={rowVariants}
                  className="hover:bg-gray-50/80 transition-colors group"
                >
                  {/* File Name */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="flex items-center gap-3">
                      <div className="flex-shrink-0 w-8 h-8 flex items-center justify-center bg-gray-50 rounded-lg group-hover:bg-white transition-colors">
                        {getFileIcon(doc.originalFileName, doc.isGoogleDoc)}
                      </div>
  
                      <div className="min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-xs font-medium text-gray-900 truncate max-w-[200px]">
                            {doc.originalFileName}
                          </span>
                          {doc.isGoogleDoc && (
                            <span className="px-1.5 py-0.5 bg-blue-50 text-blue-700 rounded-full text-xxs font-medium border border-blue-200">
                              GD
                            </span>
                          )}
                        </div>
  
                        <div className="text-xxs text-gray-400">
                          {doc.isGoogleDoc
                            ? 'Google Doc'
                            : (doc.originalFileName?.split('.').pop()?.toUpperCase() || 'FILE')}
                        </div>
                      </div>
                    </div>
                  </td>
  
                  {/* Status */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <StatusBadge status={doc.status} />
                  </td>
  
                  {/* Editor */}
                  <td className="px-4 py-3 whitespace-nowrap">
                    <div className="text-xs text-gray-700">
                      {doc.editor
                        ? `${doc.editor.firstName} ${doc.editor.lastName}`
                        : 'Unknown'}
                    </div>
                  </td>
  
                  {/* Updated At */}
                  <td className="px-4 py-3 whitespace-nowrap text-xs text-gray-500">
                    {formatDate(doc.updatedAt)}
                  </td>
  
                  {/* Actions */}
                  <td className="px-4 py-3 whitespace-nowrap text-right">
                    <div className="flex justify-end items-center gap-1">
                      <motion.button
                        whileHover={{ scale: 1.1 }}
                        whileTap={{ scale: 0.95 }}
                        onClick={() => deleteFile(doc._id)}
                        className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 rounded-lg transition-colors"
                      >
                        <FiTrash2 className="h-3.5 w-3.5" />
                      </motion.button>
  
                      {doc.isGoogleDoc ? (
                        <motion.button
                          whileHover={{ scale: 1.1 }}
                          whileTap={{ scale: 0.95 }}
                          onClick={() => window.open(doc.googleDocUrl, '_blank')}
                          className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                        >
                          <FiExternalLink className="h-3.5 w-3.5" />
                        </motion.button>
                      ) : (
                        <>
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() =>
                              window.open(
                                getPreviewUrl(doc.originalFileName, doc.viewUrl),
                                '_blank'
                              )
                            }
                            className="p-1.5 text-gray-400 hover:text-blue-500 hover:bg-blue-50 rounded-lg transition-colors"
                          >
                            <FiEye className="h-3.5 w-3.5" />
                          </motion.button>
  
                          <motion.button
                            whileHover={{ scale: 1.1 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() =>
                              handleDownload(doc.downloadUrl, doc.originalFileName)
                            }
                            className="p-1.5 text-gray-400 hover:text-green-500 hover:bg-green-50 rounded-lg transition-colors"
                          >
                            <FiDownload className="h-3.5 w-3.5" />
                          </motion.button>
                        </>
                      )}
                    </div>
                  </td>
                </motion.tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="px-4 py-8 text-center">
                  <div className="flex flex-col items-center justify-center text-gray-400">
                    <FiFile className="h-6 w-6 mb-3" />
                    <p className="text-xs font-medium text-gray-600">
                      No documents found
                    </p>
                    <p className="text-xxs text-gray-400 mt-1">
                      {searchText || statusFilter !== 'ALL' || typeFilter !== 'ALL'
                        ? 'Try adjusting your filters'
                        : 'Upload a document to get started'}
                    </p>
                  </div>
                </td>
              </tr>
            )}
          </motion.tbody>
        </table>
      </div>
  
      {renderPagination()}
    </div>
  );
  
};

export default DocumentTable;