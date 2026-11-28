"use client";

import { useActionState } from "react";
import { createPatient, type FormState } from "@/app/actions";

export function PatientForm({ requestId }: { requestId: string }) {
  const [state, action, pending] = useActionState(createPatient, {} satisfies FormState);

  return (
    <form action={action} className="form-stack">
      <input type="hidden" name="requestId" value={requestId} />
      <label className="field"><span>Patient full name <b>*</b></span><input name="fullName" required autoFocus maxLength={100} placeholder="Enter full name" /></label>
      <div className="field-row"><label className="field"><span>Age</span><input name="age" type="number" min="0" max="125" placeholder="Years" /></label><label className="field"><span>Gender</span><select name="gender" defaultValue=""><option value="">Select</option><option value="FEMALE">Female</option><option value="MALE">Male</option><option value="OTHER">Other</option></select></label></div>
      <div className="field-row"><label className="field"><span>Mobile number</span><input name="mobileNumber" type="tel" maxLength={30} placeholder="+880 1XXX-XXXXXX" /></label><label className="field"><span>Blood group</span><select name="bloodGroup" defaultValue=""><option value="">Not known</option>{["A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"].map((group) => <option value={group} key={group}>{group}</option>)}</select></label></div>
      <label className="field"><span>Address</span><textarea name="address" rows={2} maxLength={500} placeholder="Patient address (optional)" /></label>
      <label className="field"><span>Emergency contact</span><input name="emergencyContact" type="tel" maxLength={30} placeholder="Name and phone (optional)" /></label>
      {state.error && <p className="form-error" role="alert">{state.error}</p>}
      <div className="form-actions"><span>Patient ID is generated automatically.</span><button className="button button-primary" disabled={pending}>{pending ? "Saving patient..." : "Save patient record"}</button></div>
    </form>
  );
}
