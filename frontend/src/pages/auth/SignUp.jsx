import React, { useState } from 'react';
import { useNavigate, useLocation } from "react-router-dom";
import {
  API,
  USER_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isAdmin,
  isHR,
  isFinance,
  isLearner,
  isEmployee
} from "../../helpers/constants";
import { useDispatch } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { setUser } from "../../redux/slices/userSlice";
import { useSnackbar } from "notistack";
import { motion, AnimatePresence } from 'framer-motion';

// Icons
import {
  FiUser,
  FiMail,
  FiLock,
  FiEye,
  FiEyeOff,
  FiBriefcase,
  FiPhone,
  FiCheckCircle,
  FiShield,
  FiAward,
  FiTrendingUp,
  FiStar,
  FiChevronRight,
  FiUserCheck,
  FiCalendar,
  FiClock,
  FiDollarSign,
  FiHeart,
  FiGift,
  FiBookOpen,
  FiUsers,
  FiGlobe,
  FiZap,
  FiTarget,
  FiActivity,
  FiSun,
  FiMoon,
  FiCloud,
  FiCpu,
  FiCode,
  FiServer,
  FiDatabase,
  FiLock as FiLockIcon,
  FiKey,
  FiShield as FiShieldIcon,
  FiAlertCircle,
  FiCheck,
  FiX,
  FiArrowRight,
  FiArrowLeft
} from 'react-icons/fi';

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
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

// Floating Particles Background
const FloatingParticle = ({ delay, size, left, top, color }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ 
      opacity: [0.1, 0.2, 0.1],
      scale: [1, 1.2, 1],
      x: [0, 30, 0],
      y: [0, -30, 0]
    }}
    transition={{
      duration: 12,
      delay,
      repeat: Infinity,
      ease: "easeInOut"
    }}
    className={`absolute rounded-full ${color} blur-3xl`}
    style={{
      width: size,
      height: size,
      left: `${left}%`,
      top: `${top}%`,
      transform: 'translate(-50%, -50%)',
      zIndex: 0
    }}
  />
);

// Stat Card Component
const StatCard = ({ icon: Icon, value, label, color = "emerald" }) => {
  const colors = {
    emerald: "from-emerald-500 to-teal-500",
    blue: "from-blue-500 to-cyan-500",
    purple: "from-purple-500 to-pink-500",
    amber: "from-amber-500 to-orange-500"
  };

  return (
    <motion.div 
      variants={itemVariants}
      className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-4 hover:bg-white/10 transition-all"
    >
      <div className={`w-10 h-10 bg-linear-to-br ${colors[color]} rounded-lg flex items-center justify-center mb-3`}>
        <Icon className="w-5 h-5 text-white" />
      </div>
      <div className="text-xl font-bold text-white">{value}</div>
      <div className="text-xxs text-slate-400 mt-1">{label}</div>
    </motion.div>
  );
};

// Feature Pill Component
const FeaturePill = ({ icon: Icon, text }) => (
  <motion.div 
    variants={itemVariants}
    className="inline-flex items-center gap-1.5 bg-white/10 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/20"
  >
    <Icon className="w-3 h-3 text-emerald-400" />
    <span className="text-xxs font-medium text-white">{text}</span>
  </motion.div>
);

// Testimonial Component
const Testimonial = ({ quote, author, role, rating = 5 }) => (
  <motion.div 
    variants={itemVariants}
    className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-5"
  >
    <div className="flex items-center gap-1 mb-3">
      {[...Array(rating)].map((_, i) => (
        <FiStar key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
      ))}
    </div>
    <p className="text-xs text-slate-300 italic mb-4 leading-relaxed">"{quote}"</p>
    <div className="flex items-center gap-3">
      <div className="w-8 h-8 bg-linear-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center text-white text-xs font-bold">
        {author.split(' ').map(n => n[0]).join('')}
      </div>
      <div>
        <p className="text-xs font-semibold text-white">{author}</p>
        <p className="text-xxs text-slate-400">{role}</p>
      </div>
    </div>
  </motion.div>
);

function Onboarding() {
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formData, setFormData] = useState({
    firstName: '',
    lastName: '',
    employeeNumber: '',
    phoneNumber: '',
    password: ''
  });
  const [errors, setErrors] = useState({});
  const [passwordStrength, setPasswordStrength] = useState(0);

  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const email = searchParams.get('email');

  // Password strength checker
  const checkPasswordStrength = (password) => {
    let strength = 0;
    if (password.length >= 8) strength += 25;
    if (/[A-Z]/.test(password)) strength += 25;
    if (/[0-9]/.test(password)) strength += 25;
    if (/[!@#$%^&*]/.test(password)) strength += 25;
    setPasswordStrength(strength);
  };

  const onChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    setErrors(prev => ({ ...prev, [name]: '' }));

    if (name === 'password') {
      checkPasswordStrength(value);
    }
  };

  const handleRoutes = (user) => {
    if (!user) return navigate("/");
    switch (true) {
      case isAdmin(user):
        return navigate("/dashboard");
      case isHR(user):
        return navigate("/hr/dashboard");
      case isFinance(user):
        return navigate("/finance/dashboard");
      case isLearner(user):
        return navigate("/students/dashboard");
      case isEmployee(user):
        return navigate("/employee/dashboard");
      default:
        enqueueSnackbar("Unhandled user role", { variant: "warning" });
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.firstName.trim()) {
      newErrors.firstName = 'First name is required';
    }

    if (!formData.lastName.trim()) {
      newErrors.lastName = 'Last name is required';
    }

    if (!formData.employeeNumber.trim()) {
      newErrors.employeeNumber = 'Employee number is required';
    }

    if (!formData.phoneNumber.trim()) {
      newErrors.phoneNumber = 'Phone number is required';
    } else if (!formData.phoneNumber.startsWith('0')) {
      newErrors.phoneNumber = 'Phone number must start with 0';
    } else if (formData.phoneNumber.length !== 10) {
      newErrors.phoneNumber = 'Phone number must be 10 digits';
    }

    if (!formData.password) {
      newErrors.password = 'Password is required';
    } else if (formData.password.length < 8) {
      newErrors.password = 'Password must be at least 8 characters';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const submit = (e) => {
    e.preventDefault();

    if (!validateForm()) {
      enqueueSnackbar('Please fix the errors in the form', { variant: "error" });
      return;
    }

    setIsLoading(true);
    dispatch(showLoading());

    const updatedUserData = {
      ...formData,
      email
    };

    API.post(USER_ENDPOINTS.onbording, updatedUserData)
      .then((response) => {
        dispatch(setUser(response));
        enqueueSnackbar('Account created successfully!', { variant: "success" });
        handleRoutes(response);
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
      })
      .finally(() => {
        setIsLoading(false);
        dispatch(hideLoading());
      });
  };

  const getStrengthColor = () => {
    if (passwordStrength < 50) return 'bg-red-500';
    if (passwordStrength < 75) return 'bg-amber-500';
    return 'bg-emerald-500';
  };

  const getStrengthText = () => {
    if (passwordStrength < 50) return 'Weak';
    if (passwordStrength < 75) return 'Medium';
    return 'Strong';
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="min-h-screen bg-slate-950 font-sans relative overflow-hidden flex items-center justify-center "
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
        .text-sm { font-size: 0.875rem; line-height: 1.25rem; }
      `}</style>

      {/* Animated Background */}
      <div className="absolute inset-0 bg-linear-to-br from-slate-950 via-slate-900 to-slate-950">
        <FloatingParticle delay={0} size="600px" color="bg-emerald-500/10" left={20} top={30} />
        <FloatingParticle delay={2} size="500px" color="bg-blue-500/10" left={80} top={60} />
        <FloatingParticle delay={4} size="450px" color="bg-purple-500/10" left={40} top={80} />
        <FloatingParticle delay={6} size="550px" color="bg-amber-500/10" left={70} top={20} />
      </div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0 opacity-20" style={{
        backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)`,
        backgroundSize: '40px 40px'
      }} />

      {/* Main Content */}
      <motion.div 
        variants={containerVariants}
        className="relative z-10 w-full max-w-7xl bg-slate-900/90 backdrop-blur-xl border border-slate-800/80 shadow-2xl overflow-hidden"
      >
        <div className="grid lg:grid-cols-2 min-h-175">
          {/* Left Panel - Hero Section */}
          <motion.div 
            variants={itemVariants}
            className="relative overflow-hidden p-8 lg:p-10 flex flex-col"
          >
            {/* Background Gradient */}
            <div className="absolute inset-0 bg-linear-to-br from-emerald-600/20 to-teal-600/20" />
            
            <div className="relative z-10 flex-1 flex flex-col">
              {/* Logo */}
              <motion.div variants={itemVariants} className="flex items-center gap-3 mb-8">
                <div className="w-10 h-10 bg-linear-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-xl shadow-emerald-500/20">
                  <FiBriefcase className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h1 className="text-sm font-bold text-white">{COMPANY_NAME}</h1>
                  <p className="text-xxs text-slate-400">Enterprise Platform</p>
                </div>
              </motion.div>

              {/* Hero Text */}
              <motion.div variants={itemVariants} className="mb-8">
                <h2 className="text-2xl font-bold text-white mb-3 leading-tight capitalize">
                  Start Your Journey with Us Today
                </h2>
                <p className="text-xs text-slate-400 leading-relaxed">
                  Complete your profile to access our comprehensive employee portal, 
                  manage your benefits, and track your professional growth.
                </p>
              </motion.div>

              {/* Feature Pills */}
              <motion.div variants={itemVariants} className="flex flex-wrap gap-2 mb-8">
                <FeaturePill icon={FiShieldIcon} text="Secure Platform" />
                <FeaturePill icon={FiUsers} text="Team Collaboration" />
                <FeaturePill icon={FiTrendingUp} text="Career Growth" />
                <FeaturePill icon={FiHeart} text="Health Benefits" />
                <FeaturePill icon={FiGift} text="Perks & Rewards" />
                <FeaturePill icon={FiBookOpen} text="Learning Portal" />
              </motion.div>

              {/* Stats Grid */}
              <motion.div variants={itemVariants} className="grid grid-cols-3 gap-3 mb-8">
                <StatCard icon={FiUsers} value="500+" label="Employees" color="emerald" />
                <StatCard icon={FiGlobe} value="15+" label="Countries" color="blue" />
                <StatCard icon={FiAward} value="98%" label="Retention" color="purple" />
              </motion.div>

              {/* Testimonial */}
              <motion.div variants={itemVariants} className="mt-auto">
                <Testimonial 
                  quote="The onboarding process was seamless. Within minutes I had access to all my employee benefits and could start managing my work life effectively."
                  author="Sarah Chen"
                  role="Senior Product Manager"
                  rating={5}
                />
              </motion.div>

              {/* Trust Badge */}
              <motion.div variants={itemVariants} className="mt-4 flex items-center gap-2">
                <FiShield className="w-3 h-3 text-emerald-400" />
                <span className="text-xxs text-slate-400">256-bit encryption • SOC2 Type II • GDPR compliant</span>
              </motion.div>
            </div>
          </motion.div>

          {/* Right Panel - Form */}
          <motion.div 
            variants={itemVariants}
            className="bg-slate-900 p-8 lg:p-10 border-l border-slate-800"
          >
            <div className="max-w-md mx-auto">
              {/* Form Header */}
              <motion.div variants={itemVariants} className="mb-6">
                <h3 className="text-lg font-bold text-white mb-1">Create Account</h3>
                <p className="text-xs text-slate-400">
                  Complete your profile setup
                </p>
                <div className="mt-3 p-3 bg-emerald-500/10 rounded-lg border border-emerald-500/20">
                  <div className="flex items-center gap-2">
                    <FiMail className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs text-emerald-400">Account for: {email}</span>
                  </div>
                </div>
              </motion.div>

              {/* Form */}
              <form onSubmit={submit} className="space-y-4">
                {/* First Name */}
                <motion.div variants={itemVariants}>
                  <label className="block text-xxs font-medium text-slate-300 mb-1">
                    First Name <span className="text-emerald-400">*</span>
                  </label>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      name="firstName"
                      value={formData.firstName}
                      onChange={onChange}
                      type="text"
                      className={`w-full pl-9 pr-3 py-2.5 text-xs bg-slate-800/50 border ${
                        errors.firstName ? 'border-red-500/50' : 'border-slate-700/50'
                      } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition text-white placeholder:text-slate-600`}
                      placeholder="Enter your first name"
                    />
                  </div>
                  {errors.firstName && (
                    <p className="text-xxs text-red-400 mt-1 flex items-center gap-1">
                      <FiAlertCircle className="w-3 h-3" />
                      {errors.firstName}
                    </p>
                  )}
                </motion.div>

                {/* Last Name */}
                <motion.div variants={itemVariants}>
                  <label className="block text-xxs font-medium text-slate-300 mb-1">
                    Last Name <span className="text-emerald-400">*</span>
                  </label>
                  <div className="relative">
                    <FiUser className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      name="lastName"
                      value={formData.lastName}
                      onChange={onChange}
                      type="text"
                      className={`w-full pl-9 pr-3 py-2.5 text-xs bg-slate-800/50 border ${
                        errors.lastName ? 'border-red-500/50' : 'border-slate-700/50'
                      } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition text-white placeholder:text-slate-600`}
                      placeholder="Enter your last name"
                    />
                  </div>
                  {errors.lastName && (
                    <p className="text-xxs text-red-400 mt-1 flex items-center gap-1">
                      <FiAlertCircle className="w-3 h-3" />
                      {errors.lastName}
                    </p>
                  )}
                </motion.div>

                {/* Employee Number */}
                <motion.div variants={itemVariants}>
                  <label className="block text-xxs font-medium text-slate-300 mb-1">
                    Employee Number <span className="text-emerald-400">*</span>
                  </label>
                  <div className="relative">
                    <FiBriefcase className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      name="employeeNumber"
                      value={formData.employeeNumber}
                      onChange={onChange}
                      type="text"
                      className={`w-full pl-9 pr-3 py-2.5 text-xs bg-slate-800/50 border ${
                        errors.employeeNumber ? 'border-red-500/50' : 'border-slate-700/50'
                      } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition text-white placeholder:text-slate-600`}
                      placeholder="Enter employee number"
                    />
                  </div>
                  {errors.employeeNumber && (
                    <p className="text-xxs text-red-400 mt-1 flex items-center gap-1">
                      <FiAlertCircle className="w-3 h-3" />
                      {errors.employeeNumber}
                    </p>
                  )}
                </motion.div>

                {/* Phone Number */}
                <motion.div variants={itemVariants}>
                  <label className="block text-xxs font-medium text-slate-300 mb-1">
                    Phone Number <span className="text-emerald-400">*</span>
                  </label>
                  <div className="relative">
                    <FiPhone className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      name="phoneNumber"
                      value={formData.phoneNumber}
                      onChange={onChange}
                      type="tel"
                      className={`w-full pl-9 pr-3 py-2.5 text-xs bg-slate-800/50 border ${
                        errors.phoneNumber ? 'border-red-500/50' : 'border-slate-700/50'
                      } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition text-white placeholder:text-slate-600`}
                      placeholder="e.g., 0712345678"
                    />
                  </div>
                  {errors.phoneNumber && (
                    <p className="text-xxs text-red-400 mt-1 flex items-center gap-1">
                      <FiAlertCircle className="w-3 h-3" />
                      {errors.phoneNumber}
                    </p>
                  )}
                  <p className="text-xxs text-slate-500 mt-1">Must be 10 digits starting with 0</p>
                </motion.div>

                {/* Password */}
                <motion.div variants={itemVariants}>
                  <label className="block text-xxs font-medium text-slate-300 mb-1">
                    Password <span className="text-emerald-400">*</span>
                  </label>
                  <div className="relative">
                    <FiLock className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                    <input
                      name="password"
                      value={formData.password}
                      onChange={onChange}
                      type={showPassword ? 'text' : 'password'}
                      className={`w-full pl-9 pr-10 py-2.5 text-xs bg-slate-800/50 border ${
                        errors.password ? 'border-red-500/50' : 'border-slate-700/50'
                      } rounded-lg focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition text-white placeholder:text-slate-600`}
                      placeholder="Create a password"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-300"
                    >
                      {showPassword ? <FiEyeOff className="w-3.5 h-3.5" /> : <FiEye className="w-3.5 h-3.5" />}
                    </button>
                  </div>

                  {/* Password Strength Indicator */}
                  {formData.password && (
                    <div className="mt-2 space-y-1">
                      <div className="flex items-center justify-between">
                        <div className="flex-1 h-1 bg-slate-700 rounded-full overflow-hidden">
                          <div 
                            className={`h-full ${getStrengthColor()} transition-all duration-300`}
                            style={{ width: `${passwordStrength}%` }}
                          />
                        </div>
                        <span className="text-xxs text-slate-400 ml-2 min-w-[45px]">
                          {getStrengthText()}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <div className="flex items-center gap-1">
                          <FiCheck className={`w-2.5 h-2.5 ${formData.password.length >= 8 ? 'text-emerald-400' : 'text-slate-600'}`} />
                          <span className="text-xxs text-slate-500">8+ chars</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FiCheck className={`w-2.5 h-2.5 ${/[A-Z]/.test(formData.password) ? 'text-emerald-400' : 'text-slate-600'}`} />
                          <span className="text-xxs text-slate-500">Uppercase</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FiCheck className={`w-2.5 h-2.5 ${/[0-9]/.test(formData.password) ? 'text-emerald-400' : 'text-slate-600'}`} />
                          <span className="text-xxs text-slate-500">Number</span>
                        </div>
                        <div className="flex items-center gap-1">
                          <FiCheck className={`w-2.5 h-2.5 ${/[!@#$%^&*]/.test(formData.password) ? 'text-emerald-400' : 'text-slate-600'}`} />
                          <span className="text-xxs text-slate-500">Special</span>
                        </div>
                      </div>
                    </div>
                  )}
                  {errors.password && (
                    <p className="text-xxs text-red-400 mt-1 flex items-center gap-1">
                      <FiAlertCircle className="w-3 h-3" />
                      {errors.password}
                    </p>
                  )}
                </motion.div>

                {/* Terms Checkbox */}
                <motion.div variants={itemVariants} className="flex items-start gap-2 pt-2">
                  <input
                    id="terms"
                    type="checkbox"
                    required
                    className="w-4 h-4 mt-0.5 bg-slate-800/50 border-slate-700 rounded focus:ring-emerald-500/20 focus:border-emerald-500/50"
                  />
                  <label htmlFor="terms" className="text-xxs text-slate-400">
                    I agree to the{' '}
                    <a href="#" className="text-emerald-400 hover:text-emerald-300">Terms of Service</a>
                    {' '}and{' '}
                    <a href="#" className="text-emerald-400 hover:text-emerald-300">Privacy Policy</a>
                  </label>
                </motion.div>

                {/* Submit Button */}
                <motion.div variants={itemVariants} className="pt-4">
                  <motion.button
                    type="submit"
                    disabled={isLoading}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                    className="w-full py-3 px-4 bg-linear-to-r from-emerald-600 to-teal-600 text-white text-xs font-medium rounded-lg shadow-lg shadow-emerald-600/20 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                  >
                    {isLoading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                        <span>Creating Account...</span>
                      </>
                    ) : (
                      <>
                        <span>Create Account</span>
                        <FiArrowRight className="w-4 h-4" />
                      </>
                    )}
                  </motion.button>
                </motion.div>

                {/* Sign In Link */}
                <motion.div variants={itemVariants} className="text-center">
                  <p className="text-xxs text-slate-500">
                    Already have an account?{' '}
                    <a href="/" className="text-emerald-400 hover:text-emerald-300 font-medium">
                      Sign in
                    </a>
                  </p>
                </motion.div>
              </form>
            </div>
          </motion.div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default Onboarding;