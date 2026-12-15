"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import Field from "../common/Field";
import { AuthService, LoginDto } from "@/app/services/AuthService";

const initialData: LoginDto = { email: "", password: "" };

export default function LoginForm() {
  const router = useRouter();
  const [formData, setFormData] = useState<LoginDto>(initialData);
  const [remember, setRemember] = useState(false);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function onChange(e: React.ChangeEvent<HTMLInputElement>) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    setErrors((prev) => ({ ...prev, [name]: "" }));
    setError("");
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError("");

    const next: Record<string, string> = {};
    if (!/^\S+@\S+\.\S+$/.test(formData.email)) next.email = "Enter a valid email address.";
    if (!formData.password) next.password = "Enter your password.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setLoading(true);
    try {
      const result = await AuthService.login({
        email: formData.email.trim(),
        password: formData.password,
      });
      console.log("Logged in:", result);
      router.push("/dashboard"); // change to your post-login route
    } catch {
      setError("Incorrect email or password. Check your details and try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-5" noValidate>
      {error && <p role="alert" className="rounded-lg bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700 ring-1 ring-inset ring-rose-600/20">{error}</p>}
      <Field label="Email" name="email" type="email" autoComplete="email" placeholder="you@company.com"
        value={formData.email} onChange={onChange} error={errors.email} required />
      <div>
        <Field label="Password" name="password" type="password" autoComplete="current-password" placeholder="Enter your password"
          value={formData.password} onChange={onChange} error={errors.password} required />
        <div className="mt-2 text-right">
          <Link href="/forgot-password" className="text-sm font-medium text-teal-700 hover:underline">Forgot your password?</Link>
        </div>
      </div>
      <label className="flex items-center gap-2.5 text-sm text-slate-700">
        <input type="checkbox" name="remember" checked={remember} onChange={(e) => setRemember(e.target.checked)}
          className="h-4 w-4 rounded border-slate-300 accent-teal-700" />
        Keep me signed in
      </label>
      <button type="submit" disabled={loading}
        className="flex w-full items-center justify-center gap-2 rounded-lg bg-teal-700 px-4 py-2.5 font-medium text-white shadow-sm transition hover:bg-teal-800 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-teal-700 disabled:cursor-not-allowed disabled:opacity-70">
        {loading && <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />}
        {loading ? "Signing in" : "Sign in"}
      </button>
    </form>
  );
}