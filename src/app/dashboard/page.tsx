import Link from "next/link";
import { ArrowRight, CalendarDays, Clock3, FileText, Plus, UserRound, Users } from "lucide-react";
import { DoctorShell } from "@/components/doctor-shell";
import { requireDoctor } from "@/lib/auth";
import { formatDate, getBangladeshDateParts } from "@/lib/format";
import { prisma } from "@/lib/prisma";

function bangladeshDateBounds() {
  const parts = getBangladeshDateParts();
  const date = `${parts.year}-${parts.month}-${parts.day}`;
  const month = `${parts.year}-${parts.month}`;
  const startOfDay = new Date(`${date}T00:00:00+06:00`);
  return {
    startOfDay,
    startOfTomorrow: new Date(startOfDay.getTime() + 24 * 60 * 60 * 1000),
    startOfMonth: new Date(`${month}-01T00:00:00+06:00`),
  };
}

export default async function DashboardPage() {
  const user = await requireDoctor();
  const { startOfDay, startOfTomorrow, startOfMonth } = bangladeshDateBounds();

  const [patientCount, lifetimeRegistrationCount, thisMonth, todayVisits, visitCount, wallet, recentPatients, upcomingFollowUps] = await Promise.all([
    prisma.patient.count({ where: { doctorId: user.id, deletedAt: null } }),
    prisma.patient.count({ where: { doctorId: user.id } }),
    prisma.patient.count({ where: { doctorId: user.id, deletedAt: null, createdAt: { gte: startOfMonth } } }),
    prisma.medicalRecord.count({ where: { doctorId: user.id, visitDate: { gte: startOfDay, lt: startOfTomorrow } } }),
    prisma.medicalRecord.count({ where: { doctorId: user.id } }),
    prisma.wallet.findUnique({ where: { userId: user.id }, select: { balance: true } }),
    prisma.patient.findMany({ where: { doctorId: user.id, deletedAt: null }, orderBy: { createdAt: "desc" }, take: 5, select: { id: true, patientCode: true, fullName: true, age: true, gender: true, createdAt: true } }),
    prisma.medicalRecord.findMany({
      where: { doctorId: user.id, followUpDate: { gte: startOfDay }, patient: { deletedAt: null } },
      orderBy: { followUpDate: "asc" },
      take: 4,
      select: { id: true, followUpDate: true, diagnosis: true, patient: { select: { id: true, patientCode: true, fullName: true } } },
    }),
  ]);
  const doctorName = user.doctorProfile?.fullName ?? "Doctor";
  const firstName = doctorName.trim().split(/\s+/).slice(0, 2).join(" ");

  return (
    <DoctorShell name={doctorName} email={user.email}>
      <div className="page-heading dashboard-heading">
        <div><span className="eyebrow">YOUR PRACTICE</span><h1>Good morning, {firstName}</h1><p>Here&apos;s a quick look at your practice today.</p></div>
        <Link href="/patients/new" className="button button-primary"><Plus size={17} /> Register a patient</Link>
      </div>
      <div className="stat-grid">
        <article className="stat-card"><span className="stat-icon mint"><Users size={19} /></span><span className="stat-label">Total patients</span><strong>{patientCount}</strong><span className="stat-note">In your private records</span></article>
        <article className="stat-card"><span className="stat-icon blue"><FileText size={19} /></span><span className="stat-label">Total visits</span><strong>{visitCount}</strong><span className="stat-note">Historical visit entries</span></article>
        <article className="stat-card"><span className="stat-icon amber"><CalendarDays size={19} /></span><span className="stat-label">Visits today</span><strong>{todayVisits}</strong><span className="stat-note">Recorded so far today</span></article>
        <article className="stat-card"><span className="stat-icon violet"><Clock3 size={19} /></span><span className="stat-label">Added this month</span><strong>{thisMonth}</strong><span className="stat-note">New patient registrations</span></article>
      </div>
      <div className="dashboard-columns">
        <section className="panel recent-panel">
          <div className="panel-heading"><div><h2>Recently added patients</h2><p>Your newest patient records</p></div><Link href="/patients" className="text-link">View all <ArrowRight size={15} /></Link></div>
          {recentPatients.length === 0 ? <div className="empty-state"><span className="empty-icon"><UserRound size={21} /></span><strong>Your patient list starts here</strong><p>Add a patient to begin building their private medical history.</p><Link className="button button-secondary button-small" href="/patients/new">Register first patient <ArrowRight size={15} /></Link></div> : <div className="patient-list">{recentPatients.map((patient) => <Link className="patient-row" href={`/patients/${patient.id}`} key={patient.id}><span className="patient-avatar">{patient.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><span className="patient-row-main"><strong>{patient.fullName}</strong><small>{patient.patientCode} · {patient.age !== null ? `${patient.age} years` : "Age not set"}</small></span><span className="patient-row-date">{formatDate(patient.createdAt)}<ArrowRight size={15} /></span></Link>)}</div>}
        </section>
        <section className="panel followup-panel">
          <div className="panel-heading"><div><h2>Upcoming follow-ups</h2><p>From your visit records</p></div><CalendarDays size={18} className="panel-heading-icon" /></div>
          {upcomingFollowUps.length === 0 ? <div className="empty-state compact-empty"><span className="empty-icon"><CalendarDays size={20} /></span><strong>No follow-ups scheduled</strong><p>Add a follow-up date when recording a visit.</p></div> : <div className="followup-list">{upcomingFollowUps.map((record) => <Link className="followup-row" href={`/patients/${record.patient.id}`} key={record.id}><span className="followup-date">{record.followUpDate ? new Intl.DateTimeFormat("en-BD", { day: "2-digit", month: "short" }).format(record.followUpDate) : "—"}</span><span><strong>{record.patient.fullName}</strong><small>{record.diagnosis || record.patient.patientCode}</small></span><ArrowRight size={15} /></Link>)}</div>}
        </section>
      </div>
      <section className="panel balance-panel"><div className="balance-mark"><FileText size={19} /></div><div className="balance-copy"><span>POINT BALANCE</span><strong>{Number(wallet?.balance ?? 0).toFixed(1)} <small>points</small></strong><p>Your first 20 patient registrations are free. Visit records cost 0.5 points.</p></div><div className="balance-free"><strong>{Math.max(0, 20 - lifetimeRegistrationCount)}</strong><span>free registrations<br />remaining</span></div></section>
      <p className="privacy-note"><span>🔒</span> Patient information is visible only to you and authorized platform administrators.</p>
    </DoctorShell>
  );
}
