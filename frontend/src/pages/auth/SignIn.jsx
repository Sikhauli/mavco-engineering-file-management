import React, { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowRight, BarChart3, Eye, EyeOff, Fingerprint, FolderKanban, LockKeyhole, Mail, ShieldCheck, Users } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useSnackbar } from "notistack";
import { API, AUTH_ENDPOINTS, getAxiosError, isAdmin, isEmployee, isFinance, isHR, isLearner } from "../../helpers/constants";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { setUser } from "../../redux/slices/userSlice";
import icon from "../../assets/mavco_new_dark.png";

const highlights = [
  { icon: FolderKanban, title: "One connected workspace", description: "Keep documents, people and daily operations in sync." },
  { icon: BarChart3, title: "Clear operational insight", description: "Find the information you need without the busywork." },
  { icon: ShieldCheck, title: "Access built around your role", description: "Your workspace follows your permissions." },
];

export default function SignIn() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const currentUser = useSelector((state) => state.user.value);
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const handleRoutes = useCallback((user) => {
    if (!user) return navigate("/");
    if (isAdmin(user)) return navigate("/dashboard");
    if (isHR(user)) return navigate("/hr/dashboard");
    if (isFinance(user)) return navigate("/finance/dashboard");
    if (isLearner(user)) return navigate("/students/dashboard");
    if (isEmployee(user)) return navigate("/employee/dashboard");
    enqueueSnackbar("Your account role does not have a configured workspace.", { variant: "warning" });
  }, [enqueueSnackbar, navigate]);

  useEffect(() => {
    if (currentUser) {
      handleRoutes(currentUser);
      return;
    }
    let active = true;
    API.get(AUTH_ENDPOINTS.authenticate)
      .then((response) => {
        if (!active || !response) return;
        const { password: _password, pwd: _pwd, mfaSecret: _mfaSecret, ...safeUser } = response;
        dispatch(setUser(safeUser));
        handleRoutes(safeUser);
      })
      .catch(() => {})
      .finally(() => { if (active) dispatch(hideLoading()); });
    return () => { active = false; };
  }, [currentUser, dispatch, handleRoutes]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail || !password) {
      setFormError("Enter your email address and password to continue.");
      return;
    }
    setIsLoading(true);
    dispatch(showLoading());
    try {
      const response = await API.post(AUTH_ENDPOINTS.login, { email: normalizedEmail, password });
      const { password: _password, pwd: _pwd, mfaSecret: _mfaSecret, ...safeUser } = response || {};
      if (!safeUser?._id && !safeUser?.id) throw new Error("Sign in could not be completed. Please try again.");
      dispatch(setUser(safeUser));
      enqueueSnackbar("Welcome back. You’re signed in.", { variant: "success" });
      handleRoutes(safeUser);
    } catch (error) {
      const message = getAxiosError(error) || "Unable to sign in. Check your details and try again.";
      setFormError(message);
      enqueueSnackbar(message, { variant: "error" });
    } finally {
      setIsLoading(false);
      dispatch(hideLoading());
    }
  };

  return (
    <main className="min-h-screen bg-[#f5f7f5] text-slate-900 lg:grid lg:grid-cols-[minmax(420px,0.92fr)_1.08fr]">
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10 sm:px-8 lg:px-12 xl:px-16">
        <div className="pointer-events-none absolute -left-32 -top-28 h-80 w-80 rounded-full bg-emerald-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-36 -right-28 h-96 w-96 rounded-full bg-teal-100/80 blur-3xl" />
        <div className="relative z-10 w-full max-w-[430px]">
          <Link to="/" className="mb-10 inline-flex items-center gap-3 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-800 shadow-lg shadow-emerald-900/15">
              <img src={icon} alt="" className="h-7 w-auto object-contain" />
            </span>
            <span><span className="block text-lg font-bold tracking-tight text-slate-950">Mavco Engineering</span><span className="block text-xs text-slate-500">Enterprise workspace</span></span>
          </Link>

          <div className="mb-8">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm"><span className="h-2 w-2 rounded-full bg-emerald-500" />Your work, all in one place</div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">Welcome back.</h1>
            <p className="mt-3 max-w-sm text-sm leading-6 text-slate-600">Sign in to pick up where you left off and get back to what matters.</p>
          </div>

          <form onSubmit={handleSubmit} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_24px_70px_-35px_rgba(15,23,42,0.28)] sm:p-8">
            <div className="mb-6"><h2 className="text-base font-semibold text-slate-900">Sign in to your account</h2><p className="mt-1 text-sm text-slate-500">Use the email address and password linked to your account.</p></div>
            <div className="space-y-5">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">Email address</label>
                <div className="relative">
                  <Mail aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input id="email" name="email" type="email" autoComplete="username" inputMode="email" required value={email} onChange={(event) => { setEmail(event.target.value); setFormError(""); }} placeholder="you@company.com" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-4 text-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10" />
                </div>
              </div>
              <div>
                <div className="mb-2 flex items-center justify-between gap-3"><label htmlFor="password" className="block text-sm font-medium text-slate-700">Password</label><Link to="/auth/forgot-password" className="text-xs font-semibold text-emerald-800 hover:text-emerald-700 hover:underline">Forgot password?</Link></div>
                <div className="relative">
                  <LockKeyhole aria-hidden="true" className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input id="password" name="password" type={showPassword ? "text" : "password"} autoComplete="current-password" required value={password} onChange={(event) => { setPassword(event.target.value); setFormError(""); }} placeholder="Enter your password" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-10 pr-12 text-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10" />
                  <button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-600/30">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
                </div>
              </div>
            </div>

            {formError && <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm leading-5 text-rose-700">{formError}</div>}
            <button type="submit" disabled={isLoading} className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:opacity-60">
              {isLoading ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />Signing you in…</> : <>Sign in <ArrowRight className="h-4 w-4" /></>}
            </button>
            <div className="my-6 flex items-center gap-3"><span className="h-px flex-1 bg-slate-100" /><span className="text-xs text-slate-400">Secure account access</span><span className="h-px flex-1 bg-slate-100" /></div>
            <div className="flex items-start gap-3 rounded-xl bg-slate-50 px-3.5 py-3"><ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" /><p className="text-xs leading-5 text-slate-600">Your session is protected with a secure, HTTP-only sign-in cookie.</p></div>
            <p className="mt-6 text-center text-sm text-slate-500">New learner? <Link to="/auth/initiate" className="font-semibold text-emerald-800 hover:text-emerald-700 hover:underline">Start registration</Link></p>
          </form>
          <p className="mt-7 text-center text-xs text-slate-400">© {new Date().getFullYear()} Mavco Engineering. All rights reserved.</p>
        </div>
      </section>

      <aside className="relative hidden min-h-screen overflow-hidden bg-[#102d25] px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="pointer-events-none absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.16) 1px, transparent 0)", backgroundSize: "28px 28px" }} />
        <div className="pointer-events-none absolute -right-40 -top-40 h-[520px] w-[520px] rounded-full border border-emerald-200/15" />
        <div className="relative z-10 flex items-center justify-between"><div className="flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-emerald-100/75"><Fingerprint className="h-4 w-4" />BUILT FOR YOUR WORKFLOW</div><span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-emerald-50/80">Mavco platform</span></div>
        <div className="relative z-10 mx-auto w-full max-w-xl py-12">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">Work with clarity</p>
          <h2 className="max-w-lg text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">Less friction.<br /><span className="text-emerald-300">More forward motion.</span></h2>
          <p className="mt-5 max-w-lg text-sm leading-7 text-emerald-50/70">A connected place for your team, documents and day-to-day operations—designed to help everyone move confidently.</p>
          <div className="mt-10 space-y-3">{highlights.map(({ icon: Icon, title, description }) => <div key={title} className="flex gap-4 rounded-2xl border border-white/10 bg-white/[0.045] p-4 backdrop-blur-sm"><span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-emerald-300/10 text-emerald-300"><Icon className="h-5 w-5" /></span><span><span className="block text-sm font-semibold text-white">{title}</span><span className="mt-1 block text-xs leading-5 text-emerald-50/65">{description}</span></span></div>)}</div>
        </div>
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-emerald-50/55"><span className="flex items-center gap-2"><Users className="h-4 w-4" />One workspace. Your whole team.</span><span>Secure access</span></div>
      </aside>
    </main>
  );
}
