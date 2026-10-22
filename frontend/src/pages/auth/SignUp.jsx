import React, { useMemo, useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { Eye, EyeOff, ShieldCheck } from "lucide-react";
import { API, USER_ENDPOINTS, getAxiosError, isAdmin, isHR, isFinance, isLearner, isEmployee } from "../../helpers/constants";
import { useDispatch } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { setUser } from "../../redux/slices/userSlice";
import { useSnackbar } from "notistack";
import { AuthLayout, AuthField, AuthNotice, AuthButton, AuthLink, colorMap } from "./AuthUI";

const Onboarding = ({ accent = "emerald" }) => {
  const theme = colorMap[accent] || colorMap.emerald;
  const location = useLocation();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { enqueueSnackbar } = useSnackbar();
  const email = new URLSearchParams(location.search).get("email") || "";
  const [values, setValues] = useState({ firstName: "", lastName: "", employeeNumber: "", phoneNumber: "", password: "" });
  const [errors, setErrors] = useState({});
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [feedback, setFeedback] = useState(null);

  const strength = useMemo(() => {
    const p = values.password;
    return [p.length >= 8, /[A-Z]/.test(p), /[0-9]/.test(p), /[!@#$%^&*]/.test(p)].filter(Boolean).length * 25;
  }, [values.password]);

  const onChange = (event) => {
    setValues((old) => ({ ...old, [event.target.name]: event.target.value }));
    setErrors((old) => ({ ...old, [event.target.name]: "" }));
    setFeedback(null);
  };

  const validate = () => {
    const next = {};
    if (!email.trim()) next.email = "This onboarding link is missing its email address. Open the invitation link you received.";
    if (values.firstName.trim().length < 3) next.firstName = "First name must be at least 3 characters.";
    if (values.lastName.trim().length < 3) next.lastName = "Last name must be at least 3 characters.";
    if (!values.employeeNumber.trim()) next.employeeNumber = "Employee number is required.";
    if (!/^0\d{9}$/.test(values.phoneNumber.trim())) next.phoneNumber = "Enter a 10-digit phone number starting with 0.";
    if (values.password.length < 8) next.password = "Password must be at least 8 characters.";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleRoutes = (user) => {
    if (!user) return navigate("/");
    if (isAdmin(user)) return navigate("/dashboard");
    if (isHR(user)) return navigate("/hr/dashboard");
    if (isFinance(user)) return navigate("/finance/dashboard");
    if (isLearner(user)) return navigate("/students/dashboard");
    if (isEmployee(user)) return navigate("/employee/dashboard");
    navigate("/auth/signin");
  };

  const submit = async (event) => {
    event.preventDefault();
    setFeedback(null);
    if (!validate()) return;
    setLoading(true);
    dispatch(showLoading());
    try {
      const response = await API.post(USER_ENDPOINTS.onbording, {
        firstName: values.firstName.trim(),
        lastName: values.lastName.trim(),
        employeeNumber: values.employeeNumber.trim(),
        phoneNumber: values.phoneNumber.trim(),
        password: values.password,
        email: email.trim().toLowerCase()
      });
      dispatch(setUser(response));
      enqueueSnackbar("Your account has been created successfully.", { variant: "success" });
      handleRoutes(response);
    } catch (error) {
      setFeedback({ type: "error", message: getAxiosError(error) || "Unable to complete account setup." });
    } finally {
      setLoading(false);
      dispatch(hideLoading());
    }
  };

  return (
    <AuthLayout accent={accent} eyebrow="MAVCO ENGINEERING · ACCOUNT SETUP" title="Complete your account" subtitle="Use the details from your employee invitation to securely finish setting up access." footer={<>Already completed setup? <AuthLink to="/auth/signin" accent={accent}>Sign in</AuthLink></>}>
      <div className={`mb-5 flex items-start gap-3 rounded-xl border ${theme.border} ${theme.light} p-3`}>
        <ShieldCheck className={`mt-0.5 h-5 w-5 shrink-0 ${theme.text}`} />
        <div className="min-w-0"><p className="text-sm font-medium text-white">Invitation-based onboarding</p><p className="mt-1 break-all text-xs text-slate-400">{email || "No invitation email was found in this link."}</p></div>
      </div>
      <form onSubmit={submit} noValidate className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2">
          <AuthField id="firstName" label="First name" name="firstName" value={values.firstName} onChange={onChange} error={errors.firstName} theme={theme} autoComplete="given-name" />
          <AuthField id="lastName" label="Last name" name="lastName" value={values.lastName} onChange={onChange} error={errors.lastName} theme={theme} autoComplete="family-name" />
        </div>
        <AuthField id="employeeNumber" label="Employee number" name="employeeNumber" value={values.employeeNumber} onChange={onChange} error={errors.employeeNumber} theme={theme} autoComplete="off" />
        <AuthField id="phoneNumber" label="Phone number" name="phoneNumber" type="tel" value={values.phoneNumber} onChange={onChange} error={errors.phoneNumber} theme={theme} placeholder="0XXXXXXXXX" autoComplete="tel" />
        <div>
          <label htmlFor="password" className="mb-2 block text-sm font-medium text-slate-300">Create password</label>
          <div className="relative">
            <input id="password" name="password" type={showPassword ? "text" : "password"} value={values.password} onChange={onChange} autoComplete="new-password" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "password-error" : "password-hint"} className={`w-full rounded-xl border bg-slate-950/70 px-4 py-3 pr-12 text-sm text-white outline-none focus:ring-2 ${errors.password ? "border-red-500/60 focus:ring-red-500/20" : `border-slate-700 ${theme.focus}`}`} placeholder="At least 8 characters" />
            <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 focus:outline-none focus:ring-2 focus:ring-white/30">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
          </div>
          <div className="mt-2 h-1 overflow-hidden rounded-full bg-slate-800"><div className={`h-full bg-gradient-to-r ${theme.gradient} transition-all`} style={{ width: `${strength}%` }} /></div>
          <p id="password-hint" className="mt-1.5 text-xs text-slate-500">Use 8+ characters. A mix of uppercase letters, numbers, and symbols is recommended.</p>
          {errors.password && <p id="password-error" role="alert" className="mt-1.5 text-xs text-red-400">{errors.password}</p>}
        </div>
        {feedback && <AuthNotice type={feedback.type} theme={theme}>{feedback.message}</AuthNotice>}
        <AuthButton type="submit" accent={accent} loading={loading}>Complete account setup</AuthButton>
      </form>
    </AuthLayout>
  );
};

export default Onboarding;
