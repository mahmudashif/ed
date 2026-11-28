"use server";

import { randomUUID } from "node:crypto";
import { Prisma } from "@prisma/client";
import { redirect } from "next/navigation";
import { z } from "zod";
import {
  createSession,
  destroySession,
  hashPassword,
  requireDoctor,
  verifyPassword,
} from "@/lib/auth";
import { getPatientRegistrationCharge } from "@/lib/billing";
import { getBangladeshYear } from "@/lib/format";
import { prisma } from "@/lib/prisma";

export type FormState = { error?: string };

const registerSchema = z.object({
  fullName: z.string().trim().min(2, "Enter your full name.").max(100),
  email: z.email("Enter a valid email address.").transform((value) => value.toLowerCase()),
  bmdcNumber: z.string().trim().min(3, "Enter your BMDC registration number.").max(40),
  password: z.string().min(12, "Use at least 12 characters for your password.").max(128),
});

const loginSchema = z.object({
  email: z.email("Enter a valid email address.").transform((value) => value.toLowerCase()),
  password: z.string().min(1, "Enter your password."),
});

export async function registerDoctor(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = registerSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your details." };

  const { fullName, email, bmdcNumber, password } = parsed.data;
  const passwordHash = await hashPassword(password);
  let userId: string;

  try {
    const user = await prisma.user.create({
      data: {
        email,
        passwordHash,
        doctorProfile: { create: { fullName, bmdcNumber } },
        wallet: { create: { balance: 0 } },
      },
    });
    userId = user.id;
  } catch (error) {
    if (error instanceof Prisma.PrismaClientKnownRequestError && error.code === "P2002") {
      return { error: "An account with that email or BMDC number already exists." };
    }
    throw error;
  }

  await createSession(userId);
  redirect("/dashboard");
}

export async function loginDoctor(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const parsed = loginSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check your details." };

  const user = await prisma.user.findUnique({
    where: { email: parsed.data.email },
  });
  if (!user || !(await verifyPassword(parsed.data.password, user.passwordHash))) {
    return { error: "Email or password is incorrect." };
  }
  if (user.role !== "DOCTOR" || user.accountStatus !== "ACTIVE") {
    return { error: "This account is currently unavailable. Please contact support." };
  }

  await prisma.user.update({
    where: { id: user.id },
    data: { lastMeaningfulActivity: new Date() },
  });
  await createSession(user.id);
  redirect("/dashboard");
}

export async function logout() {
  await destroySession();
  redirect("/login");
}

const patientSchema = z.object({
  requestId: z.uuid(),
  fullName: z.string().trim().min(2, "Enter the patient's full name.").max(100),
  age: z.preprocess(
    (value) => (value === "" || value === undefined || value === null ? undefined : Number(value)),
    z.number().int().min(0).max(125).optional(),
  ),
  gender: z.enum(["", "FEMALE", "MALE", "OTHER"]).optional(),
  mobileNumber: z.string().trim().max(30).optional(),
  address: z.string().trim().max(500).optional(),
  bloodGroup: z.enum(["", "A+", "A-", "B+", "B-", "AB+", "AB-", "O+", "O-"]).optional(),
  emergencyContact: z.string().trim().max(30).optional(),
});

class InsufficientPointsError extends Error {}

async function lockWallet(transaction: Prisma.TransactionClient, doctorId: string) {
  const rows = await transaction.$queryRaw<{ id: string }[]>`
    SELECT "id" FROM "Wallet" WHERE "userId" = ${doctorId} FOR UPDATE
  `;
  if (rows.length === 0) throw new Error("Doctor wallet is not configured.");
}

export async function createPatient(
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const doctor = await requireDoctor();
  const parsed = patientSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check patient details." };

  const { age, gender, bloodGroup, mobileNumber, address, emergencyContact, fullName, requestId } = parsed.data;
  try {
    const patientId = await prisma.$transaction(async (transaction) => {
      await lockWallet(transaction, doctor.id);
      const existing = await transaction.patient.findUnique({
        where: { registrationRequestId: requestId },
        select: { id: true, doctorId: true },
      });
      if (existing) {
        if (existing.doctorId !== doctor.id) throw new Error("Patient registration request ID collision.");
        return existing.id;
      }

      const currentCount = await transaction.patient.count({
        where: { doctorId: doctor.id },
      });
      const registrationCharge = getPatientRegistrationCharge(currentCount);
      const isFreeRegistration = registrationCharge === 0;

      if (!isFreeRegistration) {
        const charged = await transaction.wallet.updateMany({
          where: { userId: doctor.id, balance: { gte: registrationCharge } },
          data: { balance: { decrement: registrationCharge } },
        });
        if (charged.count !== 1) throw new InsufficientPointsError();
      }

      const sequence = await transaction.$queryRaw<{ value: bigint }[]>`
        SELECT nextval('patient_id_seq') AS value
      `;
      const patientCode = `DH-${getBangladeshYear()}-${String(sequence[0].value).padStart(6, "0")}`;
      const patient = await transaction.patient.create({
        data: {
          patientCode,
          registrationRequestId: requestId,
          doctorId: doctor.id,
          fullName,
          age,
          gender: gender || undefined,
          bloodGroup: bloodGroup || undefined,
          mobileNumber: mobileNumber || undefined,
          address: address || undefined,
          emergencyContact: emergencyContact || undefined,
          isFreeRegistration,
        },
      });

      if (!isFreeRegistration) {
        const wallet = await transaction.wallet.findUniqueOrThrow({ where: { userId: doctor.id } });
        await transaction.pointTransaction.create({
          data: {
            userId: doctor.id,
            walletId: wallet.id,
            type: "PATIENT_REGISTRATION",
            amount: -registrationCharge,
            reference: randomUUID(),
            description: `Patient registration · ${patient.patientCode}`,
          },
        });
      }

      await transaction.user.update({
        where: { id: doctor.id },
        data: { lastMeaningfulActivity: new Date() },
      });
      return patient.id;
    });
    redirect(`/patients/${patientId}`);
  } catch (error) {
    if (error instanceof InsufficientPointsError) {
      return { error: "You need 1 point to register another patient. Add points to your wallet first." };
    }
    throw error;
  }
}

const medicalRecordSchema = z.object({
  submissionId: z.uuid(),
  visitDate: z.string().optional(),
  chiefComplaint: z.string().trim().max(2000).optional(),
  symptoms: z.string().trim().max(4000).optional(),
  medicalHistory: z.string().trim().max(4000).optional(),
  previousDiseases: z.string().trim().max(4000).optional(),
  diagnosis: z.string().trim().max(2000).optional(),
  clinicalFindings: z.string().trim().max(4000).optional(),
  bloodPressure: z.string().trim().max(30).optional(),
  temperature: z.preprocess(
    (value) => (value === "" || value === undefined || value === null ? undefined : Number(value)),
    z.number().min(25).max(45).optional(),
  ),
  weight: z.preprocess(
    (value) => (value === "" || value === undefined || value === null ? undefined : Number(value)),
    z.number().positive().max(500).optional(),
  ),
  height: z.preprocess(
    (value) => (value === "" || value === undefined || value === null ? undefined : Number(value)),
    z.number().positive().max(300).optional(),
  ),
  pulseRate: z.preprocess(
    (value) => (value === "" || value === undefined || value === null ? undefined : Number(value)),
    z.number().int().min(20).max(250).optional(),
  ),
  oxygenSaturation: z.preprocess(
    (value) => (value === "" || value === undefined || value === null ? undefined : Number(value)),
    z.number().int().min(0).max(100).optional(),
  ),
  investigationRecommendations: z.string().trim().max(4000).optional(),
  treatmentPlan: z.string().trim().max(4000).optional(),
  doctorNotes: z.string().trim().max(4000).optional(),
  followUpDate: z.string().optional(),
});

export async function createMedicalRecord(
  patientId: string,
  _previousState: FormState,
  formData: FormData,
): Promise<FormState> {
  const doctor = await requireDoctor();
  const parsed = medicalRecordSchema.safeParse(Object.fromEntries(formData));
  if (!parsed.success) return { error: parsed.error.issues[0]?.message ?? "Check visit details." };

  const patient = await prisma.patient.findFirst({
    where: { id: patientId, doctorId: doctor.id, deletedAt: null },
    select: { id: true, patientCode: true },
  });
  if (!patient) return { error: "Patient not found." };

  const form = parsed.data;
  const visitDate = form.visitDate ? new Date(`${form.visitDate}T12:00:00+06:00`) : new Date();
  const followUpDate = form.followUpDate ? new Date(`${form.followUpDate}T12:00:00+06:00`) : undefined;
  if (Number.isNaN(visitDate.getTime()) || (followUpDate && Number.isNaN(followUpDate.getTime()))) {
    return { error: "Enter valid visit and follow-up dates." };
  }

  try {
    const redirectPatientId = await prisma.$transaction(async (transaction) => {
      await lockWallet(transaction, doctor.id);
      const existing = await transaction.medicalRecord.findUnique({
        where: { submissionId: form.submissionId },
        select: { id: true, doctorId: true, patientId: true },
      });
      if (existing) {
        if (existing.doctorId !== doctor.id || existing.patientId !== patient.id) {
          throw new Error("Medical record request ID collision.");
        }
        return existing.id;
      }

      const charged = await transaction.wallet.updateMany({
        where: { userId: doctor.id, balance: { gte: 0.5 } },
        data: { balance: { decrement: 0.5 } },
      });
      if (charged.count !== 1) throw new InsufficientPointsError();

      const wallet = await transaction.wallet.findUniqueOrThrow({ where: { userId: doctor.id } });
      await transaction.medicalRecord.create({
        data: {
          submissionId: form.submissionId,
          patientId: patient.id,
          doctorId: doctor.id,
          visitDate,
          chiefComplaint: form.chiefComplaint || undefined,
          symptoms: form.symptoms || undefined,
          medicalHistory: form.medicalHistory || undefined,
          previousDiseases: form.previousDiseases || undefined,
          diagnosis: form.diagnosis || undefined,
          clinicalFindings: form.clinicalFindings || undefined,
          bloodPressure: form.bloodPressure || undefined,
          temperature: form.temperature,
          weight: form.weight,
          height: form.height,
          pulseRate: form.pulseRate,
          oxygenSaturation: form.oxygenSaturation,
          investigationRecommendations: form.investigationRecommendations || undefined,
          treatmentPlan: form.treatmentPlan || undefined,
          doctorNotes: form.doctorNotes || undefined,
          followUpDate,
        },
      });
      await transaction.pointTransaction.create({
        data: {
          userId: doctor.id,
          walletId: wallet.id,
          type: "MEDICAL_RECORD",
          amount: -0.5,
          reference: randomUUID(),
          description: `New visit record · ${patient.patientCode}`,
        },
      });
      await transaction.user.update({
        where: { id: doctor.id },
        data: { lastMeaningfulActivity: new Date() },
      });
      return patient.id;
    });
    redirect(`/patients/${redirectPatientId}`);
  } catch (error) {
    if (error instanceof InsufficientPointsError) {
      return { error: "You need 0.5 points to add a visit record. Add points to your wallet first." };
    }
    throw error;
  }
}
