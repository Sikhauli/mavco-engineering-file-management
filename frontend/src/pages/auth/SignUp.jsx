import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, Check, Eye, EyeOff, LockKeyhole, Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import { useDispatch } from "react-redux";
import { useSnackbar } from "notistack";
import { API, USER_ENDPOINTS, COMPANY_NAME, getAxiosError, isAdmin, isHR, isFinance, isLearner, isEmployee } from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { setUser } from "../../redux/slices/userSlice";
import BrandMark from "../../components/brand/BrandMark";

const passwordChecks = [
  { label: "8+ characters", test: (value) => value.length >= 8 },
  { label: "Uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { label: "Number", test: (value) => /[0-9]/.test(value) },
  { label: "Special character", test: (value) => /[^A-Za-z0-9]/.test(value) },
];

export default function SignUp() {
  const [formData, setFormData] = useState({ firstName: "", lastName: "", employeeNumber: "", phoneNumber: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const location = useLocation();
  const { enqueueSnackbar } = useSnackbar();
  const email = new URLSearchParams(location.search).get("email")?.trim().toLowerCase() || "";
  const checksPassed = useMemo(() => passwordChecks.filter((check) => check.test(formData.password)).length, [formData.password]);

  const handleRoutes = (user) => {
    if (isAdmin(user)) return navigate("/dashboard");
    if (isHR(user)) return navigate("/hr/dashboard");
    if (isFinance(user)) return navigate("/finance/dashboard");
    if (isLearner(user)) return navigate("/students/dashboard");
    if (isEmployee(user)) return navigate("/employee/dashboard");
    navigate("/auth/signin");
  };
  const onChange = (event) => {
    const { name, value } = event.target;
    setFormData((previous) => ({ ...previous, [name]: value }));
    setErrors((previous) => ({ ...previous, [name]: "" }));
  };
  const validate = () => {
    const nextErrors = {};
    if (!email) nextErrors.email = "This invitation link is missing an email address. Please open it again.";
    if (formData.firstName.trim().length < 3) nextErrors.firstName = "Enter a first name with at least 3 characters.";
    if (formData.lastName.trim().length < 3) nextErrors.lastName = "Enter a last name with at least 3 characters.";
    if (!formData.employeeNumber.trim()) nextErrors.employeeNumber = "Enter your employee number.";
    if (!/^0\d{9}$/.test(formData.phoneNumber.trim())) nextErrors.phoneNumber = "Enter a 10-digit number starting with 0.";
    if (checksPassed < 3 || formData.password.length < 8) nextErrors.password = "Use at least 3 of the 4 password checks.";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };
  const submit = async (event) => {
    event.preventDefault();
    if (!validate()) return;
    setIsLoading(true);
    dispatch(showLoading());
    try {
      const response = await API.post(USER_ENDPOINTS.onbording, {
        ...formData, firstName: formData.firstName.trim(), lastName: formData.lastName.trim(),
        employeeNumber: formData.employeeNumber.trim(), phoneNumber: formData.phoneNumber.trim(), email,
      });
      dispatch(setUser(response));
      enqueueSnackbar("Your account is ready. Welcome to Mavco.", { variant: "success" });
      handleRoutes(response);
    } catch (error) {
      enqueueSnackbar(getAxiosError(error) || "We couldn't create your account. Please try again.", { variant: "error" });
    } finally {
      setIsLoading(false);
      dispatch(hideLoading());
    }
  };
  const fieldClass = (error) => `h-10 w-full rounded-xl border ${error ? "border-rose-300" : "border-slate-200"} bg-slate-50/80 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10`;
  const FieldIcon = ({ children }) => <span className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400">{children}</span>;

  return (
    <main className="auth-shell relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#f4f7f4] px-4 py-4 text-slate-900 sm:px-8">
      <div className="pointer-events-none absolute -left-28 -top-32 h-80 w-80 rounded-full bg-emerald-200/55 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-teal-100/80 blur-3xl" />
      <section className="relative z-10 w-full max-w-[760px]">
        <div className="mb-4 flex items-center justify-between gap-4">
          <Link to="/auth/signin" className="inline-flex min-w-0 items-center gap-3 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20"><BrandMark size={42} /><span className="min-w-0"><span className="block truncate text-sm font-bold tracking-tight text-slate-950">{COMPANY_NAME}</span><span className="block text-[11px] text-slate-500">Account setup</span></span></Link>
          <span className="hidden items-center gap-1.5 rounded-full border border-emerald-200 bg-white/80 px-3 py-2 text-[10px] font-semibold text-emerald-800 sm:inline-flex"><ShieldCheck className="h-3.5 w-3.5" /> SECURE REGISTRATION</span>
        </div>
        <div className="mb-4 flex items-end justify-between gap-4">
          <div><p className="mb-1.5 text-[10px] font-bold uppercase tracking-[.18em] text-emerald-800">You’re almost there</p><h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-[1.8rem]">Create your account</h1><p className="mt-1 text-xs text-slate-600">Confirm your details to finish setting up your workspace.</p></div>
          <div className="hidden h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-emerald-800 text-emerald-100 shadow-lg shadow-emerald-900/15 sm:flex"><UserRound className="h-5 w-5" /></div>
        </div>
        <form onSubmit={submit} className="rounded-[1.6rem] border border-white bg-white/95 p-4 shadow-[0_22px_60px_-32px_rgba(15,23,42,.3)] sm:p-6">
          <div className="mb-4 flex items-center gap-3 rounded-xl border border-emerald-100 bg-emerald-50/80 px-3.5 py-2.5">
            <Mail className="h-4 w-4 shrink-0 text-emerald-800" /><div className="min-w-0 flex-1"><p className="text-[10px] font-semibold uppercase tracking-wide text-emerald-900">Invited email address</p><p className="truncate text-sm font-semibold text-slate-800">{email || "Email missing from invitation"}</p></div>
            {errors.email && <span role="alert" className="max-w-[180px] text-[10px] text-rose-700">{errors.email}</span>}
          </div>
          <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
            <div><label htmlFor="firstName" className="mb-1.5 block text-xs font-semibold text-slate-700">First name</label><div className="relative"><FieldIcon><UserRound className="h-4 w-4" /></FieldIcon><input id="firstName" name="firstName" autoComplete="given-name" required minLength={3} value={formData.firstName} onChange={onChange} placeholder="First name" className={fieldClass(errors.firstName)} /></div>{errors.firstName && <p role="alert" className="mt-1 text-[10px] text-rose-700">{errors.firstName}</p>}</div>
            <div><label htmlFor="lastName" className="mb-1.5 block text-xs font-semibold text-slate-700">Last name</label><div className="relative"><FieldIcon><UserRound className="h-4 w-4" /></FieldIcon><input id="lastName" name="lastName" autoComplete="family-name" required minLength={3} value={formData.lastName} onChange={onChange} placeholder="Last name" className={fieldClass(errors.lastName)} /></div>{errors.lastName && <p role="alert" className="mt-1 text-[10px] text-rose-700">{errors.lastName}</p>}</div>
            <div><label htmlFor="employeeNumber" className="mb-1.5 block text-xs font-semibold text-slate-700">Employee number</label><div className="relative"><FieldIcon><BriefcaseBusiness className="h-4 w-4" /></FieldIcon><input id="employeeNumber" name="employeeNumber" autoComplete="off" required value={formData.employeeNumber} onChange={onChange} placeholder="e.g. MAV-1024" className={fieldClass(errors.employeeNumber)} /></div>{errors.employeeNumber && <p role="alert" className="mt-1 text-[10px] text-rose-700">{errors.employeeNumber}</p>}</div>
            <div><label htmlFor="phoneNumber" className="mb-1.5 block text-xs font-semibold text-slate-700">Phone number</label><div className="relative"><FieldIcon><Phone className="h-4 w-4" /></FieldIcon><input id="phoneNumber" name="phoneNumber" type="tel" inputMode="numeric" autoComplete="tel" required value={formData.phoneNumber} onChange={onChange} placeholder="071 234 5678" className={fieldClass(errors.phoneNumber)} /></div>{errors.phoneNumber && <p role="alert" className="mt-1 text-[10px] text-rose-700">{errors.phoneNumber}</p>}</div>
          </div>
          <div className="mt-3"><div className="mb-1.5 flex items-center justify-between"><label htmlFor="password" className="text-xs font-semibold text-slate-700">Create password</label><span className="text-[10px] font-medium text-slate-500">{checksPassed}/4 checks</span></div><div className="relative"><FieldIcon><LockKeyhole className="h-4 w-4" /></FieldIcon><input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} value={formData.password} onChange={onChange} placeholder="Create a strong password" className={`${fieldClass(errors.password)} pr-12`} /><button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:bg-slate-100">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div><div className="mt-2 grid grid-cols-2 gap-x-4 gap-y-1 sm:grid-cols-4">{passwordChecks.map((check) => { const passed = check.test(formData.password); return <div key={check.label} className={`flex items-center gap-1.5 text-[10px] ${passed ? "text-emerald-700" : "text-slate-500"}`}><span className={`flex h-3.5 w-3.5 items-center justify-center rounded-full ${passed ? "bg-emerald-100" : "bg-slate-100"}`}><Check className="h-2.5 w-2.5" /></span>{check.label}</div>; })}</div>{errors.password && <p role="alert" className="mt-1 text-[10px] text-rose-700">{errors.password}</p>}</div>
          <button type="submit" disabled={isLoading} className="mt-4 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:opacity-60">{isLoading ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />Creating account…</> : <>Create account <ArrowRight className="h-4 w-4" /></>}</button>
          <div className="mt-3 flex items-center justify-center gap-2 text-[10px] text-slate-500"><ShieldCheck className="h-3.5 w-3.5 text-emerald-700" /> Your details stay within your secure workspace.</div>
          <p className="mt-3 text-center text-xs text-slate-500">Already have an account? <Link to="/auth/signin" className="font-semibold text-emerald-800 hover:underline">Sign in</Link></p>
        </form>
        <p className="mt-3 text-center text-[10px] text-slate-400">© {new Date().getFullYear()} {COMPANY_NAME} · Secure team access</p>
      </section>
    </main>
  );
}
