"use client";

import { useActionState } from "react";
import { createMedicalRecord, type FormState } from "@/app/actions";

export function MedicalRecordForm({
  patientId,
  submissionId,
  defaultVisitDate,
}: {
  patientId: string;
  submissionId: string;
  defaultVisitDate: string;
}) {
  const action = createMedicalRecord.bind(null, patientId);
  const [state, formAction, pending] = useActionState(action, {} satisfies FormState);

  return (
    <form action={formAction} className="form-stack record-form">
      <input type="hidden" name="submissionId" value={submissionId} />
      <label className="field"><span>Visit date</span><input name="visitDate" type="date" defaultValue={defaultVisitDate} /></label>
      <label className="field"><span>Chief complaint</span><textarea name="chiefComplaint" rows={2} maxLength={2000} /></label>
      <label className="field"><span>Symptoms</span><textarea name="symptoms" rows={2} maxLength={4000} /></label>
      <label className="field"><span>Medical history</span><textarea name="medicalHistory" rows={2} maxLength={4000} /></label>
      <label className="field"><span>Previous diseases</span><textarea name="previousDiseases" rows={2} maxLength={4000} /></label>
      <label className="field"><span>Diagnosis</span><textarea name="diagnosis" rows={2} maxLength={2000} /></label>
      <label className="field"><span>Clinical findings</span><textarea name="clinicalFindings" rows={2} maxLength={4000} /></label>
      <div className="field-row"><label className="field"><span>Blood pressure</span><input name="bloodPressure" maxLength={30} placeholder="e.g. 120/80" /></label><label className="field"><span>Temperature (°C)</span><input name="temperature" type="number" min="25" max="45" step="0.1" /></label></div>
      <div className="field-row"><label className="field"><span>Weight (kg)</span><input name="weight" type="number" min="0.1" max="500" step="0.1" /></label><label className="field"><span>Height (cm)</span><input name="height" type="number" min="0.1" max="300" step="0.1" /></label></div>
      <div className="field-row"><label className="field"><span>Pulse rate (bpm)</span><input name="pulseRate" type="number" min="20" max="250" /></label><label className="field"><span>Oxygen saturation (%)</span><input name="oxygenSaturation" type="number" min="0" max="100" /></label></div>
      <label className="field"><span>Investigation / test recommendations</span><textarea name="investigationRecommendations" rows={2} maxLength={4000} /></label>
      <label className="field"><span>Treatment plan</span><textarea name="treatmentPlan" rows={3} maxLength={4000} /></label>
      <label className="field"><span>Clinical notes</span><textarea name="doctorNotes" rows={3} maxLength={4000} /></label>
      <label className="field"><span>Follow-up date</span><input name="followUpDate" type="date" /></label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <p className="form-footnote">This adds a new historical visit and never replaces an existing record. Charge: 0.5 points.</p>
      <button className="button button-primary button-wide" disabled={pending}>{pending ? "Saving visit..." : "Save visit record"}</button>
    </form>
  );
}
