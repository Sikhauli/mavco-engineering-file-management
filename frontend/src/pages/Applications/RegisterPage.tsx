import React, { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { useDispatch } from 'react-redux';
import { useSnackbar } from 'notistack';
import { showLoading, hideLoading } from '../../redux/slices/loadingSlice';
import { RECRUITMENT_API, API, LEARNER_ENDPOINTS, getAxiosError } from '../../helpers/constants';

// Icons
import { 
  FiUser, FiMail, FiPhone, FiMapPin, FiCalendar, FiCheck,
  FiChevronLeft, FiChevronRight, FiArrowRight, FiArrowLeft,
  FiInfo, FiAlertCircle, FiCheckCircle, FiXCircle, FiClock,
  FiUsers, FiBriefcase, FiBookOpen, FiAward, FiFileText,
  FiUpload, FiSave, FiSend, FiRefreshCw, FiHome, FiTool,
  FiZap, FiBox, FiHexagon, FiAtSign, FiHash, FiFlag, FiUserCheck,
  FiFile, FiDownload, FiEye, FiTrash2
} from 'react-icons/fi';
import { 
  TbCertificate, TbBuildingCommunity, TbDeviceAnalytics,
  TbTools, TbSchool, TbMapPin, TbUserCheck
} from 'react-icons/tb';
import { FaUserGraduate, FaUserTie, FaRegBuilding } from 'react-icons/fa';

// Styles
const GoogleFonts = () => (
  <style>{`
    @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700;800&display=swap');
    * { font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif; }
    .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
    input, select, textarea { font-family: 'Inter', sans-serif; }
    input[type="date"]::-webkit-calendar-picker-indicator {
      filter: invert(0.7);
      cursor: pointer;
    }
    input[type="date"]::-webkit-datetime-edit {
      color: #94a3b8;
    }
    ::-webkit-scrollbar { width: 4px; }
    ::-webkit-scrollbar-track { background: transparent; }
    ::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
  `}</style>
);

// Constants from Excel data
const raceOptions = ['Black', 'Coloured', 'Indian', 'White', 'Other'];
const genderOptions = ['Male', 'Female', 'Non-binary', 'Prefer not to say'];
const citizenshipOptions = ['South African', 'Non-South African'];
const pwdOptions = ['None', 'Physical', 'Visual', 'Hearing', 'Learning', 'Other'];
const municipalityOptions = [
  'City of Tshwane', 'City of Johannesburg', 'City of Ekurhuleni',
  'Mogalakwena', 'Makhuduthamaga', 'Thaba Chweu', 'Blouberg',
  'Greater Taung', 'Taung', 'Motswaledi local', 'Sol- Plaatjie',
  'Msunduzi', 'Lekwa Municipality', 'Nkomazi', 'Polokwane'
];
const tradeOptions = ['Plumbing', 'Plastering', 'Carpentry', 'Bricklaying', 'Electrical'];
const ofoCodeMap: Record<string, string> = {
  'Plumbing': '642601',
  'Plastering': '642302',
  'Carpentry': '641502',
  'Bricklaying': '641201',
  'Electrical': '642301'
};

// Form Components
const Input = ({ label, name, value, onChange, type = 'text', placeholder = '', required = false, icon: Icon, className = '', disabled = false, helper = '', maxLength }: any) => (
  <div className={`space-y-1 ${className}`}>
    <label className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
      {Icon && <Icon className="w-2.5 h-2.5 text-slate-600" />}
      {label}
      {required && <span className="text-red-500/80">*</span>}
      {helper && <span className="text-xxs text-slate-600 ml-auto">{helper}</span>}
    </label>
    <input
      type={type}
      name={name}
      value={value}
      onChange={onChange}
      placeholder={placeholder}
      disabled={disabled}
      maxLength={maxLength}
      className={`w-full px-3 py-2 bg-slate-900/60 border border-slate-700 rounded-lg focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500/60 transition-all outline-none text-xs text-slate-200 placeholder:text-slate-600 disabled:opacity-50 disabled:cursor-not-allowed ${disabled ? 'bg-slate-800/30' : ''}`}
    />
  </div>
);

const Select = ({ label, name, value, onChange, options, required = false, icon: Icon, className = '', disabled = false }: any) => (
  <div className={`space-y-1 ${className}`}>
    <label className="flex items-center gap-1 text-[10px] font-medium text-slate-400">
      {Icon && <Icon className="w-2.5 h-2.5 text-slate-600" />}
      {label}
      {required && <span className="text-red-500/80">*</span>}
    </label>
    <div className="relative">
      <select
        name={name}
        value={value}
        onChange={onChange}
        disabled={disabled}
        className={`w-full px-3 py-2 bg-slate-900/60 border border-slate-700 rounded-lg focus:ring-2 focus:ring-teal-500/30 focus:border-teal-500/60 transition-all outline-none text-xs text-slate-200 appearance-none cursor-pointer pr-8 disabled:opacity-50 disabled:cursor-not-allowed ${disabled ? 'bg-slate-800/30' : ''}`}
      >
        <option value="" className="bg-slate-900">Select</option>
        {options.map((opt: any) => (
          <option key={opt.value || opt} value={opt.value || opt} className="bg-slate-900">
            {opt.label || opt}
          </option>
        ))}
      </select>
      <FiChevronRight className="absolute right-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-600 pointer-events-none rotate-90" />
    </div>
  </div>
);

const InfoCard = ({ label, value, icon: Icon, className = '' }: any) => (
  <div className={`flex items-center gap-2.5 p-2.5 bg-slate-900/40 border border-slate-700/50 rounded-lg ${className}`}>
    {Icon && <Icon className="w-4 h-4 text-teal-500 shrink-0" />}
    <div className="min-w-0">
      <p className="text-xxs text-slate-500">{label}</p>
      <p className="text-xs text-slate-200 truncate font-medium">{value || 'N/A'}</p>
    </div>
  </div>
);

const SectionLabel = ({ children, icon: Icon }: any) => (
  <div className="flex items-center gap-2 mb-3">
    {Icon && <Icon className="w-3.5 h-3.5 text-teal-500" />}
    <span className="text-[10px] font-semibold text-slate-500 uppercase tracking-[0.15em]">{children}</span>
    <div className="flex-1 h-px bg-slate-700/50" />
  </div>
);

// Main Component
const LearnerRegistration = () => {
  const { applicationId } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();

  const [currentStep, setCurrentStep] = useState(1);
  const [direction, setDirection] = useState(0);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitStatus, setSubmitStatus] = useState<{ type: 'success' | 'error' | ''; message: string }>({ type: '', message: '' });
  const [applicationData, setApplicationData] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  // ONLY fields that are NOT in the application schema
  const [formData, setFormData] = useState({
    // Personal - from application
    learnerName: '',
    otherNames: '',
    surname: '',
    idNumber: '',
    dateOfBirth: '',
    gender: '',
    // New fields needed for learner registration
    citizenship: 'South African',
    race: '',
    pwd: 'None',
    municipality: '',
    agreementRegistrationDate: '',
    agreementCompletionDate: '',
    // From application but we keep here for display
    email: '',
    phoneNumber: '',
    trade: '',
    physicalAddress: '',
    nextOfKin: '',
    nextOfKinContact: ''
  });

  // Auto-filled from Excel/System
  const [autoFields] = useState({
    ofoCode: '',
    seta: 'CETA',
    knowledgeProvider: 'Mavco Engineering',
    knowledgeAccreditation: '07-QCTO/SDP100223091732',
    practicalProvider: 'Mavco Engineering',
    practicalAccreditation: '07-QCTO/SDP100223091732',
    leadEmployer: 'Mavco Engineering',
    learnerPermanentlyEmployed: 'No'
  });

  const totalSteps = 3;

  // Fetch application data using the ID
  useEffect(() => {
    if (applicationId) {
      fetchApplicationData();
    } else {
      setLoading(false);
      enqueueSnackbar('No application ID provided', { variant: 'error' });
    }
  }, [applicationId]);

  const fetchApplicationData = async () => {
    setLoading(true);
    dispatch(showLoading());
    try {
      const response = await RECRUITMENT_API.getApplicationById(applicationId);
      const app = response.data;
      setApplicationData(app);
      
      // Split full name
      const nameParts = app.fullNames?.split(' ') || [];
      const firstName = nameParts[0] || '';
      const lastName = nameParts.length > 1 ? nameParts[nameParts.length - 1] : '';
      const middleNames = nameParts.slice(1, -1).join(' ') || '';

      // Get trade from programme choices
      const trade = app.programmeChoices?.[0]?.trade || '';
      const ofoCode = ofoCodeMap[trade] || '';

      // Calculate DOB from age
      let dob = '';
      if (app.age) {
        const date = new Date();
        date.setFullYear(date.getFullYear() - app.age);
        dob = date.toISOString().split('T')[0];
      }

      setFormData(prev => ({
        ...prev,
        learnerName: firstName,
        otherNames: middleNames,
        surname: lastName,
        idNumber: app.idNumber || '',
        dateOfBirth: dob,
        gender: app.gender || '',
        email: app.email || '',
        phoneNumber: app.contactPhone || '',
        trade: trade,
        physicalAddress: app.physicalAddress || '',
        nextOfKin: app.nextOfKin || '',
        nextOfKinContact: app.nextOfKinContact || '',
        agreementRegistrationDate: new Date().toISOString().split('T')[0],
        agreementCompletionDate: getDefaultCompletionDate()
      }));

      // Update auto fields
      autoFields.ofoCode = ofoCode;

    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: 'error' });
    } finally {
      dispatch(hideLoading());
      setLoading(false);
    }
  };

  const getDefaultCompletionDate = () => {
    const date = new Date();
    date.setFullYear(date.getFullYear() + 3);
    return date.toISOString().split('T')[0];
  };

  const handleTextChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const validateStep = (step: number): boolean => {
    switch (step) {
      case 1:
        if (!formData.learnerName.trim()) { setSubmitStatus({ type: 'error', message: 'First name required.' }); return false; }
        if (!formData.surname.trim()) { setSubmitStatus({ type: 'error', message: 'Surname required.' }); return false; }
        if (!formData.idNumber.trim()) { setSubmitStatus({ type: 'error', message: 'ID number required.' }); return false; }
        if (formData.idNumber.length !== 13) { setSubmitStatus({ type: 'error', message: 'ID number must be 13 digits.' }); return false; }
        if (!formData.dateOfBirth) { setSubmitStatus({ type: 'error', message: 'Date of birth required.' }); return false; }
        if (!formData.gender) { setSubmitStatus({ type: 'error', message: 'Gender required.' }); return false; }
        break;
      case 2:
        if (!formData.race) { setSubmitStatus({ type: 'error', message: 'Race required.' }); return false; }
        if (!formData.municipality) { setSubmitStatus({ type: 'error', message: 'Municipality required.' }); return false; }
        break;
      case 3:
        if (!formData.agreementRegistrationDate) { setSubmitStatus({ type: 'error', message: 'Registration date required.' }); return false; }
        if (!formData.agreementCompletionDate) { setSubmitStatus({ type: 'error', message: 'Completion date required.' }); return false; }
        break;
    }
    setSubmitStatus({ type: '', message: '' });
    return true;
  };

  const nextStep = () => {
    if (validateStep(currentStep)) {
      setDirection(1);
      setCurrentStep(prev => Math.min(prev + 1, totalSteps));
    }
  };

  const prevStep = () => {
    setDirection(-1);
    setCurrentStep(prev => Math.max(prev - 1, 1));
    setSubmitStatus({ type: '', message: '' });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validateStep(currentStep)) return;

    setIsSubmitting(true);
    setSubmitStatus({ type: '', message: '' });

    try {
      const data = {
        // Personal info from application
        learnerName: formData.learnerName,
        otherNames: formData.otherNames,
        surname: formData.surname,
        idNumber: formData.idNumber,
        dateOfBirth: formData.dateOfBirth,
        gender: formData.gender,
        email: formData.email,
        phoneNumber: formData.phoneNumber,
        physicalAddress: formData.physicalAddress,
        nextOfKin: formData.nextOfKin,
        nextOfKinContact: formData.nextOfKinContact,
        // New fields from form
        citizenship: formData.citizenship,
        race: formData.race,
        pwd: formData.pwd,
        municipality: formData.municipality,
        agreementRegistrationDate: formData.agreementRegistrationDate,
        agreementCompletionDate: formData.agreementCompletionDate,
        // Auto-filled
        tradeDescription: formData.trade,
        ofoCode: autoFields.ofoCode,
        seta: autoFields.seta,
        knowledgeProvider: autoFields.knowledgeProvider,
        knowledgeAccreditation: autoFields.knowledgeAccreditation,
        practicalProvider: autoFields.practicalProvider,
        practicalAccreditation: autoFields.practicalAccreditation,
        leadEmployer: autoFields.leadEmployer,
        learnerPermanentlyEmployed: autoFields.learnerPermanentlyEmployed,
        applicationId: applicationId,
        registeredBy: JSON.parse(localStorage.getItem('user') || '{}')?._id || ''
      };

      // API call
      await API.post(LEARNER_ENDPOINTS.register, data),

      setSubmitStatus({ 
        type: 'success', 
        message: `✅ ${formData.learnerName} ${formData.surname} registered successfully!` 
      });
      
      setTimeout(() => {
        navigate('/auth/initiate');
      }, 3000);
      
    } catch (error: any) {
      setSubmitStatus({ 
        type: 'error', 
        message: error?.message || 'Registration failed. Please try again.' 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const variants = {
    enter: (direction: number) => ({ x: direction > 0 ? 20 : -20, opacity: 0 }),
    center: { x: 0, opacity: 1 },
    exit: (direction: number) => ({ x: direction < 0 ? 20 : -20, opacity: 0 })
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-slate-950 flex items-center justify-center">
        <div className="text-center">
          <div className="w-10 h-10 border-3 border-teal-500/30 border-t-teal-500 rounded-full animate-spin mx-auto mb-4" />
          <p className="text-xs text-slate-500">Loading application data...</p>
        </div>
      </div>
    );
  }

  // Step 1: Personal Information (pre-filled from application)
  const renderStep1 = () => (
    <div className="space-y-4">
      <SectionLabel icon={FiUser}>Personal Information</SectionLabel>
      
      {/* Application Summary */}
      {applicationData && (
        <div className="grid grid-cols-2 gap-2 mb-3">
          <InfoCard label="Application ID" value={applicationData._id?.slice(-8)} icon={FiFile} />
          <InfoCard label="Status" value={applicationData.applicationStatus} icon={FiCheckCircle} />
          <InfoCard label="Trade" value={formData.trade} icon={FiTool} />
          <InfoCard label="Submitted" value={new Date(applicationData.submittedAt).toLocaleDateString()} icon={FiCalendar} />
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Input 
          label="First Name" 
          name="learnerName" 
          value={formData.learnerName} 
          onChange={handleTextChange} 
          placeholder="e.g., Thabo" 
          required 
          icon={FiUser}
        />
        <Input 
          label="Surname" 
          name="surname" 
          value={formData.surname} 
          onChange={handleTextChange} 
          placeholder="e.g., Nkosi" 
          required 
          icon={FiUser}
        />
      </div>

      <Input 
        label="Other Names" 
        name="otherNames" 
        value={formData.otherNames} 
        onChange={handleTextChange} 
        placeholder="Middle names (optional)" 
        icon={FiUser}
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Input 
          label="ID Number" 
          name="idNumber" 
          value={formData.idNumber} 
          onChange={handleTextChange} 
          placeholder="000000 0000 000" 
          required 
          icon={FiHash}
          helper="13 digits"
          maxLength={13}
        />
        <Input 
          label="Date of Birth" 
          name="dateOfBirth" 
          type="date" 
          value={formData.dateOfBirth} 
          onChange={handleTextChange} 
          required 
          icon={FiCalendar}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Select 
          label="Gender" 
          name="gender" 
          value={formData.gender} 
          onChange={handleTextChange} 
          options={genderOptions} 
          required 
        />
        <Select 
          label="Citizenship" 
          name="citizenship" 
          value={formData.citizenship} 
          onChange={handleTextChange} 
          options={citizenshipOptions} 
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Input 
          label="Email" 
          name="email" 
          type="email" 
          value={formData.email} 
          onChange={handleTextChange} 
          placeholder="email@example.com" 
          icon={FiMail}
          disabled
        />
        <Input 
          label="Phone Number" 
          name="phoneNumber" 
          type="tel" 
          value={formData.phoneNumber} 
          onChange={handleTextChange} 
          placeholder="082 123 4567" 
          icon={FiPhone}
          disabled
        />
      </div>

      <Input 
        label="Physical Address" 
        name="physicalAddress" 
        value={formData.physicalAddress} 
        onChange={handleTextChange} 
        placeholder="Street, suburb, city" 
        icon={FiMapPin}
        disabled
      />

      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Input 
          label="Next of Kin" 
          name="nextOfKin" 
          value={formData.nextOfKin} 
          onChange={handleTextChange} 
          placeholder="Full name" 
          icon={FiUser}
          disabled
        />
        <Input 
          label="Next of Kin Contact" 
          name="nextOfKinContact" 
          type="tel" 
          value={formData.nextOfKinContact} 
          onChange={handleTextChange} 
          placeholder="Phone number" 
          icon={FiPhone}
          disabled
        />
      </div>
    </div>
  );

  // Step 2: Demographics (NEW fields)
  const renderStep2 = () => (
    <div className="space-y-4">
      <SectionLabel icon={FiMapPin}>Demographics</SectionLabel>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Select 
          label="Race" 
          name="race" 
          value={formData.race} 
          onChange={handleTextChange} 
          options={raceOptions} 
          required 
        />
        <Select 
          label="PWD Status" 
          name="pwd" 
          value={formData.pwd} 
          onChange={handleTextChange} 
          options={pwdOptions} 
        />
      </div>

      <Select 
        label="Municipality" 
        name="municipality" 
        value={formData.municipality} 
        onChange={handleTextChange} 
        options={municipalityOptions} 
        required 
      />

      <div className="p-3 bg-slate-900/40 border border-slate-700/50 rounded-lg">
        <p className="text-xxs text-teal-400 font-medium mb-2">Auto-filled from Excel Data</p>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <InfoCard label="OFO Code" value={autoFields.ofoCode} icon={FiHash} />
          <InfoCard label="SETA" value={autoFields.seta} icon={TbCertificate} />
          <InfoCard label="Provider" value={autoFields.knowledgeProvider} icon={FaRegBuilding} />
          <InfoCard label="Accreditation" value={autoFields.knowledgeAccreditation} icon={TbCertificate} />
          <InfoCard label="Lead Employer" value={autoFields.leadEmployer} icon={FaUserTie} />
          <InfoCard label="Employed" value={autoFields.learnerPermanentlyEmployed} icon={FiCheck} />
        </div>
      </div>
    </div>
  );

  // Step 3: Agreement (NEW fields)
  const renderStep3 = () => (
    <div className="space-y-4">
      <SectionLabel icon={TbCertificate}>Agreement Details</SectionLabel>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        <Input 
          label="Registration Date" 
          name="agreementRegistrationDate" 
          type="date" 
          value={formData.agreementRegistrationDate} 
          onChange={handleTextChange} 
          required 
          icon={FiCalendar}
          helper="Start date"
        />
        <Input 
          label="Completion Date" 
          name="agreementCompletionDate" 
          type="date" 
          value={formData.agreementCompletionDate} 
          onChange={handleTextChange} 
          required 
          icon={FiCalendar}
          helper="3 years from start"
        />
      </div>

      <div className="p-3 bg-amber-500/5 border border-amber-500/20 rounded-lg">
        <p className="flex items-center gap-2 text-xxs text-amber-500/80">
          <FiInfo size={14} />
          <span>Learner will be registered for a 3-year artisan programme</span>
        </p>
      </div>

      {/* Summary Card */}
      <div className="p-3 bg-teal-500/5 border border-teal-500/20 rounded-lg">
        <p className="text-xxs text-teal-400 font-medium mb-2">Registration Summary</p>
        <div className="grid grid-cols-2 gap-1 text-xs">
          <span className="text-slate-500">Learner:</span>
          <span className="text-slate-200 font-medium">{formData.learnerName} {formData.surname}</span>
          <span className="text-slate-500">Trade:</span>
          <span className="text-slate-200 font-medium">{formData.trade}</span>
          <span className="text-slate-500">ID:</span>
          <span className="text-slate-200 font-medium">{formData.idNumber}</span>
          <span className="text-slate-500">Provider:</span>
          <span className="text-slate-200 font-medium">{autoFields.knowledgeProvider}</span>
          <span className="text-slate-500">Municipality:</span>
          <span className="text-slate-200 font-medium">{formData.municipality}</span>
          <span className="text-slate-500">Race:</span>
          <span className="text-slate-200 font-medium">{formData.race}</span>
        </div>
      </div>
    </div>
  );

  const stepContent = [renderStep1, renderStep2, renderStep3];
  const stepLabels = [
    { icon: FiUser, label: 'Personal' },
    { icon: FiMapPin, label: 'Demographics' },
    { icon: TbCertificate, label: 'Agreement' }
  ];

  return (
    <>
      <GoogleFonts />
      <div className="min-h-screen w-screen bg-slate-950 text-slate-300">
        <div className="max-w-4xl mx-auto p-4 md:p-6 lg:p-8">
          
          {/* Header */}
          <div className="flex items-center gap-3 mb-6">
            <button
              onClick={() => navigate(-1)}
              className="p-2 hover:bg-slate-800 rounded-lg transition-colors"
            >
              <FiChevronLeft size={20} className="text-slate-400" />
            </button>
            <div>
              <h1 className="text-lg font-bold text-white">Register Learner</h1>
              <p className="text-xxs text-slate-500">Artisan Programme 2026 • ID: {applicationId?.slice(-8)}</p>
            </div>
            <div className="ml-auto flex items-center gap-1.5 text-xxs text-slate-500 bg-slate-900/60 px-3 py-1.5 rounded-lg border border-slate-700">
              <TbUserCheck className="w-3 h-3 text-teal-400" />
              Step {currentStep} of {totalSteps}
            </div>
          </div>

          {/* Progress Bar */}
          <div className="mb-6">
            <div className="flex items-center gap-1">
              {stepLabels.map((step, idx) => {
                const stepNum = idx + 1;
                const isActive = stepNum === currentStep;
                const isPast = stepNum < currentStep;
                return (
                  <div
                    key={stepNum}
                    className={`flex-1 h-1 rounded-full transition-all ${
                      isActive ? 'bg-teal-500 h-1.5' :
                      isPast ? 'bg-teal-500/50' : 'bg-slate-700'
                    }`}
                  />
                );
              })}
            </div>
            <div className="flex justify-between mt-1.5">
              {stepLabels.map((step, idx) => (
                <span 
                  key={idx} 
                  className={`text-xxs ${idx + 1 === currentStep ? 'text-teal-400' : 'text-slate-600'}`}
                >
                  {step.label}
                </span>
              ))}
            </div>
          </div>

          {/* Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900/60 border border-slate-700/60 rounded-xl overflow-hidden backdrop-blur-sm"
          >
            <form onSubmit={handleSubmit} className="p-4 md:p-6">
              <AnimatePresence mode="wait" custom={direction}>
                <motion.div
                  key={currentStep}
                  custom={direction}
                  variants={variants}
                  initial="enter"
                  animate="center"
                  exit="exit"
                  transition={{ duration: 0.25, ease: "easeInOut" }}
                >
                  {stepContent[currentStep - 1]()}

                  <AnimatePresence>
                    {submitStatus.message && (
                      <motion.div
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -6 }}
                        className={`mt-4 p-3 rounded-lg flex items-start gap-2.5 text-xs ${
                          submitStatus.type === 'success' 
                            ? 'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20' 
                            : 'bg-red-500/10 text-red-400 border border-red-500/20'
                        }`}
                      >
                        {submitStatus.type === 'success' ? <FiCheckCircle size={16} className="shrink-0 mt-0.5" /> : <FiAlertCircle size={16} className="shrink-0 mt-0.5" />}
                        <span>{submitStatus.message}</span>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </motion.div>
              </AnimatePresence>

              {/* Navigation */}
              <div className="flex items-center justify-between gap-3 mt-6 pt-4 border-t border-slate-700/40">
                <button
                  type="button"
                  onClick={prevStep}
                  disabled={currentStep === 1}
                  className={`flex items-center gap-1.5 px-4 py-2 rounded-lg text-xs font-medium transition-all ${
                    currentStep === 1 ? 'text-slate-700 cursor-not-allowed' : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  <FiChevronLeft size={16} />
                  Back
                </button>

                <div className="flex items-center gap-3">
                  {currentStep < totalSteps ? (
                    <motion.button
                      type="button"
                      whileTap={{ scale: 0.97 }}
                      onClick={nextStep}
                      className="flex items-center gap-1.5 bg-teal-600 hover:bg-teal-500 text-white px-5 py-2 rounded-lg text-xs font-semibold transition-all shadow-lg shadow-teal-900/30"
                    >
                      Continue
                      <FiArrowRight size={15} />
                    </motion.button>
                  ) : (
                    <motion.button
                      type="submit"
                      disabled={isSubmitting}
                      whileTap={{ scale: 0.97 }}
                      className="flex items-center gap-2 bg-gradient-to-r from-teal-600 to-cyan-600 hover:from-teal-500 hover:to-cyan-500 text-white px-6 py-2 rounded-lg text-xs font-semibold transition-all shadow-lg shadow-teal-900/30 disabled:opacity-50"
                    >
                      {isSubmitting ? (
                        <>
                          <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          Registering...
                        </>
                      ) : (
                        <>
                          <FiSave size={16} />
                          Register Learner
                        </>
                      )}
                    </motion.button>
                  )}
                </div>
              </div>
            </form>
          </motion.div>

          <p className="text-center text-xxs text-slate-600 mt-4">
            Fields marked with <span className="text-red-500/80">*</span> are required • 
            <span className="text-slate-500 ml-1">All other fields are auto-filled from the application</span>
          </p>
        </div>
      </div>
    </>
  );
};

export default LearnerRegistration;