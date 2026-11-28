import Link from "next/link";
import { ArrowLeft, ArrowRight, Plus, Search, Users } from "lucide-react";
import { DoctorShell } from "@/components/doctor-shell";
import { requireDoctor } from "@/lib/auth";
import { formatDate } from "@/lib/format";
import { prisma } from "@/lib/prisma";

const PAGE_SIZE = 20;

export default async function PatientsPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string; page?: string }>;
}) {
  const user = await requireDoctor();
  const params = await searchParams;
  const query = (params.q ?? "").trim().slice(0, 100);
  const requestedPage = Math.max(1, Number.parseInt(params.page ?? "1", 10) || 1);
  const where = {
    doctorId: user.id,
    deletedAt: null,
    ...(query ? { OR: [
      { fullName: { contains: query, mode: "insensitive" as const } },
      { patientCode: { contains: query, mode: "insensitive" as const } },
      { mobileNumber: { contains: query } },
    ] } : {}),
  };
  const total = await prisma.patient.count({ where });
  const pages = Math.max(1, Math.ceil(total / PAGE_SIZE));
  const page = Math.min(requestedPage, pages);
  const patients = await prisma.patient.findMany({
    where,
    orderBy: { createdAt: "desc" },
    skip: (page - 1) * PAGE_SIZE,
    take: PAGE_SIZE,
    select: { id: true, patientCode: true, fullName: true, age: true, gender: true, mobileNumber: true, createdAt: true },
  });

  return (
    <DoctorShell name={user.doctorProfile?.fullName ?? "Doctor"} email={user.email}>
      <div className="page-heading"><div><span className="eyebrow">YOUR PRACTICE</span><h1>Patients</h1><p>Securely manage the people in your care.</p></div><Link href="/patients/new" className="button button-primary"><Plus size={17} /> Register a patient</Link></div>
      <section className="panel patients-panel">
        <div className="patients-toolbar"><div><h2>Patient directory <span className="count-pill">{total}</span></h2><p>Search by name, patient ID, or phone number.</p></div><form className="search-form" action="/patients"><Search size={17} /><input type="search" name="q" defaultValue={query} placeholder="Find a patient..." aria-label="Search patients" /><button className="button button-secondary button-small">Search</button></form></div>
        {patients.length === 0 ? <div className="empty-state directory-empty"><span className="empty-icon"><Users size={22} /></span><strong>{query ? "No patients match your search" : "No patients yet"}</strong><p>{query ? "Try a different name, phone number, or patient ID." : "Register your first patient to begin."}</p>{!query && <Link href="/patients/new" className="button button-secondary button-small">Register a patient <ArrowRight size={15} /></Link>}</div> : <>
          <div className="table-scroll"><table className="data-table"><thead><tr><th>Patient</th><th>Patient ID</th><th>Age / gender</th><th>Phone</th><th>Registered</th><th><span className="sr-only">Details</span></th></tr></thead><tbody>{patients.map((patient) => <tr key={patient.id}><td><Link href={`/patients/${patient.id}`} className="table-patient"><span className="patient-avatar">{patient.fullName.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("").toUpperCase()}</span><strong>{patient.fullName}</strong></Link></td><td><span className="patient-code">{patient.patientCode}</span></td><td>{patient.age !== null ? `${patient.age} years` : "—"}{patient.gender ? ` · ${patient.gender.toLowerCase()}` : ""}</td><td>{patient.mobileNumber || "—"}</td><td>{formatDate(patient.createdAt)}</td><td><Link href={`/patients/${patient.id}`} className="icon-button row-open" aria-label={`Open ${patient.fullName}`}><ArrowRight size={16} /></Link></td></tr>)}</tbody></table></div>
          <div className="pagination"><span>Showing {(page - 1) * PAGE_SIZE + 1}–{Math.min(page * PAGE_SIZE, total)} of {total}</span><div>{page > 1 && <Link className="button button-secondary button-small" href={`/patients?q=${encodeURIComponent(query)}&page=${page - 1}`}><ArrowLeft size={14} /> Previous</Link>}{page < pages && <Link className="button button-secondary button-small" href={`/patients?q=${encodeURIComponent(query)}&page=${page + 1}`}>Next <ArrowRight size={14} /></Link>}</div></div>
        </>}
      </section>
    </DoctorShell>
  );
}
