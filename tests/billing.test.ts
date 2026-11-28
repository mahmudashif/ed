import assert from "node:assert/strict";
import test from "node:test";
import { getPatientRegistrationCharge } from "../src/lib/billing";

test("the first 20 patient registrations are free", () => {
  for (let count = 0; count < 20; count += 1) {
    assert.equal(getPatientRegistrationCharge(count), 0);
  }
});

test("the 21st and later registrations cost one point", () => {
  assert.equal(getPatientRegistrationCharge(20), 1);
  assert.equal(getPatientRegistrationCharge(21), 1);
});

test("a configured free registration limit is respected", () => {
  assert.equal(getPatientRegistrationCharge(2, 3), 0);
  assert.equal(getPatientRegistrationCharge(3, 3), 1);
});
