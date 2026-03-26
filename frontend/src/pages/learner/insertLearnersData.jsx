import { useState } from 'react';
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { motion, AnimatePresence } from "framer-motion";
import { 
  FiUser, FiBriefcase, FiAward, FiChevronLeft, FiChevronRight,
  FiCheckCircle, FiClock, FiCalendar, FiMapPin, FiMail,
  FiPhone, FiHash, FiFileText, FiShield, FiStar, FiInfo,
  FiAlertCircle, FiUserCheck, FiUserPlus, FiCreditCard, FiChevronDown,
  FiX, FiSearch, FiLoader, FiUsers
} from 'react-icons/fi';
import { TbCertificate, TbSchool, TbBuildingCommunity } from "react-icons/tb";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { API, LEARNER_ENDPOINTS, getAxiosError } from "../../helpers/constants";
import { codes, gender, race, boolState, boolValue, ceta } from "../../helpers/const_data";
import 'react-datepicker/dist/react-datepicker.css';

// Custom DatePicker Component
const CustomDatePicker = ({ selectedDate, setSelectedDate, label, placeholder = "Select date", error }) => {
  const [isOpen, setIsOpen] = useState(false);
  
  const formatDate = (date) => {
    if (!date) return '';
    const d = new Date(date);
    return d.toLocaleDateString('en-ZA', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit'
    }).replace(/\//g, '-');
  };

  const handleDateSelect = (date) => {
    setSelectedDate(date);
    setIsOpen(false);
  };

  const handleToday = () => {
    const today = new Date().toISOString().split('T')[0];
    setSelectedDate(today);
    setIsOpen(false);
  };

  const handleClear = () => {
    setSelectedDate(null);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <div className="relative">
        <input
          type="text"
          readOnly
          value={formatDate(selectedDate) || ''}
          onClick={() => setIsOpen(!isOpen)}
          placeholder={placeholder}
          className={`w-full pl-9 pr-8 py-2 text-xs text-gray-500 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all cursor-pointer ${
            error ? 'border-red-300' : 'border-slate-200 hover:border-teal-300'
          }`}
        />
        <FiCalendar className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
        {selectedDate && (
          <button
            onClick={handleClear}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-red-500"
          >
            <FiX className="w-3.5 h-3.5" />
          </button>
        )}
      </div>

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 mt-1 w-full bg-white rounded-lg border border-slate-200 shadow-lg overflow-hidden"
          >
            <div className="p-2 border-b border-slate-100 bg-slate-50">
              <input
                type="date"
                value={selectedDate || ''}
                onChange={(e) => handleDateSelect(e.target.value)}
                className="w-full px-3 py-1.5 text-xs text-gray-500 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20"
              />
            </div>
            <div className="p-1">
              <button
                onClick={handleToday}
                className="w-full px-3 py-1.5 text-left text-xs text-slate-600 hover:bg-teal-50 hover:text-teal-600 rounded transition-colors"
              >
                Today
              </button>
              <button
                onClick={handleClear}
                className="w-full px-3 py-1.5 text-left text-xs text-slate-600 hover:bg-red-50 hover:text-red-600 rounded transition-colors"
              >
                Clear
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Custom ListboxDropdown Component
const ListboxDropdown = ({ items = [], name, selectedValue, onChange, placeholder = "Select option", error }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");

  const selectedItem = items.find(item => item.value === selectedValue) || 
                       items.find(item => item === selectedValue);

  const filteredItems = items.filter(item => {
    const itemLabel = item.label || item.name || item.value || item;
    return itemLabel.toString().toLowerCase().includes(searchTerm.toLowerCase());
  });

  const getDisplayLabel = (item) => {
    if (item?.label) return item.label;
    if (item?.name) return item.name;
    if (item?.value) return item.value;
    return item;
  };

  return (
    <div className="relative">
      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full pl-9 pr-8 py-2 text-xs bg-white border rounded-lg cursor-pointer flex items-center justify-between transition-all ${
          error ? 'border-red-300' : 'border-slate-200 hover:border-teal-300'
        }`}
      >
        <span className={selectedValue ? 'text-slate-700' : 'text-slate-400'}>
          {selectedValue ? getDisplayLabel(selectedItem) : placeholder}
        </span>
        <FiChevronDown className={`w-3.5 h-3.5 text-slate-400 transition-transform ${isOpen ? 'rotate-180' : ''}`} />
      </div>
      <FiHash className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />

      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="absolute z-50 mt-1 w-full bg-white rounded-lg border border-slate-200 shadow-lg overflow-hidden"
          >
            {/* Search input for large lists */}
            {items.length > 10 && (
              <div className="p-2 border-b border-slate-100 bg-slate-50">
                <div className="relative">
                  <FiSearch className="absolute left-2 top-1/2 -translate-y-1/2 w-3 h-3 text-slate-400" />
                  <input
                    type="text"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    placeholder="Search..."
                    className="w-full pl-7 pr-2 py-1 text-xs text-gray-500 border border-slate-200 rounded focus:outline-none focus:ring-2 focus:ring-teal-500/20"
                  />
                </div>
              </div>
            )}

            <div className="max-h-60 overflow-y-auto">
              {filteredItems.length > 0 ? (
                filteredItems.map((item, index) => {
                  const itemValue = item.value || item;
                  const itemLabel = getDisplayLabel(item);
                  
                  return (
                    <div
                      key={index}
                      onClick={() => {
                        onChange(itemValue);
                        setIsOpen(false);
                        setSearchTerm("");
                      }}
                      className={`px-3 py-2 text-xs cursor-pointer transition-colors ${
                        selectedValue === itemValue
                          ? 'bg-teal-50 text-teal-600'
                          : 'hover:bg-slate-50 text-slate-600'
                      }`}
                    >
                      {itemLabel}
                    </div>
                  );
                })
              ) : (
                <div className="px-3 py-4 text-center text-xs text-slate-400">
                  No options found
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

// Animation variants
const fadeInUp = {
  initial: { opacity: 0, y: 10 },
  animate: { opacity: 1, y: 0 },
  exit: { opacity: 0, y: -10 }
};

const slideIn = (direction) => ({
  initial: { opacity: 0, x: direction > 0 ? 20 : -20 },
  animate: { opacity: 1, x: 0 },
  exit: { opacity: 0, x: direction > 0 ? -20 : 20 }
});

const steps = [
  { id: 'general', label: 'Personal Info', icon: FiUser, color: 'teal' },
  { id: 'trade', label: 'Trade Details', icon: FiBriefcase, color: 'blue' },
  { id: 'certification', label: 'Certification', icon: FiAward, color: 'purple' }
];

const ArtisanForm = () => {
  const [formData, setFormData] = useState({
    ofoCode: "",
    tradeDescription: "",
    sspNeeds: "",
    learnerName: "",
    otherNames: "",
    surname: "",
    idNumber: "",
    passportNumber: "",
    dateOfBirth: "",  
    citizenship: "",
    race: "",
    gender: "",
    pwd: "",
    municipality: "",
    seta: "",
    knowledgeProvider: "",
    knowledgeAccreditation: "",
    practicalProvider: "",
    practicalAccreditation: "",
    leadEmployer: "",
    employerApprovalNumber: "",
    agreementRegistrationDate: "",
    agreementCancelationDate: "",
    cancelationReason: "",
    agreementCompletionDate: "",
    tradeTestStages: "",
    tradeTestDate: "",
    notYetCompetentReason: "",
    tradeTestCentre: "",
    tradeTestAccreditation: "",
    assessorName: "",
    assessorSurname: "",
    assessorID: "",
    moderatorName: "",
    moderatorSurname: "",
    moderatorID: "",
    competentDate: "",
    certificationDate: "",
    certificationNumber: "",
  });

  const [step, setStep] = useState("general");
  const [direction, setDirection] = useState(1);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [errors, setErrors] = useState({});

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
  };

  const handleDateChange = (name, date) => {
    setFormData({ ...formData, [name]: date });
    if (errors[name]) {
      setErrors({ ...errors, [name]: null });
    }
  };

  const handleDropdownChange = (field, value) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors({ ...errors, [field]: null });
    }
  };

  const handleNext = () => {
    setDirection(1);
    if (step === "general") setStep("trade");
    if (step === "trade") setStep("certification");
  };

  const handleBack = () => {
    setDirection(-1);
    if (step === "trade") setStep("general");
    if (step === "certification") setStep("trade");
  };

  const validateForm = () => {
    const newErrors = {};
    if (step === "general") {
      if (!formData.learnerName) newErrors.learnerName = "Learner name is required";
      if (!formData.surname) newErrors.surname = "Surname is required";
    }
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      enqueueSnackbar("Please fix the errors before submitting", { variant: "warning" });
      return;
    }

    setIsSubmitting(true);
    dispatch(showLoading());
    
    try {
      const values = { ...formData, editor: currentUser._id };
      await API.post(LEARNER_ENDPOINTS.add, values);
      
      enqueueSnackbar("✨ Artisan registered successfully!", { variant: "success" });
      setTimeout(() => navigate("/learners"), 1500);
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      setIsSubmitting(false);
      dispatch(hideLoading());
    }
  };

  const fieldGroups = {
    general: [
      { type: "dropdown", name: "ofoCode", label: "OFO Code", options: codes, icon: FiHash, colSpan: 1, placeholder: "Select OFO code" },
      { type: "dropdown", name: "sspNeeds", label: "SSP Needs", options: boolValue, icon: FiFileText, colSpan: 1, placeholder: "Select SSP needs" },
      { type: "dropdown", name: "pwd", label: "PWD Status", options: boolValue, icon: FiShield, colSpan: 1, placeholder: "Select PWD status" },
      { type: "dropdown", name: "race", label: "Race", options: race, icon: FiUsers, colSpan: 1, placeholder: "Select race" },
      { type: "dropdown", name: "gender", label: "Gender", options: gender, icon: FiUser, colSpan: 1, placeholder: "Select gender" },
      { type: "dropdown", name: "citizenship", label: "SA Citizenship", options: boolValue, icon: FiMapPin, colSpan: 1, placeholder: "Select citizenship" },
      { type: "input", name: "learnerName", label: "Learner Name", icon: FiUser, colSpan: 1, required: true, placeholder: "e.g., John" },
      { type: "input", name: "otherNames", label: "Other Names", icon: FiUser, colSpan: 1, placeholder: "e.g., Michael" },
      { type: "input", name: "surname", label: "Surname", icon: FiUser, colSpan: 1, required: true, placeholder: "e.g., Doe" },
      { type: "input", name: "idNumber", label: "ID Number", icon: FiHash, colSpan: 1, placeholder: "e.g., 900101 5084 089" },
      { type: "input", name: "passportNumber", label: "Passport Number", icon: FiFileText, colSpan: 1, placeholder: "e.g., A12345678" },
      { type: "input", name: "municipality", label: "Municipality", icon: FiMapPin, colSpan: 1, placeholder: "e.g., City of Cape Town" },
      { type: "date", name: "dateOfBirth", label: "Date of Birth", icon: FiCalendar, colSpan: 1, placeholder: "Select date of birth" }
    ],
    trade: [
      { type: "dropdown", name: "seta", label: "SETA", options: ceta, icon: TbSchool, colSpan: 1, placeholder: "Select SETA" },
      { type: "input", name: "tradeDescription", label: "Trade Description", icon: FiBriefcase, colSpan: 2, placeholder: "e.g., Electrician, Plumber, etc." },
      { type: "input", name: "knowledgeProvider", label: "Knowledge Provider", icon: TbBuildingCommunity, colSpan: 1, placeholder: "e.g., College name" },
      { type: "input", name: "knowledgeAccreditation", label: "Knowledge Accreditation", icon: FiShield, colSpan: 1, placeholder: "e.g., ACC-2024-001" },
      { type: "input", name: "practicalProvider", label: "Practical Provider", icon: TbBuildingCommunity, colSpan: 1, placeholder: "e.g., Training center" },
      { type: "input", name: "practicalAccreditation", label: "Practical Accreditation", icon: FiShield, colSpan: 1, placeholder: "e.g., PRAC-2024-001" },
      { type: "input", name: "leadEmployer", label: "Lead Employer", icon: FiBriefcase, colSpan: 1, placeholder: "e.g., Company name" },
      { type: "input", name: "employerApprovalNumber", label: "Employer Approval No", icon: FiHash, colSpan: 1, placeholder: "e.g., EMP-2024-001" },
      { type: "input", name: "cancelationReason", label: "Cancellation Reason", icon: FiAlertCircle, colSpan: 2, placeholder: "Reason for cancellation (if applicable)" },
      { type: "date", name: "agreementRegistrationDate", label: "Registration Date", icon: FiCalendar, colSpan: 1, placeholder: "Select registration date" },
      { type: "date", name: "agreementCancelationDate", label: "Cancellation Date", icon: FiCalendar, colSpan: 1, placeholder: "Select cancellation date" },
      { type: "date", name: "agreementCompletionDate", label: "Completion Date", icon: FiCheckCircle, colSpan: 1, placeholder: "Select completion date" }
    ],
    certification: [
      { type: "input", name: "tradeTestStages", label: "Trade Test Stages", icon: FiStar, colSpan: 1, placeholder: "e.g., Stage 1,2,3" },
      { type: "input", name: "notYetCompetentReason", label: "Not Yet Competent Reason", icon: FiClock, colSpan: 2, placeholder: "Reason if not yet competent" },
      { type: "input", name: "tradeTestCentre", label: "Test Centre", icon: FiMapPin, colSpan: 1, placeholder: "e.g., Test centre name" },
      { type: "input", name: "tradeTestAccreditation", label: "Test Accreditation", icon: FiShield, colSpan: 1, placeholder: "e.g., TEST-2024-001" },
      { type: "input", name: "assessorName", label: "Assessor Name", icon: FiUserCheck, colSpan: 1, placeholder: "e.g., Jane" },
      { type: "input", name: "assessorSurname", label: "Assessor Surname", icon: FiUserCheck, colSpan: 1, placeholder: "e.g., Smith" },
      { type: "input", name: "assessorID", label: "Assessor ID", icon: FiHash, colSpan: 1, placeholder: "e.g., AS-2024-001" },
      { type: "input", name: "moderatorName", label: "Moderator Name", icon: FiUserCheck, colSpan: 1, placeholder: "e.g., John" },
      { type: "input", name: "moderatorSurname", label: "Moderator Surname", icon: FiUserCheck, colSpan: 1, placeholder: "e.g., Doe" },
      { type: "input", name: "moderatorID", label: "Moderator ID", icon: FiHash, colSpan: 1, placeholder: "e.g., MOD-2024-001" },
      { type: "input", name: "certificationNumber", label: "Certification No", icon: FiAward, colSpan: 1, placeholder: "e.g., CERT-2024-001" },
      { type: "date", name: "certificationDate", label: "Certification Date", icon: FiCalendar, colSpan: 1, placeholder: "Select certification date" },
      { type: "date", name: "competentDate", label: "Competent Date", icon: FiCheckCircle, colSpan: 1, placeholder: "Select competent date" },
      { type: "date", name: "tradeTestDate", label: "Test Date", icon: FiCalendar, colSpan: 1, placeholder: "Select test date" }
    ]
  };

  const renderField = (field) => {
    const Icon = field.icon || FiFileText;
    const hasError = errors[field.name];

    switch (field.type) {
      case "dropdown":
        return (
          <motion.div variants={fadeInUp} className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <Icon className="w-3.5 h-3.5 text-teal-600" />
              <label className="text-xxs font-medium text-slate-600 uppercase tracking-wider">
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>
            </div>
            <ListboxDropdown
              items={field.options}
              name={field.label}
              selectedValue={formData[field.name]}
              onChange={(value) => handleDropdownChange(field.name, value)}
              placeholder={field.placeholder}
              error={hasError}
            />
            {hasError && (
              <p className="text-xxs text-red-600 mt-1 flex items-center gap-1">
                <FiAlertCircle className="w-3 h-3" />
                {hasError}
              </p>
            )}
          </motion.div>
        );
      
      case "date":
        return (
          <motion.div variants={fadeInUp} className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <Icon className="w-3.5 h-3.5 text-teal-600" />
              <label className="text-xxs font-medium text-slate-600 uppercase tracking-wider">
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>
            </div>
            <CustomDatePicker
              selectedDate={formData[field.name]}
              setSelectedDate={(date) => handleDateChange(field.name, date)}
              label={field.label}
              placeholder={field.placeholder}
              error={hasError}
            />
            {hasError && (
              <p className="text-xxs text-red-600 mt-1 flex items-center gap-1">
                <FiAlertCircle className="w-3 h-3" />
                {hasError}
              </p>
            )}
          </motion.div>
        );
      
      default:
        return (
          <motion.div variants={fadeInUp} className="space-y-1.5">
            <div className="flex items-center gap-1.5">
              <Icon className="w-3.5 h-3.5 text-teal-600" />
              <label className="text-xxs font-medium text-slate-600 uppercase tracking-wider">
                {field.label}
                {field.required && <span className="text-red-500 ml-1">*</span>}
              </label>
            </div>
            <div className="relative">
              <input
                type="text"
                name={field.name}
                value={formData[field.name]}
                onChange={handleChange}
                placeholder={field.placeholder}
                className={`w-full pl-9 pr-3 py-2 text-xs text-gray-500 bg-white border rounded-lg focus:outline-none focus:ring-2 focus:ring-teal-500/20 transition-all ${
                  hasError 
                    ? 'border-red-300 focus:border-red-500 focus:ring-red-500/20' 
                    : 'border-slate-200 hover:border-teal-300 focus:border-teal-500'
                }`}
              />
              <Icon className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-400" />
            </div>
            {hasError && (
              <p className="text-xxs text-red-600 mt-1 flex items-center gap-1">
                <FiAlertCircle className="w-3 h-3" />
                {hasError}
              </p>
            )}
          </motion.div>
        );
    }
  };

  const currentStep = steps.find(s => s.id === step);
  const StepIcon = currentStep?.icon || FiUser;
  const progress = ((steps.findIndex(s => s.id === step) + 1) / steps.length) * 100;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        * { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
        .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
        
        /* Date picker styles */
        input[type="date"]::-webkit-calendar-picker-indicator {
          opacity: 0.5;
          cursor: pointer;
        }
        input[type="date"]::-webkit-calendar-picker-indicator:hover {
          opacity: 1;
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-br from-slate-50 via-white to-teal-50/20 py-6 px-4">
        <div className="max-w-5xl mx-auto">
          {/* Header Section */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-xl font-bold text-slate-800">Artisan Registration</h1>
                <p className="text-xs text-slate-500 mt-1">Register a new artisan learner in the system</p>
              </div>
              <button
                onClick={() => navigate("/learners")}
                className="px-3 py-1.5 text-xxs font-medium text-slate-600 bg-white border border-slate-200 rounded-lg hover:bg-slate-50 hover:border-teal-300 transition-all flex items-center gap-1.5"
              >
                <FiChevronLeft className="w-3 h-3" />
                Back to List
              </button>
            </div>
          </div>

          {/* Progress Bar */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-4 mb-5">
            <div className="flex items-center justify-between mb-3">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-teal-500 to-teal-600 flex items-center justify-center text-white shadow-sm">
                  <StepIcon className="w-4 h-4" />
                </div>
                <div>
                  <span className="text-xs font-medium text-slate-500">Step {steps.findIndex(s => s.id === step) + 1} of {steps.length}</span>
                  <h2 className="text-sm font-semibold text-slate-800 capitalize">{step} Information</h2>
                </div>
              </div>
              <div className="flex items-center gap-3">
                {steps.map((s, i) => (
                  <div key={s.id} className="flex items-center">
                    <div className={`
                      w-6 h-6 rounded-full flex items-center justify-center text-xxs font-medium
                      ${step === s.id 
                        ? 'bg-teal-600 text-white' 
                        : i < steps.findIndex(x => x.id === step)
                          ? 'bg-teal-100 text-teal-600'
                          : 'bg-slate-100 text-slate-400'
                      }
                    `}>
                      {i < steps.findIndex(x => x.id === step) ? <FiCheckCircle className="w-3 h-3" /> : i + 1}
                    </div>
                    <span className="hidden sm:block text-xxs ml-1.5 text-slate-500">{s.label}</span>
                    {i < steps.length - 1 && (
                      <FiChevronRight className="w-3 h-3 mx-2 text-slate-300" />
                    )}
                  </div>
                ))}
              </div>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-1.5">
              <motion.div 
                className="h-full bg-gradient-to-r from-teal-500 to-teal-600 rounded-full"
                initial={{ width: 0 }}
                animate={{ width: `${progress}%` }}
                transition={{ duration: 0.3 }}
              />
            </div>
          </div>

          {/* Form Card */}
          <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
            <div className="p-5">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={step}
                  custom={direction}
                  variants={slideIn(direction)}
                  initial="initial"
                  animate="animate"
                  exit="exit"
                  transition={{ duration: 0.25 }}
                >
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {fieldGroups[step].map((field) => (
                      <div key={field.name} className={field.colSpan === 2 ? "md:col-span-2" : ""}>
                        {renderField(field)}
                      </div>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>

            {/* Form Footer */}
            <div className="px-5 py-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <motion.button
                whileHover={{ scale: 1.02 }}
                whileTap={{ scale: 0.98 }}
                onClick={handleBack}
                disabled={step === "general"}
                className={`px-4 py-2 text-xs font-medium rounded-lg transition-all flex items-center gap-1.5 ${
                  step === "general"
                    ? 'bg-slate-100 text-slate-400 cursor-not-allowed'
                    : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50 hover:border-teal-300'
                }`}
              >
                <FiChevronLeft className="w-3.5 h-3.5" />
                Previous
              </motion.button>
              
              <div className="flex items-center gap-2">
                <span className="text-xxs text-slate-400">
                  {fieldGroups[step].length} fields
                </span>
                
                {step !== "certification" ? (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={handleNext}
                    className="px-5 py-2 bg-gradient-to-r from-teal-600 to-teal-700 text-white rounded-lg hover:from-teal-700 hover:to-teal-800 transition-all text-xs font-medium shadow-sm flex items-center gap-1.5"
                  >
                    Next Step
                    <FiChevronRight className="w-3.5 h-3.5" />
                  </motion.button>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    onClick={submit}
                    disabled={isSubmitting}
                    className={`px-5 py-2 bg-gradient-to-r from-emerald-600 to-teal-600 text-white rounded-lg transition-all text-xs font-medium shadow-sm flex items-center gap-1.5 ${
                      isSubmitting ? 'opacity-70 cursor-not-allowed' : 'hover:from-emerald-700 hover:to-teal-700'
                    }`}
                  >
                    {isSubmitting ? (
                      <>
                        <FiLoader className="w-3.5 h-3.5 animate-spin" />
                        Processing...
                      </>
                    ) : (
                      <>
                        <FiCheckCircle className="w-3.5 h-3.5" />
                        Submit Registration
                      </>
                    )}
                  </motion.button>
                )}
              </div>
            </div>
          </div>

          {/* Helper Text */}
          <div className="mt-4 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <FiInfo className="w-3.5 h-3.5 text-slate-400" />
              <span className="text-xxs text-slate-400">
                Fields marked with <span className="text-red-500">*</span> are required
              </span>
            </div>
            <span className="text-xxs text-slate-400">
              All information will be verified before final approval
            </span>
          </div>
        </div>
      </div>
    </>
  );
};

export default ArtisanForm;