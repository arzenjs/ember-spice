export const STATUSES = ["confirmed", "arrived", "seated", "completed", "cancelled", "no_show"];

// Statuses that occupy seats and belong on the active reservation lists.
export const ACTIVE_STATUSES = ["confirmed", "arrived", "seated"];
// Finished statuses. They leave the active lists and are kept permanently in reservation history.
export const HISTORY_STATUSES = ["completed", "cancelled", "no_show"];

// Statuses that hand their seats back to the room. The `seatsHeld` flag makes the release idempotent.
export const SEAT_RELEASING_STATUSES = ["completed", "cancelled", "no_show"];

// A table number may only be assigned or changed while the guests are marked Arrived.
export const TABLE_EDITABLE_STATUSES = ["arrived"];
export const canEditTable = (status) => TABLE_EDITABLE_STATUSES.includes(status);

export const STATUS_LABELS = {
  confirmed: "Confirmed",
  arrived: "Arrived",
  seated: "Seated",
  completed: "Completed",
  cancelled: "Cancelled",
  no_show: "No-show",
};

// Allowed moves: from -> [to]. Completed, cancelled and no_show are final.
export const TRANSITIONS = {
  confirmed: ["arrived", "cancelled", "no_show"],
  arrived: ["seated", "confirmed", "cancelled"], // "confirmed" = undo an accidental check-in
  seated: ["completed"],
  completed: [],
  cancelled: [],
  no_show: [],
};

export const ACTION_LABELS = {
  arrived: "Mark arrived",
  seated: "Mark seated",
  completed: "Mark completed",
  confirmed: "Undo arrival",
  cancelled: "Cancel",
  no_show: "No-show",
};

// Which targets each role may set. Kept explicit so permissions are easy to audit.
const ROLE_TARGETS = {
  staff: ["arrived", "seated", "completed", "confirmed", "cancelled", "no_show"],
  admin: ["arrived", "seated", "completed", "confirmed", "cancelled", "no_show"],
};

export const nextStatuses = (from, role) => TRANSITIONS[from]?.filter((to) => ROLE_TARGETS[role]?.includes(to)) ?? [];
export const canChangeStatus = (role, to) => Boolean(ROLE_TARGETS[role]?.includes(to));
// Statuses a reservation may currently have for a move to `to` to be legal (used in atomic updates).
export const allowedFromStatuses = (to) => STATUSES.filter((from) => TRANSITIONS[from].includes(to));
