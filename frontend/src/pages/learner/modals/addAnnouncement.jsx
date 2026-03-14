import { useState, Fragment } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, Transition, Listbox } from '@headlessui/react';
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { 
  FiX, FiSend, FiBell, FiType, FiFileText, FiTag,
  FiAlertCircle, FiCheckCircle, FiCalendar, FiClock,
  FiUsers, FiUser, FiChevronDown, FiInfo, FiStar
} from 'react-icons/fi';
import { 
  HiOutlineSpeakerphone, HiOutlineChatBubbleOvalLeftEllipsis,
  HiOutlineBell, HiOutlineCalendar
} from "react-icons/hi2";
import { 
  TbPinned, TbPinnedOff, TbBellRinging, TbAlertCircle,
  TbMessageCircle, TbSend
} from "react-icons/tb";
import { BsMegaphone, BsExclamationTriangle } from "react-icons/bs";

import {
  API,
  LEARNER_ENDPOINTS,
  getAxiosError
} from "../../../helpers/constants";
import { showLoading, hideLoading } from "../../../redux/slices/loadingSlice";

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

// Priority options
const priorityOptions = [
  { value: 'low', label: 'Low', color: 'bg-slate-100 text-slate-700 border-slate-200', icon: FiInfo },
  { value: 'medium', label: 'Medium', color: 'bg-amber-100 text-amber-700 border-amber-200', icon: FiAlertCircle },
  { value: 'high', label: 'High', color: 'bg-red-100 text-red-700 border-red-200', icon: BsExclamationTriangle },
];

// Audience options
const audienceOptions = [
  { value: 'all', label: 'All Users', icon: FiUsers },
  { value: 'learners', label: 'Learners Only', icon: FiUser },
  { value: 'staff', label: 'Staff Only', icon: FiUser },
  { value: 'specific', label: 'Specific Groups', icon: FiTag },
];

export default function AddAnnouncementModal({ isOpen, handleOpen, fetchAnnouncements, announcements, setAnnouncements }) {
  const [newAnnouncement, setNewAnnouncement] = useState({
    title: '',
    content: '',
    priority: 'medium',
    audience: 'all',
    pinned: false,
    scheduleDate: '',
    attachments: []
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [selectedPriority, setSelectedPriority] = useState(priorityOptions[1]);
  const [selectedAudience, setSelectedAudience] = useState(audienceOptions[0]);

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();

  const resetForm = () => {
    setNewAnnouncement({
      title: '',
      content: '',
      priority: 'medium',
      audience: 'all',
      pinned: false,
      scheduleDate: '',
      attachments: []
    });
    setSelectedPriority(priorityOptions[1]);
    setSelectedAudience(audienceOptions[0]);
  };

  const handleClose = () => {
    resetForm();
    handleOpen();
  };

  const validateForm = () => {
    if (!newAnnouncement.title.trim()) {
      enqueueSnackbar("Please enter a title", { variant: "warning" });
      return false;
    }
    if (!newAnnouncement.content.trim()) {
      enqueueSnackbar("Please enter announcement content", { variant: "warning" });
      return false;
    }
    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    dispatch(showLoading());

    // Simulate API call with loading state
    await new Promise(resolve => setTimeout(resolve, 1000));

    const announcement = {
      id: announcements.length + 1,
      title: newAnnouncement.title,
      content: newAnnouncement.content,
      priority: newAnnouncement.priority,
      audience: newAnnouncement.audience,
      pinned: newAnnouncement.pinned,
      date: new Date().toISOString().split('T')[0],
      scheduledFor: newAnnouncement.scheduleDate || null,
      author: currentUser?.name || 'Administrator',
      authorRole: currentUser?.role || 'Admin',
      comments: 0,
      views: 0,
      attachments: newAnnouncement.attachments
    };

    enqueueSnackbar("✨ Announcement posted successfully!", { variant: "success" });
    setAnnouncements([announcement, ...announcements]);
    resetForm();
    handleOpen();
    
    setIsSubmitting(false);
    dispatch(hideLoading());
  };

  const actualSubmit = (e) => {
    e.preventDefault();

    if (!newAnnouncement.title || !newAnnouncement.content) {
      return enqueueSnackbar("All fields are required.", { variant: "warning" });
    }

    dispatch(showLoading());

    const payload = {
      ...newAnnouncement,
      editor: currentUser._id,
      priority: selectedPriority.value,
      audience: selectedAudience.value
    };

    API.post(LEARNER_ENDPOINTS.announcements, payload)
      .then(() => {
        enqueueSnackbar("Announcement added!", { variant: "success" });
        fetchAnnouncements();
        resetForm();
        handleOpen();
      })
      .catch((error) =>
        enqueueSnackbar(getAxiosError(error), { variant: "error" })
      )
      .finally(() => {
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
        <Dialog as="div" className="relative z-50 font-sans" onClose={handleClose}>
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
                          <BsMegaphone className="w-5 h-5 text-white" />
                        </div>
                        <div>
                          <Dialog.Title className="text-base font-semibold text-white">
                            Create Announcement
                          </Dialog.Title>
                          <p className="text-xs text-teal-100 mt-0.5">
                            Share important updates with your audience
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleClose}
                        className="p-2 rounded-lg hover:bg-white/10 transition-colors text-white/80 hover:text-white"
                      >
                        <FiX size={18} />
                      </button>
                    </div>

                    {/* Progress Bar (optional, for visual) */}
                    <div className="mt-4 w-full bg-white/20 rounded-full h-1">
                      <motion.div 
                        className="h-full bg-white rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: isSubmitting ? '100%' : 0 }}
                        transition={{ duration: 1 }}
                      />
                    </div>
                  </div>

                  {/* Body */}
                  <form onSubmit={actualSubmit} className="p-6 space-y-5">
                    {/* Title Field */}
                    <div>
                      <label className="block text-xxs font-medium text-slate-600 uppercase tracking-wider mb-1.5 flex items-center">
                        <FiType className="mr-1.5 text-teal-600" size={12} />
                        Announcement Title <span className="text-red-500 ml-1">*</span>
                      </label>
                      <input
                        type="text"
                        value={newAnnouncement.title}
                        onChange={(e) => setNewAnnouncement({ ...newAnnouncement, title: e.target.value })}
                        className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400 transition-all"
                        placeholder="e.g., Holiday Notice, Exam Schedule..."
                        required
                      />
                    </div>

                    {/* Content Field */}
                    <div>
                      <label className="block text-xxs font-medium text-slate-600 uppercase tracking-wider mb-1.5 flex items-center">
                        <FiFileText className="mr-1.5 text-teal-600" size={12} />
                        Announcement Content <span className="text-red-500 ml-1">*</span>
                      </label>
                      <textarea
                        rows="4"
                        value={newAnnouncement.content}
                        onChange={(e) => setNewAnnouncement({ ...newAnnouncement, content: e.target.value })}
                        className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400 transition-all resize-none"
                        placeholder="Write your announcement here..."
                        required
                      />
                    </div>

                    {/* Priority and Audience Row */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Priority Dropdown */}
                      <div>
                        <label className="block text-xxs font-medium text-slate-600 uppercase tracking-wider mb-1.5 flex items-center">
                          <FiAlertCircle className="mr-1.5 text-teal-600" size={12} />
                          Priority
                        </label>
                        <Listbox value={selectedPriority} onChange={setSelectedPriority}>
                          <div className="relative">
                            <Listbox.Button className="relative w-full cursor-pointer rounded-lg bg-white border border-slate-200 py-2.5 pl-3 pr-10 text-left hover:border-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-colors">
                              <span className={`flex items-center gap-2 text-xs ${selectedPriority.color.split(' ')[1]}`}>
                                <selectedPriority.icon size={14} />
                                {selectedPriority.label}
                              </span>
                              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                                <FiChevronDown className="h-4 w-4 text-slate-400" />
                              </span>
                            </Listbox.Button>
                            <Transition
                              as={Fragment}
                              leave="transition ease-in duration-100"
                              leaveFrom="opacity-100"
                              leaveTo="opacity-0"
                            >
                              <Listbox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg bg-white py-1 shadow-lg border border-slate-200">
                                {priorityOptions.map((priority) => (
                                  <Listbox.Option
                                    key={priority.value}
                                    value={priority}
                                    className={({ active }) =>
                                      `relative cursor-pointer select-none py-2.5 px-3 ${
                                        active ? 'bg-slate-50' : ''
                                      }`
                                    }
                                  >
                                    {({ selected }) => (
                                      <div className={`flex items-center gap-2 text-xs ${priority.color.split(' ')[1]}`}>
                                        <priority.icon size={14} />
                                        <span className={selected ? 'font-semibold' : ''}>{priority.label}</span>
                                      </div>
                                    )}
                                  </Listbox.Option>
                                ))}
                              </Listbox.Options>
                            </Transition>
                          </div>
                        </Listbox>
                      </div>

                      {/* Audience Dropdown */}
                      <div>
                        <label className="block text-xxs font-medium text-slate-600 uppercase tracking-wider mb-1.5 flex items-center">
                          <FiUsers className="mr-1.5 text-teal-600" size={12} />
                          Audience
                        </label>
                        <Listbox value={selectedAudience} onChange={setSelectedAudience}>
                          <div className="relative">
                            <Listbox.Button className="relative w-full cursor-pointer rounded-lg bg-white border border-slate-200 py-2.5 pl-3 pr-10 text-left hover:border-teal-300 focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-colors">
                              <span className="flex items-center gap-2 text-xs text-slate-700">
                                <selectedAudience.icon size={14} className="text-teal-600" />
                                {selectedAudience.label}
                              </span>
                              <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                                <FiChevronDown className="h-4 w-4 text-slate-400" />
                              </span>
                            </Listbox.Button>
                            <Transition
                              as={Fragment}
                              leave="transition ease-in duration-100"
                              leaveFrom="opacity-100"
                              leaveTo="opacity-0"
                            >
                              <Listbox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-lg bg-white py-1 shadow-lg border border-slate-200">
                                {audienceOptions.map((audience) => (
                                  <Listbox.Option
                                    key={audience.value}
                                    value={audience}
                                    className={({ active }) =>
                                      `relative cursor-pointer select-none py-2.5 px-3 ${
                                        active ? 'bg-slate-50' : ''
                                      }`
                                    }
                                  >
                                    {({ selected }) => (
                                      <div className="flex items-center gap-2 text-xs text-slate-700">
                                        <audience.icon size={14} className="text-teal-600" />
                                        <span className={selected ? 'font-semibold' : ''}>{audience.label}</span>
                                      </div>
                                    )}
                                  </Listbox.Option>
                                ))}
                              </Listbox.Options>
                            </Transition>
                          </div>
                        </Listbox>
                      </div>
                    </div>

                    {/* Additional Options */}
                    <div className="grid grid-cols-2 gap-4">
                      {/* Schedule Date */}
                      <div>
                        <label className="block text-xxs font-medium text-slate-600 uppercase tracking-wider mb-1.5 flex items-center">
                          <FiCalendar className="mr-1.5 text-teal-600" size={12} />
                          Schedule (Optional)
                        </label>
                        <input
                          type="datetime-local"
                          value={newAnnouncement.scheduleDate}
                          onChange={(e) => setNewAnnouncement({ ...newAnnouncement, scheduleDate: e.target.value })}
                          className="w-full px-3 py-2.5 text-sm bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                        />
                      </div>

                      {/* Pin Toggle */}
                      <div className="flex items-end">
                        <label className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={newAnnouncement.pinned}
                            onChange={(e) => setNewAnnouncement({ ...newAnnouncement, pinned: e.target.checked })}
                            className="sr-only"
                          />
                          <div className={`relative w-10 h-5 rounded-full transition-colors ${
                            newAnnouncement.pinned ? 'bg-teal-600' : 'bg-slate-200'
                          }`}>
                            <div className={`absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full shadow-sm transition-transform ${
                              newAnnouncement.pinned ? 'translate-x-5' : ''
                            }`} />
                          </div>
                          <span className="text-xs text-slate-700 flex items-center gap-1">
                            {newAnnouncement.pinned ? <TbPinned size={14} className="text-teal-600" /> : <TbPinnedOff size={14} className="text-slate-400" />}
                            {newAnnouncement.pinned ? 'Pinned' : 'Pin announcement'}
                          </span>
                        </label>
                      </div>
                    </div>

                    {/* Attachment Info (placeholder) */}
                    <div className="bg-slate-50 rounded-lg p-3 border border-slate-200">
                      <p className="text-xxs text-slate-500 flex items-center gap-1">
                        <FiInfo size={12} className="text-teal-600" />
                        Attachments can be added after posting
                      </p>
                    </div>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 pt-2">
                      <button
                        type="button"
                        onClick={handleClose}
                        className="px-4 py-2.5 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                      >
                        Cancel
                      </button>
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        type="submit"
                        disabled={isSubmitting}
                        className="px-5 py-2.5 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-md shadow-teal-600/20 flex items-center gap-2 disabled:opacity-70 disabled:cursor-not-allowed"
                      >
                        {isSubmitting ? (
                          <>
                            <span className="inline-block w-3.5 h-3.5 border-2 border-white/50 border-t-white rounded-full animate-spin"></span>
                            Posting...
                          </>
                        ) : (
                          <>
                            <TbSend size={14} />
                            Post Announcement
                          </>
                        )}
                      </motion.button>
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