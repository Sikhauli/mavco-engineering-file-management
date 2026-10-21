import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { API, AUTH_ENDPOINTS, getAxiosError } from "../../helpers/constants";
import { useDispatch } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";
import brandIcon from "../../assets/mavco_new_dark.png";
import { COMPANY_NAME } from "../../helpers/constants";

export default function ForgotPassword() {
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [step, setStep] = useState("email");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { enqueueSnackbar } = useSnackbar();

  const runRequest = async (request, successMessage, onSuccess) => {
    setError("");
    setIsLoading(true);
    dispatch(showLoading());
    try {
      await request();
      if (successMessage) enqueueSnackbar(successMessage, { variant: "success" });
      onSuccess?.();
    } catch (requestError) {
      const message = getAxiosError(requestError) || "Something went wrong. Please try again.";
      setError(message);
      enqueueSnackbar(message, { variant: "error" });
    } finally {
      setIsLoading(false);
      dispatch(hideLoading());
    }
  };

  const sendCode = (event) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) {
      setError("Enter the email address linked to your account.");
      return;
    }
    setEmail(normalizedEmail);
    runRequest(
      () => API.post(AUTH_ENDPOINTS.emailVerification, { email: normalizedEmail }),
      "Verification code sent. Check your inbox.",
      () => setStep("code")
    );
  };

  const verifyCode = (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) {
      setError("Enter the 6-digit verification code from your email.");
      return;
    }
    runRequest(
      async () => {
        const response = await API.post("/auth/validate-code", { email: email.trim().toLowerCase(), code: code.trim() });
        if (response?.code !== code.trim()) throw new Error("That verification code is not valid. Request a new one and try again.");
      },
      "Email verified.",
      () => setStep("password")
    );
  };

  const resetPassword = (event) => {
    event.preventDefault();
    if (password.length < 8) {
      setError("Your new password must be at least 8 characters long.");
      return;
    }
    runRequest(
      () => API.post(AUTH_ENDPOINTS.forgotPassword, { email: email.trim().toLowerCase(), password }),
      "Your password has been updated.",
      () => navigate("/auth/signin", { replace: true })
    );
  };

  const steps = [
    { id: "email", label: "Email" },
    { id: "code", label: "Verify" },
    { id: "password", label: "New password" },
  ];
  const activeStep = steps.findIndex((item) => item.id === step);

  return (
    <main className="min-h-screen bg-[#f5f7f5] text-slate-900 lg:grid lg:grid-cols-[minmax(420px,0.92fr)_1.08fr]">
      <section className="relative flex min-h-screen items-center justify-center overflow-hidden px-5 py-10 sm:px-8 lg:px-12 xl:px-16">
        <div className="pointer-events-none absolute -left-32 -top-28 h-80 w-80 rounded-full bg-emerald-200/50 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-36 -right-28 h-96 w-96 rounded-full bg-teal-100/80 blur-3xl" />
        <div className="relative z-10 w-full max-w-[440px]">
          <Link to="/auth/signin" className="mb-10 inline-flex items-center gap-3 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-800 shadow-lg shadow-emerald-900/15"><img src={brandIcon} alt="" className="h-7 w-auto object-contain" /></span>
            <span><span className="block text-lg font-bold tracking-tight text-slate-950">{COMPANY_NAME}</span><span className="block text-xs text-slate-500">Account security</span></span>
          </Link>

          <div className="mb-7">
            <div className="mb-4 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/80 px-3 py-1.5 text-xs font-semibold text-emerald-800 shadow-sm"><ShieldCheck className="h-3.5 w-3.5" /> Secure password recovery</div>
            <h1 className="text-3xl font-semibold tracking-tight text-slate-950 sm:text-4xl">{step === "email" ? "Forgot your password?" : step === "code" ? "Check your inbox." : "Choose a new password."}</h1>
            <p className="mt-3 text-sm leading-6 text-slate-600">{step === "email" ? "It happens. Enter your work email and we’ll send you a verification code to get back into your account." : step === "code" ? "Enter the 6-digit code we sent to your email address to verify it’s you." : "Set a strong password you haven’t used for this account before."}</p>
          </div>

          <div className="mb-6 grid grid-cols-3 gap-2">
            {steps.map((item, index) => (
              <div key={item.id} className={`rounded-xl border px-3 py-2.5 ${index <= activeStep ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white/70"}`}>
                <div className={`mb-1 text-[10px] font-semibold uppercase tracking-[0.12em] ${index <= activeStep ? "text-emerald-800" : "text-slate-400"}`}>Step 0{index + 1}</div>
                <div className={`text-xs font-semibold ${index <= activeStep ? "text-slate-800" : "text-slate-400"}`}>{item.label}</div>
              </div>
            ))}
          </div>

          <form onSubmit={step === "email" ? sendCode : step === "code" ? verifyCode : resetPassword} className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-[0_24px_70px_-35px_rgba(15,23,42,0.28)] sm:p-8">
            {step === "email" && (
              <>
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800"><Mail className="h-5 w-5" /></div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-slate-700">Work email address</label>
                <input id="email" name="email" type="email" autoComplete="email" inputMode="email" required value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} placeholder="you@company.com" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-sm outline-none transition placeholder:text-slate-400 hover:border-slate-300 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10" />
              </>
            )}

            {step === "code" && (
              <>
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800"><KeyRound className="h-5 w-5" /></div>
                <label htmlFor="code" className="mb-2 block text-sm font-medium text-slate-700">6-digit verification code</label>
                <input id="code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(event) => { setCode(event.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }} placeholder="000000" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 px-4 text-center text-lg tracking-[0.4em] outline-none transition placeholder:text-slate-300 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10" />
                <p className="mt-2 text-xs leading-5 text-slate-500">Sent to <span className="font-medium text-slate-700">{email}</span>. Check your spam folder if it’s not there.</p>
              </>
            )}

            {step === "password" && (
              <>
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-800"><LockKeyhole className="h-5 w-5" /></div>
                <label htmlFor="new-password" className="mb-2 block text-sm font-medium text-slate-700">New password</label>
                <div className="relative"><input id="new-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} required value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} placeholder="At least 8 characters" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/70 pl-4 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10" /><button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-emerald-600/30">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div>
                <p className="mt-2 text-xs leading-5 text-slate-500">Use at least 8 characters. A longer, unique password is best.</p>
              </>
            )}

            {error && <div role="alert" className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-3 text-sm leading-5 text-rose-700">{error}</div>}
            <button type="submit" disabled={isLoading} className="mt-7 flex h-12 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:opacity-60">
              {isLoading ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />Please wait…</> : <>{step === "email" ? "Send verification code" : step === "code" ? "Verify email" : "Reset password"} <ArrowRight className="h-4 w-4" /></>}
            </button>
            {step !== "email" && <button type="button" onClick={() => { setError(""); setStep(step === "password" ? "code" : "email"); }} className="mt-3 flex h-11 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-sm font-semibold text-slate-600 transition hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-emerald-600/10"><ArrowLeft className="h-4 w-4" />Back</button>}
            {step === "code" && <button type="button" disabled={isLoading} onClick={sendCode} className="mt-4 w-full text-center text-xs font-semibold text-emerald-800 hover:underline disabled:opacity-50">Resend verification code</button>}
            {step === "password" && <div className="mt-5 flex items-start gap-3 rounded-xl bg-slate-50 px-3.5 py-3"><CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700" /><p className="text-xs leading-5 text-slate-600">Email verified. After updating your password, you’ll return to sign in.</p></div>}
            <p className="mt-6 text-center text-sm text-slate-500">Remembered your password? <Link to="/auth/signin" className="font-semibold text-emerald-800 hover:text-emerald-700 hover:underline">Back to sign in</Link></p>
          </form>
          <p className="mt-6 text-center text-xs text-slate-400">© {new Date().getFullYear()} {COMPANY_NAME}. All rights reserved.</p>
        </div>
      </section>

      <aside className="relative hidden min-h-screen overflow-hidden bg-[#102d25] px-10 py-12 text-white lg:flex lg:flex-col lg:justify-between xl:px-16">
        <div className="pointer-events-none absolute inset-0 opacity-30" style={{ backgroundImage: "radial-gradient(circle at 1px 1px, rgba(255,255,255,0.16) 1px, transparent 0)", backgroundSize: "28px 28px" }} />
        <div className="relative z-10 flex items-center justify-between"><div className="flex items-center gap-2 text-xs font-medium tracking-[0.18em] text-emerald-100/75"><ShieldCheck className="h-4 w-4" />ACCOUNT PROTECTION</div><span className="rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs text-emerald-50/80">Mavco platform</span></div>
        <div className="relative z-10 mx-auto w-full max-w-xl py-12">
          <p className="mb-5 text-xs font-semibold uppercase tracking-[0.22em] text-emerald-300">You’re in control</p>
          <h2 className="max-w-lg text-4xl font-semibold leading-tight tracking-tight xl:text-5xl">A secure way back to <span className="text-emerald-300">your work.</span></h2>
          <p className="mt-5 max-w-lg text-sm leading-7 text-emerald-50/70">Verify your email, create a new password, and return to your workspace. Your account stays yours at every step.</p>
          <div className="mt-10 rounded-2xl border border-white/10 bg-white/[0.045] p-5"><div className="flex items-start gap-3"><ShieldCheck className="mt-0.5 h-5 w-5 shrink-0 text-emerald-300" /><div><p className="text-sm font-semibold">Keep your account secure</p><p className="mt-1 text-xs leading-5 text-emerald-50/65">Never share your verification code or password with anyone.</p></div></div></div>
        </div>
        <div className="relative z-10 flex items-center justify-between border-t border-white/10 pt-5 text-xs text-emerald-50/55"><span>Private by design</span><span>Secure access</span></div>
      </aside>
    </main>
  );
}
