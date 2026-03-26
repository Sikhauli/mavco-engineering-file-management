import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiChevronLeft, FiChevronRight, FiChevronsLeft, FiChevronsRight, 
  FiRefreshCw, FiGrid, FiList, FiEye, FiTrash2, FiLock, FiUnlock,
  FiMail, FiPhone, FiMapPin, FiCalendar, FiStar, FiUser
} from 'react-icons/fi';
import { useDispatch, useSelector } from "react-redux";
import { isAdmin } from '../helpers/constants';

// Animation variants
const rowVariants = {
  hidden: { opacity: 0, y: 10 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.2 } },
  exit: { opacity: 0, y: -10, transition: { duration: 0.2 } }
};

const cardVariants = {
  hidden: { opacity: 0, scale: 0.95 },
  visible: { 
    opacity: 1, scale: 1,
    transition: { duration: 0.2 }
  },
  hover: { 
    y: -2,
    transition: { duration: 0.2 }
  }
};

// Grid Card Component
const GridCard = ({ item, columns, rowActions, onRowClick, currentUser, statusConfig }) => {
  // Get the first few columns for display in grid view
  const nameColumn = columns.find(col => col.key === 'name');
  const statusColumn = columns.find(col => col.key === 'status');
  const tradeColumn = columns.find(col => col.key === 'trade');
  const demographicsColumn = columns.find(col => col.key === 'demographics');

  return (
    <motion.div
      variants={cardVariants}
      whileHover="hover"
      onClick={() => onRowClick && onRowClick(item)}
      className="bg-white rounded-xl border border-slate-200 p-4 hover:shadow-lg transition-all cursor-pointer group"
    >
      {/* Header with Avatar and Status */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {nameColumn?.render ? (
            nameColumn.render(item)
          ) : (
            <div className="flex items-center">
              <div className="relative">
                <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white font-medium text-sm shadow-md">
                  {item.learnerName?.charAt(0)}{item.surname?.charAt(0)}
                </div>
                {item.status === 'ACTIVE' && (
                  <div className="absolute -bottom-1 -right-1 w-3 h-3 bg-emerald-500 rounded-full border-2 border-white"></div>
                )}
              </div>
              <div className="ml-3">
                <div className="text-sm font-medium text-slate-800">
                  {item.learnerName} {item.surname}
                </div>
                <div className="text-xxs text-slate-400 mt-0.5">{item.email || 'No email'}</div>
              </div>
            </div>
          )}
        </div>
        
        {statusColumn?.render ? (
          statusColumn.render(item)
        ) : (
          <span className={`px-2 py-1 text-xxs font-medium rounded-md ${
            statusConfig[item.status]?.color || 'bg-slate-100 text-slate-700'
          }`}>
            {statusConfig[item.status]?.label || item.status}
          </span>
        )}
      </div>

      {/* Trade Info */}
      {tradeColumn?.render ? (
        <div className="mb-3">
          {tradeColumn.render(item)}
        </div>
      ) : (
        <div className="mb-3">
          <div className="text-xs font-medium text-slate-800">{item.tradeDescription || '-'}</div>
          <div className="text-xxs text-slate-400 mt-0.5 flex items-center gap-1">
            <FiMapPin className="text-slate-400" size={10} />
            {item.seta || 'No SETA'}
          </div>
        </div>
      )}

      {/* Demographics */}
      {demographicsColumn?.render ? (
        <div className="mb-4">
          {demographicsColumn.render(item)}
        </div>
      ) : (
        <div className="mb-4">
          <div className="flex items-center gap-2 text-xs">
            <span className={`px-2 py-0.5 rounded-full text-xxs font-medium ${
              item.gender?.toLowerCase() === 'male' ? 'bg-blue-100 text-blue-700' : 'bg-pink-100 text-pink-700'
            }`}>
              {item.gender || 'N/A'}
            </span>
            <span className="text-xs text-slate-400">•</span>
            <span className="text-xs text-slate-600 capitalize">{item.race?.toLowerCase() || 'N/A'}</span>
          </div>
          <div className="text-xxs text-slate-400 mt-1 flex items-center gap-1">
            <FiMapPin className="text-slate-400" size={10} />
            {item.municipality || 'No location'}
          </div>
        </div>
      )}

      {/* Completion Date if exists */}
      {item.agreementCompletionDate && (
        <div className="text-xxs text-slate-400 mb-3 flex items-center gap-1">
          <FiCalendar className="text-slate-400" size={10} />
          Ends: {new Date(item.agreementCompletionDate).toLocaleDateString()}
        </div>
      )}

      {/* Actions */}
      {rowActions.length > 0 && (
        <div className="flex items-center justify-end gap-1 pt-3 border-t border-slate-100">
          {isAdmin(currentUser) &&  
            rowActions.map((action, i) => (
              <motion.button
                key={i}
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.9 }}
                onClick={(e) => {
                  e.stopPropagation();
                  action.onClick(item);
                }}
                className={`p-1.5 rounded-lg transition-all ${
                  typeof action.colorClass === 'function' 
                    ? action.colorClass(item) 
                    : action.colorClass || 'text-slate-500 hover:text-teal-600 hover:bg-teal-50'
                }`}
                title={typeof action.title === 'function' ? action.title(item) : action.title}
              >
                {typeof action.icon === 'function' ? action.icon(item) : action.icon}
              </motion.button>
            ))
          }
        </div>
      )}
    </motion.div>
  );
};

const DataTable = ({
  columns = [],
  data = null,
  enablePagination = true,
  itemsPerPage = 10,
  enableSorting = true,
  onRowClick,
  rowActions = [],
  totalItems = 0,
  currentPage = 1,
  onPageChange,
  onReload,
  isLoading = false,
  viewMode = 'table',
  statusConfig = {}
}) => {
  // State for sorting
  const [sortConfig, setSortConfig] = useState({ key: null, direction: 'asc' });
  const currentUser = useSelector((state) => state.user.value);

  // Normalize data to always work with an array
  const normalizeData = () => {
    if (!data) return [];
    
    if (Array.isArray(data)) return data;
    
    if (typeof data === 'object') {
      const possibleArrayKeys = ['learners', 'users', 'data', 'items', 'records', 'results'];
      for (const key of possibleArrayKeys) {
        if (Array.isArray(data[key])) {
          return data[key];
        }
      }
    }
    
    return [];
  };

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

  const sortedData = [...normalizedData].sort((a, b) => {
    if (!sortConfig.key) return 0;
  
    const aValue = a[sortConfig.key];
    const bValue = b[sortConfig.key];
    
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
  
  const totalPages = Math.ceil(totalItems / itemsPerPage);

  const handlePageChange = (page) => {
    if (onPageChange) {
      onPageChange(page);
    }
  };

  const handleReload = () => {
    if (onReload) {
      onReload();
    } else if (onPageChange) {
      onPageChange(currentPage);
    }
  };

  const getItemId = (item, index) => {
    return item.id || item._id || item.userId || item.learnerId || `row-${index}`;
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Header with Reload */}
      <div className="flex justify-between items-center px-4 py-3 border-b border-slate-200 bg-gradient-to-r from-slate-50 to-white">
        <div className="flex items-center gap-2">
          <span className="text-xs font-medium text-slate-600">Total Records:</span>
          <span className="text-sm font-bold text-teal-600">{totalItems}</span>
          {viewMode === 'grid' && (
            <span className="ml-2 text-xxs text-slate-400 bg-slate-100 px-2 py-0.5 rounded-full">
              Grid View
            </span>
          )}
        </div>
        <button
          onClick={handleReload}
          disabled={isLoading}
          className="flex items-center gap-2 px-3 py-1.5 text-xs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-teal-300 disabled:opacity-50 transition-all"
        >
          <FiRefreshCw className={`h-3.5 w-3.5 ${isLoading ? 'animate-spin text-teal-600' : ''}`} />
          {isLoading ? 'Loading...' : 'Reload Data'}
        </button>
      </div>

      {/* Table View */}
      {viewMode === 'table' ? (
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-slate-200">
            <thead className="bg-gradient-to-r from-slate-50 to-white">
              <tr>
                {columns.map((column) => (
                  <th
                    key={column.key}
                    scope="col"
                    className={`px-4 py-3 text-left text-xxs font-medium text-slate-500 uppercase tracking-wider ${
                      column.sortable ? 'cursor-pointer hover:bg-slate-100' : ''
                    }`}
                    onClick={() => column.sortable && requestSort(column.key)}
                  >
                    <div className="flex items-center gap-1">
                      {column.label}
                      {column.sortable && (
                        <span className="text-slate-400">
                          {sortConfig.key === column.key ? (
                            sortConfig.direction === 'asc' ? '↑' : '↓'
                          ) : '↕'}
                        </span>
                      )}
                    </div>
                  </th>
                ))}
                {rowActions.length > 0 && (
                  <th scope="col" className="px-4 py-3 text-right text-xxs font-medium text-slate-500 uppercase tracking-wider">
                    Actions
                  </th>
                )}
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-slate-200">
              <AnimatePresence mode="wait">
                {sortedData.length > 0 ? (
                  sortedData.map((item, index) => (
                    <motion.tr 
                      key={getItemId(item, index)}
                      variants={rowVariants}
                      initial="hidden"
                      animate="visible"
                      exit="exit"
                      transition={{ delay: index * 0.02 }}
                      className={`hover:bg-slate-50/80 transition-colors group ${onRowClick ? 'cursor-pointer' : ''}`}
                      onClick={() => onRowClick && onRowClick(item)}
                    >
                      {columns.map((column) => (
                        <td 
                          key={`${getItemId(item, index)}-${column.key}`} 
                          className="px-4 py-3 whitespace-nowrap text-sm text-slate-600"
                        >
                          {column.render ? column.render(item) : item[column.key]}
                        </td>
                      ))}
                      
                      {/* Actions Column */}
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
                                  className={`p-1.5 rounded-lg hover:bg-slate-100 active:bg-slate-200 transition-all ${
                                    typeof action.colorClass === 'function' 
                                      ? action.colorClass(item) 
                                      : action.colorClass || 'text-slate-500 hover:text-teal-600'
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
                    </motion.tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan={columns.length + (rowActions.length > 0 ? 1 : 0)} className="px-4 py-8 text-center">
                      <div className="flex flex-col items-center justify-center">
                        <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mb-2">
                          <span className="text-slate-400 text-lg">📋</span>
                        </div>
                        <p className="text-sm text-slate-500">
                          {isLoading ? 'Loading...' : 'No records found'}
                        </p>
                      </div>
                    </td>
                  </tr>
                )}
              </AnimatePresence>
            </tbody>
          </table>
        </div>
      ) : (
        /* Grid View */
        <div className="p-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <AnimatePresence mode="wait">
              {sortedData.length > 0 ? (
                sortedData.map((item, index) => (
                  <GridCard
                    key={getItemId(item, index)}
                    item={item}
                    columns={columns}
                    rowActions={rowActions}
                    onRowClick={onRowClick}
                    currentUser={currentUser}
                    statusConfig={statusConfig}
                  />
                ))
              ) : (
                <div className="col-span-full py-8 text-center">
                  <div className="flex flex-col items-center justify-center">
                    <div className="w-12 h-12 bg-slate-100 rounded-xl flex items-center justify-center mb-2">
                      <span className="text-slate-400 text-lg">📋</span>
                    </div>
                    <p className="text-sm text-slate-500">
                      {isLoading ? 'Loading...' : 'No records found'}
                    </p>
                  </div>
                </div>
              )}
            </AnimatePresence>
          </div>
        </div>
      )}

      {/* Pagination */}
      {enablePagination && totalPages > 1 && (
        <div className="bg-white px-4 py-3 border-t border-slate-200 flex items-center justify-between">
          {/* Mobile pagination */}
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1 || isLoading}
              className="relative inline-flex items-center px-3 py-2 border border-slate-200 text-xs font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              Previous
            </button>
            <button
              onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages || isLoading}
              className="ml-3 relative inline-flex items-center px-3 py-2 border border-slate-200 text-xs font-medium rounded-lg text-slate-700 bg-white hover:bg-slate-50 disabled:opacity-50 transition-colors"
            >
              Next
            </button>
          </div>

          {/* Desktop pagination */}
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-xs text-slate-600">
                Showing <span className="font-medium text-teal-600">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                <span className="font-medium text-teal-600">
                  {Math.min(currentPage * itemsPerPage, totalItems)}
                </span>{' '}
                of <span className="font-medium text-teal-600">{totalItems}</span> results
              </p>
            </div>
            
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                {/* First page */}
                <button
                  onClick={() => handlePageChange(1)}
                  disabled={currentPage === 1 || isLoading}
                  className="relative inline-flex items-center px-2 py-2 rounded-l-lg border border-slate-200 bg-white text-xs font-medium text-slate-500 hover:bg-slate-50 hover:border-teal-300 disabled:opacity-50 transition-colors"
                >
                  <FiChevronsLeft className="h-4 w-4" />
                </button>
                
                {/* Previous page */}
                <button
                  onClick={() => handlePageChange(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1 || isLoading}
                  className="relative inline-flex items-center px-2 py-2 border border-slate-200 bg-white text-xs font-medium text-slate-500 hover:bg-slate-50 hover:border-teal-300 disabled:opacity-50 transition-colors"
                >
                  <FiChevronLeft className="h-4 w-4" />
                </button>
                
                {/* Page numbers */}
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
                      className={`relative inline-flex items-center px-4 py-2 border text-xs font-medium transition-all ${
                        pageNum === currentPage
                          ? 'z-10 bg-teal-600 border-teal-600 text-white shadow-md shadow-teal-600/20'
                          : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-teal-300'
                      } ${isLoading ? 'opacity-50' : ''}`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                
                {/* Next page */}
                <button
                  onClick={() => handlePageChange(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages || isLoading}
                  className="relative inline-flex items-center px-2 py-2 border border-slate-200 bg-white text-xs font-medium text-slate-500 hover:bg-slate-50 hover:border-teal-300 disabled:opacity-50 transition-colors"
                >
                  <FiChevronRight className="h-4 w-4" />
                </button>
                
                {/* Last page */}
                <button
                  onClick={() => handlePageChange(totalPages)}
                  disabled={currentPage === totalPages || isLoading}
                  className="relative inline-flex items-center px-2 py-2 rounded-r-lg border border-slate-200 bg-white text-xs font-medium text-slate-500 hover:bg-slate-50 hover:border-teal-300 disabled:opacity-50 transition-colors"
                >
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