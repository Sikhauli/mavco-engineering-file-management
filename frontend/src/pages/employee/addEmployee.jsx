import { useState, useEffect, Fragment } from 'react'
import { Link, Navigate, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, Transition, Listbox } from '@headlessui/react';
import {
  API,
  USER_ENDPOINTS,
  COMPANY_NAME,
  USER_TYPES,
  getAxiosError,
  isSuperUser,
  isAdmin,
  isPermitted
} from "../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";

// Icons
import { 
  FiMail, FiUpload, FiX, FiSend, FiUserPlus,
  FiUsers, FiShield, FiBriefcase, FiUserCheck,
  FiChevronDown, FiCheck, FiAlertCircle, FiFileText,
  FiDownload, FiCopy, FiTrash2
} from 'react-icons/fi';
import { 
  FaUserTie, FaUserCog, FaUserClock, FaUser 
} from "react-icons/fa";
import { 
  TbBuildingCommunity, TbCertificate, TbShieldCheck 
} from "react-icons/tb";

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

// User type options with icons and descriptions
const userTypeOptions = [
  { 
    value: 'ADMIN', 
    label: 'Admin', 
    icon: FaUserTie, 
    color: 'purple',
    description: 'Full system access and user management',
    bgColor: 'bg-purple-100',
    textColor: 'text-purple-700',
    borderColor: 'border-purple-200'
  },
  { 
    value: 'FINANCE', 
    label: 'Finance', 
    icon: FaUserCog, 
    color: 'emerald',
    description: 'Financial data and payroll access',
    bgColor: 'bg-emerald-100',
    textColor: 'text-emerald-700',
    borderColor: 'border-emerald-200'
  },
  { 
    value: 'HR', 
    label: 'HR', 
    icon: FaUserClock, 
    color: 'amber',
    description: 'Employee management and documents',
    bgColor: 'bg-amber-100',
    textColor: 'text-amber-700',
    borderColor: 'border-amber-200'
  },
  { 
    value: 'EMPLOYEE', 
    label: 'Employee', 
    icon: FaUser, 
    color: 'teal',
    description: 'Basic employee access',
    bgColor: 'bg-teal-100',
    textColor: 'text-teal-700',
    borderColor: 'border-teal-200'
  },
];

export default function InviteEmployeeModal({ isOpen, handleOpen, onClose }) {
  const [emails, setEmails] = useState([]);
  const [emailInput, setEmailInput] = useState('');
  const [selectedType, setSelectedType] = useState(userTypeOptions[3]); // Default to Employee
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(false);
  const [isDragging, setIsDragging] = useState(false);

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Handle drag events
  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = (e) => {
    e.preventDefault();
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    
    const file = e.dataTransfer.files[0];
    if (file && (file.type === 'text/plain' || file.name.endsWith('.csv') || file.name.endsWith('.txt'))) {
      processFile(file);
    } else {
      setError('Please upload a .txt or .csv file');
    }
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      processFile(file);
    }
  };

  const processFile = (file) => {
    const reader = new FileReader();
    reader.onload = () => {
      const fileContent = reader.result;
      extractEmails(fileContent);
    };
    reader.readAsText(file);
  };

  const extractEmails = (text) => {
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
    const foundEmails = text.match(emailRegex);

    if (foundEmails && foundEmails.length > 0) {
      // Add new emails to existing list, avoiding duplicates
      setEmails(prev => {
        const newEmails = [...new Set([...prev, ...foundEmails])];
        return newEmails;
      });
      setError(null);
      enqueueSnackbar(`Found ${foundEmails.length} email(s) in file`, { variant: "success" });
    } else {
      setError('No valid emails found in the file.');
    }
  };

  const addEmail = () => {
    if (!emailInput) return;
    
    // Validate email format
    const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/;
    if (!emailRegex.test(emailInput)) {
      setError('Please enter a valid email address');
      return;
    }

    // Check for duplicates
    if (emails.includes(emailInput)) {
      setError('This email has already been added');
      return;
    }

    setEmails(prev => [...prev, emailInput]);
    setEmailInput('');
    setError(null);
  };

  const removeEmail = (emailToRemove) => {
    setEmails(prev => prev.filter(email => email !== emailToRemove));
  };

  const clearAllEmails = () => {
    setEmails([]);
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addEmail();
    }
  };

  const submit = (e) => {
    e.preventDefault();
    
    if (emails.length === 0) {
      setError('Please add at least one email address');
      return;
    }
    dispatch(showLoading());
    
    const values = {
      emails: emails,
      type: selectedType.value
    };

    API.post(USER_ENDPOINTS.invite, values)
      .then((response) => {
        enqueueSnackbar(
          `Invitation${emails.length > 1 ? 's' : ''} sent successfully!`, 
          { variant: "success" }
        );
        setTimeout(() => {
          setEmails([]);
          setEmailInput('');
          setSelectedType(userTypeOptions[3]);
          dispatch(hideLoading());
          onClose();
        }, 1500);
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
        dispatch(hideLoading());
      });
  };

  const copyEmails = () => {
    navigator.clipboard.writeText(emails.join('\n'));
    enqueueSnackbar('Emails copied to clipboard', { variant: "success" });
  };

  return (
    <>
      {/* Custom font styles */}
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      <Transition appear show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 font-sans" onClose={onClose}>
          {/* Overlay */}
          <motion.div
            variants={overlayVariants}
            initial="hidden"
            animate="visible"
            exit="hidden"
            className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm"
          />

          {/* Modal */}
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
                <Dialog.Panel className="w-full max-w-2xl transform overflow-hidden rounded-2xl bg-white shadow-2xl transition-all">
                  {/* Header */}
                  <div className="relative bg-gradient-to-r from-teal-600 to-teal-700 px-6 py-5">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          <FiUserPlus className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <Dialog.Title className="text-base font-semibold text-white">
                            Invite New Team Members
                          </Dialog.Title>
                          <p className="text-xs text-teal-100 mt-0.5">
                            Send invitations to join your organization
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

                    {/* Progress indicator */}
                    {success && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="absolute bottom-0 left-0 right-0 h-1 bg-white/30 overflow-hidden"
                      >
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: '100%' }}
                          transition={{ duration: 1.5 }}
                          className="h-full bg-white"
                        />
                      </motion.div>
                    )}
                  </div>

                  {/* Body */}
                  <form onSubmit={submit} className="p-6 space-y-6">
                    {/* User Type Selection */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-2">
                        Select User Type <span className="text-red-500">*</span>
                      </label>
                      <Listbox value={selectedType} onChange={setSelectedType}>
                        <div className="relative">
                          <Listbox.Button className="relative w-full cursor-pointer rounded-xl border border-slate-200 bg-white py-3 pl-4 pr-10 text-left hover:border-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 transition-colors">
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-lg ${selectedType.bgColor} flex items-center justify-center`}>
                                <selectedType.icon className={`w-4 h-4 ${selectedType.textColor}`} />
                              </div>
                              <div>
                                <span className="block text-sm font-medium text-slate-800">
                                  {selectedType.label}
                                </span>
                                <span className="block text-xxs text-slate-500">
                                  {selectedType.description}
                                </span>
                              </div>
                            </div>
                            <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-4">
                              <FiChevronDown className="h-4 w-4 text-slate-400" aria-hidden="true" />
                            </span>
                          </Listbox.Button>

                          <Transition
                            as={Fragment}
                            leave="transition ease-in duration-100"
                            leaveFrom="opacity-100"
                            leaveTo="opacity-0"
                          >
                            <Listbox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-xl bg-white py-1 shadow-lg border border-slate-200 focus:outline-none">
                              {userTypeOptions.map((type) => (
                                <Listbox.Option
                                  key={type.value}
                                  className={({ active }) =>
                                    `relative cursor-pointer select-none py-2.5 px-3 ${
                                      active ? 'bg-slate-50' : ''
                                    }`
                                  }
                                  value={type}
                                >
                                  {({ selected }) => (
                                    <div className="flex items-center gap-3">
                                      <div className={`w-8 h-8 rounded-lg ${type.bgColor} flex items-center justify-center`}>
                                        <type.icon className={`w-4 h-4 ${type.textColor}`} />
                                      </div>
                                      <div className="flex-1">
                                        <div className="flex items-center justify-between">
                                          <span className={`block text-sm font-medium ${
                                            selected ? 'text-teal-600' : 'text-slate-800'
                                          }`}>
                                            {type.label}
                                          </span>
                                          {selected && (
                                            <FiCheck className="h-4 w-4 text-teal-600" />
                                          )}
                                        </div>
                                        <span className="block text-xxs text-slate-500">
                                          {type.description}
                                        </span>
                                      </div>
                                    </div>
                                  )}
                                </Listbox.Option>
                              ))}
                            </Listbox.Options>
                          </Transition>
                        </div>
                      </Listbox>
                    </div>

                    {/* Email Input */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-2">
                        Add Email Addresses <span className="text-red-500">*</span>
                      </label>
                      <div className="flex gap-2">
                        <div className="flex-1 relative">
                          <FiMail className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={14} />
                          <input
                            type="email"
                            value={emailInput}
                            onChange={(e) => setEmailInput(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="Enter email address"
                            className="w-full pl-9 pr-3 py-2.5 text-sm text-slate-500 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={addEmail}
                          className="px-4 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-xl hover:from-teal-700 hover:to-teal-800 transition-colors text-sm font-medium shadow-md shadow-teal-600/20 flex items-center gap-2"
                        >
                          <FiUserPlus size={14} />
                          Add
                        </button>
                      </div>
                    </div>

                    {/* Email List */}
                    {emails.length > 0 && (
                      <motion.div
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        className="bg-slate-50 rounded-xl p-4 border border-slate-200"
                      >
                        <div className="flex items-center justify-between mb-3">
                          <div className="flex items-center gap-2">
                            <FiMail className="text-teal-600" size={14} />
                            <span className="text-xs font-medium text-slate-700">
                              Added Emails ({emails.length})
                            </span>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={copyEmails}
                              className="p-1.5 text-slate-400 hover:text-teal-600 rounded-lg hover:bg-white transition-colors"
                              title="Copy all"
                            >
                              <FiCopy size={14} />
                            </button>
                            <button
                              type="button"
                              onClick={clearAllEmails}
                              className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg hover:bg-white transition-colors"
                              title="Clear all"
                            >
                              <FiTrash2 size={14} />
                            </button>
                          </div>
                        </div>
                        <div className="max-h-32 overflow-y-auto space-y-1.5 pr-2">
                          {emails.map((email, index) => (
                            <motion.div
                              key={index}
                              initial={{ opacity: 0, x: -10 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.03 }}
                              className="flex items-center justify-between group bg-white rounded-lg px-3 py-2 border border-slate-100"
                            >
                              <span className="text-xs text-slate-600">{email}</span>
                              <button
                                type="button"
                                onClick={() => removeEmail(email)}
                                className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-red-50 rounded"
                              >
                                <FiX className="text-red-500" size={12} />
                              </button>
                            </motion.div>
                          ))}
                        </div>
                      </motion.div>
                    )}

                    {/* File Upload */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-2">
                        Or Upload File
                      </label>
                      <div
                        onDragOver={handleDragOver}
                        onDragLeave={handleDragLeave}
                        onDrop={handleDrop}
                        className={`relative border-2 border-dashed rounded-xl p-6 transition-all ${
                          isDragging
                            ? 'border-teal-500 bg-teal-50'
                            : 'border-slate-200 hover:border-teal-300 hover:bg-slate-50'
                        }`}
                      >
                        <input
                          type="file"
                          id="file-upload"
                          accept=".txt,.csv"
                          onChange={handleFileUpload}
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                        />
                        <div className="text-center">
                          <FiUpload className={`mx-auto h-8 w-8 ${isDragging ? 'text-teal-600' : 'text-slate-400'}`} />
                          <p className="mt-2 text-xs font-medium text-slate-700">
                            {isDragging ? 'Drop your file here' : 'Drag & drop or click to upload'}
                          </p>
                          <p className="mt-1 text-xxs text-slate-500">
                            Supports .txt or .csv files with email addresses
                          </p>
                        </div>
                      </div>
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
                        disabled={emails.length === 0 || success}
                        className="px-5 py-2.5 bg-linear-to-r from-teal-600 to-teal-700 text-white rounded-xl hover:from-teal-700 hover:to-teal-800 transition-colors text-xs font-medium shadow-md shadow-teal-600/20 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        <FiSend size={14} />
                        Send Invitation{emails.length > 1 ? 's' : ''}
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