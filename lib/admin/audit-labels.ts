/**
 * Audit entries in words.
 *
 * The log stores machine names - `collection.update`, `location_name` -
 * because they are what gets filtered on. A person reading the dashboard
 * should not have to translate them.
 */
const ACTIONS: Record<string, string> = {
  "image_record.update": "Edited an image record",
  "image_record.bulk_update": "Edited an image record in bulk",
  "image_record.retire": "Retired an image record",
  "image_record.restore": "Restored an image record",
  "artifact.attach": "Added a file",
  "artifact.replace": "Replaced a file",
  "artifact.remove": "Removed a file",
  "collection.create": "Created a collection",
  "collection.update": "Edited a collection",
  "release.create": "Created a release",
  "release.published": "Published a release",
  "release.retired": "Retired a release",
  "release.delete": "Deleted a release",
  "user.create": "Added a person",
  "user.update": "Updated a person's account",
  "user.password_reset": "Reset a person's password",
  "data_request.approve": "Approved a data request",
  "data_request.decline": "Declined a data request",
  "data_request.resend": "Resent a data request email",
  "vocab.create": "Added a vocabulary term",
  "vocab.rename": "Renamed a vocabulary term",
  "vocab.merge": "Merged vocabulary terms",
  "vocab.retire": "Retired a vocabulary term",
  "vocab.restore": "Restored a vocabulary term",
  "vocab.reorder": "Reordered a vocabulary",
};

/** What happened. An action with no wording yet shows its machine name. */
export const auditActionLabel = (action: string) => ACTIONS[action] ?? action;

/** `location_name` and `isActive` as "location name" and "is active". */
export const auditFieldLabel = (field: string) =>
  field.replace(/([a-z\d])([A-Z])/g, "$1 $2").replaceAll("_", " ").toLowerCase();

const UUID = /^[\da-f]{8}-(?:[\da-f]{4}-){3}[\da-f]{12}$/i;

/** The identifier, when it is one a person would recognise. */
export const auditEntityLabel = (entityId: string) => (UUID.test(entityId) ? null : entityId);

/** One line for a record's own history: the fields changed, or what was done. */
export const auditHeadline = (entry: { action: string; changed: string[]; summary: string | null }) =>
  entry.changed.length > 0
    ? `Changed ${entry.changed.map(auditFieldLabel).join(", ")}`
    : entry.summary || auditActionLabel(entry.action);
