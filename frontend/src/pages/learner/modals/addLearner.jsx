// import { useState } from 'react';
// import { useDispatch, useSelector } from "react-redux";
// import { useSnackbar } from "notistack";
// import { FiUploadCloud, FiX, FiSend, FiMail, FiPlus } from "react-icons/fi";
// import { motion, AnimatePresence } from "framer-motion";
// import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
// import { API, USER_ENDPOINTS, USER_TYPES, getAxiosError } from "../../../helpers/constants";

// export default function InviteEmployeeModal({ isOpen, handleOpen }) {
//     const [emails, setEmails] = useState([]);
//     const [inputEmail, setInputEmail] = useState("");
//     const [error, setError] = useState(null);
//     const [isDragging, setIsDragging] = useState(false);
//     const [isSending, setIsSending] = useState(false);

//     const currentUser = useSelector((state) => state.user.value);
//     const { enqueueSnackbar } = useSnackbar();
//     const dispatch = useDispatch();

//     const handleFileUpload = (e) => {
//         const file = e.target.files[0];
//         if (file) {
//             dispatch(showLoading());
//             setTimeout(() => {
//                 processFile(file);
//                 dispatch(hideLoading());
//             }, 800);
//         }
//     };

//     const handleDragOver = (e) => {
//         e.preventDefault();
//         setIsDragging(true);
//     };

//     const handleDragLeave = () => {
//         setIsDragging(false);
//     };

//     const handleDrop = (e) => {
//         e.preventDefault();
//         setIsDragging(false);
//         const file = e.dataTransfer.files[0];
//         if (file) handleFileUpload({ target: { files: [file] } });
//     };

//     const processFile = (file) => {
//         const reader = new FileReader();
//         reader.onload = () => {
//             const fileContent = reader.result;
//             extractEmails(fileContent);
//         };
//         reader.readAsText(file);
//     };

//     const extractEmails = (text) => {
//         const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
//         const foundEmails = text.match(emailRegex);
      
//         if (foundEmails) {
//             setEmails(prev => [...new Set([...prev, ...foundEmails])]);
//             setError(null);
//             enqueueSnackbar(`${foundEmails.length} emails found!`, { variant: "success" });
//         } else {
//             setError('No valid emails found in the file.');
//         }
//     };

//     const addEmail = (e) => {
//         e.preventDefault();
//         if (inputEmail && validateEmail(inputEmail)) {
//             setEmails(prev => [...new Set([...prev, inputEmail])]);
//             setInputEmail("");
            
//             // Add magical particle effect
//             const button = e.currentTarget;
//             button.classList.add("animate-pulse");
//             setTimeout(() => button.classList.remove("animate-pulse"), 500);
//         }
//     };

//     const validateEmail = (email) => {
//         const re = /\S+@\S+\.\S+/;
//         return re.test(email);
//     };

//     const removeEmail = (emailToRemove) => {
//         setEmails(prev => prev.filter(email => email !== emailToRemove));
//     };

//     const submit = async (e) => {
//         e.preventDefault();
//         if (emails.length === 0) {            
//             return  enqueueSnackbar('Please add at least one email address', { variant: "warning" });;
//         }

//         setIsSending(true);
//         const values = {
//             emails,
//             type: USER_TYPES[0]
//         };

//         try {
//             dispatch(showLoading());
//             await API.post(USER_ENDPOINTS.invite, values);
            
//             // Success animation
//             await new Promise(resolve => setTimeout(resolve, 1500));
            
//             enqueueSnackbar("✨ Invitations sent successfully!", { variant: "success" });
//             handleClose();
//         } catch (error) {
//             enqueueSnackbar(getAxiosError(error), { variant: "error" });
//         } finally {
//             setIsSending(false);
//             dispatch(hideLoading());
//         }
//     };

//     const handleClose = () => {
//         setEmails([]);
//         setInputEmail("");
//         setError(null);
//         handleOpen();
//     };

//     if (!isOpen) return null;

//     return (
//         <AnimatePresence>
//             <motion.div 
//                 className="fixed inset-0 z-50 overflow-y-auto"
//                 initial={{ opacity: 0 }}
//                 animate={{ opacity: 1 }}
//                 exit={{ opacity: 0 }}
//                 transition={{ duration: 0.3 }}
//             >
//                 {/* Cosmic Background Overlay */}
//                 <div 
//                     className="fixed inset-0 bg-gradient-to-br from-green-900/80 to-green-900/80 backdrop-blur-sm"
//                     aria-hidden="true"
//                     onClick={handleClose}
//                 />
                
//                 {/* Stardust Particles */}
//                 <div className="fixed inset-0 overflow-hidden pointer-events-none">
//                     {[...Array(20)].map((_, i) => (
//                         <motion.div
//                             key={i}
//                             className="absolute rounded-full bg-white/20"
//                             initial={{
//                                 x: Math.random() * window.innerWidth,
//                                 y: Math.random() * window.innerHeight,
//                                 width: Math.random() * 4 + 2,
//                                 height: Math.random() * 4 + 2,
//                                 opacity: Math.random() * 0.5 + 0.1
//                             }}
//                             animate={{
//                                 x: Math.random() * window.innerWidth,
//                                 y: Math.random() * window.innerHeight,
//                                 transition: {
//                                     duration: Math.random() * 10 + 10,
//                                     repeat: Infinity,
//                                     repeatType: "reverse"
//                                 }
//                             }}
//                         />
//                     ))}
//                 </div>

//                 {/* Modal Container */}
//                 <div className="flex items-center justify-center min-h-screen p-4">
//                     <motion.div 
//                         className="relative w-full max-w-md"
//                         initial={{ y: 50, opacity: 0 }}
//                         animate={{ y: 0, opacity: 1 }}
//                         exit={{ y: 50, opacity: 0 }}
//                         transition={{ type: "spring", damping: 25 }}
//                     >
//                         {/* Celestial Modal */}
//                         <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl overflow-hidden shadow-2xl">
//                             {/* Aurora Borealis Header */}
//                             <div className="bg-gradient-to-r from-green-600 to-green-500 px-6 py-5">
//                                 <div className="flex items-center justify-between">
//                                     <h3 className="text-xl font-semibold text-white">
//                                         ✨ Invite Learners
//                                     </h3>
//                                     <button
//                                         type="button"
//                                         className="text-white/80 hover:text-white transition-colors"
//                                         onClick={handleClose}
//                                     >
//                                         <FiX size={24} />
//                                     </button>
//                                 </div>
//                             </div>

//                             {/* Nebula Body */}
//                             <div className="px-6 py-5">
//                                 <form onSubmit={submit}>
//                                     {/* Email Input with Constellation Effect */}
//                                     <div className="mb-6">
//                                         <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
//                                             Add Email Addresses
//                                         </label>
//                                         <div className="flex space-x-2">
//                                             <div className="relative flex-1">
//                                                 <input
//                                                     type="email"
//                                                     id="email"
//                                                     value={inputEmail}
//                                                     onChange={(e) => setInputEmail(e.target.value)}
//                                                     className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
//                                                     placeholder="learner@example.com"
//                                                 />
//                                                 {inputEmail && !validateEmail(inputEmail) && (
//                                                     <motion.p 
//                                                         className="absolute -bottom-5 left-0 text-xs text-red-400"
//                                                         initial={{ opacity: 0, y: -5 }}
//                                                         animate={{ opacity: 1, y: 0 }}
//                                                     >
//                                                         Please enter a valid email
//                                                     </motion.p>
//                                                 )}
//                                             </div>
//                                             <motion.button
//                                                 type="button"
//                                                 onClick={addEmail}
//                                                 className="bg-green-500 hover:bg-green-600 text-white px-4 rounded-lg flex items-center justify-center transition-colors"
//                                                 whileHover={{ scale: 1.05 }}
//                                                 whileTap={{ scale: 0.95 }}
//                                                 disabled={!inputEmail || !validateEmail(inputEmail)}
//                                             >
//                                                 <FiPlus size={20} />
//                                             </motion.button>
//                                         </div>
//                                     </div>

//                                     {/* Cosmic File Upload */}
//                                     <div className="mb-6">
//                                         <label className="block text-sm font-medium text-gray-300 mb-2">
//                                             Or Upload a File
//                                         </label>
//                                         <motion.div 
//                                             className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
//                                                 isDragging 
//                                                     ? 'border-green-400 bg-green-900/20' 
//                                                     : 'border-gray-600 hover:border-green-500 bg-gray-700/20'
//                                             }`}
//                                             onDragOver={handleDragOver}
//                                             onDragLeave={handleDragLeave}
//                                             onDrop={handleDrop}
//                                             onClick={() => document.getElementById('file-upload').click()}
//                                             whileHover={{ scale: 1.01 }}
//                                         >
//                                             <FiUploadCloud className="mx-auto h-10 w-10 text-green-400 mb-3" />
//                                             <p className="text-sm text-gray-300 mb-1">
//                                                 Drag and drop a file here, or click to select
//                                             </p>
//                                             <p className="text-xs text-gray-400">
//                                                 Supports .txt or .csv files containing email addresses
//                                             </p>
//                                             <input
//                                                 id="file-upload"
//                                                 name="file-upload"
//                                                 type="file"
//                                                 className="sr-only"
//                                                 accept=".txt,.csv"
//                                                 onChange={handleFileUpload}
//                                             />
//                                         </motion.div>
//                                     </div>

//                                     {/* Starfield Email List */}
//                                     {emails.length > 0 && (
//                                         <div className="mb-6">
//                                             <label className="block text-sm font-medium text-gray-300 mb-2">
//                                                 Emails to Invite ({emails.length})
//                                             </label>
//                                             <motion.div 
//                                                 className="max-h-40 overflow-y-auto bg-gray-700/30 rounded-lg p-2 space-y-2"
//                                                 initial={{ opacity: 0 }}
//                                                 animate={{ opacity: 1 }}
//                                             >
//                                                 <AnimatePresence>
//                                                     {emails.map((email, index) => (
//                                                         <motion.div 
//                                                             key={email}
//                                                             className="flex items-center justify-between bg-gray-700/50 rounded-lg px-3 py-2"
//                                                             initial={{ opacity: 0, x: -10 }}
//                                                             animate={{ opacity: 1, x: 0 }}
//                                                             exit={{ opacity: 0, x: 10 }}
//                                                             transition={{ duration: 0.2 }}
//                                                         >
//                                                             <div className="flex items-center">
//                                                                 <FiMail className="text-green-400 mr-3" size={16} />
//                                                                 <span className="text-sm text-gray-200">{email}</span>
//                                                             </div>
//                                                             <button
//                                                                 type="button"
//                                                                 onClick={() => removeEmail(email)}
//                                                                 className="text-gray-400 hover:text-red-400 transition-colors"
//                                                             >
//                                                                 <FiX size={16} />
//                                                             </button>
//                                                         </motion.div>
//                                                     ))}
//                                                 </AnimatePresence>
//                                             </motion.div>
//                                         </div>
//                                     )}

//                                     {/* Supernova Error */}
//                                     {error && (
//                                         <motion.div 
//                                             className="mb-6 text-sm text-red-400 bg-red-900/30 p-3 rounded-lg border border-red-700/50"
//                                             initial={{ opacity: 0, scale: 0.9 }}
//                                             animate={{ opacity: 1, scale: 1 }}
//                                         >
//                                             {error}
//                                         </motion.div>
//                                     )}

//                                     {/* Galactic Action Buttons */}
//                                     <div className="mt-8 grid grid-cols-2 gap-4">
//                                         <motion.button
//                                             type="button"
//                                             onClick={handleClose}
//                                             className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-4 py-3 rounded-lg font-medium transition-colors"
//                                             whileHover={{ scale: 1.02 }}
//                                             whileTap={{ scale: 0.98 }}
//                                         >
//                                             Cancel
//                                         </motion.button>
//                                         <motion.button
//                                             type="submit"
//                                             disabled={emails.length === 0 || isSending}
//                                             className={`flex items-center justify-center px-4 py-3 rounded-lg font-medium transition-all ${
//                                                 emails.length === 0 || isSending
//                                                     ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
//                                                     : 'bg-gradient-to-r from-green-500 to-purple-600 text-white hover:shadow-lg'
//                                             }`}
//                                             whileHover={emails.length > 0 && !isSending ? { scale: 1.02 } : {}}
//                                             whileTap={emails.length > 0 && !isSending ? { scale: 0.98 } : {}}
//                                         >
//                                             {isSending ? (
//                                                 <span className="flex items-center">
//                                                     <span className="mr-2">Sending</span>
//                                                     <span className="inline-block w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
//                                                 </span>
//                                             ) : (
//                                                 <span className="flex items-center">
//                                                     <FiSend className="mr-2" size={16} />
//                                                     Send Invitations
//                                                 </span>
//                                             )}
//                                         </motion.button>
//                                     </div>
//                                 </form>
//                             </div>
//                         </div>

//                         {/* Shooting Star Effect */}
//                         {isSending && (
//                             <motion.div 
//                                 className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-purple-500 rounded-full"
//                                 initial={{ width: 0 }}
//                                 animate={{ width: '100%' }}
//                                 transition={{ duration: 1.5 }}
//                                 onAnimationComplete={() => {}}
//                             />
//                         )}
//                     </motion.div>
//                 </div>
//             </motion.div>
//         </AnimatePresence>
//     );
// }





import { useState, Fragment } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, Transition } from '@headlessui/react';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { 
  FiMail, FiX, FiSend, FiPlus, FiUserPlus,
  FiCheckCircle, FiAlertCircle, FiUploadCloud,
  FiCopy, FiTrash2, FiUsers
} from "react-icons/fi";
import { 
  FaUserTie, FaUserCog, FaUserClock, FaUser 
} from "react-icons/fa";
import { TbFileAlert } from "react-icons/tb";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
import { API, USER_ENDPOINTS, USER_TYPES, getAxiosError } from "../../../helpers/constants";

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

// User type options
const userTypeOptions = [
  { 
    value: 'ADMIN', 
    label: 'Admin', 
    icon: FaUserTie, 
    color: 'purple',
    description: 'Full system access',
    bgColor: 'bg-purple-100',
    textColor: 'text-purple-700',
    borderColor: 'border-purple-200'
  },
  { 
    value: 'FINANCE', 
    label: 'Finance', 
    icon: FaUserCog, 
    color: 'emerald',
    description: 'Financial data access',
    bgColor: 'bg-emerald-100',
    textColor: 'text-emerald-700',
    borderColor: 'border-emerald-200'
  },
  { 
    value: 'HR', 
    label: 'HR', 
    icon: FaUserClock, 
    color: 'amber',
    description: 'Employee management',
    bgColor: 'bg-amber-100',
    textColor: 'text-amber-700',
    borderColor: 'border-amber-200'
  },
  { 
    value: 'EMPLOYEE', 
    label: 'Employee', 
    icon: FaUser, 
    color: 'teal',
    description: 'Basic access',
    bgColor: 'bg-teal-100',
    textColor: 'text-teal-700',
    borderColor: 'border-teal-200'
  },
];

export default function AddLearnerModal({ isOpen, onClose, onSuccess }) {
  const [emails, setEmails] = useState([]);
  const [inputEmail, setInputEmail] = useState("");
  const [selectedType, setSelectedType] = useState(userTypeOptions[3]);
  const [error, setError] = useState(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSending, setIsSending] = useState(false);

  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();

  const validateEmail = (email) => {
    const re = /\S+@\S+\.\S+/;
    return re.test(email);
  };

  const addEmail = () => {
    if (!inputEmail) return;
    
    if (!validateEmail(inputEmail)) {
      setError('Please enter a valid email address');
      return;
    }

    if (emails.includes(inputEmail)) {
      setError('This email has already been added');
      return;
    }

    setEmails(prev => [...prev, inputEmail]);
    setInputEmail('');
    setError(null);
  };

  const removeEmail = (emailToRemove) => {
    setEmails(prev => prev.filter(email => email !== emailToRemove));
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addEmail();
    }
  };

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
    const file = e.dataTransfer.files[0];
    if (file) processFile(file);
  };

  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (file) processFile(file);
  };

  const processFile = (file) => {
    dispatch(showLoading());
    const reader = new FileReader();
    reader.onload = () => {
      const fileContent = reader.result;
      const emailRegex = /\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,}\b/g;
      const foundEmails = fileContent.match(emailRegex);

      if (foundEmails && foundEmails.length > 0) {
        setEmails(prev => [...new Set([...prev, ...foundEmails])]);
        setError(null);
        enqueueSnackbar(`${foundEmails.length} emails found!`, { variant: "success" });
      } else {
        setError('No valid emails found in the file.');
      }
      dispatch(hideLoading());
    };
    reader.readAsText(file);
  };

  const copyEmails = () => {
    navigator.clipboard.writeText(emails.join('\n'));
    enqueueSnackbar('Emails copied to clipboard', { variant: "success" });
  };

  const clearAllEmails = () => {
    setEmails([]);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (emails.length === 0) {
      setError('Please add at least one email address');
      return;
    }

    setIsSending(true);
    dispatch(showLoading());

    try {
      await API.post(USER_ENDPOINTS.invite, {
        emails,
        type: selectedType.value
      });
      
      enqueueSnackbar(`✨ ${emails.length} invitation${emails.length > 1 ? 's' : ''} sent successfully!`, { 
        variant: "success" 
      });
      
      setTimeout(() => {
        setEmails([]);
        setInputEmail("");
        setSelectedType(userTypeOptions[3]);
        onSuccess?.();
        onClose();
      }, 1000);
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      setIsSending(false);
      dispatch(hideLoading());
    }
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
                            Invite New Learners
                          </Dialog.Title>
                          <p className="text-xs text-teal-100 mt-0.5">
                            Send invitations to join the learning program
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
                    {/* User Type Selection */}
                    <div>
                      <label className="block text-xs font-medium text-slate-700 mb-2">
                        Select User Type <span className="text-red-500">*</span>
                      </label>
                      <div className="grid grid-cols-2 gap-3">
                        {userTypeOptions.map((type) => (
                          <button
                            key={type.value}
                            type="button"
                            onClick={() => setSelectedType(type)}
                            className={`p-3 rounded-xl border-2 transition-all ${
                              selectedType.value === type.value
                                ? `border-teal-500 bg-teal-50`
                                : `border-slate-200 hover:border-teal-300 hover:bg-slate-50`
                            }`}
                          >
                            <div className="flex items-center gap-3">
                              <div className={`w-8 h-8 rounded-lg ${type.bgColor} flex items-center justify-center`}>
                                <type.icon className={`w-4 h-4 ${type.textColor}`} />
                              </div>
                              <div className="text-left">
                                <p className="text-xs font-medium text-slate-800">{type.label}</p>
                                <p className="text-xxs text-slate-500">{type.description}</p>
                              </div>
                            </div>
                          </button>
                        ))}
                      </div>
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
                            value={inputEmail}
                            onChange={(e) => setInputEmail(e.target.value)}
                            onKeyPress={handleKeyPress}
                            placeholder="learner@example.com"
                            className="w-full pl-9 pr-3 py-2.5 text-sm bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400"
                          />
                        </div>
                        <button
                          type="button"
                          onClick={addEmail}
                          className="px-4 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-xl hover:from-teal-700 hover:to-teal-800 transition-colors text-sm font-medium shadow-md shadow-teal-600/20 flex items-center gap-2"
                        >
                          <FiPlus size={14} />
                          Add
                        </button>
                      </div>
                    </div>

                    {/* Email List */}
                    <AnimatePresence>
                      {emails.length > 0 && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -10 }}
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
                          <div className="max-h-40 overflow-y-auto space-y-1.5 pr-2">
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
                    </AnimatePresence>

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
                          <FiUploadCloud className={`mx-auto h-8 w-8 ${isDragging ? 'text-teal-600' : 'text-slate-400'}`} />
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
                        disabled={emails.length === 0 || isSending}
                        className="px-5 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-xl hover:from-teal-700 hover:to-teal-800 transition-colors text-xs font-medium shadow-md shadow-teal-600/20 flex items-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
                      >
                        {isSending ? (
                          <>
                            <span className="inline-block w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
                            Sending...
                          </>
                        ) : (
                          <>
                            <FiSend size={14} />
                            Send Invitation{emails.length > 1 ? 's' : ''}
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