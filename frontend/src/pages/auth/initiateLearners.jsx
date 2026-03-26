import React, { useRef, useEffect, useState } from 'react';
import { useNavigate } from "react-router-dom";
import {
  API,
  LEARNER_ENDPOINTS,
  getAxiosError,
} from "../../helpers/constants";
import { useForm, Controller } from 'react-hook-form';
import { useDispatch } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";
import { motion, AnimatePresence } from 'framer-motion';

// Icons
import { 
  FiUser, FiMail, FiPhone, FiMapPin, FiUserCheck, 
  FiLoader, FiArrowLeft, FiChevronRight, FiLock, FiCheck,
  FiBookOpen, FiAward, FiUsers, FiGlobe, FiClock, FiHelpCircle,
  FiShield, FiKey, FiSend, FiEye, FiEyeOff, FiStar, FiTrendingUp,
  FiHome, FiBriefcase, FiCalendar
} from 'react-icons/fi';
import { IoMdArrowBack } from "react-icons/io";

// Animation variants
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.03,
      delayChildren: 0.1
    }
  }
};

const itemVariants = {
  hidden: { opacity: 0, y: 5 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.2,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

const LearnerForm = () => {
  const { 
    control, 
    handleSubmit, 
    formState: { errors }, 
    reset,
    watch
  } = useForm({
    defaultValues: {
      idNumber: '',
      email: '',
      phoneNumber: '',
      address: {
        street: '',
        city: '',
        province: '',
        zipCode: ''
      },
      nextOfKin: {
        name: '',
        phoneNumber: ''
      }
    }
  });

  const [isSubmitting, setIsSubmitting] = useState(false);
  const [verificationStep, setVerificationStep] = useState(false);
  const [verificationCode, setVerificationCode] = useState('');
  const [verificationToken, setVerificationToken] = useState('');
  const [passwordStep, setPasswordStep] = useState(false);
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const inputRefs = useRef([]);

  // Watch form values for progress
  const formValues = watch();

  // Calculate form completion
  const calculateProgress = () => {
    let completed = 0;
    const total = 7;
    if (formValues.idNumber) completed++;
    if (formValues.email) completed++;
    if (formValues.phoneNumber) completed++;
    if (formValues.nextOfKin?.name) completed++;
    if (formValues.nextOfKin?.phoneNumber) completed++;
    if (formValues.address?.street) completed++;
    if (formValues.address?.city) completed++;
    return Math.round((completed / total) * 100);
  };

  const onSubmit = async (data) => {
    setIsSubmitting(true);
    dispatch(showLoading());

    const formattedData = {
      ...data,
      email: data.email.toLowerCase().trim(),
      phoneNumber: data.phoneNumber.trim(),
      address: {
        street: data.address.street.trim(),
        city: data.address.city.trim(),
        province: data.address.province.trim(),
        zipCode: data.address.zipCode.trim()
      },
      nextOfKin: {
        name: data.nextOfKin.name.toLowerCase().trim(),
        phoneNumber: data.nextOfKin.phoneNumber.trim()
      }
    };

    API.post(LEARNER_ENDPOINTS.initiate, formattedData)
      .then((response) => {
        setVerificationToken(response.verificationToken);
        setVerificationStep(true);
        enqueueSnackbar(response.message, { variant: "info" });
      })  
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        dispatch(hideLoading());
        setIsSubmitting(false);
      });
  };

  const handleVerification = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    const updated = {
      verificationToken,
      verificationCode 
    };

    API.post(LEARNER_ENDPOINTS.verify, updated)
      .then((response) => {
        setPasswordStep(true);
        enqueueSnackbar(response.message, { variant: "success" });
      })  
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        setIsSubmitting(false);
      });
  };

  const handlePasswordSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
  
    if (password !== confirmPassword) {
      enqueueSnackbar("Passwords don't match", { variant: "error" });
      setIsSubmitting(false);
      return;
    }
  
    try {
      const response = await API.post(LEARNER_ENDPOINTS.complete, {
        verificationToken,
        password
      });
      
      enqueueSnackbar(response.message, { variant: "success" });
      reset();
      navigate("/");
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Password Step
  if (passwordStep) {
    return (
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="h-screen w-screen bg-slate-50 font-sans overflow-hidden"
      >
        <style>{`
          .text-xxxs { font-size: 0.6rem; line-height: 0.8rem; }
          .text-xxs { font-size: 0.65rem; line-height: 0.9rem; }
          .text-xs { font-size: 0.7rem; line-height: 1rem; }
          input { font-size: 0.65rem !important; }
        `}</style>

        <div className="h-full flex">
          {/* Left Panel - Password Form - Compact */}
          <div className="w-full lg:w-1/2 h-full overflow-hidden">
            <div className="h-full flex items-center justify-center p-4">
              <motion.div 
                variants={containerVariants}
                className="w-full max-w-sm"
              >
                {/* Header - Compact */}
                <motion.div variants={itemVariants} className="mb-3">
                  <button
                    onClick={() => {
                      setPasswordStep(false);
                      setVerificationStep(true);
                    }}
                    className="flex items-center text-slate-400 hover:text-slate-600 text-xxxs mb-2 transition-colors"
                  >
                    <FiArrowLeft className="mr-1 text-xs" />
                    Back
                  </button>

                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center shadow-md">
                      <FiLock className="text-white text-xs" />
                    </div>
                    <div>
                      <h1 className="text-xs font-bold text-slate-800">Create Password</h1>
                      <p className="text-xxxs text-slate-400">Step 3 of 3</p>
                    </div>
                  </div>
                </motion.div>

                {/* Form - Ultra Compact */}
                <motion.div 
                  variants={itemVariants}
                  className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden"
                >
                  <div className="p-3">
                    <form onSubmit={handlePasswordSubmit} className="space-y-2.5">
                      {/* Password Input */}
                      <div>
                        <label className="block text-xxxs font-medium text-slate-600 mb-1">
                          Password <span className="text-red-400">*</span>
                        </label>
                        <div className="relative">
                          <FiLock className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xxs" />
                          <input
                            type={showPassword ? "text" : "password"}
                            value={password}
                            onChange={(e) => setPassword(e.target.value)}
                            className="w-full pl-7 pr-7 py-1.5 text-xxs text-gray-500 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500/20 focus:border-emerald-500"
                            placeholder="Enter password"
                            required
                            minLength={8}
                          />
                          <button
                            type="button"
                            onClick={() => setShowPassword(!showPassword)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                          >
                            {showPassword ? <FiEyeOff className="text-xxs" /> : <FiEye className="text-xxs" />}
                          </button>
                        </div>
                      </div>

                      {/* Confirm Password */}
                      <div>
                        <label className="block text-xxxs font-medium text-slate-600 mb-1">
                          Confirm <span className="text-red-400">*</span>
                        </label>
                        <div className="relative">
                          <FiLock className="absolute left-2 top-1/2 -translate-y-1/2 text-slate-400 text-xxs" />
                          <input
                            type={showConfirmPassword ? "text" : "password"}
                            value={confirmPassword}
                            onChange={(e) => setConfirmPassword(e.target.value)}
                            className="w-full pl-7 pr-7 py-1.5 text-xxs text-gray-500 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500/20 focus:border-emerald-500"
                            placeholder="Confirm password"
                            required
                          />
                          <button
                            type="button"
                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400"
                          >
                            {showConfirmPassword ? <FiEyeOff className="text-xxs" /> : <FiEye className="text-xxs" />}
                          </button>
                        </div>
                      </div>

                      {/* Requirements - Compact Grid */}
                      <div className="bg-slate-50 rounded p-2">
                        <p className="text-xxxs font-medium text-slate-600 mb-1">Requirements:</p>
                        <div className="grid grid-cols-2 gap-1">
                          {[
                            { label: '8+ chars', test: password.length >= 8 },
                            { label: 'Uppercase', test: /[A-Z]/.test(password) },
                            { label: 'Number', test: /[0-9]/.test(password) },
                            { label: 'Special', test: /[!@#$%^&*]/.test(password) }
                          ].map((req, i) => (
                            <div key={i} className="flex items-center gap-1">
                              <FiCheck className={`text-xxs ${req.test ? 'text-emerald-500' : 'text-slate-300'}`} />
                              <span className="text-xxxs text-slate-500">{req.label}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Submit Button */}
                      <motion.button
                        type="submit"
                        disabled={isSubmitting || !password || !confirmPassword || password !== confirmPassword}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        className="w-full py-1.5 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xxs font-medium rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50 flex items-center justify-center gap-1"
                      >
                        {isSubmitting ? (
                          <>
                            <FiLoader className="animate-spin text-xxs" />
                            <span className="text-xxxs">Creating...</span>
                          </>
                        ) : (
                          <>
                            <span>Complete</span>
                            <FiChevronRight className="text-xxs" />
                          </>
                        )}
                      </motion.button>
                    </form>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>

          {/* Right Panel - Same as before */}
          <div className="hidden lg:block lg:w-1/2 bg-gradient-to-br from-slate-900 to-slate-800 p-8 relative overflow-hidden">
            {/* ... right panel content (same as before) ... */}
            <div className="absolute inset-0 opacity-10" style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
              backgroundSize: '40px 40px'
            }} />
            
            <motion.div 
              variants={containerVariants}
              className="relative z-10 h-full flex flex-col justify-center max-w-md mx-auto"
            >
              <motion.div variants={itemVariants} className="mb-6">
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/20 mb-4">
                  <FiShield className="text-emerald-400 text-xs" />
                  <span className="text-xxs font-medium text-white">Security Guidelines</span>
                </div>
                <h2 className="text-lg font-bold text-white mb-2">Protect Your Account</h2>
                <p className="text-xs text-slate-400">
                  Create a strong password to keep your learning progress and personal information secure.
                </p>
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-4 mb-6">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-emerald-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FiShield className="text-emerald-400 text-xs" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white mb-1">Password Strength</h4>
                    <p className="text-xxs text-slate-400">Use a mix of characters for maximum security</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FiKey className="text-blue-400 text-xs" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white mb-1">Unique Password</h4>
                    <p className="text-xxs text-slate-400">Don't reuse passwords from other sites</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-purple-500/20 rounded-lg flex items-center justify-center flex-shrink-0">
                    <FiClock className="text-purple-400 text-xs" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white mb-1">Regular Updates</h4>
                    <p className="text-xxs text-slate-400">Change your password periodically</p>
                  </div>
                </div>
              </motion.div>

              <motion.div 
                variants={itemVariants}
                className="bg-white/5 rounded-xl border border-white/10 p-4"
              >
                <div className="flex items-center gap-3 mb-2">
                  <FiStar className="text-amber-400 text-sm" />
                  <span className="text-xs font-medium text-white">Pro Tip</span>
                </div>
                <p className="text-xxs text-slate-400">
                  Use a password manager to generate and store strong, unique passwords for all your accounts.
                </p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Verification Step
  if (verificationStep) {
    return (
      <motion.div 
        initial="hidden"
        animate="visible"
        variants={containerVariants}
        className="h-screen w-screen bg-slate-50 font-sans overflow-hidden"
      >
        <style>{`
          .text-xxxs { font-size: 0.6rem; line-height: 0.8rem; }
          .text-xxs { font-size: 0.65rem; line-height: 0.9rem; }
          .text-xs { font-size: 0.7rem; line-height: 1rem; }
          input { font-size: 0.65rem !important; }
        `}</style>

        <div className="h-full flex">
          {/* Left Panel - Verification Form - Compact */}
          <div className="w-full lg:w-1/2 h-full overflow-hidden">
            <div className="h-full flex items-center justify-center p-4">
              <motion.div 
                variants={containerVariants}
                className="w-full max-w-sm"
              >
                {/* Header - Compact */}
                <motion.div variants={itemVariants} className="mb-3">
                  <button
                    onClick={() => {
                      setVerificationStep(false);
                    }}
                    className="flex items-center text-slate-400 hover:text-slate-600 text-xxxs mb-2 transition-colors"
                  >
                    <FiArrowLeft className="mr-1 text-xs" />
                    Back
                  </button>

                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center shadow-md">
                      <FiMail className="text-white text-xs" />
                    </div>
                    <div>
                      <h1 className="text-xs font-bold text-slate-800">Verify Email</h1>
                      <p className="text-xxxs text-slate-400">Step 2 of 3</p>
                    </div>
                  </div>
                </motion.div>

                {/* Form - Ultra Compact */}
                <motion.div 
                  variants={itemVariants}
                  className="bg-white rounded-lg border border-slate-200 shadow-sm overflow-hidden"
                >
                  <div className="p-3">
                    <form onSubmit={handleVerification} className="space-y-3">
                      {/* Email Display - Compact */}
                      <div className="bg-slate-50 rounded p-2 border border-slate-200">
                        <p className="text-xxxs text-slate-500">Code sent to:</p>
                        <p className="text-xxs font-medium text-slate-700 truncate">{formValues.email || 'your@email.com'}</p>
                      </div>

                      {/* OTP Input - Smaller boxes */}
                      <div>
                        <label className="block text-xxxs font-medium text-slate-600 mb-1.5">
                          Verification Code
                        </label>
                        <div className="flex gap-1 justify-between">
                          {[0, 1, 2, 3, 4, 5].map((i) => (
                            <input
                              key={i}
                              type="text"
                              inputMode="numeric"
                              maxLength={1}
                              value={verificationCode[i] || ''}
                              onChange={(e) => {
                                const value = e.target.value.replace(/\D/g, '');
                                if (value || value === '') {
                                  const newCode = [...verificationCode];
                                  newCode[i] = value;
                                  setVerificationCode(newCode.join(''));
                                  if (value && i < 5) {
                                    document.getElementById(`otp-${i + 1}`)?.focus();
                                  }
                                }
                              }}
                              onKeyDown={(e) => {
                                if (e.key === 'Backspace' && !verificationCode[i] && i > 0) {
                                  document.getElementById(`otp-${i - 1}`)?.focus();
                                }
                              }}
                              id={`otp-${i}`}
                              className="w-8 h-8 text-center text-xs text-gray-500 font-semibold bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-emerald-500/20 focus:border-emerald-500"
                              autoFocus={i === 0}
                            />
                          ))}
                        </div>
                      </div>

                      {/* Timer and Resend - Compact */}
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1 text-slate-400">
                          <FiClock className="text-xxs" />
                          <span className="text-xxxs">10:00</span>
                        </div>
                        <button type="button" className="text-xxxs text-emerald-600 hover:text-emerald-700">
                          Resend
                        </button>
                      </div>

                      {/* Submit Button */}
                      <motion.button
                        type="submit"
                        disabled={isSubmitting || verificationCode.length < 6}
                        whileHover={{ scale: 1.01 }}
                        whileTap={{ scale: 0.99 }}
                        className="w-full py-1.5 px-3 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xxs font-medium rounded-lg shadow-sm hover:shadow transition-all disabled:opacity-50 flex items-center justify-center gap-1"
                      >
                        {isSubmitting ? (
                          <>
                            <FiLoader className="animate-spin text-xxs" />
                            <span className="text-xxxs">Verifying...</span>
                          </>
                        ) : (
                          <>
                            <span>Verify</span>
                            <FiChevronRight className="text-xxs" />
                          </>
                        )}
                      </motion.button>
                    </form>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          </div>

          {/* Right Panel - Same as before */}
          <div className="hidden lg:block lg:w-1/2 bg-gradient-to-br from-slate-900 to-slate-800 p-8 relative overflow-hidden">
            {/* ... right panel content (same as before) ... */}
            <div className="absolute inset-0 opacity-10" style={{
              backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
              backgroundSize: '40px 40px'
            }} />
            
            <motion.div 
              variants={containerVariants}
              className="relative z-10 h-full flex flex-col justify-center max-w-md mx-auto"
            >
              <motion.div variants={itemVariants} className="mb-6">
                <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/20 mb-4">
                  <FiMail className="text-emerald-400 text-xs" />
                  <span className="text-xxs font-medium text-white">Email Verification</span>
                </div>
                <h2 className="text-lg font-bold text-white mb-2">Check Your Inbox</h2>
                <p className="text-xs text-slate-400">
                  We've sent a 6-digit verification code to your email address.
                </p>
              </motion.div>

              <motion.div variants={itemVariants} className="space-y-4 mb-6">
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-emerald-500/20 rounded-lg flex items-center justify-center">
                    <FiClock className="text-emerald-400 text-xs" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white mb-1">10 Minute Expiry</h4>
                    <p className="text-xxs text-slate-400">The code expires in 10 minutes for security</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-blue-500/20 rounded-lg flex items-center justify-center">
                    <FiHelpCircle className="text-blue-400 text-xs" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white mb-1">Check Spam Folder</h4>
                    <p className="text-xxs text-slate-400">If you don't see the email, check your spam folder</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-3">
                  <div className="w-6 h-6 bg-purple-500/20 rounded-lg flex items-center justify-center">
                    <FiSend className="text-purple-400 text-xs" />
                  </div>
                  <div>
                    <h4 className="text-xs font-semibold text-white mb-1">Resend Option</h4>
                    <p className="text-xxs text-slate-400">You can request a new code if needed</p>
                  </div>
                </div>
              </motion.div>

              <motion.div 
                variants={itemVariants}
                className="bg-white/5 rounded-xl border border-white/10 p-4"
              >
                <div className="flex items-center gap-2 mb-2">
                  <FiShield className="text-emerald-400 text-sm" />
                  <span className="text-xs font-medium text-white">Why verify?</span>
                </div>
                <p className="text-xxs text-slate-400">
                  Email verification helps us ensure your account security and enables password recovery if needed.
                </p>
              </motion.div>
            </motion.div>
          </div>
        </div>
      </motion.div>
    );
  }

  // Main Registration Form - Ultra Compact
  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="h-screen w-screen bg-slate-50 font-sans overflow-hidden"
    >
      <style>{`
        .text-xxxs { font-size: 0.6rem; line-height: 0.8rem; }
        .text-xxs { font-size: 0.65rem; line-height: 0.9rem; }
        .text-xs { font-size: 0.7rem; line-height: 1rem; }
        input, select, textarea { font-size: 0.65rem !important; padding-top: 0.3rem !important; padding-bottom: 0.3rem !important; }
        .form-section { margin-bottom: 0.5rem !important; }
        .form-group { margin-bottom: 0.25rem !important; }
      `}</style>

      <div className="h-full flex">
        {/* Left Panel - Ultra Compact Form */}
        <div className="w-full lg:w-1/2 h-full overflow-hidden">
          <div className="h-full flex items-center justify-center p-4">
            <motion.div 
              variants={containerVariants}
              className="w-full max-w-xl"
            >
              {/* Header - Comfortable */}
              <motion.div variants={itemVariants} className="mb-4">
                <button
                  onClick={() => navigate(-1)}
                  className="flex items-center text-slate-500 hover:text-slate-700 text-xs mb-2 transition-colors"
                >
                  <FiArrowLeft className="mr-1 text-sm" />
                  Back
                </button>

                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-md">
                    <FiUser className="text-white text-base" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold text-slate-800">Learner Registration</p>
                    <p className="text-xs text-slate-400">Step 1 of 3 • Fill your details</p>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="mt-3">
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs font-medium text-emerald-600">Progress</span>
                    <span className="text-xs text-slate-400">{calculateProgress()}%</span>
                  </div>
                  <div className="h-1.5 bg-slate-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-emerald-500 to-teal-600 rounded-full transition-all duration-300" 
                      style={{ width: `${calculateProgress()}%` }} 
                    />
                  </div>
                </div>
              </motion.div>

              {/* Form Card */}
              <motion.div 
                variants={itemVariants}
                className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden"
              >
                <div className="p-4">
                  <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
                    {/* Personal Details */}
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <FiUser className="text-emerald-600 text-sm" />
                        <h3 className="text-sm font-semibold text-slate-700">Personal Details</h3>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Controller
                            name="idNumber"
                            control={control}
                            rules={{ required: 'Required' }}
                            render={({ field }) => (
                              <div className="relative">
                                <FiUser className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                                <input
                                  {...field}
                                  type="text"
                                  className={`w-full pl-8 pr-2 py-2 text-sm text-gray-500 bg-slate-50 border ${
                                    errors.idNumber ? 'border-red-300' : 'border-slate-200'
                                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500`}
                                  placeholder="ID Number *"
                                />
                              </div>
                            )}
                          />
                        </div>

                        <div>
                          <Controller
                            name="email"
                            control={control}
                            rules={{
                              required: 'Required',
                              pattern: {
                                value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
                                message: 'Invalid'
                              }
                            }}
                            render={({ field }) => (
                              <div className="relative">
                                <FiMail className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                                <input
                                  {...field}
                                  type="email"
                                  className={`w-full pl-8 pr-2 py-2 text-sm text-gray-500 bg-slate-50 border ${
                                    errors.email ? 'border-red-300' : 'border-slate-200'
                                  } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500`}
                                  placeholder="Email *"
                                />
                              </div>
                            )}
                          />
                        </div>
                      </div>

                      {/* Phone - Full width */}
                      <div className="mt-2">
                        <Controller
                          name="phoneNumber"
                          control={control}
                          rules={{
                            required: 'Required',
                            pattern: {
                              value: /^\+?[\d\s-]{10,}$/,
                              message: 'Invalid'
                            }
                          }}
                          render={({ field }) => (
                            <div className="relative">
                              <FiPhone className="absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400 text-sm" />
                              <input
                                {...field}
                                type="tel"
                                className={`w-full pl-8 pr-2 py-2 text-sm text-gray-500 bg-slate-50 border ${
                                  errors.phoneNumber ? 'border-red-300' : 'border-slate-200'
                                } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500`}
                                placeholder="Phone Number *"
                              />
                            </div>
                          )}
                        />
                      </div>
                    </div>

                    {/* Address */}
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <FiMapPin className="text-emerald-600 text-sm" />
                        <h3 className="text-sm font-semibold text-slate-700">Address</h3>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <div className="col-span-2">
                          <Controller
                            name="address.street"
                            control={control}
                            render={({ field }) => (
                              <input
                                {...field}
                                type="text"
                                className="w-full px-3 py-2 text-sm text-gray-500 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500"
                                placeholder="Street address"
                              />
                            )}
                          />
                        </div>
                        
                        <div>
                          <Controller
                            name="address.city"
                            control={control}
                            render={({ field }) => (
                              <input
                                {...field}
                                type="text"
                                className="w-full px-3 py-2 text-sm text-gray-500 bg-slate-50 border border-slate-200 rounded-lg"
                                placeholder="City"
                              />
                            )}
                          />
                        </div>
                        
                        <div>
                          <Controller
                            name="address.province"
                            control={control}
                            render={({ field }) => (
                              <input
                                {...field}
                                type="text"
                                className="w-full px-3 py-2 text-sm text-gray-500 bg-slate-50 border border-slate-200 rounded-lg"
                                placeholder="Province"
                              />
                            )}
                          />
                        </div>
                        
                        <div className="col-span-2">
                          <Controller
                            name="address.zipCode"
                            control={control}
                            rules={{
                              pattern: {
                                value: /^\d{4}$/,
                                message: '4 digits'
                              }
                            }}
                            render={({ field }) => (
                              <input
                                {...field}
                                type="text"
                                maxLength={4}
                                className={`w-full px-3 py-2 text-sm text-gray-500 bg-slate-50 border ${
                                  errors.address?.zipCode ? 'border-red-300' : 'border-slate-200'
                                } rounded-lg`}
                                placeholder="Postal code (4 digits)"
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Emergency Contact */}
                    <div>
                      <div className="flex items-center gap-1.5 mb-2">
                        <FiUserCheck className="text-emerald-600 text-sm" />
                        <h3 className="text-sm font-semibold text-slate-700">Emergency Contact</h3>
                      </div>
                      
                      <div className="grid grid-cols-2 gap-2">
                        <div>
                          <Controller
                            name="nextOfKin.name"
                            control={control}
                            rules={{ required: 'Required' }}
                            render={({ field }) => (
                              <input
                                {...field}
                                type="text"
                                className={`w-full px-3 py-2 text-sm text-gray-500 bg-slate-50 border ${
                                  errors.nextOfKin?.name ? 'border-red-300' : 'border-slate-200'
                                } rounded-lg`}
                                placeholder="Full name *"
                              />
                            )}
                          />
                        </div>
                        
                        <div>
                          <Controller
                            name="nextOfKin.phoneNumber"
                            control={control}
                            rules={{
                              required: 'Required',
                              pattern: {
                                value: /^\+?[\d\s-]{10,}$/,
                                message: 'Invalid'
                              }
                            }}
                            render={({ field }) => (
                              <input
                                {...field}
                                type="tel"
                                className={`w-full px-3 py-2 text-sm text-gray-500 bg-slate-50 border ${
                                  errors.nextOfKin?.phoneNumber ? 'border-red-300' : 'border-slate-200'
                                } rounded-lg`}
                                placeholder="Phone *"
                              />
                            )}
                          />
                        </div>
                      </div>
                    </div>

                    {/* Submit */}
                    <div className="pt-2 border-t border-slate-100">
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-slate-400">
                          <span className="text-red-400">*</span> Required fields
                        </span>
                        
                        <motion.button
                          type="submit"
                          disabled={isSubmitting}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          className="py-2 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-medium rounded-lg shadow-sm hover:shadow-md transition-all disabled:opacity-50 flex items-center gap-2"
                        >
                          {isSubmitting ? (
                            <>
                              <FiLoader className="animate-spin text-sm" />
                              <span className="text-xs">Processing...</span>
                            </>
                          ) : (
                            <>
                              <span>Continue to Verification</span>
                              <FiChevronRight className="text-sm" />
                            </>
                          )}
                        </motion.button>
                      </div>
                    </div>
                  </form>
                </div>
              </motion.div>
            </motion.div>
          </div>
        </div>

        {/* Right Panel - Full Height Info (unchanged) */}
        <div className="hidden lg:block lg:w-1/2 bg-gradient-to-br from-slate-900 to-slate-800 p-8 relative overflow-hidden">
          <div className="absolute inset-0 opacity-10" style={{
            backgroundImage: `radial-gradient(circle at 2px 2px, white 1px, transparent 0)`,
            backgroundSize: '40px 40px'
          }} />
          
          <motion.div 
            variants={containerVariants}
            className="relative z-10 h-full flex flex-col justify-center max-w-md mx-auto"
          >
            {/* Header */}
            <motion.div variants={itemVariants} className="mb-8">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/20 mb-4">
                <FiBookOpen className="text-emerald-400 text-xs" />
                <span className="text-xxs font-medium text-white">Start Your Journey</span>
              </div>
              <h2 className="text-xl font-bold text-white mb-2">Join Our Learning Community</h2>
              <p className="text-xs text-slate-400">
                Access exclusive resources, expert instructors, and a supportive learning environment.
              </p>
            </motion.div>

            {/* Benefits Grid */}
            <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3 mb-6">
              <div className="bg-white/5 rounded-xl border border-white/10 p-3">
                <FiAward className="text-emerald-400 text-sm mb-2" />
                <h4 className="text-xs font-semibold text-white mb-1">Certified Programs</h4>
                <p className="text-xxs text-slate-400">Industry-recognized qualifications</p>
              </div>
              
              <div className="bg-white/5 rounded-xl border border-white/10 p-3">
                <FiUsers className="text-blue-400 text-sm mb-2" />
                <h4 className="text-xs font-semibold text-white mb-1">Expert Instructors</h4>
                <p className="text-xxs text-slate-400">Learn from professionals</p>
              </div>
              
              <div className="bg-white/5 rounded-xl border border-white/10 p-3">
                <FiGlobe className="text-purple-400 text-sm mb-2" />
                <h4 className="text-xs font-semibold text-white mb-1">Flexible Schedule</h4>
                <p className="text-xxs text-slate-400">Learn at your own pace</p>
              </div>
              
              <div className="bg-white/5 rounded-xl border border-white/10 p-3">
                <FiTrendingUp className="text-amber-400 text-sm mb-2" />
                <h4 className="text-xs font-semibold text-white mb-1">Career Growth</h4>
                <p className="text-xxs text-slate-400">Advance your career</p>
              </div>
            </motion.div>

            {/* Stats */}
            <motion.div variants={itemVariants} className="grid grid-cols-3 gap-2 mb-6">
              <div className="text-center">
                <div className="text-sm font-bold text-white">10K+</div>
                <div className="text-xxs text-slate-400">Active Learners</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-bold text-white">98%</div>
                <div className="text-xxs text-slate-400">Success Rate</div>
              </div>
              <div className="text-center">
                <div className="text-sm font-bold text-white">24/7</div>
                <div className="text-xxs text-slate-400">Support</div>
              </div>
            </motion.div>

            {/* Testimonial */}
            <motion.div 
              variants={itemVariants}
              className="bg-white/5 rounded-xl border border-white/10 p-4"
            >
              <div className="flex items-center gap-1 mb-2">
                {[1,2,3,4,5].map(i => (
                  <FiStar key={i} className="text-amber-400 text-xs fill-amber-400" />
                ))}
              </div>
              <p className="text-xs text-slate-300 italic mb-3">
                "The platform transformed my career. The instructors are amazing and the content is top-notch."
              </p>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 bg-gradient-to-br from-emerald-500 to-teal-600 rounded flex items-center justify-center">
                  <span className="text-white text-xxs font-bold">JD</span>
                </div>
                <div>
                  <p className="text-xs font-semibold text-white">John Doe</p>
                  <p className="text-xxs text-slate-400">Software Developer</p>
                </div>
              </div>
            </motion.div>

            {/* Footer */}
            <motion.div variants={itemVariants} className="mt-6 text-xxs text-slate-500">
              © 2026 Mavco Engineering. All rights reserved.
            </motion.div>
          </motion.div>
        </div>
      </div>
    </motion.div>
  );
};

export default LearnerForm;