import Link from "next/link";
import { Activity, ArrowLeft, ShieldCheck } from "lucide-react";
import { LoginForm } from "@/components/auth-form";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ reason?: string }>;
}) {
  const { reason } = await searchParams;

  return (
    <main className="auth-page">
      <Link href="/" className="back-home"><ArrowLeft size={16} /> Back to home</Link>
      <section className="auth-card">
        <Link className="brand auth-brand" href="/"><span className="brand-mark"><Activity size={21} /></span><span>doctor<span className="brand-accent">hub</span><small>Practice management</small></span></Link>
        <div className="auth-heading"><span className="eyebrow">WELCOME BACK</span><h1>Sign in to your practice</h1><p>Your patients and records are waiting in a safe place.</p></div>
        {reason === "locked" && <div className="notice-warning"><ShieldCheck size={17} />This account is locked or inactive. Please contact platform support.</div>}
        <LoginForm />
        <div className="auth-security"><ShieldCheck size={16} /> Your health records stay private to your account.</div>
      </section>
      <p className="auth-legal">By continuing, you agree to DoctorHub&apos;s <Link href="/#about">Terms of Service</Link> and <Link href="/#about">Privacy Policy</Link>.</p>
    </main>
  );
}
