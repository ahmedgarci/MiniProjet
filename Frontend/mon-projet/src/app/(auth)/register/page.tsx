import Link from "next/link";
import AuthShell from "@/app/components/auth/AuthShell";
import RegisterForm from "@/app/components/auth/RegisterForm";

export default function RegisterPage() {
  return (
    <AuthShell
      title="Create your account"
      subtitle="Start monitoring and deploying in a few minutes."
      footer={<>Already have an account? <Link href="/login" className="font-medium text-teal-700 hover:underline">Sign in</Link></>}
    >
      <RegisterForm />
    </AuthShell>
  );
}