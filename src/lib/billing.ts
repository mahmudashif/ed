export function getPatientRegistrationCharge(
  successfulRegistrations: number,
  freeRegistrationLimit = 20,
) {
  if (!Number.isInteger(successfulRegistrations) || successfulRegistrations < 0) {
    throw new RangeError("Successful registrations must be a non-negative integer.");
  }
  if (!Number.isInteger(freeRegistrationLimit) || freeRegistrationLimit < 0) {
    throw new RangeError("The free registration limit must be a non-negative integer.");
  }
  return successfulRegistrations < freeRegistrationLimit ? 0 : 1;
}
