import React, { useEffect, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, LockKeyhole, ShieldCheck } from "lucide-react";
import { API, AUTH_ENDPOINTS, getAxiosError, isAdmin, isHR, isFinance, isLearner, isEmployee } from "../../helpers/constants";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { setUser } from "../../redux/slices/userSlice";
import { AuthLayout, AuthField, AuthNotice, AuthButton, AuthLink, colorMap } from "./AuthUI";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignIn({ accent = "emerald" }) {
  const theme = colorMap[accent] || colorMap.emerald;
  const [values, setValues] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const navigate = useNavigate();
  const location = useLocation();
  const currentUser = useSelector((state) => state.user.value);

  const handleRoutes = (user) => {
    if (!user) return navigate("/");
    if (isAdmin(user)) return navigate("/dashboard");
    if (isHR(user)) return navigate("/hr/dashboard");
    if (isFinance(user)) return navigate("/finance/dashboard");
    if (isLearner(user)) return navigate("/students/dashboard");
    if (isEmployee(user)) return navigate("/employee/dashboard");
    setFeedback({ type: "error", message: "Your account role does not have a configured landing page. Please contact support." });
  };

  useEffect(() => {
    if (currentUser) {
      handleRoutes(currentUser);
      return;
    }
    let active = true;
    API.get(AUTH_ENDPOINTS.authenticate)
      .then((response) => {
        if (!active || !response) return;
        const { password, ...user } = response;
        dispatch(setUser(user));
        handleRoutes(user);
      })
      .catch(() => {})
      .finally(() => {
        if (active) dispatch(hideLoading());
      });
    return () => { active = false; };
  }, [currentUser, dispatch]); // eslint-disable-line react-hooks/exhaustive-deps

  const onChange = (event) => {
    const { name, value } = event.target;
    setValues((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setFeedback(null);
  };

  const validate = () => {
    const next = {};
    const email = values.email.trim();
    if (!email) next.email = "Email is required.";
    else if (!EMAIL_RE.test(email)) next.email = "Enter a valid email address.";
    if (!values.password) next.password = "Password is required.";
    else if (values.password.length < 8) next.password = "Password must be at least 8 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const submit = async (event) => {
    event.preventDefault();
    setFeedback(null);
    if (!validate()) return;
    setIsLoading(true);
    dispatch(showLoading());
    try {
      const response = await API.post(AUTH_ENDPOINTS.login, {
        email: values.email.trim().toLowerCase(),
        password: values.password
      });
      const { password, ...user } = response || {};
      dispatch(setUser(user));
      enqueueSnackbar("Signed in successfully.", { variant: "success" });
      handleRoutes(user);
    } catch (error) {
      setFeedback({ type: "error", message: getAxiosError(error) || "Invalid email or password." });
    } finally {
      setIsLoading(false);
      dispatch(hideLoading());
    }
  };

  return (
    <AuthLayout accent={accent} title="Welcome back" subtitle="Sign in with your work or learner account to continue securely." footer={<>Need access to a learner account? <AuthLink to="/auth/initiate" accent={accent}>Set up learner access</AuthLink></>}>
      <div className={`mb-5 flex items-center gap-2 rounded-xl border ${theme.border} ${theme.light} px-3 py-2.5 text-xs text-slate-300`}>
        <ShieldCheck className={`h-4 w-4 shrink-0 ${theme.text}`} />
        Secure access for employees, administrators, and learners
      </div>
      <form onSubmit={submit} noValidate className="space-y-5">
        <AuthField id="email" label="Email address" name="email" type="email" value={values.email} onChange={onChange} error={errors.email} theme={theme} placeholder="you@company.com" autoComplete="username" inputMode="email" autoFocus />
        <div>
          <div className="mb-2 flex items-center justify-between gap-3">
            <label htmlFor="password" className="text-sm font-medium text-slate-300">Password</label>
            <AuthLink to="/auth/forgot-password" accent={accent} className="text-xs">Forgot password?</AuthLink>
          </div>
          <div className="relative">
            <LockKeyhole aria-hidden="true" className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500" />
            <input id="password" name="password" type={showPassword ? "text" : "password"} value={values.password} onChange={onChange} autoComplete="current-password" placeholder="Enter your password" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "password-error" : undefined} className={`w-full rounded-xl border bg-slate-950/70 py-3 pl-10 pr-12 text-sm text-white outline-none transition placeholder:text-slate-600 focus:ring-2 ${errors.password ? "border-red-500/60 focus:ring-red-500/20" : `border-slate-700 ${theme.focus}`}`} />
            <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} aria-pressed={showPassword} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-md p-1 text-slate-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/30">
              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
            </button>
          </div>
          {errors.password && <p id="password-error" role="alert" className="mt-1.5 text-xs text-red-400">{errors.password}</p>}
          {!errors.password && values.password && values.password.length < 8 && <p className="mt-1.5 text-xs text-slate-500">Use at least 8 characters.</p>}
        </div>
        {feedback && <AuthNotice type={feedback.type} theme={theme}>{feedback.message}</AuthNotice>}
        <AuthButton type="submit" accent={accent} loading={isLoading} disabled={isLoading}>Sign in securely <span aria-hidden="true">→</span></AuthButton>
      </form>
      <div className="mt-6 border-t border-white/10 pt-5 text-center text-sm text-slate-400">
        Have an employee invitation? <AuthLink to="/auth/onboarding" accent={accent}>Account onboarding</AuthLink>
      </div>
    </AuthLayout>
  );
}
