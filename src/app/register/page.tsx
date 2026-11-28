import Link from "next/link";
import { Activity, ArrowLeft, ShieldCheck } from "lucide-react";
import { RegisterForm } from "@/components/auth-form";

export default function RegisterPage() {
  return (
    <main className="auth-page">
      <Link href="/" className="back-home"><ArrowLeft size={16} /> Back to home</Link>
      <section className="auth-card">
        <Link className="brand auth-brand" href="/"><span className="brand-mark"><Activity size={21} /></span><span>doctor<span className="brand-accent">hub</span><small>Practice management</small></span></Link>
        <div className="auth-heading"><span className="eyebrow">START YOUR WORKSPACE</span><h1>Create your doctor account</h1><p>Set up a private workspace for your practice.</p></div>
        <RegisterForm />
        <div className="auth-security"><ShieldCheck size={16} /> BMDC verification is reviewed by an administrator.</div>
      </section>
      <p className="auth-legal">Admin accounts are created separately and cannot register here.</p>
    </main>
  );
}
