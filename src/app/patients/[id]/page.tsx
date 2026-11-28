import Link from "next/link";
import { randomUUID } from "node:crypto";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, FileText, Plus, UserRound } from "lucide-react";
import { DoctorShell } from "@/components/doctor-shell";
import { MedicalRecordForm } from "@/components/medical-record-form";
import { requireDoctor } from "@/lib/auth";
import { formatDate, getBangladeshDateInputValue } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export default async function PatientDetailsPage({ params }: { params: Promise<{ id: string }> }) {
  const user = await requireDoctor();
  const { id } = await params;
  const patient = await prisma.patient.findFirst({
    where: { id, doctorId: user.id, deletedAt: null },
    include: { medicalRecords: { where: { doctorId: user.id }, orderBy: [{ visitDate: "desc" }, { createdAt: "desc" }], include: { prescriptions: { include: { medicines: true } } } } },
  });
  if (!patient) notFound();

  return (
    <DoctorShell name={user.doctorProfile?.fullName ?? "Doctor"} email={user.email}>
      <div className="page-heading patient-detail-heading"><div><Link href="/patients" className="back-link"><ArrowLeft size={15} /> Patient directory</Link><h1>{patient.fullName}</h1><p><span className="patient-code">{patient.patientCode}</span> <span className="detail-separator">·</span> Added {formatDate(patient.createdAt)}</p></div><a className="button button-secondary" href="#new-visit"><Plus size={16} /> Add visit record</a></div>
      <div className="patient-detail-grid">
        <div className="patient-main-column">
          <section className="panel details-panel"><div className="panel-heading"><div><h2>Patient information</h2><p>Personal and contact details</p></div><span className="details-avatar"><UserRound size={21} /></span></div><div className="details-grid"><div><span>Age</span><strong>{patient.age !== null ? `${patient.age} years` : "Not provided"}</strong></div><div><span>Gender</span><strong>{patient.gender ? patient.gender.toLowerCase() : "Not provided"}</strong></div><div><span>Mobile</span><strong>{patient.mobileNumber || "Not provided"}</strong></div><div><span>Blood group</span><strong>{patient.bloodGroup || "Not provided"}</strong></div><div className="detail-full"><span>Address</span><strong>{patient.address || "Not provided"}</strong></div><div><span>Emergency contact</span><strong>{patient.emergencyContact || "Not provided"}</strong></div></div></section>
          <section className="panel history-panel"><div className="panel-heading"><div><h2>Visit history</h2><p>{patient.medicalRecords.length} {patient.medicalRecords.length === 1 ? "record" : "records"} · newest first</p></div><span className="timeline-heading-icon"><CalendarDays size={18} /></span></div>
            {patient.medicalRecords.length === 0 ? <div className="empty-state compact-empty"><span className="empty-icon"><FileText size={20} /></span><strong>No visit history yet</strong><p>Add the first visit record to begin this patient&apos;s timeline.</p></div> : <div className="timeline">{patient.medicalRecords.map((record) => <article className="timeline-item" key={record.id}><span className="timeline-dot" /><div className="timeline-date">{formatDate(record.visitDate)}</div><div className="timeline-card">{record.chiefComplaint && <div className="record-line"><span>Chief complaint</span><p>{record.chiefComplaint}</p></div>}{record.symptoms && <div className="record-line"><span>Symptoms</span><p>{record.symptoms}</p></div>}{record.medicalHistory && <div className="record-line"><span>Medical history</span><p>{record.medicalHistory}</p></div>}{record.previousDiseases && <div className="record-line"><span>Previous diseases</span><p>{record.previousDiseases}</p></div>}{record.diagnosis && <div className="record-line"><span>Diagnosis</span><p>{record.diagnosis}</p></div>}{record.clinicalFindings && <div className="record-line"><span>Clinical findings</span><p>{record.clinicalFindings}</p></div>}{(record.bloodPressure || record.temperature || record.weight || record.height || record.pulseRate !== null || record.oxygenSaturation !== null) && <div className="vitals-row">{record.bloodPressure && <span>BP <strong>{record.bloodPressure}</strong></span>}{record.temperature && <span>Temp <strong>{record.temperature.toString()}°</strong></span>}{record.weight && <span>Weight <strong>{record.weight.toString()} kg</strong></span>}{record.height && <span>Height <strong>{record.height.toString()} cm</strong></span>}{record.pulseRate !== null && <span>Pulse <strong>{record.pulseRate}</strong></span>}{record.oxygenSaturation !== null && <span>O₂ <strong>{record.oxygenSaturation}%</strong></span>}</div>}{record.investigationRecommendations && <div className="record-line"><span>Investigations</span><p>{record.investigationRecommendations}</p></div>}{record.treatmentPlan && <div className="record-line"><span>Treatment plan</span><p>{record.treatmentPlan}</p></div>}{record.doctorNotes && <div className="record-line"><span>Clinical notes</span><p>{record.doctorNotes}</p></div>}{record.followUpDate && <div className="record-followup"><CalendarDays size={15} /> Follow-up · {formatDate(record.followUpDate)}</div>}{record.prescriptions.length > 0 && <div className="record-line"><span>Prescription</span>{record.prescriptions.map((prescription) => <ul className="medicine-list" key={prescription.id}>{prescription.medicines.map((medicine) => <li key={medicine.id}><strong>{medicine.name}</strong>{medicine.dosage && ` · ${medicine.dosage}`}{medicine.frequency && ` · ${medicine.frequency}`}{medicine.duration && ` · ${medicine.duration}`}</li>)}</ul>)}</div>}</div></article>)}</div>}
          </section>
          <section className="panel new-record-panel" id="new-visit"><div className="panel-heading"><div><h2>Add a visit</h2><p>A new entry preserves the complete treatment history.</p></div></div><MedicalRecordForm patientId={patient.id} submissionId={randomUUID()} defaultVisitDate={getBangladeshDateInputValue()} /></section>
        </div>
        <aside className="patient-aside"><div className="patient-stat-card"><span className="stat-icon mint"><FileText size={19} /></span><span>Visit records</span><strong>{patient.medicalRecords.length}</strong><small>Historical entries</small></div><div className="patient-stat-card"><span className="stat-icon blue"><CalendarDays size={19} /></span><span>First registered</span><strong className="patient-stat-date">{formatDate(patient.createdAt)}</strong><small>Patient since</small></div><div className="side-note"><CalendarDays size={20} /><strong>Keep the timeline growing</strong><p>Add a new visit after each appointment. Previous records remain unchanged.</p></div></aside>
      </div>
    </DoctorShell>
  );
}
