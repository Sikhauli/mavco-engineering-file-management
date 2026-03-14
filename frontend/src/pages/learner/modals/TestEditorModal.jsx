import { useState, useEffect, Fragment } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Dialog, Transition, Listbox } from '@headlessui/react';

import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { confirmAlert } from "react-confirm-alert";
import "react-confirm-alert/src/react-confirm-alert.css";

// Icons
import { 
  FiCalendar, FiClock, FiArrowLeft, FiUser,
  FiFileText, FiInfo, FiCheckCircle, FiArrowRight,
  FiShield, FiAward, FiHash, FiEdit2, FiX,
  FiChevronDown, FiSave, FiPlus, FiHelpCircle,
  FiAlertCircle
} from 'react-icons/fi';
import { 
  BsPerson, BsPersonBadge, BsCardText, BsBook,
  BsHourglassSplit, BsCheckCircle 
} from 'react-icons/bs';
import { RiShieldUserLine } from 'react-icons/ri';
import { TiTickOutline } from "react-icons/ti";

// Helpers
import {
  API,
  EXAM_ENDPOINTS,
  LEARNER_ENDPOINTS,
  getAxiosError,
} from "../../../helpers/constants";
import { hideLoading, showLoading } from "../../../redux/slices/loadingSlice";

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

const stepVariants = {
  initial: { opacity: 0, x: 20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: -20 }
};

// Subject Dropdown Component
const SubjectDropdown = ({ subjects, selected, onChange }) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="relative">
      <label className="block text-xxs font-medium text-slate-600 uppercase tracking-wider mb-1.5 flex items-center">
        <BsBook className="mr-1.5 text-teal-600" size={12} />
        Subject*
      </label>
      <div
        onClick={() => setIsOpen(!isOpen)}
        className="w-full px-3 py-2 text-xs bg-white border border-slate-200 rounded-lg cursor-pointer flex items-center justify-between hover:border-teal-300 transition-colors"
      >
        <span className={selected ? 'text-slate-700' : 'text-slate-400'}>
          {selected || 'Select a subject'}
        </span>
        <FiChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 mt-1 w-full bg-white rounded-lg border border-slate-200 shadow-lg max-h-60 overflow-y-auto"
          >
            {subjects.map((subject) => (
              <div
                key={subject}
                onClick={() => {
                  onChange(subject);
                  setIsOpen(false);
                }}
                className={`px-3 py-2 text-xs cursor-pointer transition-colors ${
                  selected === subject
                    ? 'bg-teal-50 text-teal-600'
                    : 'hover:bg-slate-50 text-slate-600'
                }`}
              >
                {subject}
              </div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Form Field Component
const FormField = ({ icon: Icon, label, name, type = 'text', value, onChange, required, placeholder, min, step }) => (
  <div>
    <label className="block text-xxs font-medium text-slate-600 uppercase tracking-wider mb-1.5 flex items-center">
      <Icon className="mr-1.5 text-teal-600" size={12} />
      {label}
      {required && <span className="text-red-500 ml-1">*</span>}
    </label>
    {type === 'textarea' ? (
      <textarea
        name={name}
        value={value}
        onChange={onChange}
        rows="3"
        placeholder={placeholder}
        className="w-full px-3 py-2 text-xs text-gray-500 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400 transition-all"
      />
    ) : (
      <input
        type={type}
        name={name}
        value={value}
        onChange={onChange}
        min={min}
        step={step}
        placeholder={placeholder}
        required={required}
        className="w-full px-3 py-2 text-xs text-gray-500 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500 placeholder:text-slate-400 transition-all"
      />
    )}
  </div>
);

// Person Section Component
const PersonSection = ({ title, icon: Icon, prefix, data, onChange }) => (
  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200">
    <h4 className="text-xs font-semibold text-slate-700 mb-3 flex items-center">
      <Icon className="mr-2 text-teal-600" size={14} />
      {title}
    </h4>
    
    <div className="grid grid-cols-2 gap-3 mb-3">
      <FormField
        icon={BsPerson}
        label="First Name"
        name={`${prefix}Name`}
        value={data[`${prefix}Name`]}
        onChange={onChange}
        placeholder={`Enter first name`}
      />
      <FormField
        icon={BsPerson}
        label="Last Name"
        name={`${prefix}Surname`}
        value={data[`${prefix}Surname`]}
        onChange={onChange}
        placeholder={`Enter last name`}
      />
    </div>

    <FormField
      icon={BsPersonBadge}
      label="ID Number"
      name={`${prefix}ID`}
      value={data[`${prefix}ID`]}
      onChange={onChange}
      placeholder="e.g., 900101 5084 089"
    />
  </div>
);

export default function TestEditorModal({
  isOpen,
  handleClose,
  fetchTest,
  currentTest,
}) {
  // Hooks
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const currentUser = useSelector((state) => state.user.value);

  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    // Step 1 fields
    title: '',
    subject: '',
    date: '',
    time: '',
    duration: 60,
    description: '',
    status: 'upcoming',
    passingScore: 75,
    // Step 2 fields
    assessorName: '',
    assessorSurname: '',
    assessorID: '',
    moderatorName: '',
    moderatorSurname: '',
    moderatorID: ''
  });
  
  const subjects = [
    "Bricklaying",
    "Carpentry", 
    "Plastering",
    "Plumbing",
    "Electrical",
    "Welding",
    "Painting",
    "Tiling"
  ];

  // Set form data when currentTest changes
  useEffect(() => {
    if (currentTest) {
      setFormData({
        title: currentTest.title || '',
        subject: currentTest.subject || '',
        date: currentTest.date || '',
        time: currentTest.time || '',
        duration: currentTest.duration || 60,
        description: currentTest.description || '',
        status: currentTest.status || 'upcoming',
        passingScore: currentTest.passingScore || 75,
        assessorName: currentTest.assessorName || '',
        assessorSurname: currentTest.assessorSurname || '',
        assessorID: currentTest.assessorID || '',
        moderatorName: currentTest.moderatorName || '',
        moderatorSurname: currentTest.moderatorSurname || '',
        moderatorID: currentTest.moderatorID || ''
      });
    } else {
      // Reset form for new test
      resetForm();
    }
  }, [currentTest]);

  // Reset form
  const resetForm = () => {
    setFormData({
      title: '',
      subject: '',
      date: '',
      time: '',
      duration: 60,
      description: '',
      status: 'upcoming',
      passingScore: 75,
      assessorName: '',
      assessorSurname: '',
      assessorID: '',
      moderatorName: '',
      moderatorSurname: '',
      moderatorID: ''
    });
    setCurrentStep(1);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubjectChange = (subject) => {
    setFormData(prev => ({ ...prev, subject }));
  };

  const handleNextStep = () => {
    if (!formData.title || !formData.subject || !formData.date || !formData.time) {
      enqueueSnackbar('Please fill all required fields', { variant: 'error' });
      return;
    }
    setCurrentStep(2);
  };

  const handlePrevStep = () => {
    setCurrentStep(1);
  };

  const handleCloseModal = () => {
    resetForm();
    handleClose();
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    dispatch(showLoading());
    try {
      const endpoint = currentTest 
        ? `${EXAM_ENDPOINTS.update}${currentTest._id}`
        : EXAM_ENDPOINTS.add;

      const method = currentTest ? 'patch' : 'post';

      await API[method](endpoint, {
        ...formData,
        createdBy: currentUser._id,
      });

      enqueueSnackbar(
        currentTest ? '✨ Test updated successfully' : '✨ Test created successfully', 
        { variant: "success" }
      );
      fetchTest();
      handleCloseModal();
    } catch (error) {
      enqueueSnackbar(
        currentTest ? 'Failed to update test' : 'Failed to create test', 
        { variant: "error" }
      );
    } finally {
      dispatch(hideLoading());
    }
  };

  const step1Valid = formData.title && formData.subject && formData.date && formData.time;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
      `}</style>

      <Transition appear show={isOpen} as={Fragment}>
        <Dialog as="div" className="relative z-50 font-sans" onClose={handleCloseModal}>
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
                  <div className="relative bg-gradient-to-r from-teal-600 to-teal-700 px-6 py-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white/20 backdrop-blur-sm flex items-center justify-center">
                          {currentStep === 2 && (
                            <button
                              onClick={handlePrevStep}
                              className="text-white hover:text-teal-100 transition-colors"
                            >
                              <FiArrowLeft size={16} />
                            </button>
                          )}
                          {currentStep === 1 && (
                            <FiFileText className="w-4 h-4 text-white" />
                          )}
                        </div>
                        <div>
                          <Dialog.Title className="text-sm font-semibold text-white">
                            {currentTest ? 'Edit Test' : 'Create New Test'}
                          </Dialog.Title>
                          <p className="text-xxs text-teal-100 mt-0.5">
                            Step {currentStep} of 2 • {currentStep === 1 ? 'Basic Information' : 'Assessor Details'}
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleCloseModal}
                        className="p-1.5 rounded-lg hover:bg-white/10 transition-colors text-white/80 hover:text-white"
                      >
                        <FiX size={18} />
                      </button>
                    </div>

                    {/* Progress Steps */}
                    <div className="mt-4 flex items-center gap-2">
                      <div className={`flex-1 h-1 rounded-full ${currentStep >= 1 ? 'bg-white' : 'bg-white/30'}`} />
                      <div className={`flex-1 h-1 rounded-full ${currentStep >= 2 ? 'bg-white' : 'bg-white/30'}`} />
                    </div>
                  </div>

                  {/* Body */}
                  <form onSubmit={onSubmit} className="p-6">
                    <AnimatePresence mode="wait">
                      {currentStep === 1 ? (
                        <motion.div
                          key="step1"
                          variants={stepVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="space-y-4"
                        >
                          {/* Title */}
                          <FormField
                            icon={BsCardText}
                            label="Test Title"
                            name="title"
                            value={formData.title}
                            onChange={handleInputChange}
                            required
                            placeholder="e.g., Final Assessment Q1 2024"
                          />

                          {/* Subject Dropdown */}
                          <SubjectDropdown
                            subjects={subjects}
                            selected={formData.subject}
                            onChange={handleSubjectChange}
                          />

                          {/* Date and Time */}
                          <div className="grid grid-cols-2 gap-3">
                            <FormField
                              icon={FiCalendar}
                              label="Date"
                              name="date"
                              type="date"
                              value={formData.date}
                              onChange={handleInputChange}
                              required
                            />
                            <FormField
                              icon={FiClock}
                              label="Time"
                              name="time"
                              type="time"
                              value={formData.time}
                              onChange={handleInputChange}
                              required
                            />
                          </div>

                          {/* Duration, Score, Status */}
                          <div className="grid grid-cols-3 gap-3">
                            <FormField
                              icon={BsHourglassSplit}
                              label="Duration"
                              name="duration"
                              type="number"
                              value={formData.duration}
                              onChange={handleInputChange}
                              min="1"
                              required
                              placeholder="Mins"
                            />
                            <FormField
                              icon={TiTickOutline}
                              label="Pass Score"
                              name="passingScore"
                              type="number"
                              value={formData.passingScore}
                              onChange={handleInputChange}
                              min="1"
                              max="100"
                              required
                              placeholder="%"
                            />
                            <div>
                              <label className="block text-xxs font-medium text-slate-600 uppercase tracking-wider mb-1.5 flex items-center">
                                <FiCheckCircle className="mr-1.5 text-teal-600" size={12} />
                                Status
                              </label>
                              <select
                                name="status"
                                value={formData.status}
                                onChange={handleInputChange}
                                className="w-full px-3 py-2 text-xs text-gray-500 bg-white border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 focus:border-teal-500"
                              >
                                <option value="upcoming">Upcoming</option>
                                <option value="draft">Draft</option>
                              </select>
                            </div>
                          </div>

                          {/* Description */}
                          <FormField
                            icon={FiInfo}
                            label="Description"
                            name="description"
                            type="textarea"
                            value={formData.description}
                            onChange={handleInputChange}
                            placeholder="Add any additional details about the test..."
                          />
                        </motion.div>
                      ) : (
                        <motion.div
                          key="step2"
                          variants={stepVariants}
                          initial="initial"
                          animate="animate"
                          exit="exit"
                          className="space-y-4"
                        >
                          {/* Assessor Section */}
                          <PersonSection
                            title="Assessor Information"
                            icon={FiUser}
                            prefix="assessor"
                            data={formData}
                            onChange={handleInputChange}
                          />

                          {/* Moderator Section */}
                          <PersonSection
                            title="Moderator Information"
                            icon={RiShieldUserLine}
                            prefix="moderator"
                            data={formData}
                            onChange={handleInputChange}
                          />

                          {/* Help Text */}
                          <div className="bg-amber-50 rounded-lg p-3 border border-amber-200 flex items-start gap-2">
                            <FiHelpCircle className="text-amber-600 flex-shrink-0 mt-0.5" size={14} />
                            <p className="text-xxs text-amber-700">
                              Assessor and moderator information is optional but recommended for certification purposes.
                            </p>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    {/* Actions */}
                    <div className="flex justify-end gap-3 mt-6 pt-4 border-t border-slate-200">
                      <button
                        type="button"
                        onClick={handleCloseModal}
                        className="px-4 py-2 text-xs font-medium text-slate-600 bg-slate-100 rounded-lg hover:bg-slate-200 transition-colors"
                      >
                        Cancel
                      </button>
                      
                      {currentStep === 1 ? (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="button"
                          onClick={handleNextStep}
                          disabled={!step1Valid}
                          className={`px-4 py-2 text-xs font-medium rounded-lg flex items-center gap-2 transition-all ${
                            step1Valid
                              ? 'bg-gradient-to-r from-teal-600 to-teal-700 text-white hover:from-teal-700 hover:to-teal-800 shadow-md shadow-teal-600/20'
                              : 'bg-slate-100 text-slate-400 cursor-not-allowed'
                          }`}
                        >
                          Next Step
                          <FiArrowRight size={12} />
                        </motion.button>
                      ) : (
                        <motion.button
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          type="submit"
                          className="px-4 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-md shadow-teal-600/20 flex items-center gap-2"
                        >
                          <FiSave size={12} />
                          {currentTest ? 'Update Test' : 'Create Test'}
                        </motion.button>
                      )}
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