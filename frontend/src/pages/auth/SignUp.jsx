import React, { useMemo, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { ArrowRight, BriefcaseBusiness, Check, Eye, EyeOff, LockKeyhole, Mail, Phone, ShieldCheck, UserRound } from "lucide-react";
import { useDispatch } from "react-redux";
import { useSnackbar } from "notistack";
import { API, USER_ENDPOINTS, COMPANY_NAME, getAxiosError, isAdmin, isHR, isFinance, isLearner, isEmployee } from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { setUser } from "../../redux/slices/userSlice";
import brandIcon from "../../assets/mavco_new_dark.png";

const passwordChecks = [
  { label: "At least 8 characters", test: (value) => value.length >= 8 },
  { label: "One uppercase letter", test: (value) => /[A-Z]/.test(value) },
  { label: "One number", test: (value) => /[0-9]/.test(value) },
  { label: "One special character", test: (value) => /[^A-Za-z0-9]/.test(value) },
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
    if (!email) nextErrors.email = "This invitation link is missing an email address. Please open the invitation link again.";
    if (formData.firstName.trim().length < 3) nextErrors.firstName = "Enter a first name with at least 3 characters.";
    if (formData.lastName.trim().length < 3) nextErrors.lastName = "Enter a last name with at least 3 characters.";
    if (!formData.employeeNumber.trim()) nextErrors.employeeNumber = "Enter your employee number.";
    if (!/^0\d{9}$/.test(formData.phoneNumber.trim())) nextErrors.phoneNumber = "Enter a 10-digit number starting with 0.";
    if (checksPassed < 3 || formData.password.length < 8) nextErrors.password = "Choose a stronger password using at least 3 of the 4 checks below.";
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
        ...formData,
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        employeeNumber: formData.employeeNumber.trim(),
        phoneNumber: formData.phoneNumber.trim(),
        email,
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

  return (
    <main className="min-h-screen bg-[#f5f7f5] text-slate-900 lg:grid lg:grid-cols-[0.95fr_1.05fr]">
      <aside className="relative hidden min-h-screen overflow-hidden bg-[#102d25] px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="pointer-events-none absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.16) 1px, transparent 0)", backgroundSize: "28px 28px" }} />
        <div className="relative z-10 flex items-center gap-3">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-300/10"><img src={brandIcon} alt="" className="h-7 w-auto object-contain" /></span>
          <span><span className="block text-lg font-bold tracking-tight">{COMPANY_NAME}</span><span className="block text-xs text-emerald-50/60">Enterprise workspace</span></span>
        </div>
        <div className="relative z-10 mx-auto w-full max-w-xl py-12">
          <span className="mb-5 inline-flex items-center gap-2 rounded-full border border-emerald-200/20 bg-white/5 px-3 py-1.5 text-xs font-medium text-emerald-100"><ShieldCheck className="h-4 w-4" /> A secure start to your workspace</span>
          <h1 className="max-w-lg text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">Good work starts with <span className="text-emerald-300">a connected team.</span></h1>
          <p className="mt-5 max-w-lg text-sm leading-7 text-emerald-50/70">Set up your account to access the tools, documents and information you need—all in one place.</p>
          <div className="mt-9 space-y-3">
            {[["One connected workspace", "Your work essentials stay together."], ["Access that fits your role", "See the tools available to your account."], ["Security built in", "Your account is protected by secure sign-in."]].map(([title, description]) => (
              <div key={title} className="flex items-start gap-3 rounded-2xl border border-white/10 bg-white/[0.045] p-4">
                <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emerald-300/10 text-emerald-300"><Check className="h-4 w-4" /></span>
                <span><span className="block text-sm font-semibold">{title}</span><span className="mt-1 block text-xs leading-5 text-emerald-50/65">{description}</span></span>
              </div>
            ))}
          </div>
        </div>
        <p className="relative z-10 border-t border-white/10 pt-5 text-xs text-emerald-50/55">© {new Date().getFullYear()} {COMPANY_NAME}. Secure access for your team.</p>
      </aside>

      <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10 sm:px-8 lg:px-12 xl:px-16">
        <div className="pointer-events-none absolute -left-32 -top-28 h-80 w-80 rounded-full bg-emerald-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-36 -right-28 h-96 w-96 rounded-full bg-teal-100/80 blur-3xl" />
        <div className="relative z-10 w-full max-w-[480px]">
          <Link to="/auth/signin" className="mb-8 inline-flex items-center gap-3 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20">
            <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-emerald-800 shadow-lg shadow-emerald-900/15"><img src={brandIcon} alt="" className="h-6 w-auto object-contain" /></span>
            <span><span className="block text-base font-bold tracking-tight text-slate-950">{COMPANY_NAME}</span><span className="block text-xs text-slate-500">Account setup</span></span>
          </Link>
          <div className="mb-6">
            <div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm"><span className="h-2 w-2 rounded-full bg-emerald-500" /> You’re almost there</div>
            <h2 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Create your account.</h2>
            <p className="mt-3 text-sm leading-6 text-slate-600">Confirm your details and choose a password to finish setting up your workspace.</p>
          </div>
          <form onSubmit={submit} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_24px_70px_-35px_rgba(15,23,42,0.28)] sm:p-8">
            <div className="mb-6 rounded-2xl border border-emerald-100 bg-emerald-50/70 p-4">
              <div className="flex items-center gap-3"><Mail className="h-4 w-4 shrink-0 text-emerald-800" /><div className="min-w-0"><p className="text-xs font-medium text-emerald-900">Invited email address</p><p className="mt-1 truncate text-sm font-semibold text-slate-800">{email || "Email missing from invitation"}</p></div></div>
              {errors.email && <p role="alert" className="mt-2 text-xs text-rose-700">{errors.email}</p>}
            </div>
            <div className="grid gap-4 sm:grid-cols-2">
              <div><label htmlFor="firstName" className="mb-2 block text-sm font-medium text-slate-700">First name</label><div className="relative"><UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="firstName" name="firstName" autoComplete="given-name" required minLength={3} value={formData.firstName} onChange={onChange} placeholder="First name" className={`h-12 w-full rounded-xl border ${errors.firstName ? "border-rose-300" : "border-slate-200"} bg-slate-50/70 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10`} /></div>{errors.firstName && <p role="alert" className="mt-1.5 text-xs text-rose-700">{errors.firstName}</p>}</div>
              <div><label htmlFor="lastName" className="mb-2 block text-sm font-medium text-slate-700">Last name</label><div className="relative"><UserRound className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="lastName" name="lastName" autoComplete="family-name" required minLength={3} value={formData.lastName} onChange={onChange} placeholder="Last name" className={`h-12 w-full rounded-xl border ${errors.lastName ? "border-rose-300" : "border-slate-200"} bg-slate-50/70 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10`} /></div>{errors.lastName && <p role="alert" className="mt-1.5 text-xs text-rose-700">{errors.lastName}</p>}</div>
            </div>
            <div className="mt-4"><label htmlFor="employeeNumber" className="mb-2 block text-sm font-medium text-slate-700">Employee number</label><div className="relative"><BriefcaseBusiness className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="employeeNumber" name="employeeNumber" autoComplete="off" required value={formData.employeeNumber} onChange={onChange} placeholder="Your employee number" className={`h-12 w-full rounded-xl border ${errors.employeeNumber ? "border-rose-300" : "border-slate-200"} bg-slate-50/70 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10`} /></div>{errors.employeeNumber && <p role="alert" className="mt-1.5 text-xs text-rose-700">{errors.employeeNumber}</p>}</div>
            <div className="mt-4"><label htmlFor="phoneNumber" className="mb-2 block text-sm font-medium text-slate-700">Phone number</label><div className="relative"><Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="phoneNumber" name="phoneNumber" type="tel" inputMode="numeric" autoComplete="tel" required value={formData.phoneNumber} onChange={onChange} placeholder="071 234 5678" className={`h-12 w-full rounded-xl border ${errors.phoneNumber ? "border-rose-300" : "border-slate-200"} bg-slate-50/70 pl-10 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10`} /></div>{errors.phoneNumber && <p role="alert" className="mt-1.5 text-xs text-rose-700">{errors.phoneNumber}</p>}<p className="mt-1.5 text-xs text-slate-500">Use 10 digits, starting with 0.</p></div>
            <div className="mt-4"><div className="mb-2 flex items-center justify-between"><label htmlFor="password" className="block text-sm font-medium text-slate-700">Create password</label><span className="text-xs text-slate-500">{checksPassed}/4 checks</span></div><div className="relative"><LockKeyhole className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" /><input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" required minLength={8} value={formData.password} onChange={onChange} placeholder="Create a strong password" className={`h-12 w-full rounded-xl border ${errors.password ? "border-rose-300" : "border-slate-200"} bg-slate-50/70 pl-10 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10`} /><button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-600/30">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
              <div className="mt-3 grid grid-cols-2 gap-2">{passwordChecks.map((check) => { const passed = check.test(formData.password); return <div key={check.label} className={`flex items-center gap-2 text-xs ${passed ? "text-emerald-700" : "text-slate-500"}`}><span className={`flex h-4 w-4 items-center justify-center rounded-full ${passed ? "bg-emerald-100" : "bg-slate-100"}`}><Check className="h-3 w-3" /></span>{check.label}</div>; })}</div>
              {errors.password && <p role="alert" className="mt-1.5 text-xs text-rose-700">{errors.password}</p>}
            </div>
            <button type="submit" disabled={isLoading} className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:opacity-60">
              {isLoading ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />Creating your account…</> : <>Create account <ArrowRight className="h-4 w-4" /></>}
            </button>
            <div className="mt-5 flex items-start gap-3 rounded-xl bg-slate-50 px-3.5 py-3"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" /><p className="text-xs leading-5 text-slate-600">Your password is used to secure your account. Keep it private and never share it.</p></div>
            <p className="mt-6 text-center text-sm text-slate-500">Already have an account? <Link to="/auth/signin" className="font-semibold text-emerald-800 hover:text-emerald-700 hover:underline">Sign in</Link></p>
          </form>
          <p className="mt-6 text-center text-xs text-slate-400">© {new Date().getFullYear()} {COMPANY_NAME}. All rights reserved.</p>
        </div>
      </section>
    </main>
  );
}
