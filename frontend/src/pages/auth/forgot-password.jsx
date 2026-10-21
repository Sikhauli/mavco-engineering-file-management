import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle2, Eye, EyeOff, KeyRound, LockKeyhole, Mail, ShieldCheck } from "lucide-react";
import { API, AUTH_ENDPOINTS, COMPANY_NAME, getAxiosError } from "../../helpers/constants";
import { useDispatch } from "react-redux";
import { hideLoading, showLoading } from "../../redux/slices/loadingSlice";
import { useSnackbar } from "notistack";
import BrandMark from "../../components/brand/BrandMark";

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
    setError(""); setIsLoading(true); dispatch(showLoading());
    try {
      await request();
      if (successMessage) enqueueSnackbar(successMessage, { variant: "success" });
      onSuccess?.();
    } catch (requestError) {
      const message = getAxiosError(requestError) || requestError?.message || "Something went wrong. Please try again.";
      setError(message); enqueueSnackbar(message, { variant: "error" });
    } finally { setIsLoading(false); dispatch(hideLoading()); }
  };
  const sendCode = (event) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!normalizedEmail) { setError("Enter the email address linked to your account."); return; }
    setEmail(normalizedEmail);
    runRequest(() => API.post(AUTH_ENDPOINTS.emailVerification, { email: normalizedEmail }), "Verification code sent. Check your inbox.", () => setStep("code"));
  };
  const verifyCode = (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) { setError("Enter the 6-digit verification code from your email."); return; }
    runRequest(async () => {
      const response = await API.post("/auth/validate-code", { email: email.trim().toLowerCase(), code: code.trim() });
      if (response?.code !== code.trim()) throw new Error("That verification code is not valid. Request a new one and try again.");
    }, "Email verified.", () => setStep("password"));
  };
  const resetPassword = (event) => {
    event.preventDefault();
    if (password.length < 8) { setError("Your new password must be at least 8 characters long."); return; }
    runRequest(() => API.post(AUTH_ENDPOINTS.forgotPassword, { email: email.trim().toLowerCase(), password }), "Your password has been updated.", () => navigate("/auth/signin", { replace: true }));
  };
  const steps = [{ id: "email", label: "Email" }, { id: "code", label: "Verify" }, { id: "password", label: "New password" }];
  const activeStep = steps.findIndex((item) => item.id === step);
  const titles = { email: "Reset your password", code: "Check your inbox", password: "Create a new password" };
  const descriptions = {
    email: "Enter your work email and we’ll send a verification code.",
    code: "Enter the six-digit code we sent to verify it’s you.",
    password: "Choose a strong password you haven’t used here before.",
  };

  return (
    <main className="auth-shell relative flex min-h-[100svh] items-center justify-center overflow-hidden bg-[#f4f7f4] px-4 py-5 text-slate-900 sm:px-8">
      <div className="pointer-events-none absolute -left-28 -top-32 h-80 w-80 rounded-full bg-emerald-200/55 blur-3xl" />
      <div className="pointer-events-none absolute -bottom-32 -right-24 h-80 w-80 rounded-full bg-teal-100/80 blur-3xl" />
      <section className="relative z-10 w-full max-w-[440px]">
        <Link to="/auth/signin" className="mb-6 inline-flex items-center gap-3 rounded-xl focus:outline-none focus:ring-4 focus:ring-emerald-500/20"><BrandMark size={44} /><span><span className="block text-base font-bold tracking-tight text-slate-950">{COMPANY_NAME}</span><span className="block text-xs text-slate-500">Account security</span></span></Link>
        <div className="mb-5"><div className="mb-3 inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-white/85 px-3 py-1.5 text-[10px] font-bold tracking-wide text-emerald-800"><ShieldCheck className="h-3.5 w-3.5" /> SECURE PASSWORD RECOVERY</div><h1 className="text-2xl font-semibold tracking-tight text-slate-950 sm:text-[1.8rem]">{titles[step]}</h1><p className="mt-2 text-sm leading-5 text-slate-600">{descriptions[step]}</p></div>
        <div className="mb-4 grid grid-cols-3 gap-2">{steps.map((item, index) => <div key={item.id} className={`rounded-xl border px-3 py-2 ${index <= activeStep ? "border-emerald-200 bg-emerald-50" : "border-slate-200 bg-white/70"}`}><div className={`mb-0.5 text-[9px] font-bold uppercase tracking-[.12em] ${index <= activeStep ? "text-emerald-800" : "text-slate-400"}`}>STEP 0{index + 1}</div><div className={`text-xs font-semibold ${index <= activeStep ? "text-slate-800" : "text-slate-400"}`}>{item.label}</div></div>)}</div>
        <form onSubmit={step === "email" ? sendCode : step === "code" ? verifyCode : resetPassword} className="rounded-[1.6rem] border border-white bg-white/95 p-5 shadow-[0_22px_60px_-32px_rgba(15,23,42,.3)] sm:p-6">
          <div className="mb-4 flex h-10 w-10 items-center justify-center rounded-xl bg-emerald-50 text-emerald-800">{step === "email" ? <Mail className="h-5 w-5" /> : step === "code" ? <KeyRound className="h-5 w-5" /> : <LockKeyhole className="h-5 w-5" />}</div>
          {step === "email" && <><label htmlFor="email" className="mb-1.5 block text-xs font-semibold text-slate-700">Work email address</label><input id="email" name="email" type="email" autoComplete="email" inputMode="email" required value={email} onChange={(event) => { setEmail(event.target.value); setError(""); }} placeholder="you@company.com" className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10" /></>}
          {step === "code" && <><label htmlFor="code" className="mb-1.5 block text-xs font-semibold text-slate-700">6-digit verification code</label><input id="code" name="code" type="text" inputMode="numeric" autoComplete="one-time-code" pattern="[0-9]{6}" maxLength={6} required value={code} onChange={(event) => { setCode(event.target.value.replace(/\D/g, "").slice(0, 6)); setError(""); }} placeholder="000000" className="h-12 w-full rounded-xl border border-slate-200 bg-slate-50/80 px-4 text-center text-xl tracking-[.45em] outline-none transition placeholder:text-slate-300 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10" /><p className="mt-2 text-xs text-slate-500">Sent to <span className="font-medium text-slate-700">{email}</span>. Check spam if needed.</p></>}
          {step === "password" && <><label htmlFor="new-password" className="mb-1.5 block text-xs font-semibold text-slate-700">New password</label><div className="relative"><input id="new-password" name="password" type={showPassword ? "text" : "password"} autoComplete="new-password" minLength={8} required value={password} onChange={(event) => { setPassword(event.target.value); setError(""); }} placeholder="At least 8 characters" className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50/80 pl-4 pr-12 text-sm outline-none transition placeholder:text-slate-400 focus:border-emerald-600 focus:bg-white focus:ring-4 focus:ring-emerald-600/10" /><button type="button" onClick={() => setShowPassword((visible) => !visible)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-2 top-1/2 -translate-y-1/2 rounded-lg p-2 text-slate-400 hover:bg-slate-100">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div><p className="mt-2 text-xs text-slate-500">Use at least 8 characters and keep it private.</p></>}
          {error && <div role="alert" className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3 py-2.5 text-xs leading-5 text-rose-700">{error}</div>}
          <button type="submit" disabled={isLoading} className="mt-5 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-emerald-800 px-4 text-sm font-semibold text-white shadow-lg shadow-emerald-900/15 transition hover:bg-emerald-900 focus:outline-none focus:ring-4 focus:ring-emerald-600/20 disabled:cursor-not-allowed disabled:opacity-60">{isLoading ? <><span className="h-4 w-4 animate-spin rounded-full border-2 border-white/35 border-t-white" />Please wait…</> : <>{step === "email" ? "Send verification code" : step === "code" ? "Verify email" : "Reset password"} <ArrowRight className="h-4 w-4" /></>}</button>
          {step !== "email" && <button type="button" onClick={() => { setError(""); setStep(step === "password" ? "code" : "email"); }} className="mt-2 flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-slate-200 bg-white text-xs font-semibold text-slate-600 transition hover:bg-slate-50"><ArrowLeft className="h-4 w-4" /> Back</button>}
          {step === "code" && <button type="button" disabled={isLoading} onClick={sendCode} className="mt-3 w-full text-center text-xs font-semibold text-emerald-800 hover:underline disabled:opacity-50">Resend verification code</button>}
          {step === "password" && <div className="mt-3 flex items-center gap-2 rounded-xl bg-emerald-50 px-3 py-2"><CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700" /><p className="text-[11px] leading-4 text-slate-600">Email verified. You’ll return to sign in after the reset.</p></div>}
          <p className="mt-4 text-center text-xs text-slate-500">Remembered your password? <Link to="/auth/signin" className="font-semibold text-emerald-800 hover:underline">Back to sign in</Link></p>
        </form>
        <p className="mt-4 text-center text-[10px] text-slate-400">© {new Date().getFullYear()} {COMPANY_NAME} · Private by design</p>
      </section>
    </main>
  );
}
