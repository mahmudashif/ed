import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const settings = [
  { key: "free_patient_registration_limit", value: 20 },
  { key: "patient_registration_charge_points", value: 1 },
  { key: "medical_record_charge_points", value: 0.5 },
  { key: "inactivity_lock_months", value: 6 },
  { key: "reactivation_fee_bdt", value: 100 },
  { key: "annual_subscription_fee_bdt", value: 0 },
  { key: "point_packages", value: [100, 500, 1000, 2500, 5000] },
];

async function main() {
  for (const setting of settings) {
    await prisma.systemSetting.upsert({
      where: { key: setting.key },
      create: { ...setting, updatedAt: new Date() },
      update: { value: setting.value, updatedAt: new Date() },
    });
  }
}

main()
  .catch((error: unknown) => {
    console.error("System settings seed failed.", error);
    process.exitCode = 1;
  })
  .finally(async () => prisma.$disconnect());
