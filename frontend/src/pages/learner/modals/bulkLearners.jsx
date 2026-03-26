import { useState, Fragment } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, Transition } from '@headlessui/react';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { 
  FiUploadCloud, FiX, FiCheckCircle, FiAlertCircle,
  FiDownload, FiFileText, FiHelpCircle
} from "react-icons/fi";
import { FaFileExcel } from "react-icons/fa";
import { TbFileImport } from "react-icons/tb";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
import { API, LEARNER_ENDPOINTS, getAxiosError } from "../../../helpers/constants";

// Animation variants
const overlayVariants = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.2 } }
};

const modalVariants = {
  hidden: { opacity: 0, y: 20, scale: 0.95 },
  visible: { 
    opacity: 1, y: 0, scale: 1,
    transition: { duration: 0.3, ease: [0.25, 0.46, 0.45, 0.94] }
  },
  exit: { 
    opacity: 0, y: 20, scale: 0.95,
    transition: { duration: 0.2 }
  }
};

export default function AddBulkLearnerModal({ isOpen, onClose, onSuccess }) {
  const [file, setFile] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    validateAndSetFile(droppedFile);
  };

  const handleFileChange = (e) => {
    const selectedFile = e.target.files[0];
    validateAndSetFile(selectedFile);
  };

  const validateAndSetFile = (file) => {
    if (!file) return;

    // Check file type
    const validTypes = [
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel',
      'application/octet-stream'
    ];
    
    if (!validTypes.includes(file.type) && !file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      setError('Please upload a valid Excel file (.xlsx or .xls)');
      return;
    }

    // Check file size (max 10MB)
    if (file.size > 10 * 1024 * 1024) {
      setError('File size must be less than 10MB');
      return;
    }

    setFile(file);
    setError(null);
  };

  const removeFile = () => {
    setFile(null);
    setError(null);
  };

  const downloadTemplate = () => {
    // Create a sample template content
    const template = [
      ['learnerName', 'surname', 'otherNames', 'idNumber', 'email', 'phoneNumber', 'gender', 'race', 'tradeDescription', 'seta', 'municipality'],
      ['John', 'Doe', 'Michael', '1234567890123', 'john.doe@example.com', '0712345678', 'Male', 'Black', 'Electrician', 'merSETA', 'City of Cape Town'],
      ['Jane', 'Smith', 'Anne', '9876543210987', 'jane.smith@example.com', '0823456789', 'Female', 'White', 'Plumber', 'merSETA', 'Ekurhuleni']
    ];
    
    const csvContent = template.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', 'learner_upload_template.xlsx');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
    
    enqueueSnackbar("Template downloaded successfully!", { variant: "success" });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    if (!file) {
      setError("Please select a file to upload.");
      return;
    }

    setIsUploading(true);
    setUploadProgress(0);
    dispatch(showLoading());

    const formData = new FormData();
    formData.append("file", file);
    formData.append("editor", currentUser._id);

    // Simulate progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 90) {
          clearInterval(interval);
          return 90;
        }
        return prev + 10;
      });
    }, 300);

    API.post(LEARNER_ENDPOINTS.bulk, formData, {
      headers: { 'Content-Type': 'multipart/form-data' }
    })
      .then((response) => {
        clearInterval(interval);
        setUploadProgress(100);
        setSuccess(true);
        
        enqueueSnackbar(
          `✅ ${response.data?.count || 'Learners'} added successfully!`, 
          { variant: "success" }
        );
        
        setTimeout(() => {
          onSuccess?.();
          onClose();
        }, 1500);
      })
      .catch((error) => {
        clearInterval(interval);
        setUploadProgress(0);
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
        setError("Upload failed. Please check your file and try again.");
      })
      .finally(() => {
        setIsUploading(false);
        dispatch(hideLoading());
      });
  };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      <Transition appear show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 font-sans" onClose={onClose}>
          <Transition.Child
            as={Fragment}
            enter="ease-out duration-300"
            enterFrom="opacity-0"
            enterTo="opacity-100"
            leave="ease-in duration-200"
            leaveFrom="opacity-100"
            leaveTo="opacity-0"
          >
            <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm" />
          </Transition.Child>

          <div className="fixed inset-0 overflow-y-auto">
            <div className="flex min-h-full items-center justify-center p-4">
              <Transition.Child
                as={Fragment}
                enter="ease-out duration-300"
                enterFrom="opacity-0 scale-95"
                enterTo="opacity-100 scale-100"
                leave="ease-in duration-200"
                leaveFrom="opacity-100 scale-100"
                leaveTo="opacity-0 scale-95"
              >
                <Dialog.Panel className="w-full max-w-lg transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all">
                  {/* Header */}
                  <div className="relative bg-gradient-to-r from-teal-600 to-teal-700 px-6 py-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          <TbFileImport className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <Dialog.Title className="text-base font-semibold text-white">
                            Bulk Import Learners
                          </Dialog.Title>
                          <p className="text-xs text-teal-100 mt-0.5">
                            Upload multiple learners at once
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={onClose}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white/80 hover:text-white"
                      >
                        <FiX size={18} />
                      </button>
                    </div>
                  </div>

                  {/* Body */}
                  <form onSubmit={handleSubmit} className="p-6 space-y-6">
                    {/* Template Download */}
                    <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
                      <div className="flex items-start gap-3">
                        <div className="w-8 h-8 rounded-lg bg-teal-100 flex items-center justify-center flex-shrink-0">
                          <FiHelpCircle className="text-teal-600" size={16} />
                        </div>
                        <div className="flex-1">
                          <h4 className="text-xs font-medium text-slate-800 mb-1">Need a template?</h4>
                          <p className="text-xxs text-slate-500 mb-2">
                            Download our template to ensure your data is formatted correctly
                          </p>
                          <button
                            type="button"
                            onClick={downloadTemplate}
                            className="flex items-center gap-2 px-3 py-1.5 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 transition-colors text-xxs font-medium text-slate-700"
                          >
                            <FiDownload size={12} className="text-teal-600" />
                            Download Template
                          </button>
                        </div>
                      </div>
                    </div>

                    {/* File Upload Area */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-2">
                        Upload Excel File <span className="text-red-500">*</span>
                      </label>
                      
                      {!file ? (
                        <div
                          onDragOver={handleDragOver}
                          onDragLeave={handleDragLeave}
                          onDrop={handleDrop}
                          className={`relative border-2 border-dashed rounded-xl p-8 transition-all cursor-pointer ${
                            isDragging
                              ? 'border-teal-500 bg-teal-50'
                              : 'border-slate-200 hover:border-teal-300 hover:bg-slate-50'
                          }`}
                          onClick={() => document.getElementById('file-upload').click()}
                        >
                          <input
                            id="file-upload"
                            type="file"
                            accept=".xlsx,.xls"
                            onChange={handleFileChange}
                            className="hidden"
                          />
                          <div className="text-center">
                            <FaFileExcel className={`mx-auto h-10 w-10 ${isDragging ? 'text-teal-600' : 'text-slate-400'}`} />
                            <p className="mt-3 text-sm font-medium text-slate-700">
                              {isDragging ? 'Drop your file here' : 'Drag & drop or click to browse'}
                            </p>
                            <p className="mt-1 text-xxs text-slate-500">
                              Supports .xlsx or .xls files (max 10MB)
                            </p>
                          </div>
                        </div>
                      ) : (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="bg-slate-50 rounded-xl p-4 border border-slate-200"
                        >
                          <div className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                              <div className="w-10 h-10 rounded-lg bg-teal-100 flex items-center justify-center">
                                <FaFileExcel className="text-teal-600" size={18} />
                              </div>
                              <div>
                                <p className="text-sm font-medium text-slate-800">{file.name}</p>
                                <p className="text-xxs text-slate-500">
                                  {(file.size / 1024).toFixed(2)} KB
                                </p>
                              </div>
                            </div>
                            <button
                              type="button"
                              onClick={removeFile}
                              className="p-2 text-slate-400 hover:text-red-600 rounded-lg hover:bg-white transition-colors"
                            >
                              <FiX size={16} />
                            </button>
                          </div>

                          {/* Upload Progress */}
                          {isUploading && (
                            <div className="mt-3">
                              <div className="flex items-center justify-between text-xxs mb-1">
                                <span className="text-slate-600">Uploading...</span>
                                <span className="text-teal-600 font-medium">{uploadProgress}%</span>
                              </div>
                              <div className="w-full bg-slate-200 rounded-full h-1.5">
                                <motion.div
                                  initial={{ width: 0 }}
                                  animate={{ width: `${uploadProgress}%` }}
                                  className="h-full bg-gradient-to-r from-teal-500 to-teal-600 rounded-full"
                                />
                              </div>
                            </div>
                          )}

                          {success && (
                            <motion.div
                              initial={{ opacity: 0 }}
                              animate={{ opacity: 1 }}
                              className="mt-3 flex items-center gap-2 text-emerald-600 bg-emerald-50 p-2 rounded-lg"
                            >
                              <FiCheckCircle size={14} />
                              <span className="text-xs">Upload complete! Processing data...</span>
                            </motion.div>
                          )}
                        </motion.div>
                      )}
                    </div>

                    {/* Error Message */}
                    <AnimatePresence>
                      {error && (
                        <motion.div
                          initial={{ opacity: 0, y: -10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
                          className="flex items-center gap-2 p-3 bg-red-50 rounded-lg border border-red-200"
                        >
                          <FiAlertCircle className="text-red-600 flex-shrink-0" size={14} />
                          <span className="text-xs text-red-700">{error}</span>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Actions */}
                    <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={onClose}
                        className="px-4 py-2.5 text-xs font-medium text-slate-700 bg-slate-100 rounded-xl hover:bg-slate-200 transition-colors"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={!file || isUploading}
                        className="px-5 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-xl hover:from-teal-700 hover:to-teal-800 transition-colors text-xs font-medium shadow-md shadow-teal-600/20 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isUploading ? (
                          <>
                            <span className="inline-block w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
                            Uploading...
                          </>
                        ) : (
                          <>
                            <FiUploadCloud size={14} />
                            Upload & Import
                          </>
                        )}
                      </button>
                    </div>
                  </form>
                </Dialog.Panel>
              </Transition.Child>
            </div>
          </div>
        </Dialog>
      </Transition>
    </>
  );
}