// import React, { useState } from 'react';
// import {
//   FiTrash2,
//   FiEye,
//   FiDownload,
//   FiFile,
//   FiChevronLeft,
//   FiChevronRight,
//   FiMoreHorizontal,
//   FiChevronsLeft,
//   FiChevronsRight,
//   FiRefreshCw
// } from 'react-icons/fi';
// import {
//   FaFilePdf,
//   FaFileWord,
//   FaFileExcel,
//   FaFilePowerpoint,
//   FaFileImage,
//   FaFileAlt,
//   FaFileArchive
// } from 'react-icons/fa';

// import {
//   API,
//   UPLOAD_ENDPOINTS,
//   getAxiosError,
//   getFileType
// } from "../../helpers/constants";

// import { confirmAlert } from "react-confirm-alert";
// import "react-confirm-alert/src/react-confirm-alert.css";

// import { useDispatch, useSelector } from "react-redux";
// import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
// import { useSnackbar } from "notistack";

// const getFileIcon = (fileName) => {
//   const extension = fileName.split('.').pop().toLowerCase();
//   switch(extension) {
//     case 'pdf': return <FaFilePdf className="text-red-500 text-xl" />;
//     case 'doc':
//     case 'docx': return <FaFileWord className="text-blue-600 text-xl" />;
//     case 'xls':
//     case 'xlsx': return <FaFileExcel className="text-green-600 text-xl" />;
//     case 'ppt':
//     case 'pptx': return <FaFilePowerpoint className="text-orange-500 text-xl" />;
//     case 'jpg':
//     case 'jpeg':
//     case 'png':
//     case 'gif': return <FaFileImage className="text-purple-500 text-xl" />;
//     case 'zip':
//     case 'rar':
//     case '7z': return <FaFileArchive className="text-yellow-500 text-xl" />;
//     case 'txt':
//     case 'csv': return <FaFileAlt className="text-gray-500 text-xl" />;
//     default: return <FiFile className="text-gray-400 text-xl" />;
//   }
// };

// const formatDate = (dateString) => {
//   const options = { year: 'numeric', month: 'short', day: 'numeric' };
//   return new Date(dateString).toLocaleDateString(undefined, options);
// };

// const DocumentTable = ({ documents, fetchFiles }) => {

//   const [currentPage, setCurrentPage] = useState(1);
//   const [itemsPerPage, setItemsPerPage] = useState(10);
//   const [sortConfig, setSortConfig] = useState({ key: 'originalFileName', direction: 'asc' });
//   const [statusFilter, setStatusFilter] = useState('ALL');
//   const [searchText, setSearchText] = useState('');

//   const { enqueueSnackbar } = useSnackbar();
//   const dispatch = useDispatch();

//   const handleSort = (key) => {
//     let direction = 'asc';
//     if (sortConfig.key === key && sortConfig.direction === 'asc') {
//       direction = 'desc';
//     }
//     setSortConfig({ key, direction });
//   };

//   const sortedDocuments = [...documents].sort((a, b) => {
//     if (a[sortConfig.key] < b[sortConfig.key]) {
//       return sortConfig.direction === 'asc' ? -1 : 1;
//     }
//     if (a[sortConfig.key] > b[sortConfig.key]) {
//       return sortConfig.direction === 'asc' ? 1 : -1;
//     }
//     return 0;
//   });

//   const filteredDocuments = sortedDocuments.filter((doc) => {
//     const matchesSearch = doc.originalFileName.toLowerCase().includes(searchText.toLowerCase()) ||
//                          (doc.editor && `${doc.editor.firstName} ${doc.editor.lastName}`.toLowerCase().includes(searchText.toLowerCase()));
//     const matchesStatus = statusFilter === 'ALL' || doc.status === statusFilter;
//     return matchesSearch && matchesStatus;
//   });

//   // Pagination logic
//   const totalItems = filteredDocuments.length;
//   const totalPages = Math.ceil(totalItems / itemsPerPage);
//   const currentItems = filteredDocuments.slice(
//     (currentPage - 1) * itemsPerPage,
//     currentPage * itemsPerPage
//   );

//   const handleDownload = (url, filename) => {
//     if (typeof window !== 'undefined' && typeof document !== 'undefined') {
//       const link = document.createElement('a');
//       link.href = url;
//       link.download = filename;
//       document.body.appendChild(link);
//       link.click();
//       document.body.removeChild(link);
//     } else {
//       console.warn('Download not available in current environment');
//       window.open(url, '_blank');
//     }
//   };

//   const deleteFile = (id) => {
//     confirmAlert({
//       title: "DELETE FILE",
//       message: "Are you sure you want to delete this file?",
//       buttons: [
//         {
//           label: "Confirm",
//           onClick: () => {
//             dispatch(showLoading());
//             API.delete(`${UPLOAD_ENDPOINTS.delete}${id}`)
//               .then(() => {
//                 enqueueSnackbar("File deleted successfully!", {
//                   variant: "success",
//                 });
//                 fetchFiles();
//               })
//               .catch((error) => {
//                 enqueueSnackbar(getAxiosError(error), { variant: "error" });
//               })
//               .finally(() => {
//                 dispatch(hideLoading());
//               });
//           },
//         },
//         {
//           label: "Cancel",
//           onClick: () => {},
//         },
//       ],
//     });
//   };

//   const renderPagination = () => {
//     if (totalItems <= 0) return null;

//     const maxVisiblePages = 5;
//     let startPage, endPage;

//     if (totalPages <= maxVisiblePages) {
//       startPage = 1;
//       endPage = totalPages;
//     } else {
//       const maxPagesBeforeCurrent = Math.floor(maxVisiblePages / 2);
//       const maxPagesAfterCurrent = Math.ceil(maxVisiblePages / 2) - 1;
      
//       if (currentPage <= maxPagesBeforeCurrent) {
//         startPage = 1;
//         endPage = maxVisiblePages;
//       } else if (currentPage + maxPagesAfterCurrent >= totalPages) {
//         startPage = totalPages - maxVisiblePages + 1;
//         endPage = totalPages;
//       } else {
//         startPage = currentPage - maxPagesBeforeCurrent;
//         endPage = currentPage + maxPagesAfterCurrent;
//       }
//     }

//     const pages = Array.from({ length: endPage - startPage + 1 }, (_, i) => startPage + i);

//     return (
//       <div className="flex items-center justify-between px-6 py-4 bg-white border-t border-gray-200">
//         <div className="flex-1 flex justify-between sm:hidden">
//           <button
//             onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
//             disabled={currentPage === 1}
//             className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg ${
//               currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'
//             }`}
//           >
//             Previous
//           </button>
//           <button
//             onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
//             disabled={currentPage === totalPages}
//             className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg ${
//               currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'
//             }`}
//           >
//             Next
//           </button>
//         </div>
        
//         <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
//           <div>
//             <p className="text-sm text-gray-700">
//               Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
//               <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of{' '}
//               <span className="font-medium">{totalItems}</span> documents
//             </p>
//           </div>
          
//           <div className="flex items-center space-x-4">
//             <div className="flex items-center">
//               <label htmlFor="rows-per-page" className="text-sm text-gray-700 mr-2">Rows:</label>
//               <select
//                 id="rows-per-page"
//                 value={itemsPerPage}
//                 onChange={(e) => {
//                   setItemsPerPage(Number(e.target.value));
//                   setCurrentPage(1);
//                 }}
//                 className="border border-gray-300 text-gray-700 py-1 pl-2 pr-8 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
//               >
//                 {[5, 10, 25, 50].map((size) => (
//                   <option key={size} value={size}>
//                     {size}
//                   </option>
//                 ))}
//               </select>
//             </div>
            
//             <nav className="flex items-center space-x-1" aria-label="Pagination">
//               <button
//                 onClick={() => setCurrentPage(1)}
//                 disabled={currentPage === 1}
//                 className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40 transition-colors"
//                 title="First Page"
//               >
//                 <FiChevronsLeft className="h-4 w-4" />
//               </button>
              
//               <button
//                 onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
//                 disabled={currentPage === 1}
//                 className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40 transition-colors"
//                 title="Previous"
//               >
//                 <FiChevronLeft className="h-4 w-4" />
//               </button>

//               {startPage > 1 && (
//                 <span className="px-3 py-1 text-gray-400">
//                   <FiMoreHorizontal className="h-4 w-4" />
//                 </span>
//               )}
              
//               {pages.map((page) => (
//                 <button
//                   key={page}
//                   onClick={() => setCurrentPage(page)}
//                   className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
//                     currentPage === page
//                       ? 'bg-green-500 text-white shadow-sm'
//                       : 'text-gray-600 hover:bg-gray-100'
//                   }`}
//                 >
//                   {page}
//                 </button>
//               ))}
              
//               {endPage < totalPages && (
//                 <span className="px-3 py-1 text-gray-400">
//                   <FiMoreHorizontal className="h-4 w-4" />
//                 </span>
//               )}
              
//               <button
//                 onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
//                 disabled={currentPage === totalPages}
//                 className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40 transition-colors"
//                 title="Next"
//               >
//                 <FiChevronRight className="h-4 w-4" />
//               </button>
              
//               <button
//                 onClick={() => setCurrentPage(totalPages)}
//                 disabled={currentPage === totalPages}
//                 className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40 transition-colors"
//                 title="Last Page"
//               >
//                 <FiChevronsRight className="h-4 w-4" />
//               </button>
//             </nav>
//           </div>
//         </div>
//       </div>
//     );
//   };

//   const renderSearchFilter = () => (
//     <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
//       <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
//        <div className='flex'> 
//         <div className="relative w-full sm:w-64">
//           <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
//             <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
//               <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
//             </svg>
//           </div>
//           <input
//             type="text"
//             placeholder="Search files or editors..."
//             className="pl-8 pr-3 text-gray-700 text-xs py-2 w-full bg-white rounded border border-gray-200 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
//             value={searchText}
//             onChange={(e) => setSearchText(e.target.value)}
//           />
       
//         </div>
//         <button
//             onClick={fetchFiles}
//             className="ml-2 p-2 text-gray-500 hover:text-yellow-500"
//             title="Refresh"
//         >
//             <FiRefreshCw />
//         </button>
//        </div>

//         <div className="flex items-center space-x-4">
//           <label className="text-sm text-gray-700">Status:</label>
//           <select
//             value={statusFilter}
//             onChange={(e) => setStatusFilter(e.target.value)}
//             className="border border-gray-300 text-gray-700 py-1 pl-2 pr-8 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
//           >
//             <option value="ALL">All Statuses</option>
//             <option value="OPEN">Open</option>
//             <option value="CLOSED">Closed</option>
//           </select>
//         </div>
//       </div>
//     </div>
//   );

//   return (
//     <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
//           {renderSearchFilter()}
//       <div className="w-full overflow-x-auto">
//         <table className="min-w-full divide-y divide-gray-200">
//           <thead className="bg-gray-50">
//             <tr>
//               {['originalFileName', 'status', 'editor', 'updatedAt'].map((key) => {
//                 const labelMap = {
//                   originalFileName: 'File Name',
//                   status: 'Status',
//                   editor: 'Edited By',
//                   updatedAt: 'Last Update',
//                 };
//                 return (
//                   <th
//                     key={key}
//                     scope="col"
//                     className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
//                     onClick={() => handleSort(key)}
//                   >
//                     <div className="flex items-center">
//                       {labelMap[key]}
//                       {sortConfig.key === key && (
//                         <span className="ml-1.5 text-gray-400">
//                           {sortConfig.direction === 'asc' ? '↑' : '↓'}
//                         </span>
//                       )}
//                     </div>
//                   </th>
//                 );
//               })}
//               <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
//                 Actions
//               </th>
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200">
//             {currentItems.length > 0 ? (
//               currentItems.map((doc) => (
//                 <tr key={doc._id} className="hover:bg-gray-50 transition-colors">
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <div className="flex items-center">
//                       <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center">
//                         {getFileIcon(doc.originalFileName)}
//                       </div>
//                       <div className="ml-4">
//                         <div className="text-sm font-medium text-gray-900 truncate max-w-[240px]">
//                           {doc.originalFileName}
//                         </div>
//                         <div className="text-xs text-gray-500">
//                           {doc.originalFileName.split('.').pop().toUpperCase()}
//                         </div>
//                       </div>
//                     </div>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
//                       ${doc.status === 'OPEN' 
//                         ? 'bg-green-100 text-green-800' 
//                         : 'bg-gray-100 text-gray-800'}`}>
//                       {doc.status}
//                     </span>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap">
//                     <div className="text-sm text-gray-900">
//                       {doc.editor ? `${doc.editor.firstName} ${doc.editor.lastName}` : 'Unknown'}
//                     </div>
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
//                     {formatDate(doc.updatedAt)}
//                   </td>
//                   <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
//                     <div className="flex justify-end items-center space-x-3">
//                       <button 
//                         onClick={() => deleteFile(doc._id)} 
//                         className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-colors" 
//                         title="Delete"
//                       >
//                         <FiTrash2 className="h-4 w-4" />
//                       </button>
//                       <button 
//                         onClick={() => window.open(doc.viewUrl, '_blank')} 
//                         className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-1.5 rounded-lg transition-colors" 
//                         title="Preview"
//                       >
//                         <FiEye className="h-4 w-4" />
//                       </button>
//                       <button 
//                         onClick={() => handleDownload(doc.downloadUrl, doc.originalFileName)} 
//                         className="text-green-500 hover:text-green-700 hover:bg-green-50 p-1.5 rounded-lg transition-colors" 
//                         title="Download"
//                       >
//                         <FiDownload className="h-4 w-4" />
//                       </button>
//                     </div>
//                   </td>
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan="5" className="px-6 py-8 text-center">
//                   <div className="flex flex-col items-center justify-center text-gray-400">
//                     <FiFile className="h-12 w-12 mb-2" />
//                     <p className="text-sm font-medium">No documents found</p>
//                     <p className="text-xs mt-1">Upload or create a new document to get started</p>
//                   </div>
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>
      
//       {renderPagination()}
//     </div>
//   );
// };

// export default DocumentTable;










import React, { useState } from 'react';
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
  FiExternalLink
} from 'react-icons/fi';
import {
  FaFilePdf,
  FaFileWord,
  FaFileExcel,
  FaFilePowerpoint,
  FaFileImage,
  FaFileAlt,
  FaFileArchive,
  FaGoogleDrive
} from 'react-icons/fa';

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

const getFileIcon = (fileName, isGoogleDoc = false) => {
  if (isGoogleDoc) {
    return <FaGoogleDrive className="text-blue-500 text-xl" />;
  }
  
  const extension = fileName.split('.').pop().toLowerCase();
  switch(extension) {
    case 'pdf': return <FaFilePdf className="text-red-500 text-xl" />;
    case 'doc':
    case 'docx': return <FaFileWord className="text-blue-600 text-xl" />;
    case 'xls':
    case 'xlsx': return <FaFileExcel className="text-green-600 text-xl" />;
    case 'ppt':
    case 'pptx': return <FaFilePowerpoint className="text-orange-500 text-xl" />;
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif': return <FaFileImage className="text-purple-500 text-xl" />;
    case 'zip':
    case 'rar':
    case '7z': return <FaFileArchive className="text-yellow-500 text-xl" />;
    case 'txt':
    case 'csv': return <FaFileAlt className="text-gray-500 text-xl" />;
    default: return <FiFile className="text-gray-400 text-xl" />;
  }
};

const formatDate = (dateString) => {
  const options = { year: 'numeric', month: 'short', day: 'numeric' };
  return new Date(dateString).toLocaleDateString(undefined, options);
};

const DocumentTable = ({ documents, fetchFiles }) => {

  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [sortConfig, setSortConfig] = useState({ key: 'originalFileName', direction: 'asc' });
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchText, setSearchText] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL'); // Added type filter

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
    const matchesSearch = doc.originalFileName.toLowerCase().includes(searchText.toLowerCase()) ||
                         (doc.editor && `${doc.editor.firstName} ${doc.editor.lastName}`.toLowerCase().includes(searchText.toLowerCase()));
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
    const fileExt = originalFileName.split('.').pop().toLowerCase();
    const officeExts = ['doc', 'docx', 'ppt', 'pptx', 'xls', 'xlsx'];
  
    if (officeExts.includes(fileExt)) {
      return `https://view.officeapps.live.com/op/embed.aspx?src=${encodeURIComponent(viewUrl)}`;
    }
  
    return viewUrl; // default (PDFs, images, etc.)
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
      title: "DELETE FILE",
      message: "Are you sure you want to delete this file?",
      buttons: [
        {
          label: "Confirm",
          onClick: () => {
            dispatch(showLoading());
            API.delete(`${UPLOAD_ENDPOINTS.delete}${id}`)
              .then(() => {
                enqueueSnackbar("File deleted successfully!", {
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
      <div className="flex items-center justify-between px-6 py-4 bg-white border-t border-gray-200">
        <div className="flex-1 flex justify-between sm:hidden">
          <button
            onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
            disabled={currentPage === 1}
            className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg ${
              currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Previous
          </button>
          <button
            onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
            disabled={currentPage === totalPages}
            className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-lg ${
              currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white text-gray-700 hover:bg-gray-50'
            }`}
          >
            Next
          </button>
        </div>
        
        <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
          <div>
            <p className="text-sm text-gray-700">
              Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
              <span className="font-medium">{Math.min(currentPage * itemsPerPage, totalItems)}</span> of{' '}
              <span className="font-medium">{totalItems}</span> documents
            </p>
          </div>
          
          <div className="flex items-center space-x-4">
            <div className="flex items-center">
              <label htmlFor="rows-per-page" className="text-sm text-gray-700 mr-2">Rows:</label>
              <select
                id="rows-per-page"
                value={itemsPerPage}
                onChange={(e) => {
                  setItemsPerPage(Number(e.target.value));
                  setCurrentPage(1);
                }}
                className="border border-gray-300 text-gray-700 py-1 pl-2 pr-8 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
              >
                {[5, 10, 25, 50].map((size) => (
                  <option key={size} value={size}>
                    {size}
                  </option>
                ))}
              </select>
            </div>
            
            <nav className="flex items-center space-x-1" aria-label="Pagination">
              <button
                onClick={() => setCurrentPage(1)}
                disabled={currentPage === 1}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40 transition-colors"
                title="First Page"
              >
                <FiChevronsLeft className="h-4 w-4" />
              </button>
              
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40 transition-colors"
                title="Previous"
              >
                <FiChevronLeft className="h-4 w-4" />
              </button>

              {startPage > 1 && (
                <span className="px-3 py-1 text-gray-400">
                  <FiMoreHorizontal className="h-4 w-4" />
                </span>
              )}
              
              {pages.map((page) => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors ${
                    currentPage === page
                      ? 'bg-green-500 text-white shadow-sm'
                      : 'text-gray-600 hover:bg-gray-100'
                  }`}
                >
                  {page}
                </button>
              ))}
              
              {endPage < totalPages && (
                <span className="px-3 py-1 text-gray-400">
                  <FiMoreHorizontal className="h-4 w-4" />
                </span>
              )}
              
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40 transition-colors"
                title="Next"
              >
                <FiChevronRight className="h-4 w-4" />
              </button>
              
              <button
                onClick={() => setCurrentPage(totalPages)}
                disabled={currentPage === totalPages}
                className="p-2 rounded-lg text-gray-500 hover:bg-gray-100 disabled:opacity-40 transition-colors"
                title="Last Page"
              >
                <FiChevronsRight className="h-4 w-4" />
              </button>
            </nav>
          </div>
        </div>
      </div>
    );
  };

  const renderSearchFilter = () => (
    <div className="px-6 py-4 bg-gray-50 border-b border-gray-200">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
       <div className='flex'> 
        <div className="relative w-full sm:w-64">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-5 w-5 text-gray-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M8 4a4 4 0 100 8 4 4 0 000-8zM2 8a6 6 0 1110.89 3.476l4.817 4.817a1 1 0 01-1.414 1.414l-4.816-4.816A6 6 0 012 8z" clipRule="evenodd" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search files or editors..."
            className="pl-8 pr-3 text-gray-700 text-xs py-2 w-full bg-white rounded border border-gray-200 focus:outline-none focus:ring-1 focus:ring-green-500 focus:border-transparent"
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />
       
        </div>
        <button
            onClick={fetchFiles}
            className="ml-2 p-2 text-gray-500 hover:text-yellow-500"
            title="Refresh"
        >
            <FiRefreshCw />
        </button>
       </div>

        <div className="flex items-center space-x-4">
          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-700">Status:</label>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="border border-gray-300 text-gray-700 py-1 pl-2 pr-8 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
            >
              <option value="ALL">All Statuses</option>
              <option value="OPEN">Open</option>
              <option value="CLOSED">Closed</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-2">
            <label className="text-sm text-gray-700">Type:</label>
            <select
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              className="border border-gray-300 text-gray-700 py-1 pl-2 pr-8 rounded-lg focus:ring-2 focus:ring-green-500 focus:border-green-500 text-sm"
            >
              <option value="ALL">All Types</option>
              <option value="REGULAR">Regular Files</option>
              <option value="GOOGLE_DOC">Google Docs</option>
            </select>
          </div>
        </div>
      </div>
    </div>
  );

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          {renderSearchFilter()}
      <div className="w-full overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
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
                    className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider cursor-pointer hover:bg-gray-100 transition-colors"
                    onClick={() => handleSort(key)}
                  >
                    <div className="flex items-center">
                      {labelMap[key]}
                      {sortConfig.key === key && (
                        <span className="ml-1.5 text-gray-400">
                          {sortConfig.direction === 'asc' ? '↑' : '↓'}
                        </span>
                      )}
                    </div>
                  </th>
                );
              })}
              <th scope="col" className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                Actions
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {currentItems.length > 0 ? (
              currentItems.map((doc) => (
                <tr key={doc._id} className="hover:bg-gray-50 transition-colors">
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <div className="flex-shrink-0 h-10 w-10 flex items-center justify-center">
                        {getFileIcon(doc.originalFileName, doc.isGoogleDoc)}
                      </div>
                      <div className="ml-4">
                        <div className="text-sm font-medium text-gray-900 truncate max-w-[240px]">
                          {doc.originalFileName}
                          {doc.isGoogleDoc && (
                            <span className="ml-2 text-xs text-blue-500 bg-blue-100 px-1.5 py-0.5 rounded">
                              Google Doc
                            </span>
                          )}
                        </div>
                        <div className="text-xs text-gray-500">
                          {doc.isGoogleDoc ? 'GOOGLE_DOC' : doc.originalFileName.split('.').pop().toUpperCase()}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2.5 py-1 inline-flex text-xs leading-5 font-semibold rounded-full 
                      ${doc.status === 'OPEN' 
                        ? 'bg-green-100 text-green-800' 
                        : 'bg-gray-100 text-gray-800'}`}>
                      {doc.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm text-gray-900">
                      {doc.editor ? `${doc.editor.firstName} ${doc.editor.lastName}` : 'Unknown'}
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(doc.updatedAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                    <div className="flex justify-end items-center space-x-3">
                      <button 
                        onClick={() => deleteFile(doc._id)} 
                        className="text-red-500 hover:text-red-700 hover:bg-red-50 p-1.5 rounded-lg transition-colors" 
                        title="Delete"
                      >
                        <FiTrash2 className="h-4 w-4" />
                      </button>
                      {doc.isGoogleDoc ? (
                        <button 
                          onClick={() => window.open(doc.googleDocUrl, '_blank')} 
                          className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-1.5 rounded-lg transition-colors" 
                          title="Open Google Doc"
                        >
                          <FiExternalLink className="h-4 w-4" />
                        </button>
                      ) : (
                        <button 
                          onClick={() => window.open(getPreviewUrl(doc.originalFileName, doc.viewUrl), '_blank')} 
                          className="text-blue-500 hover:text-blue-700 hover:bg-blue-50 p-1.5 rounded-lg transition-colors" 
                          title="Preview"
                        >
                          <FiEye className="h-4 w-4" />
                        </button>
                      )}
                      {!doc.isGoogleDoc && (
                        <button 
                          onClick={() => handleDownload(doc.downloadUrl, doc.originalFileName)} 
                          className="text-green-500 hover:text-green-700 hover:bg-green-50 p-1.5 rounded-lg transition-colors" 
                          title="Download"
                        >
                          <FiDownload className="h-4 w-4" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan="5" className="px-6 py-8 text-center">
                  <div className="flex flex-col items-center justify-center text-gray-400">
                    <FiFile className="h-12 w-12 mb-2" />
                    <p className="text-sm font-medium">No documents found</p>
                    <p className="text-xs mt-1">Upload or create a new document to get started</p>
                  </div>
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
      
      {renderPagination()}
    </div>
  );
};

export default DocumentTable;