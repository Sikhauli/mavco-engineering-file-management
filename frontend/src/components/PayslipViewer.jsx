import { useState, useEffect } from 'react';
import { FiFileText, FiEye, FiDownload, FiSearch, FiChevronLeft, FiChevronRight, FiCalendar, FiUser } from 'react-icons/fi';

const PayslipViewer = ({ documents, profileData }) => {

  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [sortConfig, setSortConfig] = useState({ key: 'date', direction: 'desc' });
  const itemsPerPage = 10;

console.log("documents :", documents)

  // Extract employee name from filename
  const getEmployeeName = (filename) => {
    const match = filename.match(/^([^_]+)_([^_]+)_/);
    if (match && match[2]) {
      return `${match[1]} ${match[2]}`.replace(/_/g, ' ');
    }
    return 'Employee';
  };

  // Process documents with additional metadata
  const processedDocuments = documents.map(doc => ({
    ...doc,
    employeeName: getEmployeeName(doc.filename),
    formattedDate: new Date(doc.date).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    }),
    shortDate: new Date(doc.date).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    })
  }));

  // Sort documents
  const sortedDocuments = [...processedDocuments].sort((a, b) => {
    if (a[sortConfig.key] < b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? -1 : 1;
    }
    if (a[sortConfig.key] > b[sortConfig.key]) {
      return sortConfig.direction === 'asc' ? 1 : -1;
    }
    return 0;
  });

  // Filter documents based on search term
  const filteredDocuments = sortedDocuments.filter(doc => 
    doc.employeeName.toLowerCase().includes(searchTerm.toLowerCase()) || 
    doc.date.toLowerCase().includes(searchTerm.toLowerCase()) ||
    doc.filename.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Calculate pagination
  const totalPages = Math.ceil(filteredDocuments.length / itemsPerPage);
  const currentDocuments = filteredDocuments.slice(
    (currentPage - 1) * itemsPerPage,
    currentPage * itemsPerPage
  );

  // Reset to first page when search changes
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
    // Check if running in browser environment
    if (typeof window !== 'undefined' && typeof document !== 'undefined') {
      const link = document.createElement('a');
      link.href = url;
      link.download = filename || 'payslip.pdf';
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    } else {
      console.warn('Download not available in current environment');
      // Fallback: just open in new tab if download isn't possible
      window.open(url, '_blank');
    }
  };

  return (
    <div className="max-w-6xl mx-auto bg-white rounded-xl shadow-md overflow-hidden">
      {/* Header */}
      <div className="bg-gradient-to-r from-green-600 to-blue-800 p-6 text-white">
        <h4 className="text-2xl font-bold capitalize">{profileData?.firstName} {profileData?.lastName} Payslips</h4>
        <p className="opacity-90">{documents.length} payslips available</p>
      </div>

      {/* Search and controls */}
      <div className="p-4 border-b border-gray-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="relative w-full sm:w-96">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <FiSearch className="text-gray-400" />
          </div>
          <input
            type="text"
            className="block w-full pl-10 pr-3 py-2 text-gray-500 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-green-500 sm:text-sm"
            placeholder="Search by employee or date..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
        
        <div className="flex items-center space-x-2 text-sm">
          <span className="text-gray-500">Sort by:</span>
          <button
            onClick={() => requestSort('date')}
            className={`px-3 py-1 rounded-md ${sortConfig.key === 'date' ? 'bg-blue-100 text-green-600' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            Date {sortConfig.key === 'date' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
          </button>
          <button
            onClick={() => requestSort('employeeName')}
            className={`px-3 py-1 rounded-md ${sortConfig.key === 'employeeName' ? 'bg-blue-100 text-blue-600' : 'text-gray-700 hover:bg-gray-100'}`}
          >
            Employee {sortConfig.key === 'employeeName' && (sortConfig.direction === 'asc' ? '↑' : '↓')}
          </button>
        </div>
      </div>

      {/* Documents list */}
      <div className="divide-y divide-gray-200">
        {currentDocuments.length > 0 ? (
          currentDocuments.map((document) => (
            <DocumentItem key={document.id} document={document} handleDownload={handleDownload}/>
          ))
        ) : (
          <div className="p-8 text-center text-gray-500">
            No payslips found matching your search
          </div>
        )}
      </div>

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="px-4 py-3 flex items-center justify-between border-t border-gray-200 sm:px-6">
          <div className="flex-1 flex justify-between sm:hidden">
            <button
              onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
              disabled={currentPage === 1}
              className={`relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${currentPage === 1 ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
            >
              Previous
            </button>
            <button
              onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
              disabled={currentPage === totalPages}
              className={`ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 text-sm font-medium rounded-md ${currentPage === totalPages ? 'bg-gray-100 text-gray-400' : 'bg-white text-gray-700 hover:bg-gray-50'}`}
            >
              Next
            </button>
          </div>
          <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
            <div>
              <p className="text-sm text-gray-700">
                Showing <span className="font-medium">{(currentPage - 1) * itemsPerPage + 1}</span> to{' '}
                <span className="font-medium">{Math.min(currentPage * itemsPerPage, filteredDocuments.length)}</span> of{' '}
                <span className="font-medium">{filteredDocuments.length}</span> payslips
              </p>
            </div>
            <div>
              <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className={`relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 bg-white text-sm font-medium ${currentPage === 1 ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                  <span className="sr-only">Previous</span>
                  <FiChevronLeft className="h-5 w-5" />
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
                      onClick={() => setCurrentPage(pageNum)}
                      className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${currentPage === pageNum ? 'z-10 bg-blue-50 border-blue-500 text-blue-600' : 'bg-white border-gray-300 text-gray-500 hover:bg-gray-50'}`}
                    >
                      {pageNum}
                    </button>
                  );
                })}
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className={`relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 bg-white text-sm font-medium ${currentPage === totalPages ? 'text-gray-300' : 'text-gray-500 hover:bg-gray-50'}`}
                >
                  <span className="sr-only">Next</span>
                  <FiChevronRight className="h-5 w-5" />
                </button>
              </nav>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

const DocumentItem = ({ document, key, handleDownload }) => (
  <div className="flex items-center justify-between p-4 hover:bg-blue-50 transition-colors duration-150">
    <div className="flex items-center min-w-0 flex-1">
      <div className="p-3 rounded-lg bg-blue-100 text-blue-600 mr-4">
        <FiFileText className="h-6 w-6" />
      </div>
      <div className="min-w-0 flex-1">
        <h3 className="text-lg font-medium text-gray-900 truncate">
          {document.employeeName || 'Employee Payslip'}
        </h3>
        <div className="flex flex-wrap items-center text-sm text-gray-500 gap-2 mt-1">
          <span className="flex items-center">
            <FiCalendar className="mr-1" /> {document.shortDate}
          </span>
          <span>•</span>
          <span className="flex items-center">
            <FiUser className="mr-1" /> {document.employeeName}
          </span>
          <span>•</span>
          <span>PDF</span>
        </div>
      </div>
    </div>
    <div className="flex space-x-2 ml-4">
      <button 
        onClick={() => window.open(document.viewUrl, '_blank')}
        className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-100 rounded-full transition-colors duration-150"
        title="View"
      >
        <FiEye className="h-5 w-5" />
      </button>
      <button
        onClick={() => handleDownload(document.downloadUrl, document.filename)}
        className="p-2 text-gray-500 hover:text-green-600 hover:bg-green-100 rounded-full transition-colors duration-150"
        title="Download"
      >
        <FiDownload className="h-5 w-5" />
      </button>
    </div>
  </div>
);

export default PayslipViewer;