import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { KeyRound, Mail, ShieldCheck, Eye, EyeOff, ArrowLeft } from "lucide-react";
import { API, AUTH_ENDPOINTS, getAxiosError } from "../../helpers/constants";
import { AuthLayout, AuthField, AuthNotice, AuthButton, AuthLink, colorMap } from "./AuthUI";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function ForgotPassword({ accent = "emerald" }) {
  const theme = colorMap[accent] || colorMap.emerald;
  const navigate = useNavigate();
  const [stage, setStage] = useState("email");
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);
  const [loading, setLoading] = useState(false);

  const sendCode = async (event) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();
    if (!EMAIL_RE.test(normalizedEmail)) {
      setErrors({ email: "Enter a valid email address." });
      return;
    }
    setErrors({});
    setFeedback(null);
    setLoading(true);
    try {
      await API.post(AUTH_ENDPOINTS.emailVerification, { email: normalizedEmail });
      setEmail(normalizedEmail);
      setStage("code");
      setFeedback({ type: "success", message: "If the address can receive verification mail, a code has been requested. Check your inbox." });
    } catch (error) {
      setFeedback({ type: "error", message: getAxiosError(error) || "Unable to request a verification code." });
    } finally {
      setLoading(false);
    }
  };

  const verifyCode = async (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(code.trim())) {
      setErrors({ code: "Enter the 6-digit verification code." });
      return;
    }
    setErrors({});
    setFeedback(null);
    setLoading(true);
    try {
      const response = await API.post(AUTH_ENDPOINTS.validateCode, { email, code: code.trim() });
      if (String(response?.code) !== code.trim()) {
        setErrors({ code: "That verification code is invalid. Request a new one and try again." });
        return;
      }
      setStage("password");
      setFeedback(null);
    } catch (error) {
      setFeedback({ type: "error", message: getAxiosError(error) || "Unable to verify the code." });
    } finally {
      setLoading(false);
    }
  };

  const resetPassword = async (event) => {
    event.preventDefault();
    const nextErrors = {};
    if (password.length < 8) nextErrors.password = "Password must be at least 8 characters.";
    if (password !== confirmPassword) nextErrors.confirmPassword = "Passwords do not match.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length) return;
    setFeedback(null);
    setLoading(true);
    try {
      await API.post(AUTH_ENDPOINTS.forgotPassword, { email, password });
      setFeedback({ type: "success", message: "Your password has been updated. You can now sign in." });
      setStage("done");
    } catch (error) {
      setFeedback({ type: "error", message: getAxiosError(error) || "Unable to update your password." });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout accent={accent} title={stage === "done" ? "Password updated" : "Reset your password"} subtitle={stage === "email" ? "We’ll guide you through verifying your email and setting a new password." : stage === "code" ? `Enter the 6-digit code sent to ${email}.` : stage === "password" ? "Choose a new password with at least 8 characters." : "Your account password is ready to use."} footer={<Link to="/auth/signin" className="inline-flex items-center gap-2 text-slate-400 hover:text-white"><ArrowLeft className="h-3.5 w-3.5" /> Back to sign in</Link>}>
      <div className={`mb-5 flex items-center gap-3 rounded-xl border ${theme.border} ${theme.light} p-3`}>
        {stage === "email" ? <Mail className={`h-5 w-5 ${theme.text}`} /> : stage === "code" ? <ShieldCheck className={`h-5 w-5 ${theme.text}`} /> : <KeyRound className={`h-5 w-5 ${theme.text}`} />}
        <div className="flex-1">
          <p className="text-sm font-medium text-white">{stage === "email" ? "Step 1 · Verify email" : stage === "code" ? "Step 2 · Confirm code" : stage === "password" ? "Step 3 · New password" : "Complete"}</p>
          <div className="mt-2 flex gap-1.5" aria-hidden="true">{["email", "code", "password"].map((s) => <span key={s} className={`h-1 flex-1 rounded-full ${["email", "code", "password"].indexOf(s) <= ["email", "code", "password", "done"].indexOf(stage) ? `bg-gradient-to-r ${theme.gradient}` : "bg-slate-700"}`} />)}</div>
        </div>
      </div>

      {stage === "email" && <form onSubmit={sendCode} className="space-y-5" noValidate>
        <AuthField id="reset-email" label="Email address" type="email" value={email} onChange={(e) => { setEmail(e.target.value); setErrors({}); }} error={errors.email} theme={theme} placeholder="you@company.com" autoComplete="email" autoFocus />
        <AuthButton type="submit" accent={accent} loading={loading}>Send verification code</AuthButton>
      </form>}

      {stage === "code" && <form onSubmit={verifyCode} className="space-y-5" noValidate>
        <AuthField id="verification-code" label="6-digit verification code" value={code} onChange={(e) => { setCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setErrors({}); }} error={errors.code} theme={theme} placeholder="000000" inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus />
        <AuthButton type="submit" accent={accent} loading={loading}>Verify code</AuthButton>
        <button type="button" onClick={() => { setStage("email"); setCode(""); setFeedback(null); }} className="w-full rounded-lg py-2 text-sm text-slate-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/30">Use a different email</button>
      </form>}

      {stage === "password" && <form onSubmit={resetPassword} className="space-y-5" noValidate>
        <div>
          <label htmlFor="new-password" className="mb-2 block text-sm font-medium text-slate-300">New password</label>
          <div className="relative">
            <input id="new-password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setErrors((old) => ({ ...old, password: "" })); }} autoComplete="new-password" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "new-password-error" : "new-password-hint"} className={`w-full rounded-xl border bg-slate-950/70 px-4 py-3 pr-12 text-sm text-white outline-none focus:ring-2 ${errors.password ? "border-red-500/60 focus:ring-red-500/20" : `border-slate-700 ${theme.focus}`}`} />
            <button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 focus:outline-none focus:ring-2 focus:ring-white/30">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button>
          </div>
          <p id="new-password-hint" className="mt-1.5 text-xs text-slate-500">Use at least 8 characters.</p>
          {errors.password && <p id="new-password-error" role="alert" className="mt-1.5 text-xs text-red-400">{errors.password}</p>}
        </div>
        <AuthField id="confirm-password" label="Confirm new password" type="password" value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); setErrors((old) => ({ ...old, confirmPassword: "" })); }} error={errors.confirmPassword} theme={theme} autoComplete="new-password" />
        <AuthButton type="submit" accent={accent} loading={loading}>Update password</AuthButton>
      </form>}

      {stage === "done" && <div className="space-y-5">
        <AuthNotice type="success" theme={theme}>{feedback?.message || "Password updated successfully."}</AuthNotice>
        <AuthButton type="button" accent={accent} onClick={() => navigate("/auth/signin")}>Return to sign in</AuthButton>
      </div>}
      {feedback && stage !== "done" && <div className="mt-4"><AuthNotice type={feedback.type} theme={theme}>{feedback.message}</AuthNotice></div>}
    </AuthLayout>
  );
}
