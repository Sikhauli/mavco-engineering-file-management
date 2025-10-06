import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import {
  API,
  AUTH_ENDPOINTS,
  COMPANY_NAME,
  getAxiosError,
  isSuperUser,
  isLearner,
  isHR,
  isEmployee,
  isFinance,
  isAdmin,
  isPermitted
} from "../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { setUser } from "../../redux/slices/userSlice";
import { useSnackbar } from "notistack";
import icon from "../../assets/mavco_new_dark.png";

export default function SignIn() {

  const [captchaPassed, setCaptchaPassed] = useState(false);
  const [captchaValues, setCaptchaValues] = useState({ a: 0, b: 0, operator: '+' });
  const [captchaAnswer, setCaptchaAnswer] = useState("");
  const [attempts, setAttempts] = useState(0);
  // const [showPassword, setShowPassword] = useState('password');
  const [showCaptcha, setShowCaptcha] = useState(false);
  const [captchaTimer, setCaptchaTimer] = useState(30);
  const [isTimerActive, setIsTimerActive] = useState(false);

  const currentUser = useSelector((state) => state.user.value);
  const { enqueueSnackbar } = useSnackbar();
  const dispatch = useDispatch();
  const [userData, setUserData] = useState({});
  const navigate = useNavigate();

  const generateCaptcha = () => {
    const operators = ['+', '-', '*'];
    const operator = operators[Math.floor(Math.random() * operators.length)];
    let a, b;
    
    if (operator === '*') {
      a = Math.floor(Math.random() * 5) + 1; // 1-5
      b = Math.floor(Math.random() * 5) + 1; // 1-5
    } else {
      a = Math.floor(Math.random() * 10) + 1; // 1-10
      b = Math.floor(Math.random() * 10) + 1; // 1-10
    }
    
    setCaptchaValues({ a, b, operator });
    setCaptchaAnswer("");
    setCaptchaPassed(false);
  };

  const calculateCaptcha = () => {
    const { a, b, operator } = captchaValues;
    switch(operator) {
      case '+': return a + b;
      case '-': return a - b;
      case '*': return a * b;
      default: return a + b;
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

  useEffect(() => {
    generateCaptcha();
  }, []);

  useEffect(() => {
    if (attempts >= 2 && !showCaptcha) {
      setShowCaptcha(true);
      setIsTimerActive(true);
    }
  }, [attempts]);

  useEffect(() => {
    let interval;
    if (isTimerActive && captchaTimer > 0) {
      interval = setInterval(() => {
        setCaptchaTimer(prev => prev - 1);
      }, 1000);
    } else if (captchaTimer === 0) {
      setIsTimerActive(false);
      setShowCaptcha(false);
      setCaptchaTimer(30);
    }
    return () => clearInterval(interval);
  }, [isTimerActive, captchaTimer]);

  const onChange = (e) => {
    e?.preventDefault();
    setUserData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  useEffect(() => {
    if (!currentUser) {
      // dispatch(showLoading());
      API.get(AUTH_ENDPOINTS.authenticate)
        .then((response) => {
          const { password, ...temp } = response.data;
          dispatch(setUser(temp));
          handleRoutes(temp);
        })
        .finally(() => dispatch(hideLoading()));
    }
  }, [currentUser, dispatch]);

  const submit = (e) => {
    e.preventDefault();
    
    if (showCaptcha && !captchaPassed) {
      enqueueSnackbar("Please complete the CAPTCHA challenge correctly.", { variant: "warning" });
      setAttempts(prev => prev + 1);
      generateCaptcha();
      return;
    }

    dispatch(showLoading());
    API.post(AUTH_ENDPOINTS.login, userData)
      .then((response) => {
        console.log("response :", response)
        dispatch(setUser(response));
        handleRoutes(response)
      })
      .catch((error) => {
        enqueueSnackbar(getAxiosError(error), { variant: "error" });
        setAttempts(prev => prev + 1);
        generateCaptcha();
      })
      .finally(() => dispatch(hideLoading()));
  };

  return (
    <div className="min-h-screen w-screen bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white dark:bg-gray-800 rounded-2xl shadow-xl overflow-hidden">
        <div className="bg-green-600 dark:bg-green-700 p-6 text-center">
          <img
            alt="Mavco Company"
            src={icon}
            className="mx-auto h-16 w-auto"
          />
         <h2 className="mt-6 text-2xl font-bold text-white tracking-tight">
            Welcome back
          </h2>
          <p className="mt-1 text-green-100 dark:text-green-200">
            Sign in to continue to your account
          </p>
        </div>

        <div className="p-8">
          <form  onSubmit={submit}>
            <div className="py-4">
              <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                Email address
              </label>
              <input
                id="email"
                name="email"
                type="email"
                required
                onChange={onChange}
                autoComplete="email"
                className="w-full px-4 py-2.5 text-gray-900 placeholder-gray-400 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-0 focus:ring-green-500 transition-all duration-200"
                placeholder="email@example.com"
              />
            </div>

            <div className="py-4">
              <div className="flex items-center justify-between mb-1">
                <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Password
                </label>
                <a href="/auth/forgot-password" className="text-xs font-medium text-green-600 dark:text-green-400 hover:underline">
                  Forgot password?
                </a>
              </div>
              <input
                id="password"
                name="password"
                type="password"
                onChange={onChange}
                required
                autoComplete="current-password"
                className="w-full px-4 py-2.5 text-gray-900 placeholder-gray-400 rounded-lg border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-0 focus:ring-green-500 transition-all duration-200"
                placeholder="••••••••"
              />
            </div>
            <div className="flex justify-end w-full mb-1">
              <a
                className="text-xs"
                href="/auth/initiate"
              >
                Register as a learner
              </a>
            </div>
            {!captchaPassed &&(
              <div className="bg-gray-100 dark:bg-gray-700 p-3 rounded border border-gray-300 dark:border-gray-600">
                <div className="mb-2 text-gray-700 dark:text-gray-200 font-semibold">CAPTCHA</div>
                <div className="flex items-center space-x-2">
                  <div className="bg-white text-gray-900 dark:bg-gray-600 px-3 py-1 rounded font-mono">
                    {captchaValues.a} {captchaValues.operator} {captchaValues.b} = ?
                  </div>
                  <input
                    type="number"
                    value={captchaAnswer}
                    onChange={(e) => {
                      const val = parseInt(e.target.value);
                      setCaptchaAnswer(e.target.value);
                      setCaptchaPassed(val === calculateCaptcha());
                    }}
                    className="w-20 px-2 py-1 text-gray-900 rounded border border-gray-300 dark:border-gray-600 dark:bg-gray-800 dark:text-white focus:ring-1 focus:ring-green-500"
                    placeholder="Ans"
                  />
                </div>
                <div className="flex justify-between items-center mt-2 text-[10px]">
                  {!captchaPassed && captchaAnswer && (
                    <span className="text-red-500">❌ Incorrect</span>
                  )}
                  {captchaPassed && (
                    <span className="text-green-500">✅ Verified</span>
                  )}
                  <button
                    type="button"
                    onClick={generateCaptcha}
                    className="ml-auto text-gray-500 hover:text-green-600"
                  >
                    🔁 Refresh
                  </button>
                </div>
              </div>
            )}
          
            {captchaPassed &&(
              <button
                type="submit"
                className="w-full py-3 px-4 bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-medium rounded-lg transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-green-500 focus:ring-offset-2 shadow-md hover:shadow-lg transform hover:-translate-y-0.5"
              >
                Sign in
                <svg className="w-5 h-5 ml-2 -mr-1 inline-block" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M10.293 5.293a1 1 0 011.414 0l4 4a1 1 0 010 1.414l-4 4a1 1 0 01-1.414-1.414L12.586 11H5a1 1 0 110-2h7.586l-2.293-2.293a1 1 0 010-1.414z" clipRule="evenodd" />
                </svg>
              </button>
            )}
          </form>
          <div className="mt-6 text-center text-sm text-gray-500 dark:text-gray-400">
            © {new Date().getFullYear()} Mavco Engineering
            <span className="block mt-1 text-xs">
              Company management system
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}