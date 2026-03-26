import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  FiFileText, 
  FiEye, 
  FiDownload, 
  FiSearch, 
  FiChevronLeft, 
  FiChevronRight, 
  FiCalendar, 
  FiUser,
  FiArrowUp,
  FiArrowDown,
  FiType,
  FiClock,
  FiCheckCircle,
  FiXCircle,
  FiAlertCircle
} from 'react-icons/fi';
import { 
  BsFileEarmarkPdf, 
  BsFileEarmarkWord, 
  BsFileEarmarkExcel, 
  BsFileEarmarkImage,
  BsFileEarmarkZip
} from 'react-icons/bs';
import { FaCheckCircle, FaTimesCircle, FaClock } from 'react-icons/fa';
import { useSnackbar } from 'notistack';
import { useDispatch } from 'react-redux';
import { API, UPLOAD_ENDPOINTS, getAxiosError } from '../helpers/constants';
import { hideLoading, showLoading } from '../redux/slices/loadingSlice';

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

const itemVariants = {
  hidden: { opacity: 0, y: 5 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2
    }
  }
};

// Get file icon based on file type
const getFileIcon = (filename) => {
  const extension = filename?.split('.').pop()?.toLowerCase() || '';
  
  switch(extension) {
    case 'pdf':
      return <BsFileEarmarkPdf className="w-4 h-4 text-red-500" />;
    case 'doc':
    case 'docx':
      return <BsFileEarmarkWord className="w-4 h-4 text-blue-500" />;
    case 'xls':
    case 'xlsx':
      return <BsFileEarmarkExcel className="w-4 h-4 text-green-600" />;
    case 'jpg':
    case 'jpeg':
    case 'png':
    case 'gif':
    case 'bmp':
    case 'svg':
      return <BsFileEarmarkImage className="w-4 h-4 text-purple-500" />;
    case 'zip':
    case 'rar':
    case '7z':
    case 'tar':
    case 'gz':
      return <BsFileEarmarkZip className="w-4 h-4 text-yellow-600" />;
    case 'txt':
    case 'csv':
    case 'json':
    case 'xml':
      return <FiFileText className="w-4 h-4 text-gray-500" />;
    default:
      return <FiFileText className="w-4 h-4 text-gray-400" />;
  }
};

// Format file size
const formatFileSize = (size) => {
  if (!size) return '0 MB';
  if (typeof size === 'string') return size;
  if (typeof size === 'number') {
    return `${(size / (1024 * 1024)).toFixed(1)} MB`;
  }
  return '0 MB';
};

// Format date
const formatDate = (dateString) => {
  if (!dateString) return '';
  const date = new Date(dateString);
  return date.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric'
  });
};

// Status Badge Component
const StatusBadge = ({ status }) => {
  const statusConfig = {
    approved: {
      bg: 'bg-green-100',
      text: 'text-green-700',
      icon: FaCheckCircle,
      label: 'Approved'
    },
    pending: {
      bg: 'bg-amber-100',
      text: 'text-amber-700',
      icon: FaClock,
      label: 'Pending'
    },
    rejected: {
      bg: 'bg-red-100',
      text: 'text-red-700',
      icon: FaTimesCircle,
      label: 'Rejected'
    }
  };

  const config = statusConfig[status] || statusConfig.pending;
  const Icon = config.icon;

  return (
    <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xxs font-medium ${config.bg} ${config.text}`}>
      <Icon className="w-2.5 h-2.5" />
      {config.label}
    </span>
  );
};

// Sort Button Component
const SortButton = ({ label, active, direction, onClick }) => (
  <button
    onClick={onClick}
    className={`flex items-center gap-1 px-2 py-1 rounded text-xxs font-medium transition-colors ${
      active 
        ? 'bg-green-50 text-green-700' 
        : 'text-gray-500 hover:bg-gray-100'
    }`}
  >
    {label}
    {active && (
      <span>
        {direction === 'asc' ? <FiArrowUp className="w-2.5 h-2.5" /> : <FiArrowDown className="w-2.5 h-2.5" />}
      </span>
    )}
  </button>
);

// Document Row Component
const DocumentRow = ({ document, handleDownload, onApprove, onReject, index }) => {

  const [isHovered, setIsHovered] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);

  const status = ['approved', 'rejected', 'pending'].includes(document.isApproved)
  ? document.isApproved
  : 'pending';
  
  const handleApprove = async () => {
    setIsProcessing(true);
    await onApprove(document._id);
    setIsProcessing(false);
  };

  const handleReject = async () => {
    setIsProcessing(true);
    await onReject(document._id);
    setIsProcessing(false);
  };
  
  return (
    <motion.div
      variants={itemVariants}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className={`flex items-center justify-between p-2 hover:bg-gray-50 border-b border-gray-100 last:border-0 transition-colors group ${
        status === 'approved' ? 'bg-green-50/30' : 
        status === 'rejected' ? 'bg-red-50/30' : ''
      }`}
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {/* Icon with hover effect */}
        <div className={`shrink-0 transition-transform duration-200 ${isHovered ? 'scale-110' : ''}`}>
          {getFileIcon(document.originalFileName)}
        </div>

        {/* Document Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-800 truncate group-hover:text-green-600 transition-colors">
              {document.name || document.originalFileName || 'Untitled'}
            </span>
            <span className="text-xxs text-gray-400">•</span>
            <span className="text-xxs text-gray-500 whitespace-nowrap flex items-center gap-1">
              <FiCalendar className="w-2.5 h-2.5" />
              {formatDate(document.createdAt)}
            </span>
          </div>
          <div className="flex items-center gap-3 text-xxs text-gray-400">
            <span className="flex items-center gap-1">
              <FiType className="w-2.5 h-2.5" />
              {document.type || 'Document'}
            </span>
            <span className="flex items-center gap-1">
              <FiClock className="w-2.5 h-2.5" />
              {formatFileSize(document.size)}
            </span>
            {document.editor && (
              <>
                <span>•</span>
                <span className="flex items-center gap-1">
                  <FiUser className="w-2.5 h-2.5" />
                  {document.editor.firstName} {document.editor.lastName}
                </span>
              </>
            )}
          </div>
        </div>
      </div>

      {/* Status & Actions */}
      <div className="flex items-center gap-2 ml-2 shrink-0">
        {/* Status Badge */}
        <StatusBadge status={status} />

        {/* View Button */}
        <button
          onClick={() => window.open(document.viewUrl || document.imageUrl, '_blank')}
          className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
          title="View"
        >
          <FiEye className="w-3.5 h-3.5" />
        </button>

        {/* Download Button */}
        <button
          onClick={() => handleDownload(document.downloadUrl || document.imageUrl, document.originalFileName)}
          className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
          title="Download"
        >
          <FiDownload className="w-3.5 h-3.5" />
        </button>

        {/* Approve/Reject Buttons (only for pending documents) */}
        {status === 'pending' && (
          <>
            <button
              onClick={handleApprove}
              disabled={isProcessing}
              className="p-1.5 text-green-600 hover:text-green-700 hover:bg-green-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Approve"
            >
              <FaCheckCircle className="w-3.5 h-3.5" />
            </button>
            <button
              onClick={handleReject}
              disabled={isProcessing}
              className="p-1.5 text-red-600 hover:text-red-700 hover:bg-red-50 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              title="Reject"
            >
              <FaTimesCircle className="w-3.5 h-3.5" />
            </button>
          </>
        )}
      </div>
    </motion.div>
  );
};

// Empty State
const EmptyState = ({ searchTerm, typeFilter }) => (
  <motion.div 
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    className="flex flex-col items-center justify-center py-12 px-4"
  >
    <div className="relative">
      <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center">
        <FiFileText className="w-6 h-6 text-gray-400" />
      </div>
      <div className="absolute -top-2 -right-2 w-5 h-5 bg-gray-200 rounded-full flex items-center justify-center">
        <FiSearch className="w-3 h-3 text-gray-500" />
      </div>
    </div>
    <p className="text-xs font-medium text-gray-700 mt-3">
      {searchTerm || typeFilter !== 'all' ? 'No matching documents' : 'No documents available'}
    </p>
    <p className="text-xxs text-gray-400 mt-1 text-center">
      {searchTerm 
        ? `No results found for "${searchTerm}"`
        : typeFilter !== 'all'
        ? `No ${typeFilter} documents found`
        : 'Upload documents to get started'}
    </p>
  </motion.div>
);

const DocumentList = ({ documents = [], onDocumentUpdate }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: 'createdAt', direction: 'desc' });
  const [typeFilter, setTypeFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const itemsPerPage = 10;

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  // Process documents
  const processedDocuments = useMemo(() => {
    return documents.map(doc => ({
      ...doc,
      sortDate: new Date(doc.createdAt || doc.updatedAt).getTime(),
      fileType: doc.type || 'Document',
      displayName: doc.name || doc.originalFileName || 'Untitled',
      fileSize: doc.size || '0 MB',
      status: doc.approved ? 'approved' : doc.rejected ? 'rejected' : 'pending'
    }));
  }, [documents]);

  // Get unique document types for filter
  const documentTypes = useMemo(() => {
    const types = new Set(processedDocuments.map(doc => doc.fileType));
    return ['all', ...Array.from(types)];
  }, [processedDocuments]);

  // Sort documents
  const sortedDocuments = useMemo(() => {
    const sorted = [...processedDocuments];
    const { key, direction } = sortConfig;
    
    sorted.sort((a, b) => {
      let aVal, bVal;
      
      if (key === 'name') {
        aVal = a.displayName.toLowerCase();
        bVal = b.displayName.toLowerCase();
      } else if (key === 'type') {
        aVal = a.fileType;
        bVal = b.fileType;
      } else if (key === 'status') {
        aVal = a.status;
        bVal = b.status;
      } else if (key === 'size') {
        aVal = parseFloat(a.fileSize) || 0;
        bVal = parseFloat(b.fileSize) || 0;
      } else {
        aVal = a.sortDate;
        bVal = b.sortDate;
      }
      
      if (aVal < bVal) return direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    
    return sorted;
  }, [processedDocuments, sortConfig]);

  // Filter documents by search, type, and status
  const filteredDocuments = useMemo(() => {
    let filtered = sortedDocuments;
    
    // Apply search filter
    if (searchTerm) {
      const term = searchTerm.toLowerCase();
      filtered = filtered.filter(doc => 
        doc.displayName.toLowerCase().includes(term) ||
        doc.fileType.toLowerCase().includes(term) ||
        doc.originalFileName?.toLowerCase().includes(term) ||
        doc.editor?.firstName?.toLowerCase().includes(term) ||
        doc.editor?.lastName?.toLowerCase().includes(term)
      );
    }
    
    // Apply type filter
    if (typeFilter !== 'all') {
      filtered = filtered.filter(doc => doc.fileType === typeFilter);
    }
    
    // Apply status filter
    if (statusFilter !== 'all') {
      filtered = filtered.filter(doc => doc.status === statusFilter);
    }
    
    return filtered;
  }, [sortedDocuments, searchTerm, typeFilter, statusFilter]);

  // Pagination
  const totalPages = Math.ceil(filteredDocuments.length / itemsPerPage);
  const currentDocuments = filteredDocuments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortConfig, typeFilter, statusFilter]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleDownload = (url, filename) => {
    if (typeof window !== 'undefined' && url) {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || 'document.pdf';
      link.target = '_blank';
      link.rel = 'noopener noreferrer';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  const handleApprove = async (documentId) => {
    dispatch(showLoading());
    try {
      await API.patch(`${UPLOAD_ENDPOINTS.update}/${documentId}`, { isApproved: "approved" });
      enqueueSnackbar('Document approved successfully!', { variant: 'success' });
      if (onDocumentUpdate) {
        onDocumentUpdate();
      }
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: 'error' });
    } finally {
      dispatch(hideLoading());
    }
  };
  
  const handleReject = async (documentId) => {
    dispatch(showLoading());
    try {
      await API.patch(`${UPLOAD_ENDPOINTS.update}/${documentId}`, { isApproved: "rejected" });
      enqueueSnackbar('Document rejected!', { variant: 'warning' });
      if (onDocumentUpdate) {
        onDocumentUpdate();
      }
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: 'error' });
    } finally {
      dispatch(hideLoading());
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden font-sans">
      <style>{`
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
      `}</style>

      {/* Toolbar */}
      <div className="flex flex-col gap-2 p-2 border-b border-gray-200 bg-gray-50/50">
        {/* Search and Filters Row */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <FiSearch className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search documents..."
              className="w-full pl-7 pr-7 py-1.5 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-green-500/20 focus:border-green-500"
            />
            {searchTerm && (
              <button
                onClick={() => setSearchTerm('')}
                className="absolute right-2 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                <span className="text-xxs">✕</span>
              </button>
            )}
          </div>

          {/* Type Filter */}
          <select
            value={typeFilter}
            onChange={(e) => setTypeFilter(e.target.value)}
            className="px-2 py-1.5 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-green-500/20 focus:border-green-500"
          >
            {documentTypes.map(type => (
              <option key={type} value={type}>
                {type === 'all' ? 'All Types' : type}
              </option>
            ))}
          </select>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2 py-1.5 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-green-500/20 focus:border-green-500"
          >
            <option value="all">All Status</option>
            <option value="pending">Pending</option>
            <option value="approved">Approved</option>
            <option value="rejected">Rejected</option>
          </select>
        </div>

        {/* Sort controls */}
        <div className="flex items-center justify-between">
          <span className="text-xxs text-gray-400">
            {filteredDocuments.length} document(s)
            {statusFilter !== 'all' && ` • ${statusFilter}`}
          </span>
          <div className="flex items-center gap-1">
            <span className="text-xxs text-gray-400 mr-1">Sort:</span>
            <SortButton
              label="Date"
              active={sortConfig.key === 'createdAt'}
              direction={sortConfig.direction}
              onClick={() => requestSort('createdAt')}
            />
            <SortButton
              label="Name"
              active={sortConfig.key === 'name'}
              direction={sortConfig.direction}
              onClick={() => requestSort('name')}
            />
            <SortButton
              label="Type"
              active={sortConfig.key === 'type'}
              direction={sortConfig.direction}
              onClick={() => requestSort('type')}
            />
            <SortButton
              label="Status"
              active={sortConfig.key === 'status'}
              direction={sortConfig.direction}
              onClick={() => requestSort('status')}
            />
          </div>
        </div>
      </div>

      {/* Document list */}
      <div className="divide-y divide-gray-100 max-h-96 overflow-y-auto">
        <AnimatePresence mode="popLayout">
          {currentDocuments.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {currentDocuments.map((doc, index) => (
                <DocumentRow
                  key={doc._id || index}
                  document={doc}
                  handleDownload={handleDownload}
                  onApprove={handleApprove}
                  onReject={handleReject}
                  index={index}
                />
              ))}
            </motion.div>
          ) : (
            <EmptyState searchTerm={searchTerm} typeFilter={typeFilter} />
          )}
        </AnimatePresence>
      </div>

      {/* Pagination */}
      {filteredDocuments.length > 0 && (
        <div className="flex items-center justify-between px-2 py-1.5 border-t border-gray-200 bg-gray-50/50">
          <p className="text-xxs text-gray-500">
            Showing {(currentPage - 1) * itemsPerPage + 1}-
            {Math.min(currentPage * itemsPerPage, filteredDocuments.length)} of {filteredDocuments.length}
          </p>
          
          <div className="flex items-center gap-1">
            <button
              onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
              disabled={currentPage === 1}
              className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg hover:bg-gray-100 transition-colors"
            >
              <FiChevronLeft className="w-3.5 h-3.5" />
            </button>
            
            <span className="text-xxs text-gray-600 min-w-[60px] text-center">
              Page {currentPage} of {totalPages}
            </span>
            
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed rounded-lg hover:bg-gray-100 transition-colors"
            >
              <FiChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default DocumentList;