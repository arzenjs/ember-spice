import test from "node:test";
import assert from "node:assert/strict";
import {
  ACTIVE_STATUSES,
  HISTORY_STATUSES,
  STATUSES,
  TRANSITIONS,
  allowedFromStatuses,
  canChangeStatus,
  canEditTable,
  nextStatuses,
} from "../src/lib/status.js";

// Reservation lifecycle: Confirmed → Arrived → Seated → Completed, plus Cancelled / No-show.

test("the workflow transitions are exactly the intended ones", () => {
  assert.deepEqual(TRANSITIONS.confirmed, ["arrived", "cancelled", "no_show"]);
  assert.deepEqual(TRANSITIONS.arrived, ["seated", "confirmed", "cancelled"]);
  assert.deepEqual(TRANSITIONS.seated, ["completed"]);
  for (const final of ["completed", "cancelled", "no_show"]) assert.deepEqual(TRANSITIONS[final], []);
});

test("every transition target is a real status", () => {
  for (const [from, targets] of Object.entries(TRANSITIONS)) {
    assert.ok(STATUSES.includes(from), from);
    for (const to of targets) assert.ok(STATUSES.includes(to), `${from} -> ${to}`);
  }
});

test("active and history statuses partition every status", () => {
  assert.deepEqual([...ACTIVE_STATUSES, ...HISTORY_STATUSES].sort(), [...STATUSES].sort());
  assert.ok(!ACTIVE_STATUSES.includes("completed"));
  assert.deepEqual(HISTORY_STATUSES, ["completed", "cancelled", "no_show"]);
});

test("a status can only be reached from its allowed predecessors", () => {
  assert.deepEqual(allowedFromStatuses("arrived"), ["confirmed"]);
  assert.deepEqual(allowedFromStatuses("seated"), ["arrived"]);
  assert.deepEqual(allowedFromStatuses("completed"), ["seated"]);
  assert.deepEqual(allowedFromStatuses("cancelled"), ["confirmed", "arrived"]);
  assert.deepEqual(allowedFromStatuses("no_show"), ["confirmed"]);
  // Completed / cancelled / no-show cannot be moved anywhere.
  for (const from of HISTORY_STATUSES) assert.deepEqual(TRANSITIONS[from], [], from);
});

test("the table number is editable only while the reservation is Arrived", () => {
  for (const status of STATUSES) assert.equal(canEditTable(status), status === "arrived", status);
});

test("roles only see the actions they may perform", () => {
  assert.deepEqual(nextStatuses("confirmed", "staff"), ["arrived", "cancelled", "no_show"]);
  assert.deepEqual(nextStatuses("arrived", "staff"), ["seated", "confirmed", "cancelled"]);
  assert.deepEqual(nextStatuses("seated", "staff"), ["completed"]);
  assert.deepEqual(nextStatuses("completed", "admin"), []);
  assert.ok(canChangeStatus("admin", "completed"));
  assert.ok(!canChangeStatus("guest", "arrived"));
  assert.ok(!canChangeStatus(undefined, "seated"));
});