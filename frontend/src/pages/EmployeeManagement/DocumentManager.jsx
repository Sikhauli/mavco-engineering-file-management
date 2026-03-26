import React, { useState, useEffect } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { motion, AnimatePresence } from 'framer-motion';

// Helpers
import {
  API,
  UPLOAD_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";

import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// Icons
import { 
  FiUpload, 
  FiRefreshCw, 
  FiDownload, 
  FiEye, 
  FiTrash2, 
  FiX,
  FiFile,
  FiFileText,
  FiImage,
  FiArchive,
  FiFilter,
  FiPlus,
  FiFolder,
  FiClock,
  FiCheckCircle,
  FiAlertCircle,
  FiXCircle,
  FiSearch,
  FiChevronDown,
  FiUser,
} from 'react-icons/fi';
import { 
  BsFilePdf, 
  BsFileWord, 
  BsFileImage, 
  BsFileEarmarkText 
} from 'react-icons/bs';
import { MdOutlineCloudUpload } from 'react-icons/md';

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
const StatCard = ({ icon: Icon, label, value, color = 'blue' }) => {
  const colors = {
    blue: 'from-blue-50 to-blue-100 text-blue-600 border-blue-200',
    green: 'from-green-50 to-green-100 text-green-600 border-green-200',
    purple: 'from-purple-50 to-purple-100 text-purple-600 border-purple-200',
    amber: 'from-amber-50 to-amber-100 text-amber-600 border-amber-200',
    red: 'from-red-50 to-red-100 text-red-600 border-red-200',
  };

  return (
    <motion.div 
      whileHover={{ y: -1 }}
      className={`bg-linear-to-br ${colors[color]} p-3 rounded-xl border shadow-sm`}
    >
      <div className="flex items-center gap-2">
        <div className="p-1.5 bg-white/60 rounded-lg">
          <Icon className="w-3.5 h-3.5" />
        </div>
        <div>
          <p className="text-xxs font-medium text-gray-500 uppercase tracking-wider">{label}</p>
          <p className="text-sm font-bold text-gray-800">{value}</p>
        </div>
      </div>
    </motion.div>
  );
};

// Filter Button Component
const FilterButton = ({ label, active, onClick, count }) => (
  <motion.button
    whileHover={{ scale: 1.02 }}
    whileTap={{ scale: 0.98 }}
    onClick={onClick}
    className={`relative px-3 py-1.5 rounded-lg text-xxs font-medium transition-all flex items-center gap-1.5 ${
      active 
        ? 'bg-green-500 text-white shadow-sm shadow-green-500/25' 
        : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
    }`}
  >
    {label}
    {count !== undefined && (
      <span className={`px-1.5 py-0.5 rounded-full text-xxs ${
        active ? 'bg-white/20 text-white' : 'bg-gray-200 text-gray-600'
      }`}>
        {count}
      </span>
    )}
  </motion.button>
);

// Document Card Component
const DocumentCard = ({ doc, onDelete, getFileIcon, getStatusColor, getTypeColor, formatDate }) => {
  const [isHovered, setIsHovered] = useState(false);
  const currentUser = useSelector((state) => state.user.value);

  // Determine if user is admin/HR/finance who can approve
  const canApprove = ['ADMIN', 'SUPER-ADMIN', 'HR', 'FINANCE'].includes(currentUser?.type?.toUpperCase());
  
  // Determine document status
  const statusIcons = {
    approved: <FiCheckCircle className="w-3 h-3 text-green-600" />,
    pending: <FiClock className="w-3 h-3 text-amber-500" />,
    rejected: <FiXCircle className="w-3 h-3 text-red-500" />,
  };

  const statusLabels = {
    approved: 'Approved',
    pending: 'Pending Approval',
    rejected: 'Rejected'
  };

  // Get display status from doc properties
  const displayStatus = doc.isApproved === "approved"
    ? "approved"
    : doc.isApproved === "rejected"
    ? "rejected"
    : "pending";
    
  return (
    <motion.div
      variants={itemVariants}
      onHoverStart={() => setIsHovered(true)}
      onHoverEnd={() => setIsHovered(false)}
      className="group relative"
    >
      <div className={`
        relative p-3 rounded-xl border-2 transition-all duration-200
        ${isHovered 
          ? 'border-green-200 bg-linear-to-r from-green-50/30 to-transparent shadow-md' 
          :  displayStatus === "approved" 
            ? 'border-green-100 bg-green-50/30' 
            : displayStatus === "rejected"
              ? 'border-red-100 bg-red-50/30'
              : 'border-gray-100 bg-white hover:border-gray-200'
        }
      `}>
        {/* Header with icon and status */}
        <div className="flex items-start justify-between mb-2">
          <div className={`
            p-2 rounded-lg transition-all duration-200
            ${isHovered 
              ? 'bg-linear-to-br from-green-500 to-emerald-500' 
              :  displayStatus === "approved"
                ? 'bg-green-100'
                : displayStatus === "rejected"
                  ? 'bg-red-100'
                  : 'bg-gray-100'
            }
          `}>
            <span className={`text-lg ${
              isHovered 
                ? 'text-white' 
                :  displayStatus === "approved"
                  ? 'text-green-600'
                  : displayStatus === "rejected"
                    ? 'text-red-600'
                    : 'text-gray-600'
            }`}>
              {getFileIcon(doc.originalFileName)}
            </span>
          </div>
          
          <div className="flex items-center gap-1.5">
            <span className={`flex items-center gap-1 px-2 py-0.5 rounded-full text-xxs font-medium border ${getStatusColor(displayStatus)}`}>
              {statusIcons[displayStatus]}
              {statusLabels[displayStatus]}
            </span>
          </div>
        </div>

        {/* Document Info */}
        <div className="mb-3">
          <h3 className="text-xs font-semibold text-gray-800 mb-1 truncate group-hover:text-green-700 transition-colors">
            {doc.name || doc.originalFileName || 'Untitled Document'}
          </h3>
          
          <div className="flex items-center gap-2 text-xxs text-gray-500">
            <span className="flex items-center gap-1">
              <FiFile className="w-3 h-3" />
              {doc.size || '0 MB'}
            </span>
            <span>•</span>
            <span className="flex items-center gap-1">
              <FiClock className="w-3 h-3" />
              {formatDate(doc.createdAt)}
            </span>
          </div>
          
          {/* Show rejection reason if available */}
          {doc.rejected && (
            <div className="mt-1 text-xxs text-red-600 bg-red-50 p-1 rounded border border-red-100">
              <span className="font-medium">Reason:</span> Please upload a more clear and visible document, thanks
            </div>
          )}
        </div>

        {/* Footer with type and actions */}
        <div className="flex items-center justify-between">
          <span className={`px-2 py-0.5 rounded-full text-xxs font-medium border ${getTypeColor(doc.type)}`}>
            {doc.type || 'Document'}
          </span>

          <div className="flex items-center gap-0.5">
            {/* View Button */}
            <motion.a
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              href={doc.viewUrl || doc.imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="p-1.5 text-gray-400 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
              title="View Document"
            >
              <FiEye className="w-3.5 h-3.5" />
            </motion.a>
            
            {/* Download Button */}
            <motion.a
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              href={doc.downloadUrl || doc.imageUrl}
              target="_blank"
              rel="noopener noreferrer"
              download={doc.originalFileName}
              className="p-1.5 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              title="Download"
            >
              <FiDownload className="w-3.5 h-3.5" />
            </motion.a>
            
            {/* Delete Button - Only show for document owner or admins */}
            {(currentUser?._id === doc.owner?._id || currentUser?._id === doc.editor?._id || canApprove) && (
              <motion.button
                whileHover={{ scale: 1.1 }}
                whileTap={{ scale: 0.95 }}
                onClick={() => onDelete(doc._id)}
                className="p-1.5 text-gray-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                title="Delete Document"
              >
                <FiTrash2 className="w-3.5 h-3.5" />
              </motion.button>
            )}
          </div>
        </div>

        {/* Uploader info */}
        <div className="mt-2 pt-2 border-t border-gray-100 text-xxs text-gray-400 flex items-center gap-1">
          <FiUser className="w-2.5 h-2.5" />
          Uploaded by: {doc.owner?.firstName || doc.editor?.firstName || 'Unknown'} {doc.owner?.lastName || doc.editor?.lastName || ''}
        </div>

        {/* Hover accent line */}
        <AnimatePresence>
          {isHovered && (
            <motion.div
              initial={{ scaleX: 0 }}
              animate={{ scaleX: 1 }}
              exit={{ scaleX: 0 }}
              className="absolute bottom-0 left-3 right-3 h-0.5 bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
            />
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
};

// Upload Modal Component
const UploadModal = ({ isOpen, onClose, onSubmit, title, documentTypes, newDocument, onInputChange, selectedFile, onFileChange }) => {
  if (!isOpen) return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 z-50"
        onClick={onClose}
      >
        <motion.div
          initial={{ scale: 0.95, opacity: 0, y: 20 }}
          animate={{ scale: 1, opacity: 1, y: 0 }}
          exit={{ scale: 0.95, opacity: 0, y: 20 }}
          transition={{ duration: 0.2 }}
          className="bg-white rounded-xl w-full max-w-md overflow-hidden shadow-xl"
          onClick={(e) => e.stopPropagation()}
        >
          {/* Modal Header */}
          <div className="relative bg-linear-to-r from-green-600 to-emerald-600 p-4">
            <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,black)]" />
            <div className="relative flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-white/20 rounded-lg">
                  <MdOutlineCloudUpload className="w-4 h-4 text-white" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-white">{title}</h3>
                  <p className="text-xxs text-green-100">Fill in the document details</p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-1 hover:bg-white/20 rounded-lg transition-colors"
              >
                <FiX className="w-4 h-4 text-white" />
              </button>
            </div>
          </div>

          {/* Modal Form */}
          <form onSubmit={onSubmit} className="p-4 space-y-4">
            {/* Document Name */}
            <div>
              <label className="block text-xxs font-medium text-gray-700 uppercase tracking-wider mb-1.5">
                Document Name
              </label>
              <input
                type="text"
                name="name"
                value={newDocument.name}
                onChange={onInputChange}
                className="w-full px-3 py-2 text-xs text-gray-500 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 bg-gray-50"
                placeholder="e.g., Employment Contract"
                required
              />
            </div>

            {/* Document Type */}
            <div>
              <label className="block text-xxs font-medium text-gray-700 uppercase tracking-wider mb-1.5">
                Document Type
              </label>
              <select
                name="type"
                value={newDocument.type}
                onChange={onInputChange}
                className="w-full px-3 py-2 text-xs text-gray-500 border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500 bg-gray-50"
                required
              >
                <option value="">Select type</option>
                {documentTypes.map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            {/* File Upload */}
            <div>
              <label className="block text-xxs font-medium text-gray-700 uppercase tracking-wider mb-1.5">
                Select File
              </label>
              <div className="border-2 border-dashed border-gray-200 rounded-lg p-4 text-center hover:border-green-300 transition-colors bg-gray-50/50">
                <div className="text-2xl mb-1">📁</div>
                <p className="text-xxs text-gray-500 mb-1">
                  Drag & drop or <span className="text-green-600 font-medium">browse</span>
                </p>
                <p className="text-xxs text-gray-400">Max file size: 10MB</p>
                
                <input
                  type="file"
                  id="file-input"
                  onChange={onFileChange}
                  className="hidden"
                  required
                />
                
                <label
                  htmlFor="file-input"
                  className="inline-block mt-2 px-3 py-1.5 bg-green-50 text-green-700 text-xxs font-medium rounded-lg cursor-pointer hover:bg-green-100 transition-colors border border-green-200"
                >
                  Choose File
                </label>
                
                {selectedFile && (
                  <motion.div
                    initial={{ opacity: 0, y: 5 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="mt-2 p-2 bg-green-50 rounded-lg border border-green-200"
                  >
                    <p className="text-xxs text-green-700 truncate">
                      ✓ {selectedFile.name}
                    </p>
                  </motion.div>
                )}
              </div>
            </div>

            {/* Form Actions */}
            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={onClose}
                className="px-3 py-1.5 text-xxs font-medium text-gray-600 hover:text-gray-800 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-3 py-1.5 text-xxs font-medium text-white bg-gradient-to-r from-green-600 to-emerald-600 rounded-lg hover:from-green-700 hover:to-emerald-700 transition-colors shadow-sm"
              >
                Upload Document
              </button>
            </div>
          </form>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

const DocumentManager = () => {
  const [showEmployeeModal, setShowEmployeeModal] = useState(false);
  const [showStudentModal, setShowStudentModal] = useState(false);
  const [documents, setDocuments] = useState([]);
  const [filter, setFilter] = useState('all');
  const [newDocument, setNewDocument] = useState({ name: '', type: '' });
  const [selectedFile, setSelectedFile] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');

  // Hooks
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  // Determine user status based on currentUser.type
  const getUserStatus = () => {
    if (!currentUser || !currentUser.type) return 'employee';
    
    const userType = currentUser.type.toUpperCase();
    
    if (userType === 'LEARNER') {
      return 'student';
    } else if (['EMPLOYEE', 'FINANCE', 'HR'].includes(userType)) {
      return 'employee';
    }
    
    return 'employee'; // default fallback
  };

  const userStatus = getUserStatus();

  // Fetch documents on component mount and when currentUser changes
  useEffect(() => {
    fetchFiles();
  }, [currentUser]);

  const fetchFiles = () => {
    if (currentUser) {
      dispatch(showLoading());
      API.get(`${UPLOAD_ENDPOINTS.owner}?id=${currentUser._id}`)
        .then((response) => {
          setDocuments(response);
        })
        .catch((error) => {
          enqueueSnackbar(getAxiosError(error), { variant: "error" });
        })
        .finally(() => {
          dispatch(hideLoading());
        });
    }
  };

  const handleFileChange = (e) => {
    setSelectedFile(e.target.files[0]);
  };

  const submitDocument = (e, isStudent = false) => {
    e.preventDefault();
    
    if (!selectedFile) {
      enqueueSnackbar("Please select a file to upload", { variant: "error" });
      return;
    }
    
    dispatch(showLoading());
    const formData = new FormData();
    
    formData.append("files", selectedFile);
    formData.append("imageName", newDocument.name);
    formData.append("originalFileName", selectedFile.name);
    formData.append("size", `${(selectedFile.size / (1024 * 1024)).toFixed(1)} MB`);
    formData.append("type", newDocument.type);
    
    if (currentUser) {
      formData.append("editor", currentUser._id);
      formData.append("owner", currentUser._id);
    }

    API.post(UPLOAD_ENDPOINTS.owner, formData)
      .then(() => {
        enqueueSnackbar("Document uploaded successfully!", { variant: "success" });
        fetchFiles(); // Refresh the documents list
        
        // Reset form state
        setNewDocument({ name: '', type: '' });
        setSelectedFile(null);
        
        if (isStudent) {
          setShowStudentModal(false);
        } else {
          setShowEmployeeModal(false);
        }
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
      });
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

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setNewDocument({ ...newDocument, [name]: value });
  };

  // Calculate document counts by type
  const documentCounts = documents.reduce((acc, doc) => {
    acc[doc.type] = (acc[doc.type] || 0) + 1;
    return acc;
  }, {});

  // Filter documents based on filter and search term
  const filteredDocuments = documents.filter(doc => {
    const matchesFilter = filter === 'all' || doc.type === filter;
    const matchesSearch = searchTerm === '' || 
      doc.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.originalFileName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      doc.type?.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  const documentTypes = {
    employee: ['Employment', 'Financial', 'Identification', 'Other'],
    student: ['Academic', 'Financial', 'Identification', 'Other']
  };

  const getFileIcon = (fileName) => {
    if (!fileName) return <FiFile className="w-4 h-4" />;
    const extension = fileName.split('.').pop().toLowerCase();
    
    if (extension === 'pdf') return <BsFilePdf className="w-4 h-4 text-red-500" />;
    if (['docx', 'doc'].includes(extension)) return <BsFileWord className="w-4 h-4 text-blue-500" />;
    if (['jpg', 'jpeg', 'png', 'gif', 'bmp'].includes(extension)) return <BsFileImage className="w-4 h-4 text-green-500" />;
    if (['txt', 'rtf'].includes(extension)) return <BsFileEarmarkText className="w-4 h-4 text-gray-500" />;
    
    return <FiFile className="w-4 h-4 text-gray-400" />;
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'APPROVED': return 'bg-green-50 text-green-700 border-green-200';
      case 'PENDING': return 'bg-yellow-50 text-yellow-700 border-yellow-200';
      case 'REJECTED': return 'bg-red-50 text-red-700 border-red-200';
      case 'OPEN': return 'bg-blue-50 text-blue-700 border-blue-200';
      default: return 'bg-gray-50 text-gray-700 border-gray-200';
    }
  };

  const getTypeColor = (type) => {
    switch (type) {
      case 'Employment':
      case 'Academic': return 'bg-green-50 text-green-700 border-green-200';
      case 'Financial': return 'bg-blue-50 text-blue-700 border-blue-200';
      case 'Identification': return 'bg-orange-50 text-orange-700 border-orange-200';
      default: return 'bg-purple-50 text-purple-700 border-purple-200';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
  };

  // Calculate stats
  const stats = {
    total: documents.length,
    approved: documents.filter(d => d.status === 'APPROVED').length,
    pending: documents.filter(d => d.status === 'PENDING').length,
    types: Object.keys(documentCounts).length
  };

  // Only show upload buttons if the user type matches
  const showEmployeeUpload = ['employee', 'finance', 'hr'].includes(currentUser?.type?.toLowerCase());
  const showStudentUpload = currentUser?.type?.toUpperCase() === 'LEARNER';

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-gray-50/80 p-3 md:p-4 font-sans"
    >
      {/* Custom font sizes */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      <div className="max-w-7xl mx-auto">
        {/* Header Section - Simplified */}
        <motion.div variants={itemVariants} className="mb-4">
          <div className="relative overflow-hidden rounded-xl bg-linear-to-r from-green-600 to-emerald-600 p-4 shadow-lg">
            <div className="absolute inset-0 bg-grid-white/10 [mask-image:linear-gradient(0deg,transparent,black)]" />
            
            <div className="relative flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg backdrop-blur-sm">
                  <FiFolder className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-sm font-bold text-white flex items-center gap-2">
                    Document Management
                    <span className="px-1.5 py-0.5 bg-white/20 rounded-full text-xxs">
                      {userStatus === 'student' ? 'Student' : 'Employee'}
                    </span>
                  </h2>
                  <p className="text-xxs text-green-100">Upload and manage your documents securely</p>
                </div>
              </div>

              {/* Upload Buttons */}
              <div className="flex gap-2 w-full sm:w-auto">
                {showEmployeeUpload && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white text-green-600 rounded-lg text-xxs font-medium hover:bg-green-50 transition-colors shadow-sm"
                    onClick={() => setShowEmployeeModal(true)}
                  >
                    <FiUpload className="w-3.5 h-3.5" />
                    Employee Upload
                  </motion.button>
                )}
                {showStudentUpload && (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 px-3 py-1.5 bg-white text-green-600 rounded-lg text-xxs font-medium hover:bg-green-50 transition-colors shadow-sm"
                    onClick={() => setShowStudentModal(true)}
                  >
                    <FiUpload className="w-3.5 h-3.5" />
                    Student Upload
                  </motion.button>
                )}
              </div>
            </div>
          </div>
        </motion.div>

        {/* Stats Cards */}
        <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-4">
          <StatCard icon={FiFolder} label="Total Documents" value={stats.total} color="blue" />
          <StatCard icon={FiCheckCircle} label="Approved" value={stats.approved} color="green" />
          <StatCard icon={FiClock} label="Pending" value={stats.pending} color="amber" />
          <StatCard icon={FiFileText} label="Categories" value={stats.types} color="purple" />
        </motion.div>

        {/* Search and Filter Section */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 p-3 mb-4 shadow-sm">
          <div className="flex flex-col sm:flex-row gap-3">
            {/* Search */}
            <div className="relative flex-1">
              <FiSearch className="absolute left-2.5 top-1/2 transform -translate-y-1/2 text-gray-400 w-3.5 h-3.5" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search documents..."
                className="w-full pl-8 pr-3 py-2 text-xs border border-gray-200 rounded-lg bg-gray-50 focus:outline-none focus:ring-2 focus:ring-green-500/20 focus:border-green-500"
              />
            </div>

            {/* Filter Buttons */}
            <div className="flex flex-wrap items-center gap-1.5">
              <FilterButton 
                label="All" 
                active={filter === 'all'} 
                onClick={() => setFilter('all')}
                count={documents.length}
              />
              {documentTypes[userStatus].map(type => (
                <FilterButton
                  key={type}
                  label={type}
                  active={filter === type}
                  onClick={() => setFilter(type)}
                  count={documentCounts[type]}
                />
              ))}
            </div>

            {/* Refresh Button */}
            <motion.button
              whileHover={{ rotate: 180 }}
              whileTap={{ scale: 0.95 }}
              onClick={fetchFiles}
              className="p-2 text-gray-400 hover:text-green-600 hover:bg-green-50 rounded-lg transition-colors"
              title="Refresh"
            >
              <FiRefreshCw className="w-4 h-4" />
            </motion.button>
          </div>
        </motion.div>

        {/* Documents Grid */}
        <motion.div variants={itemVariants} className="bg-white rounded-xl border border-gray-200 p-4 shadow-sm">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-xs font-semibold text-gray-800 flex items-center gap-2">
              <FiFileText className="w-4 h-4 text-green-500" />
              Your Documents
              <span className="px-1.5 py-0.5 bg-gray-100 rounded-full text-xxs text-gray-600">
                {filteredDocuments.length}
              </span>
            </h3>
          </div>

          {filteredDocuments.length === 0 ? (
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="text-center py-8"
            >
              <div className="relative inline-block">
                <div className="w-16 h-16 bg-gray-100 rounded-2xl flex items-center justify-center">
                  <FiFolder className="w-6 h-6 text-gray-400" />
                </div>
                <div className="absolute -top-2 -right-2 w-5 h-5 bg-green-100 rounded-full flex items-center justify-center">
                  <FiPlus className="w-3 h-3 text-green-600" />
                </div>
              </div>
              <h4 className="text-xs font-semibold text-gray-700 mt-3">No documents found</h4>
              <p className="text-xxs text-gray-400 mt-1">
                {searchTerm 
                  ? `No results matching "${searchTerm}"` 
                  : 'Upload your first document to get started'}
              </p>
              {(showEmployeeUpload || showStudentUpload) && (
                <button
                  onClick={() => showEmployeeUpload ? setShowEmployeeModal(true) : setShowStudentModal(true)}
                  className="mt-3 px-3 py-1.5 bg-green-50 text-green-700 rounded-lg text-xxs font-medium hover:bg-green-100 transition-colors inline-flex items-center gap-1.5 border border-green-200"
                >
                  <FiUpload className="w-3.5 h-3.5" />
                  Upload Now
                </button>
              )}
            </motion.div>
          ) : (
            <motion.div 
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3"
            >
              {filteredDocuments.map(doc => (
                <DocumentCard
                  key={doc._id}
                  doc={doc}
                  onDelete={deleteFile}
                  getFileIcon={getFileIcon}
                  getStatusColor={getStatusColor}
                  getTypeColor={getTypeColor}
                  formatDate={formatDate}
                />
              ))}
            </motion.div>
          )}
        </motion.div>
      </div>

      {/* Employee Upload Modal */}
      <UploadModal
        isOpen={showEmployeeModal}
        onClose={() => {
          setShowEmployeeModal(false);
          setSelectedFile(null);
          setNewDocument({ name: '', type: '' });
        }}
        onSubmit={(e) => submitDocument(e, false)}
        title="Upload Employee Document"
        documentTypes={documentTypes.employee}
        newDocument={newDocument}
        onInputChange={handleInputChange}
        selectedFile={selectedFile}
        onFileChange={handleFileChange}
      />

      {/* Student Upload Modal */}
      <UploadModal
        isOpen={showStudentModal}
        onClose={() => {
          setShowStudentModal(false);
          setSelectedFile(null);
          setNewDocument({ name: '', type: '' });
        }}
        onSubmit={(e) => submitDocument(e, true)}
        title="Upload Student Document"
        documentTypes={documentTypes.student}
        newDocument={newDocument}
        onInputChange={handleInputChange}
        selectedFile={selectedFile}
        onFileChange={handleFileChange}
      />
    </motion.div>
  );
};

export default DocumentManager;