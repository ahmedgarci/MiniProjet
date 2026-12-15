"use client";
import { useState } from "react";
import Field from "../common/Field";
import { AuthService, RegisterDto } from "@/app/services/AuthService";

function strength(pw: string) {
  let s = 0;
  if (pw.length >= 8) s++;
  if (/[A-Z]/.test(pw) && /[a-z]/.test(pw)) s++;
  if (/\d/.test(pw)) s++;
  if (/[^A-Za-z0-9]/.test(pw)) s++;
  return s;
}
const levels = [
  { label: "Too weak", color: "bg-rose-500" },
  { label: "Weak", color: "bg-rose-500" },
  { label: "Fair", color: "bg-amber-500" },
  { label: "Good", color: "bg-teal-500" },
  { label: "Strong", color: "bg-emerald-600" },
];

const initialData: RegisterDto = { firstName: "", lastName: "", email: "", password: "" };

export default function RegisterForm() {
  const [formData, setFormData] = useState<RegisterDto>(initialData);
  const [confirm, setConfirm] = useState("");
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const score = strength(formData.password);

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!formData.firstName.trim()) next.firstName = "Enter your first name.";
    if (!formData.lastName.trim()) next.lastName = "Enter your last name.";
    if (!/^\S+@\S+\.\S+$/.test(formData.email)) next.email = "Enter a valid email address.";
    if (formData.password.length < 8) next.password = "Use at least 8 characters.";
    if (confirm !== formData.password) next.confirm = "Passwords don’t match.";
    if (!terms) next.terms = "Accept the terms to create your account.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const user = await AuthService.register({
        firstName: formData.firstName.trim(),
        lastName: formData.lastName.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      setFormData(initialData);
      setConfirm("");
      setTerms(false);
    } catch (err) {
      setErrors({ form: err instanceof Error ? err.message : "Something went wrong. Please try again." });
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2">
        <Field label="First name" name="firstName" autoComplete="given-name" placeholder="Sami"
          value={formData.firstName} onChange={onChange} error={errors.firstName} />
        <Field label="Last name" name="lastName" autoComplete="family-name" placeholder="Ben Ali"
          value={formData.lastName} onChange={onChange} error={errors.lastName} />
      </div>
      <Field label="Work email" name="email" type="email" autoComplete="email" placeholder="you@company.com"
        value={formData.email} onChange={onChange} error={errors.email} />
      <div>
        <Field label="Password" name="password" type="password" autoComplete="new-password" placeholder="At least 8 characters"
          value={formData.password} onChange={onChange} error={errors.password} />
        {formData.password && (
          <div className="mt-2.5" aria-live="polite">
            <div className="flex gap-1.5">
              {[1, 2, 3, 4].map((i) => <div key={i} className={`h-1.5 flex-1 rounded-full ${i <= score ? levels[score].color : "bg-slate-200"}`} />)}
            </div>
            <p className="mt-1.5 text-sm text-slate-500">Password strength: {levels[score].label}</p>
          </div>
        )}
      </div>
      <Field label="Confirm password" name="confirm" type="password" autoComplete="new-password" placeholder="Repeat your password"
        value={confirm} onChange={(e) => { setConfirm(e.target.value); setErrors((p) => ({ ...p, confirm: "" })); }} error={errors.confirm} />
      <div>
        <label className="flex items-start gap-2.5 text-sm text-slate-700">
          <input type="checkbox" name="terms" checked={terms}
            onChange={(e) => { setTerms(e.target.checked); setErrors((p) => ({ ...p, terms: "" })); }}
            className="mt-0.5 h-4 w-4 rounded border-slate-300 accent-teal-700" />
          <span>I agree to the <a href="/terms" className="font-medium text-teal-700 hover:underline">terms of service</a> and <a href="/privacy" className="font-medium text-teal-700 hover:underline">privacy policy</a>.</span>
        </label>
        {errors.terms && <p className="mt-1.5 text-sm text-rose-600">{errors.terms}</p>}
      </div>
      {errors.form && <p className="text-sm text-rose-600" role="alert">{errors.form}</p>}
      <button type="submit" disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 font-medium text-white shadow-sm transition hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-70">
        {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
        {loading ? "Creating account" : "Create account"}
      </button>
    </form>
  );
}