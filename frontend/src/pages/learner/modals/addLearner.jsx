import { useState } from 'react';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { FiUploadCloud, FiX, FiSend, FiMail, FiPlus } from "react-icons/fi";
import { motion, AnimatePresence } from "framer-motion";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";
import { API, USER_ENDPOINTS, USER_TYPES, getAxiosError } from "../../../helpers/constants";

export default function InviteEmployeeModal({ isOpen, handleOpen }) {
    const [emails, setEmails] = useState([]);
    const [inputEmail, setInputEmail] = useState("");
    const [error, setError] = useState(null);
    const [isDragging, setIsDragging] = useState(false);
    const [isSending, setIsSending] = useState(false);

    const currentUser = useSelector((state) => state.user.value);
    const { enqueueSnackbar } = useSnackbar();
    const dispatch = useDispatch();

    const handleFileUpload = (e) => {
        const file = e.target.files[0];
        if (file) {
            dispatch(showLoading());
            setTimeout(() => {
                processFile(file);
                dispatch(hideLoading());
            }, 800);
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
        if (file) handleFileUpload({ target: { files: [file] } });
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
      
        if (foundEmails) {
            setEmails(prev => [...new Set([...prev, ...foundEmails])]);
            setError(null);
            enqueueSnackbar(`${foundEmails.length} emails found!`, { variant: "success" });
        } else {
            setError('No valid emails found in the file.');
        }
    };

    const addEmail = (e) => {
        e.preventDefault();
        if (inputEmail && validateEmail(inputEmail)) {
            setEmails(prev => [...new Set([...prev, inputEmail])]);
            setInputEmail("");
            
            // Add magical particle effect
            const button = e.currentTarget;
            button.classList.add("animate-pulse");
            setTimeout(() => button.classList.remove("animate-pulse"), 500);
        }
    };

    const validateEmail = (email) => {
        const re = /\S+@\S+\.\S+/;
        return re.test(email);
    };

    const removeEmail = (emailToRemove) => {
        setEmails(prev => prev.filter(email => email !== emailToRemove));
    };

    const submit = async (e) => {
        e.preventDefault();
        if (emails.length === 0) {            
            return  enqueueSnackbar('Please add at least one email address', { variant: "warning" });;
        }

        setIsSending(true);
        const values = {
            emails,
            type: USER_TYPES[0]
        };

        try {
            dispatch(showLoading());
            await API.post(USER_ENDPOINTS.invite, values);
            
            // Success animation
            await new Promise(resolve => setTimeout(resolve, 1500));
            
            enqueueSnackbar("✨ Invitations sent successfully!", { variant: "success" });
            handleClose();
        } catch (error) {
            enqueueSnackbar(getAxiosError(error), { variant: "error" });
        } finally {
            setIsSending(false);
            dispatch(hideLoading());
        }
    };

    const handleClose = () => {
        setEmails([]);
        setInputEmail("");
        setError(null);
        handleOpen();
    };

    if (!isOpen) return null;

    return (
        <AnimatePresence>
            <motion.div 
                className="fixed inset-0 z-50 overflow-y-auto"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.3 }}
            >
                {/* Cosmic Background Overlay */}
                <div 
                    className="fixed inset-0 bg-gradient-to-br from-green-900/80 to-green-900/80 backdrop-blur-sm"
                    aria-hidden="true"
                    onClick={handleClose}
                />
                
                {/* Stardust Particles */}
                <div className="fixed inset-0 overflow-hidden pointer-events-none">
                    {[...Array(20)].map((_, i) => (
                        <motion.div
                            key={i}
                            className="absolute rounded-full bg-white/20"
                            initial={{
                                x: Math.random() * window.innerWidth,
                                y: Math.random() * window.innerHeight,
                                width: Math.random() * 4 + 2,
                                height: Math.random() * 4 + 2,
                                opacity: Math.random() * 0.5 + 0.1
                            }}
                            animate={{
                                x: Math.random() * window.innerWidth,
                                y: Math.random() * window.innerHeight,
                                transition: {
                                    duration: Math.random() * 10 + 10,
                                    repeat: Infinity,
                                    repeatType: "reverse"
                                }
                            }}
                        />
                    ))}
                </div>

                {/* Modal Container */}
                <div className="flex items-center justify-center min-h-screen p-4">
                    <motion.div 
                        className="relative w-full max-w-md"
                        initial={{ y: 50, opacity: 0 }}
                        animate={{ y: 0, opacity: 1 }}
                        exit={{ y: 50, opacity: 0 }}
                        transition={{ type: "spring", damping: 25 }}
                    >
                        {/* Celestial Modal */}
                        <div className="relative bg-gradient-to-br from-gray-900 to-gray-800 rounded-2xl overflow-hidden shadow-2xl">
                            {/* Aurora Borealis Header */}
                            <div className="bg-gradient-to-r from-green-600 to-green-500 px-6 py-5">
                                <div className="flex items-center justify-between">
                                    <h3 className="text-xl font-semibold text-white">
                                        ✨ Invite Learners
                                    </h3>
                                    <button
                                        type="button"
                                        className="text-white/80 hover:text-white transition-colors"
                                        onClick={handleClose}
                                    >
                                        <FiX size={24} />
                                    </button>
                                </div>
                            </div>

                            {/* Nebula Body */}
                            <div className="px-6 py-5">
                                <form onSubmit={submit}>
                                    {/* Email Input with Constellation Effect */}
                                    <div className="mb-6">
                                        <label htmlFor="email" className="block text-sm font-medium text-gray-300 mb-2">
                                            Add Email Addresses
                                        </label>
                                        <div className="flex space-x-2">
                                            <div className="relative flex-1">
                                                <input
                                                    type="email"
                                                    id="email"
                                                    value={inputEmail}
                                                    onChange={(e) => setInputEmail(e.target.value)}
                                                    className="w-full bg-gray-700/50 border border-gray-600 rounded-lg px-4 py-3 text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-green-500 focus:border-transparent transition-all"
                                                    placeholder="learner@example.com"
                                                />
                                                {inputEmail && !validateEmail(inputEmail) && (
                                                    <motion.p 
                                                        className="absolute -bottom-5 left-0 text-xs text-red-400"
                                                        initial={{ opacity: 0, y: -5 }}
                                                        animate={{ opacity: 1, y: 0 }}
                                                    >
                                                        Please enter a valid email
                                                    </motion.p>
                                                )}
                                            </div>
                                            <motion.button
                                                type="button"
                                                onClick={addEmail}
                                                className="bg-green-500 hover:bg-green-600 text-white px-4 rounded-lg flex items-center justify-center transition-colors"
                                                whileHover={{ scale: 1.05 }}
                                                whileTap={{ scale: 0.95 }}
                                                disabled={!inputEmail || !validateEmail(inputEmail)}
                                            >
                                                <FiPlus size={20} />
                                            </motion.button>
                                        </div>
                                    </div>

                                    {/* Cosmic File Upload */}
                                    <div className="mb-6">
                                        <label className="block text-sm font-medium text-gray-300 mb-2">
                                            Or Upload a File
                                        </label>
                                        <motion.div 
                                            className={`border-2 border-dashed rounded-xl p-6 text-center cursor-pointer transition-all ${
                                                isDragging 
                                                    ? 'border-green-400 bg-green-900/20' 
                                                    : 'border-gray-600 hover:border-green-500 bg-gray-700/20'
                                            }`}
                                            onDragOver={handleDragOver}
                                            onDragLeave={handleDragLeave}
                                            onDrop={handleDrop}
                                            onClick={() => document.getElementById('file-upload').click()}
                                            whileHover={{ scale: 1.01 }}
                                        >
                                            <FiUploadCloud className="mx-auto h-10 w-10 text-green-400 mb-3" />
                                            <p className="text-sm text-gray-300 mb-1">
                                                Drag and drop a file here, or click to select
                                            </p>
                                            <p className="text-xs text-gray-400">
                                                Supports .txt or .csv files containing email addresses
                                            </p>
                                            <input
                                                id="file-upload"
                                                name="file-upload"
                                                type="file"
                                                className="sr-only"
                                                accept=".txt,.csv"
                                                onChange={handleFileUpload}
                                            />
                                        </motion.div>
                                    </div>

                                    {/* Starfield Email List */}
                                    {emails.length > 0 && (
                                        <div className="mb-6">
                                            <label className="block text-sm font-medium text-gray-300 mb-2">
                                                Emails to Invite ({emails.length})
                                            </label>
                                            <motion.div 
                                                className="max-h-40 overflow-y-auto bg-gray-700/30 rounded-lg p-2 space-y-2"
                                                initial={{ opacity: 0 }}
                                                animate={{ opacity: 1 }}
                                            >
                                                <AnimatePresence>
                                                    {emails.map((email, index) => (
                                                        <motion.div 
                                                            key={email}
                                                            className="flex items-center justify-between bg-gray-700/50 rounded-lg px-3 py-2"
                                                            initial={{ opacity: 0, x: -10 }}
                                                            animate={{ opacity: 1, x: 0 }}
                                                            exit={{ opacity: 0, x: 10 }}
                                                            transition={{ duration: 0.2 }}
                                                        >
                                                            <div className="flex items-center">
                                                                <FiMail className="text-green-400 mr-3" size={16} />
                                                                <span className="text-sm text-gray-200">{email}</span>
                                                            </div>
                                                            <button
                                                                type="button"
                                                                onClick={() => removeEmail(email)}
                                                                className="text-gray-400 hover:text-red-400 transition-colors"
                                                            >
                                                                <FiX size={16} />
                                                            </button>
                                                        </motion.div>
                                                    ))}
                                                </AnimatePresence>
                                            </motion.div>
                                        </div>
                                    )}

                                    {/* Supernova Error */}
                                    {error && (
                                        <motion.div 
                                            className="mb-6 text-sm text-red-400 bg-red-900/30 p-3 rounded-lg border border-red-700/50"
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                        >
                                            {error}
                                        </motion.div>
                                    )}

                                    {/* Galactic Action Buttons */}
                                    <div className="mt-8 grid grid-cols-2 gap-4">
                                        <motion.button
                                            type="button"
                                            onClick={handleClose}
                                            className="bg-gray-700 hover:bg-gray-600 text-gray-200 px-4 py-3 rounded-lg font-medium transition-colors"
                                            whileHover={{ scale: 1.02 }}
                                            whileTap={{ scale: 0.98 }}
                                        >
                                            Cancel
                                        </motion.button>
                                        <motion.button
                                            type="submit"
                                            disabled={emails.length === 0 || isSending}
                                            className={`flex items-center justify-center px-4 py-3 rounded-lg font-medium transition-all ${
                                                emails.length === 0 || isSending
                                                    ? 'bg-gray-600 text-gray-400 cursor-not-allowed' 
                                                    : 'bg-gradient-to-r from-green-500 to-purple-600 text-white hover:shadow-lg'
                                            }`}
                                            whileHover={emails.length > 0 && !isSending ? { scale: 1.02 } : {}}
                                            whileTap={emails.length > 0 && !isSending ? { scale: 0.98 } : {}}
                                        >
                                            {isSending ? (
                                                <span className="flex items-center">
                                                    <span className="mr-2">Sending</span>
                                                    <span className="inline-block w-4 h-4 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
                                                </span>
                                            ) : (
                                                <span className="flex items-center">
                                                    <FiSend className="mr-2" size={16} />
                                                    Send Invitations
                                                </span>
                                            )}
                                        </motion.button>
                                    </div>
                                </form>
                            </div>
                        </div>

                        {/* Shooting Star Effect */}
                        {isSending && (
                            <motion.div 
                                className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-green-400 to-purple-500 rounded-full"
                                initial={{ width: 0 }}
                                animate={{ width: '100%' }}
                                transition={{ duration: 1.5 }}
                                onAnimationComplete={() => {}}
                            />
                        )}
                    </motion.div>
                </div>
            </motion.div>
        </AnimatePresence>
    );
}