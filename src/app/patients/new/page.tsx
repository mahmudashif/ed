import Link from "next/link";
import { randomUUID } from "node:crypto";
import { ArrowLeft, ShieldCheck } from "lucide-react";
import { DoctorShell } from "@/components/doctor-shell";
import { PatientForm } from "@/components/patient-form";
import { requireDoctor } from "@/lib/auth";

export default async function NewPatientPage() {
  const user = await requireDoctor();

  return (
    <DoctorShell name={user.doctorProfile?.fullName ?? "Doctor"} email={user.email}>
      <div className="page-heading"><div><Link href="/patients" className="back-link"><ArrowLeft size={15} /> Patient directory</Link><h1>Register a patient</h1><p>Start a new private patient record.</p></div></div>
      <div className="form-page-grid">
        <section className="panel form-panel"><div className="panel-heading"><div><h2>Patient details</h2><p>Only information needed for your care record.</p></div></div><PatientForm requestId={randomUUID()} /></section>
        <aside className="side-note"><ShieldCheck size={20} /><strong>Private to your practice</strong><p>Patient records are linked to your account and cannot be viewed by other doctors.</p><div className="note-divider" /><span>Free registrations</span><b>Your first 20 patients are free.</b></aside>
      </div>
    </DoctorShell>
  );
}
