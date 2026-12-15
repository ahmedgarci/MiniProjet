import Link from "next/link";
import AuthShell from "@/app/components/auth/AuthShell";
import LoginForm from "@/app/components/auth/LoginForm";
 
export default function LoginPage() {
  return (
    <AuthShell
      title="Welcome back"
      subtitle="Sign in to manage your servers, apps and environments."
      footer={<>New to Orbite? <Link href="/register" className="font-medium text-teal-700 hover:underline">Create an account</Link></>}
    >
      <LoginForm />
    </AuthShell>
  );
}