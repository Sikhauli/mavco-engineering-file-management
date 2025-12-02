// import React, { useState } from 'react';
// import { FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight, FiMoreHorizontal, FiRefreshCw } from 'react-icons/fi';
// import { useDispatch, useSelector } from "react-redux";

// import { isAdmin } from '../helpers/constants'

// const DataTable = ({
//   columns = [],
//   data = [],
//   enablePagination = true,
//   itemsPerPage = 10,
//   enableSorting = true,
//   onRowClick,
//   rowActions = [],
//   totalItems = 0,
//   currentPage = 1,
//   onPageChange,
//   onReload,
//   isLoading = false
// }) => {
//   // State for sorting and pagination
//   const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
//   const currentUser = useSelector((state) => state.user.value);

//   // Sort functionality
//   const requestSort = (key) => {
//     if (!enableSorting) return;
    
//     let direction = 'asc';
//     if (sortConfig.key === key && sortConfig.direction === 'asc') {
//       direction = 'desc';
//     }
//     setSortConfig({ key, direction });
//   };

//   const sortedData = [...(data ?? [])].sort((a, b) => {
//     if (!sortConfig.key) return 0;
  
//     if (a[sortConfig.key] < b[sortConfig.key]) {
//       return sortConfig.direction === "asc" ? -1 : 1;
//     }
//     if (a[sortConfig.key] > b[sortConfig.key]) {
//       return sortConfig.direction === "asc" ? 1 : -1;
//     }
//     return 0;
//   });
  
//   // Calculate total pages based on totalItems from server
//   const totalPages = Math.ceil(totalItems / itemsPerPage);

//   // Handle page change
//   const handlePageChange = (page) => {
//     if (onPageChange) {
//       onPageChange(page);
//     }
//   };

//   // Handle reload
//   const handleReload = () => {
//     if (onReload) {
//       onReload();
//     } else if (onPageChange) {
//       // If no reload handler, just refetch current page
//       onPageChange(currentPage);
//     }
//   };

//   return (
//     <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
//       {/* Reload Button */}
//       <div className="flex justify-between items-center p-4 border-b border-gray-200">
//         <div className="text-sm text-gray-600">
//           Total: {totalItems} records
//         </div>
//         <button
//           onClick={handleReload}
//           disabled={isLoading}
//           className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 transition-colors"
//         >
//           <FiRefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
//           Reload Data
//         </button>
//       </div>

//       {/* Table */}
//       <div className="overflow-x-auto">
//         <table className="min-w-full divide-y divide-gray-200">
//           <thead className="bg-gray-50">
//             <tr>
//               {columns.map((column) => (
//                 <th
//                   key={column.key}
//                   scope="col"
//                   className={`px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
//                     column.sortable ? 'cursor-pointer hover:bg-gray-100' : ''
//                   }`}
//                   onClick={() => column.sortable && requestSort(column.key)}
//                 >
//                   <div className="flex items-center">
//                     {column.label}
//                     {column.sortable && (
//                       <span className="ml-1">
//                         {sortConfig.key === column.key ? (
//                           sortConfig.direction === 'asc' ? '↑' : '↓'
//                         ) : '↕'}
//                       </span>
//                     )}
//                   </div>
//                 </th>
//               ))}
//               {rowActions.length > 0 && (
//                 <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
//                   Actions
//                 </th>
//               )}
//             </tr>
//           </thead>
//           <tbody className="bg-white divide-y divide-gray-200">
//             {sortedData.length > 0 ? (
//               sortedData.map((item, index) => (
//                 <tr 
//                   key={item.id || index} 
//                   className={`hover:bg-gray-50 ${onRowClick ? 'cursor-pointer' : ''}`}
//                   onClick={() => onRowClick && onRowClick(item)}
//                 >
//                   {columns.map((column) => (
//                     <td 
//                       key={`${item.id}-${column.key}`} 
//                       className="px-4 py-3 whitespace-nowrap text-sm text-gray-500"
//                     >
//                       {column.render ? column.render(item) : item[column.key]}
//                     </td>
//                   ))}
//                   {rowActions.length > 0 && (
//                     <td className="px-2 py-2 whitespace-nowrap text-right">
//                       <div className="flex justify-end gap-0">
//                         {isAdmin(currentUser) &&  
//                           rowActions.map((action, i) => (
//                             <button
//                               key={i}
//                               onClick={(e) => {
//                                 e.stopPropagation();
//                                 action.onClick(item);
//                               }}
//                               className={`p-1 rounded hover:bg-gray-100 active:bg-gray-200 transition-colors ${
//                                 typeof action.colorClass === 'function' 
//                                   ? action.colorClass(item) 
//                                   : action.colorClass || 'text-gray-600 hover:text-gray-900'
//                               }`}
//                               title={typeof action.title === 'function' ? action.title(item) : action.title}
//                             >
//                               {typeof action.icon === 'function' ? action.icon(item) : action.icon}
//                             </button>
//                           ))
//                         }
//                       </div>
//                     </td>
//                   )}
//                 </tr>
//               ))
//             ) : (
//               <tr>
//                 <td colSpan={columns.length + (rowActions.length > 0 ? 1 : 0)} className="px-4 py-6 text-center text-sm text-gray-500">
//                   {isLoading ? 'Loading...' : 'No records found'}
//                 </td>
//               </tr>
//             )}
//           </tbody>
//         </table>
//       </div>

//       {/* Pagination - Updated for server-side pagination */}
//       {enablePagination && totalPages > 1 && (
//         <div className="bg-white px-4 py-3 border-t border-gray-200 flex items-center justify-between">
//           <div className="flex-1 flex justify-between sm:hidden">
//             <button
//               onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
//               disabled={currentPage === 1 || isLoading}
//               className="relative inline-flex items-center px-2 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
//             >
//               Previous
//             </button>
//             <button
//               onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
//               disabled={currentPage === totalPages || isLoading}
//               className="ml-3 relative inline-flex items-center px-2 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
//             >
//               Next
//             </button>
//           </div>
//           <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
//             <div>
//               <p className="text-sm text-gray-700">
//                 Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
//                 <span className="font-medium">
//                   {Math.min(currentPage * itemsPerPage, totalItems)}
//                 </span>{' '}
//                 of <span className="font-medium">{totalItems}</span> results
//               </p>
//             </div>
//             <div>
//               <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
//                 <button
//                   onClick={() => handlePageChange(1)}
//                   disabled={currentPage === 1 || isLoading}
//                   className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
//                 >
//                   <span className="sr-only">First</span>
//                   <FiChevronsLeft className="h-4 w-4" />
//                 </button>
//                 <button
//                   onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
//                   disabled={currentPage === 1 || isLoading}
//                   className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
//                 >
//                   <span className="sr-only">Previous</span>
//                   <FiChevronLeft className="h-4 w-4" />
//                 </button>
//                 {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
//                   let pageNum;
//                   if (totalPages <= 5) {
//                     pageNum = i + 1;
//                   } else if (currentPage <= 3) {
//                     pageNum = i + 1;
//                   } else if (currentPage >= totalPages - 2) {
//                     pageNum = totalPages - 4 + i;
//                   } else {
//                     pageNum = currentPage - 2 + i;
//                   }
                  
//                   return (
//                     <button
//                       key={pageNum}
//                       onClick={() => handlePageChange(pageNum)}
//                       disabled={isLoading}
//                       className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
//                         pageNum === currentPage
//                           ? 'z-10 bg-green-50 border-green-500 text-green-600'
//                           : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
//                       } ${isLoading ? 'opacity-50' : ''}`}
//                     >
//                       {pageNum}
//                     </button>
//                   );
//                 })}
//                 <button
//                   onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
//                   disabled={currentPage === totalPages || isLoading}
//                   className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
//                 >
//                   <span className="sr-only">Next</span>
//                   <FiChevronRight className="h-4 w-4" />
//                 </button>
//                 <button
//                   onClick={() => handlePageChange(totalPages)}
//                   disabled={currentPage === totalPages || isLoading}
//                   className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
//                 >
//                   <span className="sr-only">Last</span>
//                   <FiChevronsRight className="h-4 w-4" />
//                 </button>
//               </nav>
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// };

// export default DataTable;








import React, { useState } from 'react';
import { FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight, FiMoreHorizontal, FiRefreshCw } from 'react-icons/fi';
import { useDispatch, useSelector } from "react-redux";

import { isAdmin } from '../helpers/constants'

const DataTable = ({
  columns = [],
  data = null,  // Changed from [] to null to handle both array and object
  enablePagination = true,
  itemsPerPage = 10,
  enableSorting = true,
  onRowClick,
  rowActions = [],
  totalItems = 0,
  currentPage = 1,
  onPageChange,
  onReload,
  isLoading = false
}) => {
  // State for sorting and pagination
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const currentUser = useSelector((state) => state.user.value);

  // Normalize data to always work with an array
  // Handle both array and object inputs
  const normalizeData = () => {
    if (!data) return [];
    
    // If data is an array, return it
    if (Array.isArray(data)) return data;
    
    // If data is an object, check for common keys that might contain the array
    if (typeof data === 'object') {
      // Try to find an array property
      const possibleArrayKeys = ['learners', 'users', 'data', 'items', 'records', 'results'];
      for (const key of possibleArrayKeys) {
        if (Array.isArray(data[key])) {
          return data[key];
        }
      }
    }
    
    // If no array found, return empty array
    return [];
  };

  // Get normalized data
  const normalizedData = normalizeData();

  // Sort functionality
  const requestSort = (key) => {
    if (!enableSorting) return;
    
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  // Use normalizedData instead of data directly
  const sortedData = [...normalizedData].sort((a, b) => {
    if (!sortConfig.key) return 0;
  
    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];
    
    // Handle undefined/null values
    if (aValue == null && bValue == null) return 0;
    if (aValue == null) return sortConfig.direction === "asc" ? -1 : 1;
    if (bValue == null) return sortConfig.direction === "asc" ? 1 : -1;
    
    if (aValue < bValue) {
      return sortConfig.direction === "asc" ? -1 : 1;
    }
    if (aValue > bValue) {
      return sortConfig.direction === "asc" ? 1 : -1;
    }
    return 0;
  });
  
  // Calculate total pages based on totalItems from server
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  // Handle page change
  const handlePageChange = (page) => {
    if (onPageChange) {
      onPageChange(page);
    }
  };

  // Handle reload
  const handleReload = () => {
    if (onReload) {
      onReload();
    } else if (onPageChange) {
      // If no reload handler, just refetch current page
      onPageChange(currentPage);
    }
  };

  // Helper function to safely get item id
  const getItemId = (item, index) => {
    return item.id || item._id || item.userId || item.learnerId || `row-${index}`;
  };

  return (
    <div className="bg-white rounded-lg shadow-sm overflow-hidden border border-gray-200">
      {/* Reload Button */}
      <div className="flex justify-between items-center p-4 border-b border-gray-200">
        <div className="text-sm text-gray-600">
          Total: {totalItems} records
        </div>
        <button
          onClick={handleReload}
          disabled={isLoading}
          className="flex items-center gap-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 transition-colors"
        >
          <FiRefreshCw className={`h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
          Reload Data
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gray-50">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  scope="col"
                  className={`px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider ${
                    column.sortable ? 'cursor-pointer hover:bg-gray-100' : ''
                  }`}
                  onClick={() => column.sortable && requestSort(column.key)}
                >
                  <div className="flex items-center">
                    {column.label}
                    {column.sortable && (
                      <span className="ml-1">
                        {sortConfig.key === column.key ? (
                          sortConfig.direction === 'asc' ? '↑' : '↓'
                        ) : '↕'}
                      </span>
                    )}
                  </div>
                </th>
              ))}
              {rowActions.length > 0 && (
                <th scope="col" className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              )}
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {sortedData.length > 0 ? (
              sortedData.map((item, index) => (
                <tr 
                  key={getItemId(item, index)} 
                  className={`hover:bg-gray-50 ${onRowClick ? 'cursor-pointer' : ''}`}
                  onClick={() => onRowClick && onRowClick(item)}
                >
                  {columns.map((column) => (
                    <td 
                      key={`${getItemId(item, index)}-${column.key}`} 
                      className="px-4 py-3 whitespace-nowrap text-sm text-gray-500"
                    >
                      {column.render ? column.render(item) : item[column.key]}
                    </td>
                  ))}
                  {rowActions.length > 0 && (
                    <td className="px-2 py-2 whitespace-nowrap text-right">
                      <div className="flex justify-end gap-0">
                        {isAdmin(currentUser) &&  
                          rowActions.map((action, i) => (
                            <button
                              key={i}
                              onClick={(e) => {
                                e.stopPropagation();
                                action.onClick(item);
                              }}
                              className={`p-1 rounded hover:bg-gray-100 active:bg-gray-200 transition-colors ${
                                typeof action.colorClass === 'function' 
                                  ? action.colorClass(item) 
                                  : action.colorClass || 'text-gray-600 hover:text-gray-900'
                              }`}
                              title={typeof action.title === 'function' ? action.title(item) : action.title}
                            >
                              {typeof action.icon === 'function' ? action.icon(item) : action.icon}
                            </button>
                          ))
                        }
                      </div>
                    </td>
                  )}
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={columns.length + (rowActions.length > 0 ? 1 : 0)} className="px-4 py-6 text-center text-sm text-gray-500">
                  {isLoading ? 'Loading...' : 'No records found'}
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination - Updated for server-side pagination */}
      {enablePagination && totalPages > 1 && (
        <div className="bg-white px-4 py-3 border-t border-gray-200 flex items-center justify-between">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1 || isLoading}
              className="relative inline-flex items-center px-2 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Previous
            </button>
            <button
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages || isLoading}
              className="ml-3 relative inline-flex items-center px-2 py-2 border border-gray-300 text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50 disabled:opacity-50"
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                <span className="font-medium">
                  {Math.min(currentPage * itemsPerPage, totalItems)}
                </span>{' '}
                of <span className="font-medium">{totalItems}</span> results
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1 || isLoading}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  <span className="sr-only">First</span>
                  <FiChevronsLeft className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1 || isLoading}
                  className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  <span className="sr-only">Previous</span>
                  <FiChevronLeft className="h-4 w-4" />
                </button>
                {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                  let pageNum;
                  if (totalPages <= 5) {
                    pageNum = i + 1;
                  } else if (currentPage <= 3) {
                    pageNum = i + 1;
                  } else if (currentPage >= totalPages - 2) {
                    pageNum = totalPages - 4 + i;
                  } else {
                    pageNum = currentPage - 2 + i;
                  }
                  
                  return (
                    <button
                      key={pageNum}
                      onClick={() => handlePageChange(pageNum)}
                      disabled={isLoading}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                        pageNum === currentPage
                          ? 'z-10 bg-green-50 border-green-500 text-green-600'
                          : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'
                      } ${isLoading ? 'opacity-50' : ''}`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages || isLoading}
                  className="relative inline-flex items-center px-2 py-2 border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  <span className="sr-only">Next</span>
                  <FiChevronRight className="h-4 w-4" />
                </button>
                <button
                  onClick={() => handlePageChange(totalPages)}
                  disabled={currentPage === totalPages || isLoading}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium text-gray-500 hover:bg-gray-50 disabled:opacity-50"
                >
                  <span className="sr-only">Last</span>
                  <FiChevronsRight className="h-4 w-4" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default DataTable;