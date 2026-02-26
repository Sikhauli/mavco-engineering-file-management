// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";
// import {
//   API,
//   AUTH_ENDPOINTS,
//   COMPANY_NAME,
//   getAxiosError,
//   isSuperUser,
//   isLearner,
//   isHR,
//   isEmployee,
//   isFinance,
//   isAdmin,
//   isPermitted
// } from "../../helpers/constants";
// import { useDispatch, useSelector } from "react-redux";
// import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
// import { setUser } from "../../redux/slices/userSlice";
// import { useSnackbar } from "notistack";
// import icon from "../../assets/mavco_new_dark.png";

// export default function SignIn() {

//   const [captchaPassed, setCaptchaPassed] = useState(false);
//   const [captchaValues, setCaptchaValues] = useState({ a: 0, b: 0, operator: '+' });
//   const [captchaAnswer, setCaptchaAnswer] = useState("");
//   const [attempts, setAttempts] = useState(0);
//   // const [showPassword, setShowPassword] = useState('password');
//   const [showCaptcha, setShowCaptcha] = useState(false);
//   const [captchaTimer, setCaptchaTimer] = useState(30);
//   const [isTimerActive, setIsTimerActive] = useState(false);

//   const currentUser = useSelector((state) => state.user.value);
//   const { enqueueSnackbar } = useSnackbar();
//   const dispatch = useDispatch();
//   const [userData, setUserData] = useState({});
//   const navigate = useNavigate();

//   const generateCaptcha = () => {
//     const operators = ['+', '-', '*'];
//     const operator = operators[Math.floor(Math.random() * operators.length)];
//     let a, b;
    
//     if (operator === '*') {
//       a = Math.floor(Math.random() * 5) + 1; // 1-5
//       b = Math.floor(Math.random() * 5) + 1; // 1-5
//     } else {
//       a = Math.floor(Math.random() * 10) + 1; // 1-10
//       b = Math.floor(Math.random() * 10) + 1; // 1-10
//     }
    
//     setCaptchaValues({ a, b, operator });
//     setCaptchaAnswer("");
//     setCaptchaPassed(false);
//   };

//   const calculateCaptcha = () => {
//     const { a, b, operator } = captchaValues;
//     switch(operator) {
//       case '+': return a + b;
//       case '-': return a - b;
//       case '*': return a * b;
//       default: return a + b;
//     }
//   };

//   const handleRoutes = (user) => {
//     if (!user) return navigate("/");
//     switch (true) {
//       case isAdmin(user):
//         return navigate("/dashboard");
//       case isHR(user):
//         return navigate("/hr/dashboard");
//       case isFinance(user):
//         return navigate("/finance/dashboard");
//       case isLearner(user):
//         return navigate("/students/dashboard");
//       case isEmployee(user):
//         return navigate("/employee/dashboard");
//       default:
//         enqueueSnackbar("Unhandled user role", { variant: "warning" });
//     }
//   };

//   useEffect(() => {
//     generateCaptcha();
//   }, []);

//   useEffect(() => {
//     if (attempts >= 2 && !showCaptcha) {
//       setShowCaptcha(true);
//       setIsTimerActive(true);
//     }
//   }, [attempts]);

//   useEffect(() => {
//     let interval;
//     if (isTimerActive && captchaTimer > 0) {
//       interval = setInterval(() => {
//         setCaptchaTimer(prev => prev - 1);
//       }, 1000);
//     } else if (captchaTimer === 0) {
//       setIsTimerActive(false);
//       setShowCaptcha(false);
//       setCaptchaTimer(30);
//     }
//     return () => clearInterval(interval);
//   }, [isTimerActive, captchaTimer]);

//   const onChange = (e) => {
//     e?.preventDefault();
//     setUserData((prev) => ({
//       ...prev,
//       [e.target.name]: e.target.value,
//     }));
//   };

//   useEffect(() => {
//     if (!currentUser) {
//       // dispatch(showLoading());
//       API.get(AUTH_ENDPOINTS.authenticate)
//         .then((response) => {
//           const { password, ...temp } = response;
//           dispatch(setUser(temp));
//           handleRoutes(temp);
//         })
//         .finally(() => dispatch(hideLoading()));
//     }
//   }, [currentUser, dispatch]);

//   const submit = (e) => {
//     e.preventDefault();
    
//     if (showCaptcha && !captchaPassed) {
//       enqueueSnackbar("Please complete the CAPTCHA challenge correctly.", { variant: "warning" });
//       setAttempts(prev => prev + 1);
//       generateCaptcha();
//       return;
//     }

//     dispatch(showLoading());
//     API.post(AUTH_ENDPOINTS.login, userData)
//       .then((response) => {
//         dispatch(setUser(response));
//         handleRoutes(response)
//       })
//       .catch((error) => {
//         enqueueSnackbar(getAxiosError(error), { variant: "error" });
//         setAttempts(prev => prev + 1);
//         generateCaptcha();
//       })
//       .finally(() => dispatch(hideLoading()));
//   };

//   return (
//     <div className="min-h-screen w-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
//       <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
//         <div className="bg-green-600 dark:bg-green-700 p-6 text-center">
//           <img
//             alt="Mavco Company"
//             src={icon}
//             className="mx-auto h-16 w-auto"
//           />
//          <h2 className="mt-6 text-2xl font-bold text-white tracking-tight">
//             Welcome back
//           </h2>
//           <p className="mt-1 text-green-100 dark:text-green-200">
//             Sign in to continue to your account
//           </p>
//         </div>

//         <div className="p-8">
//           <form  onSubmit={submit}>
//             <div className="py-4">
//               <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
//                 Email address
//               </label>
//               <input
//                 id="email"
//                 name="email"
//                 type="email"
//                 required
//                 onChange={onChange}
//                 autoComplete="email"
//                 className="w-full px-4 py-2.5 text-gray-900 placeholder-gray-400 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-0 focus:ring-green-500 transition-all duration-200"
//                 placeholder="email@example.com"
//               />
//             </div>

//             <div className="py-4">
//               <div className="flex items-center justify-between mb-1">
//                 <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
//                   Password
//                 </label>
//                 <a href="/auth/forgot-password" className="text-xs font-medium text-green-600 dark:text-green-400 hover:underline">
//                   Forgot password?
//                 </a>
//               </div>
//               <input
//                 id="password"
//                 name="password"
//                 type="password"
//                 onChange={onChange}
//                 required
//                 autoComplete="current-password"
//                 className="w-full px-4 py-2.5 text-gray-900 placeholder-gray-400 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-0 focus:ring-green-500 transition-all duration-200"
//                 placeholder="••••••••"
//               />
//             </div>
//             <div className="flex justify-end w-full mb-1">
//               <a
//                 className="text-xs"
//                 href="/auth/initiate"
//               >
//                 Register as a learner
//               </a>
//             </div>
//             {!captchaPassed &&(
//               <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded border border-gray-300 dark:border-gray-600">
//                 <div className="mb-2 text-gray-700 dark:text-gray-200 font-semibold">CAPTCHA</div>
//                 <div className="flex items-center space-x-2">
//                   <div className="bg-white text-gray-900 dark:bg-gray-600 px-3 py-1 rounded font-mono">
//                     {captchaValues.a} {captchaValues.operator} {captchaValues.b} = ?
//                   </div>
//                   <input
//                     type="number"
//                     value={captchaAnswer}
//                     onChange={(e) => {
//                       const val = parseInt(e.target.value);
//                       setCaptchaAnswer(e.target.value);
//                       setCaptchaPassed(val === calculateCaptcha());
//                     }}
//                     className="w-20 px-2 py-1 text-gray-900 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-1 focus:ring-green-500"
//                     placeholder="Ans"
//                   />
//                 </div>
//                 <div className="flex justify-between items-center mt-2 text-[10px]">
//                   {!captchaPassed && captchaAnswer && (
//                     <span className="text-red-500">❌ Incorrect</span>
//                   )}
//                   {captchaPassed && (
//                     <span className="text-green-500">✅ Verified</span>
//                   )}
//                   <button
//                     type="button"
//                     onClick={generateCaptcha}
//                     className="ml-auto text-gray-500 hover:text-green-600"
//                   >
//                     🔁 Refresh
//                   </button>
//                 </div>
//               </div>
//             )}
          
//             {captchaPassed &&(
//               <button
//                 type="submit"
//                 className="w-full py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-medium rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
//               >
//                 Sign in
//                 <svg className="w-5 h-5 ml-2 -mr-1 inline-block" fill="currentColor" viewBox="0 0 20 20">
//                   <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
//                 </svg>
//               </button>
//             )}
//           </form>
//           <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
//             © {new Date().getFullYear()} Mavco Engineering
//             <span className="block mt-1 text-xs">
//               Company management system
//             </span>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }



import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  API,
  AUTH_ENDPOINTS,
  getAxiosError,
  isAdmin,
  isHR,
  isFinance,
  isLearner,
  isEmployee
} from "../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { setUser } from "../../redux/slices/userSlice";
import { useSnackbar } from "notistack";
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Mail, 
  ArrowRight, 
  Sparkles,
  Shield,
  ChevronRight,
  Clock,
  CheckCircle,
  XCircle,
  Send,
  Key,
  Building2,
  Users,
  Award,
  TrendingUp,
  Globe,
  Zap,
  Fingerprint,
  DollarSign,
  GraduationCap,
  Briefcase,
  Target,
  Activity,
  Wallet,
  Star,
  ShieldCheck,
  BarChart3,
  PieChart,
  LineChart,
  Lock,
  Eye,
  EyeOff,
  Github,
  Twitter,
  Linkedin,
  ChevronLeft
} from 'lucide-react';
import icon from "../../assets/mavco_new_dark.png";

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
  hidden: { opacity: 0, y: 10 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.4,
      ease: [0.25, 0.46, 0.45, 0.94]
    }
  }
};

// Color mapping for consistent theming
const colorMap = {
  emerald: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    border: "border-emerald-500/20",
    glow: "shadow-emerald-500/10",
    gradient: "from-emerald-600 to-teal-600",
    light: "bg-emerald-500/5"
  },
  blue: {
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/20",
    glow: "shadow-blue-500/10",
    gradient: "from-blue-600 to-cyan-600",
    light: "bg-blue-500/5"
  },
  purple: {
    bg: "bg-purple-500/10",
    text: "text-purple-400",
    border: "border-purple-500/20",
    glow: "shadow-purple-500/10",
    gradient: "from-purple-600 to-pink-600",
    light: "bg-purple-500/5"
  },
  amber: {
    bg: "bg-amber-500/10",
    text: "text-amber-400",
    border: "border-amber-500/20",
    glow: "shadow-amber-500/10",
    gradient: "from-amber-600 to-orange-600",
    light: "bg-amber-500/5"
  }
};

// Floating particles for background
const FloatingParticle = ({ delay = 0, size = "400px", left = 50, top = 50, color = "bg-emerald-500/10" }) => (
  <motion.div
    initial={{ opacity: 0 }}
    animate={{ 
      opacity: [0.1, 0.2, 0.1],
      scale: [1, 1.2, 1],
      x: [0, 40, 0],
      y: [0, -40, 0]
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

// Metric Card Component
const MetricCard = ({ icon: Icon, label, value, trend = "up", change, color = "emerald" }) => {
  const theme = colorMap[color] || colorMap.emerald;

  return (
    <motion.div 
      variants={itemVariants}
      className={`${theme.bg} backdrop-blur-sm rounded-xl border ${theme.border} p-3 shadow-lg ${theme.glow} hover:shadow-xl transition-all`}
    >
      <div className="flex items-center gap-3">
        <div className={`w-8 h-8 ${theme.bg} rounded-lg flex items-center justify-center border ${theme.border}`}>
          <Icon className={`w-4 h-4 ${theme.text}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-xxs text-slate-400 font-medium uppercase tracking-wider truncate">{label}</p>
          <div className="flex items-baseline gap-2 mt-0.5">
            <span className="text-sm font-bold text-white">{value}</span>
            {change && (
              <span className={`text-xxs ${trend === 'up' ? 'text-emerald-400' : 'text-amber-400'} flex items-center gap-0.5`}>
                {trend === 'up' ? '↑' : '↓'} {change}
              </span>
            )}
          </div>
        </div>
      </div>
    </motion.div>
  );
};

// Feature Card Component - FIXED with default color
const FeatureCard = ({ icon: Icon, title, description, color = "emerald" }) => {
  const theme = colorMap[color] || colorMap.emerald;

  return (
    <motion.div 
      variants={itemVariants}
      className={`${theme.light} backdrop-blur-sm rounded-xl border ${theme.border} p-3 hover:shadow-lg transition-all group cursor-default`}
    >
      <div className="flex items-start gap-3">
        <div className={`w-8 h-8 ${theme.bg} rounded-lg flex items-center justify-center border ${theme.border} group-hover:scale-110 transition-transform`}>
          <Icon className={`w-4 h-4 ${theme.text}`} />
        </div>
        <div className="flex-1 min-w-0">
          <h4 className="text-xs font-semibold text-white mb-0.5 truncate">{title}</h4>
          <p className="text-xxs text-slate-400 line-clamp-2">{description}</p>
        </div>
      </div>
    </motion.div>
  );
};

// Testimonial Component
const Testimonial = ({ quote, author, role, avatar, rating = 5 }) => (
  <motion.div 
    variants={itemVariants}
    className="bg-white/5 backdrop-blur-sm rounded-xl border border-white/10 p-4 hover:bg-white/10 transition-all"
  >
    <div className="flex items-center gap-1 mb-2">
      {[...Array(rating)].map((_, i) => (
        <Star key={i} className="w-3 h-3 fill-amber-400 text-amber-400" />
      ))}
    </div>
    <p className="text-xs text-slate-300 italic mb-3 line-clamp-2">"{quote}"</p>
    <div className="flex items-center gap-2">
      <div className="w-8 h-8 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-lg flex items-center justify-center text-white text-xs font-bold flex-shrink-0">
        {avatar}
      </div>
      <div className="min-w-0">
        <p className="text-xs font-semibold text-white truncate">{author}</p>
        <p className="text-xxs text-slate-400 truncate">{role}</p>
      </div>
    </div>
  </motion.div>
);

// Social Icon Component
const SocialIcon = ({ icon: Icon, href = "#" }) => (
  <motion.a
    whileHover={{ y: -2 }}
    href={href}
    target="_blank"
    rel="noopener noreferrer"
    className="w-8 h-8 bg-white/5 hover:bg-white/10 rounded-lg flex items-center justify-center border border-white/10 hover:border-white/20 transition-all"
  >
    <Icon className="w-4 h-4 text-slate-400" />
  </motion.a>
);

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [step, setStep] = useState("email");
  const [timer, setTimer] = useState(60);
  const [isTimerActive, setIsTimerActive] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emailError, setEmailError] = useState("");
  const [otpError, setOtpError] = useState("");

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // Handle route based on user role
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

  // Check if user is already authenticated
  useEffect(() => {
    if (!currentUser) {
      API.get(AUTH_ENDPOINTS.authenticate)
        .then((response) => {
          const { password, ...temp } = response;
          dispatch(setUser(temp));
          handleRoutes(temp);
        })
        .catch(() => {})
        .finally(() => dispatch(hideLoading()));
    }
  }, [currentUser, dispatch]);

  // Timer for OTP resend
  useEffect(() => {
    let interval;
    if (isTimerActive && timer > 0) {
      interval = setInterval(() => {
        setTimer(prev => prev - 1);
      }, 1000);
    } else if (timer === 0) {
      setIsTimerActive(false);
      setTimer(60);
    }
    return () => clearInterval(interval);
  }, [isTimerActive, timer]);

  // Validate email format
  const validateEmail = (email) => {
    const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return re.test(email);
  };

  // Handle email submission
  const handleEmailSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateEmail(email)) {
      setEmailError("Please enter a valid email address");
      return;
    }

    setEmailError("");
    setIsLoading(true);
    dispatch(showLoading());

    try {
      await API.post(AUTH_ENDPOINTS.sendOtp, { email });
      enqueueSnackbar("OTP sent successfully to your email", { variant: "success" });
      setStep("otp");
      setIsTimerActive(true);
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      setIsLoading(false);
      dispatch(hideLoading());
    }
  };

  // Handle OTP input change
  const handleOtpChange = (index, value) => {
    if (value.length > 1) return;
    
    const newOtp = [...otp];
    newOtp[index] = value;
    setOtp(newOtp);

    if (value && index < 5) {
      const nextInput = document.getElementById(`otp-${index + 1}`);
      if (nextInput) nextInput.focus();
    }
  };

  // Handle OTP keydown
  const handleOtpKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      const prevInput = document.getElementById(`otp-${index - 1}`);
      if (prevInput) prevInput.focus();
    }
  };

  // Handle OTP submission
  const handleOtpSubmit = async (e) => {
    e.preventDefault();
    
    const otpValue = otp.join('');
    if (otpValue.length !== 6) {
      setOtpError("Please enter the complete 6-digit OTP");
      return;
    }

    setOtpError("");
    setIsLoading(true);
    dispatch(showLoading());

    try {
      const response = await API.post(AUTH_ENDPOINTS.verifyOtp, { 
        email, 
        otp: otpValue 
      });
      
      dispatch(setUser(response));
      enqueueSnackbar("Login successful!", { variant: "success" });
      handleRoutes(response);
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
      setOtp(["", "", "", "", "", ""]);
      document.getElementById('otp-0')?.focus();
    } finally {
      setIsLoading(false);
      dispatch(hideLoading());
    }
  };

  // Handle resend OTP
  const handleResendOtp = async () => {
    if (timer > 0 || isLoading) return;

    setIsLoading(true);
    try {
      await API.post(AUTH_ENDPOINTS.sendOtp, { email });
      enqueueSnackbar("New OTP sent successfully", { variant: "success" });
      setIsTimerActive(true);
      setTimer(60);
      setOtp(["", "", "", "", "", ""]);
    } catch (error) {
      enqueueSnackbar(getAxiosError(error), { variant: "error" });
    } finally {
      setIsLoading(false);
    }
  };

  // Go back to email step
  const handleBackToEmail = () => {
    setStep("email");
    setOtp(["", "", "", "", "", ""]);
    setIsTimerActive(false);
    setTimer(60);
  };

  return (
    <motion.div 
      initial="hidden"
      animate="visible"
      variants={containerVariants}
      className="h-screen w-screen bg-slate-950 font-sans relative overflow-hidden flex"
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap');
        .font-sans { font-family: 'Inter', system-ui, sans-serif; }
        .text-xxs { font-size: 0.625rem; line-height: 0.875rem; }
        .text-xs { font-size: 0.75rem; line-height: 1rem; }
        .line-clamp-2 {
          display: -webkit-box;
          -webkit-line-clamp: 2;
          -webkit-box-orient: vertical;
          overflow: hidden;
        }
      `}</style>

      {/* Animated Background with Gradient Orbs */}
      <div className="absolute inset-0 bg-linear-to-br from-slate-950 via-slate-900 to-slate-950">
        <FloatingParticle delay={0} size="600px" color="bg-emerald-500/10" left={20} top={30} />
        <FloatingParticle delay={2} size="500px" color="bg-blue-500/10" left={80} top={60} />
        <FloatingParticle delay={4} size="450px" color="bg-purple-500/10" left={40} top={80} />
        <FloatingParticle delay={6} size="550px" color="bg-amber-500/10" left={70} top={20} />
      </div>

      {/* Grid Pattern Overlay */}
      <div className="absolute inset-0" style={{
        backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)`,
        backgroundSize: '40px 40px'
      }} />

      {/* Left Side - Login Form */}
      <div className="relative z-10 w-full lg:w-[45%] h-full flex items-center justify-center p-6">
        <motion.div 
          variants={containerVariants}
          className="w-full max-w-md"
        >
          {/* Brand Header */}
          <motion.div 
            variants={itemVariants}
            className="mb-6"
          >
            <div className="flex items-center gap-3 mb-3">
              <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 to-teal-600 rounded-xl flex items-center justify-center shadow-xl shadow-emerald-500/20">
                <img alt="Mavco" src={icon} className="h-6 w-auto" />
              </div>
              <div>
                <p className="text-4xl font-bold text-white">Mavco Engineering</p>
                <p className="text-xxs text-slate-400">Enterprise Management System v2.0</p>
              </div>
            </div>
            
            {/* Trust Badges */}
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-1.5">
                <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-xxs text-slate-400">ISO 27001 Certified</span>
              </div>
              <div className="w-1 h-1 bg-slate-700 rounded-full" />
              <div className="flex items-center gap-1.5">
                <Fingerprint className="w-3.5 h-3.5 text-emerald-500" />
                <span className="text-xxs text-slate-400">Passwordless OTP</span>
              </div>
            </div>
          </motion.div>

          {/* Main Card */}
          <motion.div 
            variants={itemVariants}
            className="bg-slate-900/90 backdrop-blur-xl rounded-2xl border border-slate-800/80 shadow-2xl overflow-hidden"
          >
            {/* Card Header */}
            <div className="bg-gradient-to-r from-emerald-600 to-teal-600 p-5 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-40 h-40 bg-white/5 rounded-full -mr-16 -mt-16" />
              <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/5 rounded-full -ml-12 -mb-12" />
              
              <div className="flex items-center gap-3 relative">
                <motion.div 
                  animate={{ rotate: step === "otp" ? 360 : 0 }}
                  transition={{ duration: 0.5 }}
                  className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center backdrop-blur-sm border border-white/30"
                >
                  {step === "email" ? (
                    <Mail className="w-5 h-5 text-white" />
                  ) : (
                    <Key className="w-5 h-5 text-white" />
                  )}
                </motion.div>
                <div>
                  <h2 className="text-sm font-semibold text-white">
                    {step === "email" ? "Secure Access" : "Verify Identity"}
                  </h2>
                  <p className="text-xxs text-emerald-100/90 mt-0.5">
                    {step === "email" 
                      ? "Enter your email to receive a one-time password" 
                      : `6-digit code sent to ${email.substring(0, 2)}***${email.substring(email.indexOf('@'))}`}
                  </p>
                </div>
              </div>

              {/* Step Progress */}
              <div className="flex items-center gap-1.5 mt-4 relative">
                <div className={`h-1 flex-1 rounded-full transition-all ${step === "email" ? 'bg-white' : 'bg-white/30'}`} />
                <div className={`h-1 flex-1 rounded-full transition-all ${step === "otp" ? 'bg-white' : 'bg-white/30'}`} />
              </div>
            </div>

            {/* Form Content */}
            <div className="p-5">
              <AnimatePresence mode="wait">
                {step === "email" ? (
                  <motion.form
                    key="email-form"
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: 10 }}
                    onSubmit={handleEmailSubmit}
                  >
                    {/* Email Input */}
                    <div className="mb-4">
                      <label className="block text-xxs font-medium text-slate-300 mb-1.5">
                        Work Email
                      </label>
                      <div className="relative">
                        <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => {
                            setEmail(e.target.value);
                            setEmailError("");
                          }}
                          placeholder="you@company.com"
                          className={`w-full pl-9 pr-4 py-3 text-xs bg-slate-800/50 border ${
                            emailError ? 'border-red-500/50' : 'border-slate-700/50'
                          } rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all placeholder:text-slate-600 text-white`}
                          disabled={isLoading}
                          autoFocus
                        />
                      </div>
                      {emailError && (
                        <motion.p 
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-xxs text-red-400 mt-1.5 flex items-center gap-1"
                        >
                          <XCircle className="w-3 h-3" />
                          {emailError}
                        </motion.p>
                      )}
                    </div>

                    {/* Security Note */}
                    <motion.div 
                      variants={itemVariants}
                      className="bg-emerald-500/5 rounded-lg p-3 mb-4 border border-emerald-500/10"
                    >
                      <div className="flex items-start gap-2">
                        <Lock className="w-3.5 h-3.5 text-emerald-500 flex-shrink-0 mt-0.5" />
                        <div>
                          <p className="text-xxs font-medium text-emerald-400 mb-0.5">Passwordless Authentication</p>
                          <p className="text-xxs text-slate-400">
                            We'll send a 6-digit OTP to your email. No password needed - more secure, less hassle.
                          </p>
                        </div>
                      </div>
                    </motion.div>

                    {/* Submit Button */}
                    <motion.button
                      type="submit"
                      disabled={isLoading}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-medium rounded-xl shadow-lg shadow-emerald-600/20 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span className="text-xxs">Sending OTP...</span>
                        </>
                      ) : (
                        <>
                          Send Secure OTP
                          <Send className="w-3.5 h-3.5" />
                        </>
                      )}
                    </motion.button>
                  </motion.form>
                ) : (
                  <motion.form
                    key="otp-form"
                    initial={{ opacity: 0, x: 10 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -10 }}
                    onSubmit={handleOtpSubmit}
                  >
                    {/* OTP Input Grid */}
                    <div className="mb-4">
                      <label className="block text-xxs font-medium text-slate-300 mb-2">
                        Enter 6-Digit OTP
                      </label>
                      <div className="flex gap-2 justify-between">
                        {otp.map((digit, index) => (
                          <input
                            key={index}
                            id={`otp-${index}`}
                            type="text"
                            inputMode="numeric"
                            pattern="[0-9]*"
                            maxLength={1}
                            value={digit}
                            onChange={(e) => handleOtpChange(index, e.target.value)}
                            onKeyDown={(e) => handleOtpKeyDown(index, e)}
                            className="w-12 h-12 text-center text-sm font-semibold bg-slate-800/50 border border-slate-700/50 rounded-xl focus:outline-none focus:ring-2 focus:ring-emerald-500/20 focus:border-emerald-500/50 transition-all text-white"
                            disabled={isLoading}
                            autoFocus={index === 0}
                          />
                        ))}
                      </div>
                      {otpError && (
                        <motion.p 
                          initial={{ opacity: 0, y: -5 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="text-xxs text-red-400 mt-2 flex items-center gap-1"
                        >
                          <XCircle className="w-3 h-3" />
                          {otpError}
                        </motion.p>
                      )}
                    </div>

                    {/* Timer and Actions */}
                    <div className="flex items-center justify-between mb-4">
                      <button
                        type="button"
                        onClick={handleBackToEmail}
                        className="text-xxs text-slate-400 hover:text-white flex items-center gap-1 transition-colors"
                      >
                        <ChevronLeft className="w-3 h-3" />
                        Change email
                      </button>
                      
                      <div className="flex items-center gap-2">
                        {timer > 0 ? (
                          <div className="flex items-center gap-1.5 bg-slate-800/50 px-2 py-1 rounded-lg border border-slate-700/50">
                            <Clock className="w-3 h-3 text-emerald-500" />
                            <span className="text-xxs font-medium text-white">{timer}s</span>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={handleResendOtp}
                            disabled={isLoading}
                            className="text-xxs text-emerald-500 hover:text-emerald-400 font-medium disabled:opacity-50"
                          >
                            Resend OTP
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Verify Button */}
                    <motion.button
                      type="submit"
                      disabled={isLoading || otp.join('').length !== 6}
                      whileHover={{ scale: 1.02 }}
                      whileTap={{ scale: 0.98 }}
                      className="w-full py-3 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 text-white text-xs font-medium rounded-xl shadow-lg shadow-emerald-600/20 hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    >
                      {isLoading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                          <span className="text-xxs">Verifying...</span>
                        </>
                      ) : (
                        <>
                          Verify & Access Dashboard
                          <ArrowRight className="w-3.5 h-3.5" />
                        </>
                      )}
                    </motion.button>
                  </motion.form>
                )}
              </AnimatePresence>

              {/* Footer Links */}
              <div className="mt-4 space-y-3">
                <div className="flex items-center justify-center gap-4">
                  <a href="#" className="text-xxs text-slate-500 hover:text-slate-300 transition-colors">
                    Privacy
                  </a>
                  <span className="text-slate-700">•</span>
                  <a href="#" className="text-xxs text-slate-500 hover:text-slate-300 transition-colors">
                    Terms
                  </a>
                  <span className="text-slate-700">•</span>
                  <a href="#" className="text-xxs text-slate-500 hover:text-slate-300 transition-colors">
                    Security
                  </a>
                </div>

                <div className="text-center">
                  <a
                    href="/auth/initiate"
                    className="text-xxs text-emerald-500 hover:text-emerald-400 font-medium inline-flex items-center gap-1 transition-colors"
                  >
                    New user? Register as a learner
                    <ChevronRight className="w-3 h-3" />
                  </a>
                </div>
              </div>
            </div>
          </motion.div>

          <motion.div 
            variants={itemVariants}
            className="flex items-center justify-center text-xxs text-slate-600 gap-4 mt-4"
          >
            <div>© 2026 Mavco Engineering. All rights reserved.</div>
            <div className="flex items-center gap-3">
              <SocialIcon icon={Github} href="#" />
              <SocialIcon icon={Twitter} href="#" />
              <SocialIcon icon={Linkedin} href="#" />
            </div>
          </motion.div>
        </motion.div>
      </div>

      {/* Right Side - Enterprise Dashboard Preview */}
      <div className="hidden lg:flex lg:w-[55%] h-full relative overflow-hidden">
        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-l from-slate-950 via-transparent to-transparent z-10" />
        
        {/* Main Content */}
        <motion.div 
          variants={containerVariants}
          className="relative z-20 w-full h-full flex flex-col justify-center px-8 py-6"
        >
          {/* Header Badge */}
          <motion.div variants={itemVariants} className="mb-6">
            <div className="inline-flex items-center gap-2 bg-white/5 backdrop-blur-sm px-3 py-1.5 rounded-full border border-white/10">
              <Zap className="w-3 h-3 text-emerald-500" />
              <span className="text-xxs font-medium text-white">Enterprise Dashboard Preview</span>
              <span className="text-xxs bg-emerald-500/20 text-emerald-400 px-1.5 py-0.5 rounded-full">Live</span>
            </div>
          </motion.div>

          {/* Title */}
          <motion.h2 
            variants={itemVariants}
            className="text-2xl font-bold text-white mb-2 leading-tight"
          >
            Complete workforce<br />management platform
          </motion.h2>
          <motion.p 
            variants={itemVariants}
            className="text-xs text-slate-400 mb-6 max-w-lg"
          >
            Streamline HR, payroll, learning, and analytics with our enterprise-grade solution trusted by 500+ companies.
          </motion.p>

          {/* Metrics Grid */}
          <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3 mb-6">
            <MetricCard 
              icon={Users} 
              label="Active Employees" 
              value="1,547" 
              change="+12.5%" 
              trend="up"
              color="emerald"
            />
            <MetricCard 
              icon={GraduationCap} 
              label="Active Learners" 
              value="892" 
              change="+23.1%" 
              trend="up"
              color="blue"
            />
            <MetricCard 
              icon={DollarSign} 
              label="Monthly Payroll" 
              value="$2.45M" 
              change="+5.2%" 
              trend="up"
              color="purple"
            />
            <MetricCard 
              icon={TrendingUp} 
              label="Revenue MTD" 
              value="$5.2M" 
              change="+18.3%" 
              trend="up"
              color="amber"
            />
          </motion.div>

          {/* Features Grid */}
          <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3 mb-6">
            <FeatureCard 
              icon={BarChart3}
              title="Real-time Analytics"
              description="Live metrics and custom reports"
              color="emerald"
            />
            <FeatureCard 
              icon={PieChart}
              title="Budget Planning"
              description="Smart resource allocation"
              color="blue"
            />
            <FeatureCard 
              icon={Target}
              title="Goal Tracking"
              description="OKR and KPI management"
              color="purple"
            />
            <FeatureCard 
              icon={Activity}
              title="Performance Reviews"
              description="360° feedback and reviews"
              color="amber"
            />
          </motion.div>

          {/* Testimonials */}
          <motion.div variants={itemVariants} className="grid grid-cols-2 gap-3 mb-6">
            <Testimonial 
              quote="Cut our HR admin time by 75%. The integrated platform is a game-changer."
              author="Sarah Chen"
              role="HR Director, TechCorp"
              avatar="SC"
              rating={5}
            />
            <Testimonial 
              quote="OTP login is seamless. Security without compromising user experience."
              author="Michael Roberts"
              role="CTO, InnovateLabs"
              avatar="MR"
              rating={5}
            />
          </motion.div>

          {/* Trust Indicators */}
          <motion.div variants={itemVariants} className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Shield className="w-4 h-4 text-emerald-500" />
                <div>
                  <p className="text-xxs font-medium text-white">SOC2 Type II</p>
                  <p className="text-xxs text-slate-500">Certified</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Globe className="w-4 h-4 text-emerald-500" />
                <div>
                  <p className="text-xxs font-medium text-white">99.99% Uptime</p>
                  <p className="text-xxs text-slate-500">Global Network</p>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <div className="flex -space-x-1">
                {[1,2,3,4].map(i => (
                  <div key={i} className="w-5 h-5 rounded-full bg-gradient-to-br from-slate-700 to-slate-600 border border-slate-800" />
                ))}
              </div>
              <span className="text-xxs text-slate-400">+500 companies</span>
            </div>
          </motion.div>
          
        </motion.div>
      </div>
    </motion.div>
  );
}