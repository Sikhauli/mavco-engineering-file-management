import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { UserRound, Mail, ShieldCheck, LockKeyhole, Eye, EyeOff } from "lucide-react";
import { API, LEARNER_ENDPOINTS, getAxiosError } from "../../helpers/constants";
import { AuthLayout, AuthField, AuthNotice, AuthButton, AuthLink, colorMap } from "./AuthUI";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LearnerForm({ accent = "emerald" }) {
  const theme = colorMap[accent] || colorMap.emerald;
  const navigate = useNavigate();
  const [step, setStep] = useState("details");
  const [form, setForm] = useState({
    idNumber: "", email: "", phoneNumber: "",
    address: { street: "", city: "", province: "", zipCode: "" },
    nextOfKin: { name: "", phoneNumber: "" }
  });
  const [verificationToken, setVerificationToken] = useState("");
  const [verificationCode, setVerificationCode] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const [feedback, setFeedback] = useState(null);

  const change = (event) => {
    const { name, value } = event.target;
    if (name.startsWith("address.")) {
      const key = name.split(".")[1];
      setForm((old) => ({ ...old, address: { ...old.address, [key]: value } }));
    } else if (name.startsWith("nextOfKin.")) {
      const key = name.split(".")[1];
      setForm((old) => ({ ...old, nextOfKin: { ...old.nextOfKin, [key]: value } }));
    } else {
      setForm((old) => ({ ...old, [name]: value }));
    }
    setErrors((old) => ({ ...old, [name]: "" }));
    setFeedback(null);
  };

  const startVerification = async (event) => {
    event.preventDefault();
    const next = {};
    if (!/^\d{13}$/.test(form.idNumber.trim())) next.idNumber = "Enter your 13-digit ID number.";
    if (!EMAIL_RE.test(form.email.trim())) next.email = "Enter a valid email address.";
    if (!/^\d{10}$/.test(form.phoneNumber.trim())) next.phoneNumber = "Enter a 10-digit phone number.";
    if (!form.address.street.trim()) next["address.street"] = "Street address is required.";
    if (!form.address.city.trim()) next["address.city"] = "City is required.";
    if (!form.address.province.trim()) next["address.province"] = "Province is required.";
    if (form.address.zipCode.trim() && !/^\d{4}$/.test(form.address.zipCode.trim())) next["address.zipCode"] = "Enter a 4-digit postal code.";
    if (!form.nextOfKin.name.trim()) next["nextOfKin.name"] = "Next-of-kin name is required.";
    if (!/^\d{10}$/.test(form.nextOfKin.phoneNumber.trim())) next["nextOfKin.phoneNumber"] = "Enter a 10-digit phone number.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    setFeedback(null);
    try {
      const response = await API.post(LEARNER_ENDPOINTS.initiate, {
        ...form,
        idNumber: form.idNumber.trim(),
        email: form.email.trim().toLowerCase(),
        phoneNumber: form.phoneNumber.trim(),
        address: Object.fromEntries(Object.entries(form.address).map(([key, value]) => [key, value.trim()])),
        nextOfKin: { name: form.nextOfKin.name.trim(), phoneNumber: form.nextOfKin.phoneNumber.trim() }
      });
      setVerificationToken(response.verificationToken);
      setStep("verify");
      setFeedback({ type: "success", message: response.message || "Verification code sent. Check your email." });
    } catch (error) {
      setFeedback({ type: "error", message: getAxiosError(error) || "Unable to start learner account setup." });
    } finally {
      setLoading(false);
    }
  };

  const verify = async (event) => {
    event.preventDefault();
    if (!/^\d{6}$/.test(verificationCode.trim())) {
      setErrors({ verificationCode: "Enter the 6-digit verification code." });
      return;
    }
    setLoading(true);
    setFeedback(null);
    setErrors({});
    try {
      const response = await API.post(LEARNER_ENDPOINTS.verify, { verificationToken, verificationCode: verificationCode.trim() });
      setStep("password");
      setFeedback({ type: "success", message: response.message || "Email verified. Create a password to finish setup." });
    } catch (error) {
      setFeedback({ type: "error", message: getAxiosError(error) || "Unable to verify the code." });
    } finally {
      setLoading(false);
    }
  };

  const complete = async (event) => {
    event.preventDefault();
    const next = {};
    if (password.length < 8) next.password = "Password must be at least 8 characters.";
    if (password !== confirmPassword) next.confirmPassword = "Passwords do not match.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    setFeedback(null);
    try {
      const response = await API.post(LEARNER_ENDPOINTS.complete, { verificationToken, password });
      setFeedback({ type: "success", message: response.message || "Learner account setup completed. You can now sign in." });
      setStep("done");
    } catch (error) {
      setFeedback({ type: "error", message: getAxiosError(error) || "Unable to complete account setup." });
    } finally {
      setLoading(false);
    }
  };

  const subtitle = step === "details" ? "Confirm your learner record and contact details to begin secure account setup." : step === "verify" ? `Enter the verification code sent to ${form.email}.` : step === "password" ? "Choose a password to secure your learner account." : "Your learner account setup is complete.";
  return (
    <AuthLayout accent={accent} eyebrow="MAVCO ENGINEERING · LEARNER ACCESS" title={step === "done" ? "You’re all set" : "Set up learner access"} subtitle={subtitle} footer={<>Already have an account? <AuthLink to="/auth/signin" accent={accent}>Sign in</AuthLink></>}>
      <div className={`mb-5 flex items-center gap-3 rounded-xl border ${theme.border} ${theme.light} p-3`}>
        {step === "details" ? <UserRound className={`h-5 w-5 ${theme.text}`} /> : step === "verify" ? <Mail className={`h-5 w-5 ${theme.text}`} /> : <LockKeyhole className={`h-5 w-5 ${theme.text}`} />}
        <div className="flex-1"><p className="text-sm font-medium text-white">{step === "details" ? "Step 1 · Learner details" : step === "verify" ? "Step 2 · Verify email" : step === "password" ? "Step 3 · Create password" : "Complete"}</p><div className="mt-2 flex gap-1.5" aria-hidden="true">{[0,1,2].map((n) => <span key={n} className={`h-1 flex-1 rounded-full ${n <= ["details", "verify", "password", "done"].indexOf(step) ? `bg-gradient-to-r ${theme.gradient}` : "bg-slate-700"}`} />)}</div></div>
      </div>

      {step === "details" && <form onSubmit={startVerification} noValidate className="space-y-4">
        <AuthField id="idNumber" label="South African ID number" name="idNumber" value={form.idNumber} onChange={change} error={errors.idNumber} theme={theme} inputMode="numeric" maxLength={13} autoComplete="off" />
        <AuthField id="email" label="Email address" name="email" type="email" value={form.email} onChange={change} error={errors.email} theme={theme} autoComplete="email" />
        <AuthField id="phoneNumber" label="Mobile number" name="phoneNumber" type="tel" value={form.phoneNumber} onChange={change} error={errors.phoneNumber} theme={theme} autoComplete="tel" />
        <div className="border-t border-white/10 pt-4"><p className="mb-3 text-sm font-semibold text-white">Address</p><div className="space-y-3">
          <AuthField id="address-street" label="Street address" name="address.street" value={form.address.street} onChange={change} error={errors["address.street"]} theme={theme} autoComplete="street-address" />
          <div className="grid gap-3 sm:grid-cols-2"><AuthField id="address-city" label="City" name="address.city" value={form.address.city} onChange={change} error={errors["address.city"]} theme={theme} autoComplete="address-level2" /><AuthField id="address-province" label="Province" name="address.province" value={form.address.province} onChange={change} error={errors["address.province"]} theme={theme} autoComplete="address-level1" /></div>
          <AuthField id="address-zip" label="Postal code (optional)" name="address.zipCode" value={form.address.zipCode} onChange={change} error={errors["address.zipCode"]} theme={theme} inputMode="numeric" maxLength={4} autoComplete="postal-code" />
        </div></div>
        <div className="border-t border-white/10 pt-4"><p className="mb-3 text-sm font-semibold text-white">Next of kin</p><div className="space-y-3">
          <AuthField id="kin-name" label="Full name" name="nextOfKin.name" value={form.nextOfKin.name} onChange={change} error={errors["nextOfKin.name"]} theme={theme} />
          <AuthField id="kin-phone" label="Mobile number" name="nextOfKin.phoneNumber" type="tel" value={form.nextOfKin.phoneNumber} onChange={change} error={errors["nextOfKin.phoneNumber"]} theme={theme} inputMode="tel" />
        </div></div>
        {feedback && <AuthNotice type={feedback.type} theme={theme}>{feedback.message}</AuthNotice>}
        <AuthButton type="submit" accent={accent} loading={loading}>Send verification code</AuthButton>
      </form>}

      {step === "verify" && <form onSubmit={verify} noValidate className="space-y-5">
        <AuthField id="verificationCode" label="6-digit verification code" value={verificationCode} onChange={(e) => { setVerificationCode(e.target.value.replace(/\D/g, "").slice(0, 6)); setErrors({}); }} error={errors.verificationCode} theme={theme} inputMode="numeric" autoComplete="one-time-code" maxLength={6} autoFocus />
        {feedback && <AuthNotice type={feedback.type} theme={theme}>{feedback.message}</AuthNotice>}
        <AuthButton type="submit" accent={accent} loading={loading}>Verify email</AuthButton>
        <button type="button" onClick={() => { setStep("details"); setFeedback(null); }} className="w-full rounded-lg py-2 text-sm text-slate-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/30">Back to details</button>
      </form>}

      {step === "password" && <form onSubmit={complete} noValidate className="space-y-5">
        <div><label htmlFor="learner-password" className="mb-2 block text-sm font-medium text-slate-300">Create password</label><div className="relative"><input id="learner-password" type={showPassword ? "text" : "password"} value={password} onChange={(e) => { setPassword(e.target.value); setErrors((old) => ({ ...old, password: "" })); }} autoComplete="new-password" aria-invalid={Boolean(errors.password)} aria-describedby={errors.password ? "learner-password-error" : "learner-password-hint"} className={`w-full rounded-xl border bg-slate-950/70 px-4 py-3 pr-12 text-sm text-white outline-none focus:ring-2 ${errors.password ? "border-red-500/60 focus:ring-red-500/20" : `border-slate-700 ${theme.focus}`}`} placeholder="At least 8 characters" /><button type="button" onClick={() => setShowPassword((v) => !v)} aria-label={showPassword ? "Hide password" : "Show password"} className="absolute right-3 top-1/2 -translate-y-1/2 rounded p-1 text-slate-400 focus:outline-none focus:ring-2 focus:ring-white/30">{showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}</button></div><p id="learner-password-hint" className="mt-1.5 text-xs text-slate-500">Use at least 8 characters.</p>{errors.password && <p id="learner-password-error" role="alert" className="mt-1.5 text-xs text-red-400">{errors.password}</p>}</div>
        <AuthField id="confirmPassword" label="Confirm password" type="password" value={confirmPassword} onChange={(e) => { setConfirmPassword(e.target.value); setErrors((old) => ({ ...old, confirmPassword: "" })); }} error={errors.confirmPassword} theme={theme} autoComplete="new-password" />
        {feedback && <AuthNotice type={feedback.type} theme={theme}>{feedback.message}</AuthNotice>}
        <AuthButton type="submit" accent={accent} loading={loading}>Complete learner setup</AuthButton>
        <button type="button" onClick={() => { setStep("verify"); setFeedback(null); }} className="w-full rounded-lg py-2 text-sm text-slate-400 hover:text-white focus:outline-none focus:ring-2 focus:ring-white/30">Back to verification</button>
      </form>}

      {step === "done" && <div className="space-y-5"><AuthNotice type="success" theme={theme}>{feedback?.message || "Learner account setup completed. You can now sign in."}</AuthNotice><AuthButton type="button" accent={accent} onClick={() => navigate("/auth/signin")}>Continue to sign in</AuthButton></div>}
    </AuthLayout>
  );
}
