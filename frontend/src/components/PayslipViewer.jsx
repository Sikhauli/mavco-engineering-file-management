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
  FiArrowDown
} from 'react-icons/fi';
import { BsFileEarmarkPdf } from 'react-icons/bs';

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
const DocumentRow = ({ document, handleDownload, index }) => {
  return (
    <motion.div
      variants={itemVariants}
      className="flex items-center justify-between p-2 hover:bg-gray-50 border-b border-gray-100 last:border-0"
    >
      <div className="flex items-center gap-3 min-w-0 flex-1">
        {/* Icon */}
        <div className="shrink-0">
          <BsFileEarmarkPdf className="w-4 h-4 text-gray-400" />
        </div>

        {/* Document Info */}
        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium text-gray-800 truncate">
              {document.employeeName || 'Payslip'}
            </span>
            <span className="text-xxs text-gray-400">•</span>
            <span className="text-xxs text-gray-500 whitespace-nowrap">
              {document.shortDate}
            </span>
          </div>
          <div className="flex items-center gap-2 text-xxs text-gray-400">
            <span className="truncate">{document.filename}</span>
          </div>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-1 ml-2 shrink-0">
        <button
          onClick={() => window.open(document.viewUrl, '_blank')}
          className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
          title="View"
        >
          <FiEye className="w-3.5 h-3.5" />
        </button>
        <button
          onClick={() => handleDownload(document.downloadUrl, document.filename)}
          className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded transition-colors"
          title="Download"
        >
          <FiDownload className="w-3.5 h-3.5" />
        </button>
      </div>
    </motion.div>
  );
};

// Empty State
const EmptyState = ({ searchTerm }) => (
  <div className="flex flex-col items-center justify-center py-8 px-4">
    <div className="w-12 h-12 bg-gray-100 rounded-full flex items-center justify-center mb-2">
      <FiFileText className="w-5 h-5 text-gray-400" />
    </div>
    <p className="text-xs text-gray-500 text-center">
      {searchTerm 
        ? `No results for "${searchTerm}"`
        : 'No payslips available'}
    </p>
  </div>
);

const DocumentList = ({ documents }) => {
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const itemsPerPage = 10;

  // Extract employee name from filename
  const getEmployeeName = (filename) => {
    const match = filename?.match(/^([^_]+)_([^_]+)_/);
    if (match && match[2]) {
      return `${match[1]} ${match[2]}`.replace(/_/g, ' ');
    }
    return 'Employee';
  };

  // Process documents
  const processedDocuments = useMemo(() => {
    return documents.map(doc => ({
      ...doc,
      employeeName: getEmployeeName(doc.filename),
      shortDate: new Date(doc.date).toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      }),
      sortDate: new Date(doc.date).getTime()
    }));
  }, [documents]);

  // Sort documents
  const sortedDocuments = useMemo(() => {
    const sorted = [...processedDocuments];
    const { key, direction } = sortConfig;
    
    sorted.sort((a, b) => {
      let aVal = key === 'date' ? a.sortDate : a.employeeName;
      let bVal = key === 'date' ? b.sortDate : b.employeeName;
      
      if (aVal < bVal) return direction === 'asc' ? -1 : 1;
      if (aVal > bVal) return direction === 'asc' ? 1 : -1;
      return 0;
    });
    
    return sorted;
  }, [processedDocuments, sortConfig]);

  // Filter documents
  const filteredDocuments = useMemo(() => {
    if (!searchTerm) return sortedDocuments;
    
    const term = searchTerm.toLowerCase();
    return sortedDocuments.filter(doc => 
      doc.employeeName.toLowerCase().includes(term) ||
      doc.filename.toLowerCase().includes(term) ||
      doc.shortDate.toLowerCase().includes(term)
    );
  }, [sortedDocuments, searchTerm]);

  // Pagination
  const totalPages = Math.ceil(filteredDocuments.length / itemsPerPage);
  const currentDocuments = filteredDocuments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset page on filter change
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, sortConfig]);

  const requestSort = (key) => {
    let direction = 'asc';
    if (sortConfig.key === key && sortConfig.direction === 'asc') {
      direction = 'desc';
    }
    setSortConfig({ key, direction });
  };

  const handleDownload = (url, filename) => {
    if (typeof window !== 'undefined') {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || 'payslip.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden font-sans">
      <style>{`
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
      `}</style>

      {/* Toolbar */}
      <div className="flex items-center justify-between gap-2 p-2 border-b border-gray-200 bg-gray-50/50">
        {/* Search */}
        <div className="relative flex-1 max-w-xs">
          <FiSearch className="absolute left-2 top-1/2 transform -translate-y-1/2 text-gray-400 w-3 h-3" />
          <input
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Search..."
            className="w-full pl-7 pr-2 py-1 text-xs border border-gray-200 rounded bg-white focus:outline-none focus:ring-1 focus:ring-green-500/20 focus:border-green-500"
          />
        </div>

        {/* Sort controls */}
        <div className="flex items-center gap-1">
          <span className="text-xxs text-gray-400 mr-1">Sort:</span>
          <SortButton
            label="Date"
            active={sortConfig.key === 'date'}
            direction={sortConfig.direction}
            onClick={() => requestSort('date')}
          />
          <SortButton
            label="Name"
            active={sortConfig.key === 'employeeName'}
            direction={sortConfig.direction}
            onClick={() => requestSort('employeeName')}
          />
        </div>
      </div>

      {/* Document list */}
      <div className="divide-y divide-gray-100">
        <AnimatePresence mode="popLayout">
          {currentDocuments.length > 0 ? (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
            >
              {currentDocuments.map((doc, index) => (
                <DocumentRow
                  key={doc.id}
                  document={doc}
                  handleDownload={handleDownload}
                  index={index}
                />
              ))}
            </motion.div>
          ) : (
            <EmptyState searchTerm={searchTerm} />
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
              className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed"
            >
              <FiChevronLeft className="w-3.5 h-3.5" />
            </button>
            
            <span className="text-xxs text-gray-600 min-w-[40px] text-center">
              Page {currentPage} of {totalPages}
            </span>
            
            <button
              onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
              disabled={currentPage === totalPages}
              className="p-1 text-gray-500 hover:text-gray-700 disabled:opacity-40 disabled:cursor-not-allowed"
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