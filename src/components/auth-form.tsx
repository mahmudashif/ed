"use client";

import Link from "next/link";
import { useActionState } from "react";
import { loginDoctor, registerDoctor, type FormState } from "@/app/actions";

const initialState: FormState = {};

export function LoginForm() {
  const [state, action, pending] = useActionState(loginDoctor, initialState);

  return (
    <form action={action} className="form-stack">
      <label className="field">
        <span>Email address</span>
        <input name="email" type="email" autoComplete="email" required placeholder="you@clinic.com" />
      </label>
      <label className="field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="current-password" required />
      </label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="button button-primary button-wide" disabled={pending}>
        {pending ? "Signing in..." : "Sign in to your account"}
      </button>
      <p className="form-footnote">New to DoctorHub? <Link href="/register">Create a doctor account</Link></p>
    </form>
  );
}

export function RegisterForm() {
  const [state, action, pending] = useActionState(registerDoctor, initialState);

  return (
    <form action={action} className="form-stack">
      <label className="field">
        <span>Full name</span>
        <input name="fullName" autoComplete="name" required maxLength={100} placeholder="Dr. Your Name" />
      </label>
      <label className="field">
        <span>Email address</span>
        <input name="email" type="email" autoComplete="email" required placeholder="you@clinic.com" />
      </label>
      <label className="field">
        <span>BMDC registration number</span>
        <input name="bmdcNumber" required maxLength={40} placeholder="Enter your registration number" />
        <small>Verification is reviewed by the DoctorHub administration team.</small>
      </label>
      <label className="field">
        <span>Password</span>
        <input name="password" type="password" autoComplete="new-password" minLength={12} maxLength={128} required />
        <small>Use at least 12 characters.</small>
      </label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <button className="button button-primary button-wide" disabled={pending}>
        {pending ? "Creating your account..." : "Create doctor account"}
      </button>
      <p className="form-footnote">Already registered? <Link href="/login">Sign in</Link></p>
    </form>
  );
}
